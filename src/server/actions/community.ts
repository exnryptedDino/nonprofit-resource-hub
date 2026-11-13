"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ZodError } from "zod";
import { firstZodError, formToObject } from "@/lib/cms-schemas";
import {
  COMMUNITY_CATEGORY_LABELS,
  REACTION_OPTIONS,
} from "@/lib/community/constants";
import {
  communityDiscussionSchema,
  communityModerationSchema,
  communityReplySchema,
  communityReportSchema,
} from "@/lib/community/schemas";
import { getCurrentAccount, getCurrentUser } from "@/server/auth";
import { safeLocalPath } from "@/server/action-utils";
import { errorMessage } from "@/server/errors";
import type { FormState } from "@/server/actions/types";
import {
  createCommunityReport,
  createDiscussion,
  createReply,
  removeDiscussion,
  removeReply,
  restoreDiscussion,
  restoreReply,
  reviewCommunityReport,
  setCommunityUserStatus,
  toggleCategoryFollow,
  toggleDiscussionFollow,
  toggleDiscussionReaction,
  toggleDiscussionSave,
  toggleReplyReaction,
  updateDiscussion,
  updateReply,
} from "@/server/community";
import type {
  CommunityCategory,
  CommunityReactionType,
  CommunityReportStatus,
  UserStatus,
} from "@prisma/client";

async function requireAccountOrThrow() {
  const account = await getCurrentAccount();
  if (!account) redirect("/sign-in?next=/community");
  return account;
}

async function requireModeratorOrThrow() {
  const actor = await getCurrentUser();
  if (!actor) redirect("/sign-in?next=/admin/community");
  return actor;
}

function notice(path: string, key: string, value: string) {
  return `${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(value)}`;
}

function communityErrorRedirect(path: string, error: unknown): never {
  redirect(notice(path, "error", errorMessage(error)));
}

export async function createDiscussionAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const parsed = communityDiscussionSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  let slug: string;
  try {
    const discussion = await createDiscussion(account.id, parsed.data);
    slug = discussion.slug;
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/community");
  revalidatePath("/community/discussions");
  redirect(`/community/discussions/${slug}?created=1`);
}

export async function updateDiscussionAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const id = String(formData.get("id") ?? "").trim();
  const parsed = communityDiscussionSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  let updatedSlug: string;
  try {
    const updated = await updateDiscussion(account.id, id, parsed.data);
    updatedSlug = updated.slug;
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/community");
  revalidatePath(`/community/discussions/${updatedSlug}`);
  redirect(`/community/discussions/${updatedSlug}?updated=1`);
}

