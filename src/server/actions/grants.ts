"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { firstZodError, formToObject } from "@/lib/cms-schemas";
import {
  grantApplicationSchema,
  grantFlagSchema,
  grantFormToObject,
  grantIdSchema,
  grantInputSchema,
} from "@/lib/funding/schemas";
import { getCurrentAccount } from "@/server/auth";
import { getActor, safeAdminPath, safeLocalPath } from "@/server/action-utils";
import { errorMessage } from "@/server/errors";
import type { FormState } from "@/server/actions/types";
import {
  clearGrantFlag,
  createGrant,
  flagGrant,
  setGrantArchived,
  setGrantVerified,
  toggleGrantShortlist,
  toggleSavedGrant,
  updateGrant,
  upsertGrantApplication,
} from "@/server/grants";

function safeFundingPath(
  value: FormDataEntryValue | null | undefined,
  fallback = "/funding",
): string {
  const path = safeLocalPath(value, fallback);
  if (
    path === "/funding" ||
    path.startsWith("/funding/") ||
    path === "/dashboard/grants" ||
    path.startsWith("/dashboard/grants?") ||
    path.startsWith("/dashboard/grants#")
  ) {
    return path;
  }
  return fallback;
}

function appendNotice(path: string, key: string): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}${key}=1`;
}

function actionErrorRedirect(path: string, error: unknown): never {
  redirect(
    `${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(errorMessage(error))}`,
  );
}

function revalidateFunding(slug?: string | null) {
  revalidatePath("/funding");
  revalidatePath("/dashboard/grants");
  if (slug && /^[a-z0-9-]+$/.test(slug)) {
    revalidatePath(`/funding/opportunity/${slug}`);
  }
  revalidatePath("/admin/grants");
  revalidatePath("/sitemap.xml");
}

async function requireAccountForGrant(returnTo: string) {
  const account = await getCurrentAccount();
  if (!account) {
    redirect(`/sign-in?next=${encodeURIComponent(returnTo)}`);
  }
  return account;
}

export async function toggleGrantSaveAction(formData: FormData) {
  const returnTo = safeFundingPath(formData.get("returnTo"));
  const account = await requireAccountForGrant(returnTo);
  const grantId = grantIdSchema.safeParse(formData.get("grantId"));
  if (!grantId.success) actionErrorRedirect(returnTo, new Error("Grant is missing."));
  const slug = formData.get("slug");

  try {
    await toggleSavedGrant(account.id, grantId.data);
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }

  revalidateFunding(typeof slug === "string" ? slug : null);
  redirect(appendNotice(returnTo, "saved"));
}

export async function toggleGrantShortlistAction(formData: FormData) {
  const returnTo = safeFundingPath(formData.get("returnTo"));
  const account = await requireAccountForGrant(returnTo);
  const grantId = grantIdSchema.safeParse(formData.get("grantId"));
  if (!grantId.success) actionErrorRedirect(returnTo, new Error("Grant is missing."));
  const slug = formData.get("slug");

  try {
    await toggleGrantShortlist(account.id, grantId.data);
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }

  revalidateFunding(typeof slug === "string" ? slug : null);
  redirect(appendNotice(returnTo, "saved"));
}

export async function updateGrantApplicationAction(formData: FormData) {
  const returnTo = safeFundingPath(formData.get("returnTo"));
  const account = await requireAccountForGrant(returnTo);
  const grantId = grantIdSchema.safeParse(formData.get("grantId"));
  if (!grantId.success) actionErrorRedirect(returnTo, new Error("Grant is missing."));

  const parsed = grantApplicationSchema.safeParse(formToObject(formData));
  if (!parsed.success) actionErrorRedirect(returnTo, new Error(firstZodError(parsed.error)));
  const slug = formData.get("slug");

  try {
    await upsertGrantApplication(account.id, grantId.data, parsed.data);
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }

  revalidateFunding(typeof slug === "string" ? slug : null);
  redirect(appendNotice(returnTo, "tracked"));
}

export async function createGrantAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  const parsed = grantInputSchema.safeParse(grantFormToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };

  let grantId: string;
  let slug: string;
  try {
    const grant = await createGrant(actor, parsed.data);
    grantId = grant.id;
    slug = grant.slug;
  } catch (error) {
    return { error: errorMessage(error) };
  }

  revalidateFunding(slug);
  redirect(`/admin/grants/${grantId}?saved=1`);
}

export async function updateGrantAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  const grantId = grantIdSchema.safeParse(formData.get("grantId"));
  if (!grantId.success) return { error: "Grant is missing." };
  const parsed = grantInputSchema.safeParse(grantFormToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };

  let slug: string;
  try {
    const grant = await updateGrant(actor, grantId.data, parsed.data);
    slug = grant.slug;
  } catch (error) {
    return { error: errorMessage(error) };
  }

  revalidateFunding(slug);
  redirect(`/admin/grants/${grantId.data}?saved=1`);
}

export async function verifyGrantAction(formData: FormData) {
  const actor = await getActor();
  const grantId = grantIdSchema.safeParse(formData.get("grantId"));
  const returnTo = safeAdminPath(formData.get("returnTo"), "/admin/grants");
  if (!grantId.success) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=Grant%20is%20missing.`);
  }
  const verified = formData.get("verified") === "true";

  try {
    await setGrantVerified(actor, grantId.data, verified);
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }

  revalidateFunding();
  redirect(appendNotice(returnTo, "saved"));
}

export async function archiveGrantAction(formData: FormData) {
  const actor = await getActor();
  const grantId = grantIdSchema.safeParse(formData.get("grantId"));
  const returnTo = safeAdminPath(formData.get("returnTo"), "/admin/grants");
  if (!grantId.success) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=Grant%20is%20missing.`);
  }
  const archived = formData.get("archived") === "true";

  try {
    await setGrantArchived(actor, grantId.data, archived);
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }

  revalidateFunding();
  redirect(appendNotice(returnTo, "saved"));
}

export async function flagGrantAction(formData: FormData) {
  const actor = await getActor();
  const grantId = grantIdSchema.safeParse(formData.get("grantId"));
  const returnTo = safeAdminPath(formData.get("returnTo"), "/admin/grants");
  if (!grantId.success) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=Grant%20is%20missing.`);
  }
  const parsed = grantFlagSchema.safeParse({
    note: formData.get("note") ?? "",
  });
  if (!parsed.success) {
    redirect(
      `${returnTo}${returnTo.includes("?") ? "&" : "?"}error=${encodeURIComponent(firstZodError(parsed.error))}`,
    );
  }

  try {
    await flagGrant(actor, grantId.data, parsed.data.note);
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }

  revalidateFunding();
  redirect(appendNotice(returnTo, "saved"));
}

export async function clearGrantFlagAction(formData: FormData) {
  const actor = await getActor();
  const grantId = grantIdSchema.safeParse(formData.get("grantId"));
  const returnTo = safeAdminPath(formData.get("returnTo"), "/admin/grants");
  if (!grantId.success) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=Grant%20is%20missing.`);
  }

  try {
    await clearGrantFlag(actor, grantId.data);
  } catch (error) {
    actionErrorRedirect(returnTo, error);
  }

  revalidateFunding();
  redirect(appendNotice(returnTo, "saved"));
}
