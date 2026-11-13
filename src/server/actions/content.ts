"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  contentInputSchema,
  firstZodError,
  formToObject,
} from "@/lib/cms-schemas";
import { getActor, safeAdminPath } from "@/server/action-utils";
import {
  bulkPublish,
  createContent,
  deleteContent,
  restoreRevision,
  updateContent,
} from "@/server/content";
import { errorMessage } from "@/server/errors";
import type { FormState } from "@/server/actions/types";

function revalidateContent(): void {
  revalidatePath("/admin");
  revalidatePath("/library");
}

export async function saveContentAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  const parsed = contentInputSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { error: firstZodError(parsed.error) };
  }

  const id = String(formData.get("id") ?? "").trim();
  let contentId = id;

  try {
    if (id) {
      await updateContent(actor, id, parsed.data);
    } else {
      const created = await createContent(actor, parsed.data);
      contentId = created.id;
    }
  } catch (error) {
    return { error: errorMessage(error) };
  }

  revalidateContent();
  redirect(`/admin/content/${contentId}?saved=1`);
}

export async function deleteContentAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const id = String(formData.get("id") ?? "");
  const returnTo = safeAdminPath(formData.get("returnTo"), "/admin");

  try {
    await deleteContent(actor, id);
  } catch (error) {
    redirect(`${returnTo}?error=${encodeURIComponent(errorMessage(error))}`);
  }

  revalidateContent();
  redirect(`${returnTo}?deleted=1`);
}

export async function bulkPublishAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const returnTo = safeAdminPath(formData.get("returnTo"), "/admin");
  const ids = formData
    .getAll("ids")
    .filter((value): value is string => typeof value === "string");

  if (ids.length === 0) {
    redirect(`${returnTo}?error=${encodeURIComponent("Select at least one item to publish.")}`);
  }

  try {
    const result = await bulkPublish(actor, ids);
    revalidateContent();
    redirect(
      `${returnTo}?bulk=${result.published}&skipped=${result.skipped}`,
    );
  } catch (error) {
    redirect(`${returnTo}?error=${encodeURIComponent(errorMessage(error))}`);
  }
}

export async function restoreRevisionAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const contentId = String(formData.get("contentId") ?? "");
  const revisionId = String(formData.get("revisionId") ?? "");
  const version = String(formData.get("version") ?? "");

  try {
    await restoreRevision(actor, contentId, revisionId);
  } catch (error) {
    redirect(
      `/admin/content/${contentId}/history?error=${encodeURIComponent(errorMessage(error))}`,
    );
  }

  revalidateContent();
  redirect(`/admin/content/${contentId}/history?restored=${encodeURIComponent(version)}`);
}
