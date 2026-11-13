"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  categoryInputSchema,
  firstZodError,
  formToObject,
  tagInputSchema,
} from "@/lib/cms-schemas";
import { getActor } from "@/server/action-utils";
import {
  createCategory,
  createTag,
  deleteCategory,
  deleteTag,
  updateCategory,
  updateTag,
} from "@/server/taxonomy";
import { errorMessage } from "@/server/errors";
import type { FormState } from "@/server/actions/types";

export async function createCategoryAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  const parsed = categoryInputSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await createCategory(actor, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/admin/categories");
  redirect("/admin/categories?saved=1");
}

export async function updateCategoryAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const id = String(formData.get("id") ?? "");
  const parsed = categoryInputSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    redirect(`/admin/categories?error=${encodeURIComponent(firstZodError(parsed.error))}`);
  }
  try {
    await updateCategory(actor, id, parsed.data);
  } catch (error) {
    redirect(`/admin/categories?error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/categories");
  redirect("/admin/categories?saved=1");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  try {
    await deleteCategory(actor, String(formData.get("id") ?? ""));
  } catch (error) {
    redirect(`/admin/categories?error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/categories");
  redirect("/admin/categories?deleted=1");
}

export async function createTagAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  const parsed = tagInputSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await createTag(actor, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/admin/tags");
  redirect("/admin/tags?saved=1");
}

export async function updateTagAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const id = String(formData.get("id") ?? "");
  const parsed = tagInputSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    redirect(`/admin/tags?error=${encodeURIComponent(firstZodError(parsed.error))}`);
  }
  try {
    await updateTag(actor, id, parsed.data);
  } catch (error) {
    redirect(`/admin/tags?error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/tags");
  redirect("/admin/tags?saved=1");
}

export async function deleteTagAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  try {
    await deleteTag(actor, String(formData.get("id") ?? ""));
  } catch (error) {
    redirect(`/admin/tags?error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/tags");
  redirect("/admin/tags?deleted=1");
}
