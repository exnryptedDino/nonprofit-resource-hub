"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/server/auth";
import {
  enrollInCourse,
  setLessonComplete,
  submitQuizAttempt,
} from "@/server/learning";
import { errorMessage } from "@/server/errors";

function safeLearningPath(value: string, fallback: string) {
  return value.startsWith("/learning-center/") && !value.includes("..")
    ? value
    : fallback;
}

function withQuery(path: string, key: string, value: string) {
  return `${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(value)}`;
}

function accountOrSignIn(returnTo: string) {
  return getCurrentAccount().then((account) => {
    if (!account) {
      redirect(`/sign-in?next=${encodeURIComponent(returnTo)}`);
    }
    return account;
  });
}

export async function enrollAction(formData: FormData): Promise<void> {
  const slug = String(formData.get("courseSlug") ?? "").trim();
  const returnTo = safeLearningPath(
    String(formData.get("returnTo") ?? ""),
    `/learning-center/${slug}`,
  );
  const account = await accountOrSignIn(returnTo);
  let enrolledSlug: string;
  try {
    const result = await enrollInCourse(account.id, slug);
    enrolledSlug = result.course.slug;
  } catch (error) {
    redirect(withQuery(returnTo, "error", errorMessage(error)));
  }
  revalidatePath(`/learning-center/${enrolledSlug}`);
  revalidatePath("/dashboard/learning");
  redirect(withQuery(`/learning-center/${enrolledSlug}`, "enrolled", "1"));
}

export async function toggleLessonCompleteAction(formData: FormData): Promise<void> {
  const lessonId = String(formData.get("lessonId") ?? "").trim();
  const complete = formData.get("completed") === "true";
  const returnTo = safeLearningPath(
    String(formData.get("returnTo") ?? ""),
    "/dashboard/learning",
  );
  const account = await accountOrSignIn(returnTo);
  let certificateId: string | null = null;
  try {
    const result = await setLessonComplete(account.id, lessonId, complete);
    certificateId = result.certificateId;
  } catch (error) {
    redirect(withQuery(returnTo, "error", errorMessage(error)));
  }
  revalidatePath(returnTo);
  revalidatePath("/dashboard/learning");
  const query = certificateId
    ? `?completed=1&certificate=${encodeURIComponent(certificateId)}`
    : complete
      ? "?completed=1"
      : "?reopened=1";
  redirect(`${returnTo}${query}`);
}

export async function submitQuizAction(formData: FormData): Promise<void> {
  const quizId = String(formData.get("quizId") ?? "").trim();
  const courseSlug = String(formData.get("courseSlug") ?? "").trim();
  const lessonSlug = String(formData.get("lessonSlug") ?? "").trim();
  const returnTo = safeLearningPath(
    String(formData.get("returnTo") ?? ""),
    `/learning-center/${courseSlug}/lessons/${lessonSlug}`,
  );
  const account = await accountOrSignIn(returnTo);
  const answers: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("answer-") && typeof value === "string") {
      answers[key.slice("answer-".length)] = value;
    }
  }

  let result: Awaited<ReturnType<typeof submitQuizAttempt>>;
  try {
    result = await submitQuizAttempt(account.id, quizId, answers);
  } catch (error) {
    redirect(withQuery(returnTo, "error", errorMessage(error)));
  }
  revalidatePath(returnTo);
  revalidatePath("/dashboard/learning");
  const query = new URLSearchParams({
    quiz: result.passed ? "passed" : "retry",
    score: String(result.score),
  });
  if (result.certificateId) query.set("certificate", result.certificateId);
  redirect(`${returnTo}?${query.toString()}`);
}
