"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ZodError } from "zod";
import { firstZodError } from "@/lib/cms-schemas";
import { getCurrentAccount } from "@/server/auth";
import { errorMessage } from "@/server/errors";
import type { FormState } from "@/server/actions/types";
import {
  parseDirectoryForm,
  saveDirectoryProfile,
} from "@/server/directory";

export async function saveDirectoryProfileAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await getCurrentAccount();
  if (!account) redirect("/sign-in?next=/dashboard/directory");

  const organizationId = String(formData.get("organizationId") ?? "").trim();
  if (!organizationId) return { error: "Choose an organization." };

  let input;
  try {
    input = parseDirectoryForm(formData);
  } catch (error) {
    if (error instanceof ZodError) return { error: firstZodError(error) };
    return { error: "Check the directory fields and try again." };
  }

  const logo = formData.get("logo");
  try {
    const result = await saveDirectoryProfile(
      account.id,
      organizationId,
      input,
      logo instanceof File ? logo : null,
    );
    revalidatePath("/dashboard/directory");
    revalidatePath("/directory");
    revalidatePath(`/directory/${result.slug}`);
    return {
      success: result.published
        ? "Directory profile published. Only the public fields below are visible."
        : "Directory draft saved. It is not visible publicly until you publish it.",
    };
  } catch (error) {
    return { error: errorMessage(error) };
  }
}

