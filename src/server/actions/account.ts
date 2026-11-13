"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import {
  accountProfileSchema,
  accountCommunityProfileSchema,
  accountReportSchema,
  emailRequestSchema,
  invitationSchema,
  organizationProfileSchema,
  organizationResourceSchema,
  organizationRoleSchema,
  passwordChangeSchema,
  registrationSchema,
  reminderSchema,
  resetPasswordSchema,
  taskSchema,
} from "@/lib/account/schemas";
import { ACCOUNT_ROADMAP_STEPS } from "@/lib/account/roadmap";
import { firstZodError, formToObject } from "@/lib/cms-schemas";
import { recordAnalyticsEventFromCookies } from "@/server/analytics";
import { getCurrentAccount, getCurrentSession } from "@/server/auth";
import { safeLocalPath } from "@/server/action-utils";
import {
  createAccountReport,
  createComplianceReminder,
  createPersonalTask,
  deleteComplianceReminder,
  deleteTask,
  revokeOtherAccountSessions,
  saveRoadmapProgress,
  toggleComplianceReminder,
  toggleContentBookmark,
  toggleLearningComplete,
  toggleSavedCalculator,
  toggleTaskCompletion,
  updateAccountProfile,
} from "@/server/account";
import {
  acceptOrganizationInvitation,
  cancelOrganizationInvitation,
  createOrganization,
  createOrganizationInvitation,
  createOrganizationResource,
  createOrganizationTask,
  deleteOrganizationResource,
  deleteOrganizationTask,
  removeOrganizationMember,
  updateOrganization,
  updateOrganizationMemberRole,
} from "@/server/organizations";
import { errorMessage } from "@/server/errors";
import type { FormState } from "@/server/actions/types";