export async function createReplyAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const discussionId = String(formData.get("discussionId") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const parsed = communityReplySchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await createReply(account.id, discussionId, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath(`/community/discussions/${slug}`);
  revalidatePath("/community/discussions");
  redirect(`/community/discussions/${slug}?replied=1`);
}

export async function updateReplyAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const replyId = String(formData.get("replyId") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const parsed = communityReplySchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await updateReply(account.id, replyId, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath(`/community/discussions/${slug}`);
  redirect(`/community/discussions/${slug}?updated=1`);
}

export async function toggleReactionAction(formData: FormData): Promise<void> {
  const account = await requireAccountOrThrow();
  const returnTo = safeLocalPath(formData.get("returnTo"), "/community");
  const isReply = formData.get("targetType") === "reply";
  const id = String(formData.get("id") ?? "").trim();
  const type = String(formData.get("type") ?? "");
  if (!REACTION_OPTIONS.some((option) => option.value === type)) {
    communityErrorRedirect(returnTo, new Error("Choose a valid reaction."));
  }
  try {
    if (isReply) {
      await toggleReplyReaction(account.id, id, type as CommunityReactionType);
    } else {
      await toggleDiscussionReaction(account.id, id, type as CommunityReactionType);
    }
  } catch (error) {
    communityErrorRedirect(returnTo, error);
  }
  revalidatePath(returnTo);
  redirect(returnTo);
}

export async function toggleFollowAction(formData: FormData): Promise<void> {
  const account = await requireAccountOrThrow();
  const returnTo = safeLocalPath(formData.get("returnTo"), "/community/discussions");
  try {
    if (formData.get("targetType") === "category") {
      const category = String(formData.get("category") ?? "");
      if (!(category in COMMUNITY_CATEGORY_LABELS)) {
        throw new Error("Choose a valid community category.");
      }
      await toggleCategoryFollow(account.id, category as CommunityCategory);
    } else {
      await toggleDiscussionFollow(
        account.id,
        String(formData.get("id") ?? "").trim(),
      );
    }
  } catch (error) {
    communityErrorRedirect(returnTo, error);
  }
  revalidatePath(returnTo);
  revalidatePath("/dashboard/community");
  redirect(returnTo);
}

export async function toggleSaveAction(formData: FormData): Promise<void> {
  const account = await requireAccountOrThrow();
  const returnTo = safeLocalPath(formData.get("returnTo"), "/community");
  try {
    await toggleDiscussionSave(account.id, String(formData.get("id") ?? "").trim());
  } catch (error) {
    communityErrorRedirect(returnTo, error);
  }
  revalidatePath(returnTo);
  revalidatePath("/dashboard/community");
  redirect(returnTo);
}

export async function reportContentAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const type = String(formData.get("targetType") ?? "");
  const id = String(formData.get("targetId") ?? "").trim();
  if (type !== "discussion" && type !== "reply") {
    return { error: "Choose the content you want to report." };
  }
  const parsed = communityReportSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await createCommunityReport(account.id, { type, id }, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  return {
    success:
      "Report submitted to community moderators. Reporting does not guarantee removal.",
  };
}

export async function reviewCommunityReportAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireModeratorOrThrow();
  const id = String(formData.get("id") ?? "").trim();
  const status = String(formData.get("status") ?? "") as CommunityReportStatus;
  if (status !== "REVIEWED" && status !== "DISMISSED") {
    return { error: "Choose Reviewed or Dismissed." };
  }
  const note = String(formData.get("note") ?? "").trim();
  if (note.length < 3) return { error: "Add a short decision note." };
  try {
    await reviewCommunityReport(actor, id, status, note);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/admin/community");
  return { success: "Report decision recorded." };
}

export async function removeCommunityContentAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireModeratorOrThrow();
  const type = String(formData.get("targetType") ?? "");
  const id = String(formData.get("id") ?? "").trim();
  let input;
  try {
    input = communityModerationSchema.parse(formToObject(formData));
  } catch (error) {
    if (error instanceof ZodError) return { error: firstZodError(error) };
    return { error: "Check the moderation form and try again." };
  }
  try {
    if (type === "discussion") {
      await removeDiscussion(actor, id, input);
    } else if (type === "reply") {
      await removeReply(actor, id, input);
    } else {
      return { error: "Choose discussion or reply." };
    }
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/admin/community");
  revalidatePath("/community");
  return { success: "Content removed. The record and moderation history are retained." };
}

export async function restoreCommunityContentAction(formData: FormData): Promise<void> {
  const actor = await requireModeratorOrThrow();
  const type = String(formData.get("targetType") ?? "");
  const id = String(formData.get("id") ?? "").trim();
  try {
    if (type === "discussion") await restoreDiscussion(actor, id);
    else if (type === "reply") await restoreReply(actor, id);
    else throw new Error("Choose discussion or reply.");
  } catch (error) {
    communityErrorRedirect("/admin/community", error);
  }
  revalidatePath("/admin/community");
  revalidatePath("/community");
  redirect("/admin/community?restored=1");
}

export async function setMemberStatusAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireModeratorOrThrow();
  const userId = String(formData.get("userId") ?? "").trim();
  const status = String(formData.get("status") ?? "") as UserStatus;
  if (status !== "SUSPENDED" && status !== "ACTIVE") {
    return { error: "Choose suspend or reactivate." };
  }
  const note = String(formData.get("note") ?? "").trim();
  if (note.length < 5) return { error: "Record a reason for the account decision." };
  try {
    await setCommunityUserStatus(actor, userId, status, note);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/admin/community");
  return {
    success:
      status === "SUSPENDED"
        ? "Account suspended and sessions ended."
        : "Account reactivated.",
  };
}

