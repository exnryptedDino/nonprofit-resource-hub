"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  adminRoleSchema,
  firstZodError,
  formToObject,
  userInputSchema,
  userStatusSchema,
} from "@/lib/cms-schemas";
import { getActor } from "@/server/action-utils";
import {
  createUser,
  updateUserRole,
  updateUserStatus,
} from "@/server/users";
import { errorMessage } from "@/server/errors";
import type { FormState } from "@/server/actions/types";

export async function createUserAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  const parsed = userInputSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await createUser(actor, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/admin/users");
  redirect("/admin/users?created=1");
}

export async function updateRoleAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const id = String(formData.get("id") ?? "");
  const parsedRole = adminRoleSchema.safeParse(formData.get("role"));
  if (!parsedRole.success) {
    redirect(`/admin/users?error=${encodeURIComponent("Choose a valid staff role.")}`);
  }
  try {
    await updateUserRole(actor, id, parsedRole.data);
  } catch (error) {
    redirect(`/admin/users?error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function updateStatusAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const id = String(formData.get("id") ?? "");
  const parsedStatus = userStatusSchema.safeParse(formData.get("status"));
  if (!parsedStatus.success) {
    redirect(`/admin/users?error=${encodeURIComponent("Choose a valid account status.")}`);
  }
  try {
    await updateUserStatus(actor, id, parsedStatus.data);
  } catch (error) {
    redirect(`/admin/users?error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}
