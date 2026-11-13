"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  reportStatusSchema,
  userStatusSchema,
} from "@/lib/cms-schemas";
import { getActor, safeAdminPath } from "@/server/action-utils";
import {
  reviewAccountReport,
  updatePublicAccountStatus,
} from "@/server/public-accounts";
import { errorMessage } from "@/server/errors";

export async function updatePublicAccountStatusAction(
  formData: FormData,
): Promise<void> {
  const actor = await getActor();
  const returnTo = safeAdminPath(formData.get("returnTo"), "/admin/members");
  const parsedStatus = userStatusSchema.safeParse(formData.get("status"));
  if (!parsedStatus.success) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=${encodeURIComponent("Choose a valid account status.")}`);
  }
  try {
    await updatePublicAccountStatus(
      actor,
      String(formData.get("id") ?? ""),
      parsedStatus.data,
    );
  } catch (error) {
    redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/members");
  revalidatePath("/admin");
  redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}saved=1`);
}

export async function reviewAccountReportAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const parsedStatus = reportStatusSchema.safeParse(formData.get("status"));
  if (!parsedStatus.success) {
    redirect(`/admin/reports?error=${encodeURIComponent("Choose a valid report status.")}`);
  }
  try {
    await reviewAccountReport(
      actor,
      String(formData.get("id") ?? ""),
      parsedStatus.data,
      String(formData.get("resolutionNote") ?? ""),
    );
  } catch (error) {
    redirect(`/admin/reports?error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/reports");
  revalidatePath("/admin");
  redirect("/admin/reports?saved=1");
}
