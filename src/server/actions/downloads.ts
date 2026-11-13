"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  downloadInputSchema,
  firstZodError,
  formToObject,
} from "@/lib/cms-schemas";
import {
  getActor,
  safeAdminPath,
  safeLocalPath,
} from "@/server/action-utils";
import { getCurrentAccount } from "@/server/auth";
import {
  createDownload,
  deleteDownload,
  updateDownload,
} from "@/server/downloads";
import { toggleDocumentFavorite } from "@/server/documents";
import { errorMessage } from "@/server/errors";
import { uploadMedia } from "@/server/media";
import type { FormState } from "@/server/actions/types";

export async function saveDownloadAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  const upload = formData.get("file");
  const raw = formToObject(formData);
  if (upload instanceof File && upload.size > 0 && !raw.fileId) {
    raw.fileId = "__pending_upload__";
  }

  // Validate metadata before writing an upload so an invalid form cannot leave
  // an orphaned media asset behind.
  const preflight = downloadInputSchema.safeParse(raw);
  if (!preflight.success) return { error: firstZodError(preflight.error) };
  let input = preflight.data;

  try {
    if (upload instanceof File && upload.size > 0) {
      const media = await uploadMedia(actor, formData);
      input = { ...input, fileId: media.id };
      formData.set("fileId", media.id);
    }
  } catch (error) {
    return { error: errorMessage(error) };
  }

  const id = String(formData.get("id") ?? "").trim();
  try {
    if (id) await updateDownload(actor, id, input);
    else await createDownload(actor, input);
  } catch (error) {
    return { error: errorMessage(error) };
  }

  revalidatePath("/admin/templates");
  revalidatePath("/admin/downloads");
  revalidatePath("/library/downloads");
  if (id) revalidatePath(`/library/downloads/${input.slug || id}`);
  redirect(
    input.kind === "TEMPLATE"
      ? "/admin/templates?saved=1"
      : "/admin/downloads?saved=1",
  );
}

export async function deleteDownloadAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const returnTo = safeAdminPath(formData.get("returnTo"), "/admin/downloads");
  try {
    await deleteDownload(actor, String(formData.get("id") ?? ""));
  } catch (error) {
    redirect(`${returnTo}?error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/templates");
  revalidatePath("/admin/downloads");
  revalidatePath("/library/downloads");
  redirect(`${returnTo}?deleted=1`);
}

export async function toggleFavoriteAction(formData: FormData): Promise<void> {
  const user = await getCurrentAccount();
  const downloadId = String(formData.get("downloadId") ?? "").trim();
  const returnTo = safeLocalPath(formData.get("returnTo"), "/library/downloads");
  if (!user) {
    redirect(`/sign-in?next=${encodeURIComponent(returnTo)}`);
  }

  let saved = false;
  try {
    const result = await toggleDocumentFavorite(user, downloadId);
    saved = result.saved;
  } catch (error) {
    const separator = returnTo.includes("?") ? "&" : "?";
    redirect(`${returnTo}${separator}favoriteError=${encodeURIComponent(errorMessage(error))}`);
  }

  revalidatePath("/library/downloads");
  revalidatePath("/library/downloads/favorites");
  revalidatePath("/dashboard/saved-documents");
  revalidatePath("/dashboard");
  const separator = returnTo.includes("?") ? "&" : "?";
  redirect(`${returnTo}${separator}favorite=${saved ? "saved" : "removed"}`);
}
