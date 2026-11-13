"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  firstZodError,
  formToObject,
  glossaryInputSchema,
} from "@/lib/cms-schemas";
import { getActor } from "@/server/action-utils";
import {
  createGlossaryTerm,
  deleteGlossaryTerm,
  updateGlossaryTerm,
} from "@/server/glossary";
import { errorMessage } from "@/server/errors";
import type { FormState } from "@/server/actions/types";

export async function saveGlossaryAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  const parsed = glossaryInputSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };

  const id = String(formData.get("id") ?? "").trim();
  try {
    if (id) await updateGlossaryTerm(actor, id, parsed.data);
    else await createGlossaryTerm(actor, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }

  revalidatePath("/admin/glossary");
  redirect("/admin/glossary?saved=1");
}

export async function deleteGlossaryAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  try {
    await deleteGlossaryTerm(actor, String(formData.get("id") ?? ""));
  } catch (error) {
    redirect(`/admin/glossary?error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/glossary");
  redirect("/admin/glossary?deleted=1");
}
