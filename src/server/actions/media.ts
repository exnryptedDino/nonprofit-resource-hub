"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActor } from "@/server/action-utils";
import { deleteMedia, uploadMedia } from "@/server/media";
import { errorMessage } from "@/server/errors";
import type { FormState } from "@/server/actions/types";

export async function uploadMediaAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  try {
    await uploadMedia(actor, formData);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/admin/media");
  redirect("/admin/media?uploaded=1");
}

export async function deleteMediaAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  try {
    await deleteMedia(actor, String(formData.get("id") ?? ""));
  } catch (error) {
    redirect(`/admin/media?error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/media");
  redirect("/admin/media?deleted=1");
}
