"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { getSession } from "@/lib/session";
import type { AppNotification, Application, Proposal, Session } from "@/lib/types";

/**
 * Notifications reference several kinds of records. Milestone, review and
 * engagement notifications point at their engagement; proposal notifications
 * point at the proposal, which employers resolve to the owning project.
 * Older rows only know their own id, so they still fall back to a list page.
 */
async function destinationFor(
  notification: AppNotification,
  session: Session,
): Promise<string | null> {
  const { referenceType, referenceId } = notification;
  if (!referenceId) return null;

  switch (referenceType) {
    case "CONVERSATION":
      return `/messages/${referenceId}`;
    case "ENGAGEMENT":
      return `/engagements/${referenceId}`;
    case "APPLICATION": {
      const isEmployer = session.user.roles.includes("EMPLOYER");
      if (!isEmployer) return `/applications/${referenceId}`;

      // Employers have no application route; resolve the job so they land on
      // its applicant list instead of a seeker-facing page.
      const application = await api<Application>(`/applications/${referenceId}`, {
        token: session.token,
      });
      const jobId = application.ok ? application.data?.job?.id : undefined;
      return jobId ? `/employer/jobs/${jobId}` : "/employer/jobs";
    }
    case "PROPOSAL": {
      if (!session.user.roles.includes("EMPLOYER")) return "/proposals";

      // Employers manage proposals from the project page; resolve it first.
      const proposal = await api<Proposal>(`/proposals/${referenceId}`, {
        token: session.token,
      });
      const projectId = proposal.ok ? proposal.data?.project?.id : undefined;
      return projectId
        ? `/employer/projects/${projectId}`
        : "/employer/projects";
    }
    case "MILESTONE":
    case "REVIEW":
      return "/engagements";
    default:
      return null;
  }
}

function revalidateNotifications() {
  revalidatePath("/notifications");
  // The bell and its preview panel live in the root layout.
  revalidatePath("/", "layout");
}

/** Marks one notification read, then opens whatever it points at. */
export async function openNotificationAction(
  notification: AppNotification,
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  void _prev;
  void _formData;

  const session = await getSession();
  if (!session) redirect(`/login?next=/notifications`);

  const result = await api(`/notifications/${notification.id}/read`, {
    method: "PATCH",
    token: session.token,
  });

  if (!result.ok) {
    return {
      error:
        result.status === 404
          ? "This notification is no longer available."
          : result.message,
    };
  }

  const destination = await destinationFor(notification, session);
  revalidateNotifications();
  redirect(destination ?? "/notifications");
}

export async function markAllNotificationsReadAction(
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  void _prev;
  void _formData;

  const session = await getSession();
  if (!session) redirect(`/login?next=/notifications`);

  const result = await api("/notifications/read-all", {
    method: "PATCH",
    token: session.token,
  });

  if (!result.ok) return { error: result.message };

  revalidateNotifications();
  return { success: "All notifications marked as read." };
}
