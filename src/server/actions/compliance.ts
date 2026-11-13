"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { complianceDeadlineSchema } from "@/lib/compliance/schemas";
import { firstZodError, formToObject } from "@/lib/cms-schemas";
import { safeLocalPath } from "@/server/action-utils";
import { getCurrentAccount } from "@/server/auth";
import {
  createComplianceDeadline,
  deleteComplianceDeadline,
  toggleComplianceDeadline,
  updateComplianceDeadline,
} from "@/server/compliance";
import { errorMessage } from "@/server/errors";
import type { FormState } from "@/server/actions/types";

async function requireAccountOrThrow() {
  const account = await getCurrentAccount();
  if (!account) redirect("/sign-in?next=/dashboard/compliance");
  return account;
}

function complianceReturnTo(value: FormDataEntryValue | null): string {
  const path = safeLocalPath(value, "/dashboard/compliance");
  return path.startsWith("/dashboard/compliance")
    ? path
    : "/dashboard/compliance";
}

function withMessage(path: string, key: string): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}${key}=1`;
}

function withError(path: string, error: unknown): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}error=${encodeURIComponent(errorMessage(error))}`;
}

export async function createComplianceDeadlineAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const organizationId = String(formData.get("organizationId") ?? "").trim();
  if (!organizationId) return { error: "Choose an organization." };
  const parsed = complianceDeadlineSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  const returnTo = complianceReturnTo(formData.get("returnTo"));
  try {
    await createComplianceDeadline(account.id, organizationId, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/compliance");
  redirect(withMessage(returnTo, "created"));
}

export async function updateComplianceDeadlineAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireAccountOrThrow();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return { error: "The deadline is missing." };
  const parsed = complianceDeadlineSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  const returnTo = complianceReturnTo(formData.get("returnTo"));
  try {
    await updateComplianceDeadline(account.id, id, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/compliance");
  revalidatePath(`/dashboard/compliance/${id}`);
  redirect(withMessage(returnTo, "updated"));
}

export async function toggleComplianceDeadlineAction(
  formData: FormData,
): Promise<void> {
  const account = await requireAccountOrThrow();
  const returnTo = complianceReturnTo(formData.get("returnTo"));
  try {
    await toggleComplianceDeadline(
      account.id,
      String(formData.get("id") ?? ""),
    );
  } catch (error) {
    redirect(withError(returnTo, error));
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/compliance");
  redirect(withMessage(returnTo, "updated"));
}

export async function deleteComplianceDeadlineAction(
  formData: FormData,
): Promise<void> {
  const account = await requireAccountOrThrow();
  const returnTo = complianceReturnTo(formData.get("returnTo"));
  try {
    await deleteComplianceDeadline(
      account.id,
      String(formData.get("id") ?? ""),
    );
  } catch (error) {
    redirect(withError(returnTo, error));
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/compliance");
  redirect(withMessage("/dashboard/compliance", "deleted"));
}