function appUrl(): string {
  return (
    process.env.BETTER_AUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

function authErrorMessage(error: unknown): string {
  if (error instanceof APIError) {
    if (error.status === "TOO_MANY_REQUESTS") {
      return "Too many attempts. Wait a minute, then try again.";
    }
    if (error.status === "BAD_REQUEST") {
      return error.body?.message || "Check the information and try again.";
    }
  }
  return errorMessage(error);
}

async function requireAccountOrThrow() {
  const account = await getCurrentAccount();
  if (!account) redirect("/sign-in?next=/dashboard");
  return account;
}

async function requireOrganizationAction(formData: FormData) {
  const account = await requireAccountOrThrow();
  const organizationId = String(formData.get("organizationId") ?? "").trim();
  if (!organizationId) redirect("/dashboard/organization?error=Organization%20is%20missing.");
  return { account, organizationId };
}

function savedRedirect(path: string, key = "saved") {
  return `${path}${path.includes("?") ? "&" : "?"}${key}=1`;
}

function actionErrorRedirect(path: string, error: unknown): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(errorMessage(error))}`);
}

export async function registerAccountAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = registrationSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };

  try {
    await auth.api.signUpEmail({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
        callbackURL: `${appUrl()}/dashboard?verified=1`,
      },
      headers: await headers(),
    });
  } catch (error) {
    return { error: authErrorMessage(error) };
  }

  try {
    await recordAnalyticsEventFromCookies({ type: "REGISTRATION", path: "/register" });
  } catch {
    // Account creation succeeds even if aggregate analytics is unavailable.
  }

  redirect(`/verify-email?email=${encodeURIComponent(parsed.data.email)}&sent=1`);
}

export async function requestPasswordResetAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = emailRequestSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };

  try {
    await auth.api.requestPasswordReset({
      body: {
        email: parsed.data.email,
        redirectTo: `${appUrl()}/reset-password`,
      },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError && error.status === "TOO_MANY_REQUESTS") {
      return { error: "Too many requests. Wait a minute, then try again." };
    }
    // Do not reveal whether an account exists.
  }

  return {
    success:
      "If an account exists for that email, a password-reset link has been created. The link expires in one hour.",
  };
}

export async function resetPasswordAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };

  try {
    await auth.api.resetPassword({
      body: {
        token: parsed.data.token,
        newPassword: parsed.data.newPassword,
      },
      headers: await headers(),
    });
  } catch (error) {
    return {
      error:
        error instanceof APIError && error.status === "BAD_REQUEST"
          ? "That reset link is invalid or has expired. Request a new one."
          : authErrorMessage(error),
    };
  }

  redirect("/sign-in?reset=1");
}

export async function resendVerificationAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = emailRequestSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };

  try {
    await auth.api.sendVerificationEmail({
      body: {
        email: parsed.data.email,
        callbackURL: `${appUrl()}/dashboard?verified=1`,
      },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError && error.status === "TOO_MANY_REQUESTS") {
      return { error: "Too many requests. Wait a minute, then try again." };
    }
  }

  return {
    success:
      "If that account is waiting for verification, a new verification link has been created.",
  };
}

export async function updateProfileAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const parsed = accountProfileSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  const community = accountCommunityProfileSchema.safeParse(formToObject(formData));
  if (!community.success) return { error: firstZodError(community.error) };

  try {
    await updateAccountProfile(account.id, parsed.data, community.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  return { success: "Profile saved." };
}

export async function changePasswordAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAccountOrThrow();
  const parsed = passwordChangeSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };

  try {
    await auth.api.changePassword({
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: true,
      },
      headers: await headers(),
    });
  } catch (error) {
    return {
      error:
        error instanceof APIError && error.status === "BAD_REQUEST"
          ? "Your current password is not correct."
          : authErrorMessage(error),
    };
  }

  return {
    success:
      "Password changed. Other sessions have been signed out; this session remains signed in.",
  };
}

export async function revokeOtherSessionsAction(
  _formData: FormData,
): Promise<void> {
  const account = await requireAccountOrThrow();
  const session = await getCurrentSession();
  const removed = await revokeOtherAccountSessions(
    account.id,
    session?.session.id ?? null,
  );
  revalidatePath("/dashboard/settings");
  redirect(`/dashboard/settings?sessions=${removed}`);
}

export async function addPersonalTaskAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const parsed = taskSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await createPersonalTask(account.id, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tasks");
  return { success: "Task added." };
}

export async function toggleTaskAction(formData: FormData): Promise<void> {
  const account = await requireAccountOrThrow();
  const returnTo = safeLocalPath(formData.get("returnTo"), "/dashboard/tasks");
  try {
    await toggleTaskCompletion(account.id, String(formData.get("id") ?? ""));
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tasks");
  revalidatePath("/dashboard/organization");
  redirect(returnTo);
}

export async function deleteTaskAction(formData: FormData): Promise<void> {
  const account = await requireAccountOrThrow();
  const returnTo = safeLocalPath(formData.get("returnTo"), "/dashboard/tasks");
  try {
    await deleteTask(account.id, String(formData.get("id") ?? ""));
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tasks");
  revalidatePath("/dashboard/organization");
  redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}deleted=1`);
}

export async function toggleBookmarkAction(formData: FormData): Promise<void> {
  const account = await requireAccountOrThrow();
  const returnTo = safeLocalPath(formData.get("returnTo"), "/dashboard/saved-articles");
  try {
    const result = await toggleContentBookmark(
      account.id,
      String(formData.get("contentId") ?? ""),
    );
    revalidatePath("/dashboard/saved-articles");
    revalidatePath("/dashboard");
    redirect(
      `${returnTo}${returnTo.includes("?") ? "&" : "?"}bookmark=${result.saved ? "saved" : "removed"}`,
    );
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }
}

