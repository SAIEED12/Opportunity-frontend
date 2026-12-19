export type Role = "ADMIN" | "EMPLOYER" | "JOB_SEEKER";

export interface SessionUser {
  id: string;
  email: string;
  fullName?: string;
  roles: Role[];
}

export interface Session {
  token: string;
  user: SessionUser;
  exp: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages?: number;
}

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  unreadCount?: number;
  [key: string]: unknown;
}

export interface ApiEnvelope<T> {
  message?: string;
  data?: T;
  meta?: ApiMeta | null;
  [key: string]: unknown;
}

export interface Organization {
  id: string;
  name: string;
  description: string | null;
  website: string | null;
  logo: string | null;
  industry: string | null;
  location: string | null;
  isVerified: boolean;
  createdAt: string;
}

export type JobType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP"
  | "TEMPORARY"
  | "REMOTE";

export type JobStatus = "DRAFT" | "OPEN" | "CLOSED";

export interface Job {
  id: string;
  organizationId: string;
  organization?: Organization;
  title: string;
  description: string;
  jobType: JobType;
  location: string | null;
  status: JobStatus;
  deadline: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = "DRAFT" | "OPEN" | "IN_PROGRESS" | "COMPLETED" | "CLOSED";
export type ProjectType = "FIXED_PRICE" | "HOURLY";

export interface Project {
  id: string;
  client: { id: string; fullName: string; email?: string };
  title: string;
  description: string;
  projectType: ProjectType;
  budgetMin: string | null;
  budgetMax: string | null;
  currency: string;
  status: ProjectStatus;
  deadline: string | null;
  projectSkills?: { id: string; skill?: { id: string; name: string } }[];
  createdAt: string;
}

export type ApplicationStatus =
  | "PENDING"
  | "REVIEWING"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAWN";

export interface ApplicationStatusHistory {
  id: string;
  applicationId: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  changedBy: string;
  note: string | null;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  job?: Job;
  applicantId: string;
  applicant?: { id: string; fullName: string; email?: string };
  status: ApplicationStatus;
  resumeUrl: string | null;
  coverLetter: string | null;
  withdrawnAt: string | null;
  createdAt: string;
  updatedAt?: string;
  statusHistory?: ApplicationStatusHistory[];
}

export type ProposalStatus = "SUBMITTED" | "ACCEPTED" | "DECLINED" | "WITHDRAWN";

export interface Proposal {
  id: string;
  coverLetter: string;
  proposedAmount: string;
  proposedRate: string | null;
  status: ProposalStatus;
  createdAt: string;
  updatedAt: string;
  project: {
    id: string;
    title: string;
    projectType: ProjectType;
    budgetMin: string | null;
    budgetMax: string | null;
    currency: string;
    status: ProjectStatus;
    deadline: string | null;
    client: { id: string; fullName: string; email?: string };
  };
  freelancer: { id: string; fullName: string; email?: string };
}

export type EngagementStatus = "ACTIVE" | "COMPLETED" | "CANCELLED";
export type MilestoneStatus = "PENDING" | "SUBMITTED" | "DONE";

export interface Milestone {
  id: string;
  engagementId: string;
  title: string;
  description: string | null;
  dueDate: string;
  status: MilestoneStatus;
  submittedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface Review {
  id: string;
  engagementId: string;
  reviewerUserId: string;
  revieweeUserId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface Engagement {
  id: string;
  projectId: string;
  project?: Project;
  proposalId: string | null;
  clientUserId: string;
  freelancerUserId: string;
  status: EngagementStatus;
  agreedTerms: string | null;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
  milestones?: Milestone[];
  reviews?: Review[];
}

export interface ProfessionalProfile {
  id: string;
  userId: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  resumeUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Experience {
  id: string;
  organization: string;
  jobTitle: string;
  employmentType: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string | null;
  startDate: string | null;
  endDate: string | null;
  grade: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string | null;
  projectUrl: string | null;
  repositoryUrl: string | null;
  technologies: string[];
  createdAt: string;
  updatedAt: string;
}

/** Public shape returned by GET /profiles/public/:userId. */
export interface PublicProfile {
  user: {
    id: string;
    fullName: string;
    createdAt: string;
  };
  profile: {
    headline: string | null;
    bio: string | null;
    location: string | null;
    createdAt: string;
    updatedAt: string;
    experiences: Experience[];
    educations: Education[];
    portfolioItems: PortfolioItem[];
  } | null;
}

export type ConversationContextType = "APPLICATION" | "PROPOSAL" | "ENGAGEMENT";

export interface ConversationParticipant {
  id: string;
  userId: string;
  joinedAt: string;
  lastReadAt: string | null;
  user?: { id: string; fullName: string; role: Role };
}

export interface Conversation {
  id: string;
  contextType: ConversationContextType;
  contextId: string;
  applicationId: string | null;
  proposalId: string | null;
  engagementId: string | null;
  lastMessageAt: string | null;
  createdAt: string;
  updatedAt: string;
  participants: ConversationParticipant[];
}

export interface Message {
  id: string;
  conversationId: string;
  senderUserId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  sender?: { id: string; fullName: string; role: Role };
}

export type NotificationType =
  | "NEW_MESSAGE"
  | "APPLICATION_SUBMITTED"
  | "APPLICATION_STATUS_CHANGED"
  | "PROPOSAL_SUBMITTED"
  | "PROPOSAL_STATUS_CHANGED"
  | "ENGAGEMENT_CREATED"
  | "MILESTONE_UPDATED"
  | "ENGAGEMENT_COMPLETED"
  | "REVIEW_RECEIVED"
  | "SYSTEM";

/** Named without the DOM's global `Notification` in mind, for clarity. */
export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  referenceType: string | null;
  referenceId: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

/** A notification with its relative timestamp resolved on the server. */
export interface AppNotificationPreview extends AppNotification {
  timeLabel: string;
}

export type SavedOpportunityTargetType = "JOB" | "PROJECT";

export interface SavedJobSummary {
  id: string;
  title: string;
  jobType: JobType;
  location: string | null;
  status: JobStatus;
  deadline: string | null;
  organizationId: string;
  organization?: {
    id: string;
    name: string;
    location: string | null;
    isVerified: boolean;
  };
}

export interface SavedProjectSummary {
  id: string;
  title: string;
  projectType: ProjectType;
  budgetMin: string | null;
  budgetMax: string | null;
  currency: string;
  status: ProjectStatus;
  deadline: string | null;
  client?: {
    id: string;
    fullName: string;
  };
}

/** Rows come from `GET /saved-opportunities` with a hydrated summary per target. */
export interface SavedOpportunity {
  id: string;
  userId: string;
  targetType: SavedOpportunityTargetType;
  targetId: string;
  createdAt: string;
  opportunity: SavedJobSummary | SavedProjectSummary | null;
}

export type VerificationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface VerificationRequest {
  id: string;
  organizationId: string;
  requestedById: string;
  status: VerificationStatus;
  createdAt: string;
  updatedAt: string;
}
