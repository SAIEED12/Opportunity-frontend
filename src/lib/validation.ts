import { z } from "zod";

/**
 * Mirrors the real DTO rules in opportunity-backend so the browser catches
 * problems before the API does. API limits are noted next to each field.
 */

export const loginSchema = z.object({
  email: z.email("Enter a valid email address.").max(255),
  password: z.string().min(8, "Password must be at least 8 characters.").max(72),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(150),
    email: z.email("Enter a valid email address.").max(255),
    password: z.string().min(8, "Use at least 8 characters.").max(72),
    confirmPassword: z.string(),
    role: z.enum(["JOB_SEEKER", "EMPLOYER"]),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const applySchema = z.object({
  resumeUrl: z
    .url("Resume link must be a full URL (https://…).")
    .max(500),
  coverLetter: z
    .string()
    .min(10, "Write at least 10 characters.")
    .max(5000, "Keep it under 5000 characters."),
});

/**
 * Proposal rules depend on the project's pricing type:
 * hourly projects require a rate, fixed-price projects must not send one.
 */
export function proposalSchemaFor(projectType: "HOURLY" | "FIXED_PRICE") {
  const isHourly = projectType === "HOURLY";
  return z
    .object({
      coverLetter: z
        .string()
        .min(20, "Write at least 20 characters.")
        .max(5000, "Keep it under 5000 characters."),
      proposedAmount: z.coerce
        .number()
        .min(0.01, "Amount must be greater than 0.")
        .max(9999999999.99),
      proposedRate: z
        .union([z.literal(""), z.coerce.number().min(0.01, "Rate must be greater than 0.")])
        .optional(),
    })
    .superRefine((values, ctx) => {
      const hasRate = typeof values.proposedRate === "number";
      if (isHourly && !hasRate) {
        ctx.addIssue({
          code: "custom",
          path: ["proposedRate"],
          message: "Hourly projects need your hourly rate.",
        });
      }
      if (!isHourly && hasRate) {
        ctx.addIssue({
          code: "custom",
          path: ["proposedRate"],
          message: "Fixed-price projects do not take an hourly rate.",
        });
      }
    });
}

export const profileSchema = z.object({
  headline: z.string().trim().max(200, "Keep the headline under 200 characters.").optional(),
  bio: z.string().trim().optional(),
  location: z.string().trim().max(150, "Keep the location under 150 characters.").optional(),
  resumeUrl: z
    .union([z.literal(""), z.url("Resume URL must be a full URL (https://…).").max(500)])
    .optional(),
});

const optionalUrlLine = (max: number) =>
  z.union([z.literal(""), z.url("Enter a full URL (https://…).").max(max)]).optional();

export const experienceSchema = z
  .object({
    organization: z.string().trim().min(1, "Organization is required.").max(150),
    jobTitle: z.string().trim().min(1, "Job title is required.").max(150),
    employmentType: z.string().trim().max(50, "Keep this under 50 characters.").optional(),
    location: z.string().trim().max(150, "Keep the location under 150 characters.").optional(),
    startDate: z.string().trim().min(1, "Pick a start date."),
    endDate: z.string().trim().optional(),
    isCurrent: z.boolean(),
    description: z.string().trim().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.isCurrent && values.endDate) {
      ctx.addIssue({
        path: ["endDate"],
        code: "custom",
        message: "Current roles cannot have an end date.",
      });
    }
    if (!values.isCurrent && values.endDate && values.endDate < values.startDate) {
      ctx.addIssue({
        path: ["endDate"],
        code: "custom",
        message: "End date cannot be earlier than start date.",
      });
    }
  });

export const educationSchema = z
  .object({
    institution: z.string().trim().min(1, "Institution is required.").max(200),
    degree: z.string().trim().min(1, "Degree is required.").max(150),
    fieldOfStudy: z.string().trim().max(150, "Keep this under 150 characters.").optional(),
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
    grade: z.string().trim().max(50, "Keep this under 50 characters.").optional(),
    description: z.string().trim().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.startDate && values.endDate && values.endDate < values.startDate) {
      ctx.addIssue({
        path: ["endDate"],
        code: "custom",
        message: "End date cannot be earlier than start date.",
      });
    }
  });