export async function toggleLearningAction(formData: FormData): Promise<void> {
  const account = await requireAccountOrThrow();
  const returnTo = safeLocalPath(formData.get("returnTo"), "/dashboard/learning");
  try {
    const result = await toggleLearningComplete(
      account.id,
      String(formData.get("contentId") ?? ""),
    );
    revalidatePath("/dashboard/learning");
    revalidatePath("/dashboard");
    redirect(
      `${returnTo}${returnTo.includes("?") ? "&" : "?"}learning=${result.completed ? "complete" : "reopened"}`,
    );
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }
}

export async function toggleCalculatorAction(formData: FormData): Promise<void> {
  const account = await requireAccountOrThrow();
  const returnTo = safeLocalPath(formData.get("returnTo"), "/tools");
  try {
    const result = await toggleSavedCalculator(
      account.id,
      String(formData.get("toolSlug") ?? ""),
    );
    revalidatePath("/dashboard/calculators");
    revalidatePath("/dashboard");
    redirect(
      `${returnTo}${returnTo.includes("?") ? "&" : "?"}calculator=${result.saved ? "saved" : "removed"}`,
    );
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }
}

export async function saveRoadmapAction(formData: FormData): Promise<void> {
  const account = await requireAccountOrThrow();
  const input: Record<string, { completed: boolean; notes: string }> = {};
  for (const step of ACCOUNT_ROADMAP_STEPS) {
    input[step.key] = {
      completed: formData.get(`completed-${step.key}`) === "on",
      notes: String(formData.get(`notes-${step.key}`) ?? ""),
    };
  }
  try {
    await saveRoadmapProgress(account.id, input);
  } catch (error) {
    actionErrorRedirect("/dashboard/roadmap", error);
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/roadmap");
  redirect("/dashboard/roadmap?saved=1");
}

export async function addReminderAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const parsed = reminderSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await createComplianceReminder(account.id, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/reminders");
  return { success: "Reminder added." };
}

export async function toggleReminderAction(formData: FormData): Promise<void> {
  const account = await requireAccountOrThrow();
  try {
    await toggleComplianceReminder(account.id, String(formData.get("id") ?? ""));
  } catch (error) {
    actionErrorRedirect("/dashboard/reminders", error);
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/reminders");
  redirect("/dashboard/reminders?updated=1");
}

export async function deleteReminderAction(formData: FormData): Promise<void> {
  const account = await requireAccountOrThrow();
  try {
    await deleteComplianceReminder(account.id, String(formData.get("id") ?? ""));
  } catch (error) {
    actionErrorRedirect("/dashboard/reminders", error);
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/reminders");
  redirect("/dashboard/reminders?deleted=1");
}

export async function submitReportAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const parsed = accountReportSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await createAccountReport(account.id, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/dashboard/settings");
  return {
    success:
      "Report submitted. Site administrators can review it, but submission does not guarantee a particular outcome.",
  };
}

export async function createOrganizationAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const parsed = organizationProfileSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  let organizationId: string;
  try {
    const organization = await createOrganization(account.id, parsed.data);
    organizationId = organization.id;
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/organization");
  redirect(`/dashboard/organization?organization=${organizationId}&created=1`);
}

export async function updateOrganizationAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const organizationId = String(formData.get("organizationId") ?? "").trim();
  const parsed = organizationProfileSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await updateOrganization(account.id, organizationId, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/organization");
  return { success: "Organization profile saved." };
}

export async function addOrganizationTaskAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const { account, organizationId } = await requireOrganizationAction(formData);
  const parsed = taskSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await createOrganizationTask(account.id, organizationId, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/dashboard/organization");
  revalidatePath("/dashboard/tasks");
  return { success: "Shared task added." };
}

export async function deleteOrganizationTaskAction(formData: FormData): Promise<void> {
  const { account, organizationId } = await requireOrganizationAction(formData);
  const returnTo = safeLocalPath(formData.get("returnTo"), "/dashboard/organization");
  try {
    await deleteOrganizationTask(
      account.id,
      organizationId,
      String(formData.get("id") ?? ""),
    );
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }
  revalidatePath("/dashboard/organization");
  revalidatePath("/dashboard/tasks");
  redirect(savedRedirect(returnTo, "deleted"));
}

export async function shareOrganizationResourceAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const { account, organizationId } = await requireOrganizationAction(formData);
  const parsed = organizationResourceSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await createOrganizationResource(account.id, organizationId, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/dashboard/organization");
  return { success: "Resource shared with the organization." };
}

export async function deleteOrganizationResourceAction(
  formData: FormData,
): Promise<void> {
  const { account, organizationId } = await requireOrganizationAction(formData);
  const returnTo = safeLocalPath(formData.get("returnTo"), "/dashboard/organization");
  try {
    await deleteOrganizationResource(
      account.id,
      organizationId,
      String(formData.get("id") ?? ""),
    );
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }
  revalidatePath("/dashboard/organization");
  redirect(savedRedirect(returnTo, "deleted"));
}

export type InvitationActionState = {
  error?: string;
  success?: string;
  inviteUrl?: string;
  inviteEmail?: string;
} | null;

export async function inviteOrganizationMemberAction(
  _state: InvitationActionState,
  formData: FormData,
): Promise<InvitationActionState> {
  const { account, organizationId } = await requireOrganizationAction(formData);
  const parsed = invitationSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    const result = await createOrganizationInvitation(
      account.id,
      organizationId,
      parsed.data,
    );
    revalidatePath("/dashboard/organization");
    return {
      success: result.delivered
        ? `Invitation emailed to ${parsed.data.email}.`
        : `Invitation created for ${parsed.data.email}. Email delivery is not configured, so share the one-time link below.`,
      inviteUrl: result.inviteUrl,
      inviteEmail: parsed.data.email,
    };
  } catch (error) {
    return { error: errorMessage(error) };
  }
}

export async function cancelOrganizationInvitationAction(
  formData: FormData,
): Promise<void> {
  const { account, organizationId } = await requireOrganizationAction(formData);
  try {
    await cancelOrganizationInvitation(
      account.id,
      organizationId,
      String(formData.get("invitationId") ?? ""),
    );
  } catch (error) {
    actionErrorRedirect("/dashboard/organization", error);
  }
  revalidatePath("/dashboard/organization");
  redirect("/dashboard/organization?invitation=cancelled");
}

export async function updateOrganizationMemberRoleAction(
  formData: FormData,
): Promise<void> {
  const { account, organizationId } = await requireOrganizationAction(formData);
  const parsedRole = organizationRoleSchema.safeParse(formData.get("role"));
  if (!parsedRole.success) {
    actionErrorRedirect("/dashboard/organization", new Error("Choose a valid organization role."));
  }
  try {
    await updateOrganizationMemberRole(
      account.id,
      organizationId,
      String(formData.get("memberId") ?? ""),
      parsedRole.data,
    );
  } catch (error) {
    actionErrorRedirect("/dashboard/organization", error);
  }
  revalidatePath("/dashboard/organization");
  redirect("/dashboard/organization?member=updated");
}

export async function removeOrganizationMemberAction(
  formData: FormData,
): Promise<void> {
  const { account, organizationId } = await requireOrganizationAction(formData);
  try {
    await removeOrganizationMember(
      account.id,
      organizationId,
      String(formData.get("memberId") ?? ""),
    );
  } catch (error) {
    actionErrorRedirect("/dashboard/organization", error);
  }
  revalidatePath("/dashboard/organization");
  redirect("/dashboard/organization?member=removed");
}

export async function acceptOrganizationInvitationAction(
  formData: FormData,
): Promise<void> {
  const account = await requireAccountOrThrow();
  const token = String(formData.get("token") ?? "");
  const returnTo = `/invite/${token}`;
  if (!token || token.length > 200) redirect("/dashboard");
  try {
    await acceptOrganizationInvitation(account.id, token);
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/organization");
  redirect("/dashboard/organization?joined=1");
}