export const portfolioSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200),
  description: z.string().trim().optional(),
  projectUrl: optionalUrlLine(500),
  repositoryUrl: optionalUrlLine(500),
  technologies: z
    .string()
    .trim()
    .optional()
    .refine((value) => {
      if (!value) return true;
      const items = value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      return items.length <= 30 && items.every((item) => item.length <= 50);
    }, "Use at most 30 technologies, each under 50 characters."),
});

export const accountSchema = z.object({
  fullName: z.string().trim().min(2, "Name must be at least 2 characters.").max(150),
  email: z.email("Enter a valid email address.").max(255),
});

const optionalUrl = (max: number) =>
  z.union([z.literal(""), z.url("Enter a full URL (https://…).").max(max)]).optional();

/** A date input value ("2027-01-15") that must be in the future when set. */
const optionalDeadline = z
  .string()
  .trim()
  .optional()
  .refine(
    (value) => !value || new Date(value).getTime() > Date.now(),
    "Deadline must be in the future.",
  );

export const organizationSchema = z.object({
  name: z.string().trim().min(1, "Organization name is required.").max(150),
  description: z.string().trim().optional(),
  website: optionalUrl(255),
  logo: optionalUrl(500),
  industry: z.string().trim().max(100).optional(),
  location: z.string().trim().max(255).optional(),
});

export const JOB_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "TEMPORARY",
  "REMOTE",
] as const;

export const jobSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(180),
  description: z.string().trim().min(10, "Describe the role in at least 10 characters."),
  jobType: z.enum(JOB_TYPES),
  location: z.string().trim().min(1, "Location is required.").max(255),
  deadline: optionalDeadline,
});

export const projectSchema = z
  .object({
    title: z.string().trim().min(5, "Title needs at least 5 characters.").max(200),
    description: z.string().trim().min(20, "Describe the work in at least 20 characters."),
    projectType: z.enum(["FIXED_PRICE", "HOURLY"]),
    budgetMin: z.union([z.literal(""), z.coerce.number().min(0)]).optional(),
    budgetMax: z.union([z.literal(""), z.coerce.number().min(0)]).optional(),
    currency: z.string().trim().max(3).optional(),
    deadline: optionalDeadline,
  })
  .refine(
    (values) =>
      values.budgetMin === "" ||
      values.budgetMax === "" ||
      values.budgetMin === undefined ||
      values.budgetMax === undefined ||
      values.budgetMin <= values.budgetMax,
    { path: ["budgetMax"], message: "Maximum budget must be at least the minimum." },
  );

export const engagementTermsSchema = z.object({
  agreedTerms: z
    .string()
    .trim()
    .max(5000, "Keep the terms under 5000 characters."),
});

export const milestoneSchema = z.object({
  title: z.string().trim().min(1, "Milestone title is required.").max(200),
  description: z.string().trim().max(2000).optional(),
  dueDate: z.string().trim().min(1, "Pick a due date."),
});

export const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int()
    .min(1, "Choose a rating from 1 to 5.")
    .max(5, "Choose a rating from 1 to 5."),
  comment: z.string().trim().max(2000, "Keep the comment under 2000 characters.").optional(),
});

export const ROLES = ["ADMIN", "EMPLOYER", "JOB_SEEKER"] as const;

export const roleSchema = z.object({
  role: z.enum(ROLES),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ApplyValues = z.infer<typeof applySchema>;
export type ProposalValues = z.infer<ReturnType<typeof proposalSchemaFor>>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type AccountValues = z.infer<typeof accountSchema>;

/** Flattens a ZodError into { field: firstMessage }. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    result[key] ??= issue.message;
  }
  return result;
}
