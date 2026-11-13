"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ZodError } from "zod";
import {
  courseInputSchema,
  firstZodError,
  formToObject,
} from "@/lib/cms-schemas";
import { lessonInputSchema, quizInputSchema } from "@/lib/learning/schemas";
import { getActor } from "@/server/action-utils";
import {
  addCourseLesson,
  addCourseModule,
  createCourse,
  deleteCourse,
  deleteCourseLesson,
  deleteCourseModule,
  deleteCourseQuiz,
  saveCourseQuiz,
  updateCourse,
  updateCourseLesson,
  updateCourseModule,
} from "@/server/courses";
import { uploadCourseImage } from "@/server/media";
import { errorMessage } from "@/server/errors";
import type { FormState } from "@/server/actions/types";

function withNotice(path: string, key: string, value: string) {
  return `${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(value)}`;
}

export async function saveCourseAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  const parsed = courseInputSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };

  const id = String(formData.get("id") ?? "").trim();
  let savedId = id;
  const featuredImage = formData.get("featuredImage");
  let featuredImageId: string | null | undefined;
  try {
    if (featuredImage instanceof File && featuredImage.size > 0) {
      const imageData = new FormData();
      imageData.set("file", featuredImage);
      imageData.set("altText", `${parsed.data.title} course image`);
      featuredImageId = (await uploadCourseImage(actor, imageData)).id;
    }
    if (id) {
      await updateCourse(
        actor,
        id,
        parsed.data,
        featuredImageId,
        formData.get("removeFeaturedImage") === "on",
      );
    } else {
      const created = await createCourse(actor, parsed.data, featuredImageId ?? null);
      savedId = created.id;
    }
  } catch (error) {
    return { error: errorMessage(error) };
  }

  revalidatePath("/admin/courses");
  revalidatePath(`/admin/courses/${savedId}`);
  revalidatePath("/learning-center");
  revalidatePath(`/learning-center/${parsed.data.slug || ""}`);
  redirect(`/admin/courses/${savedId}?saved=1`);
}

export async function deleteCourseAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  try {
    await deleteCourse(actor, String(formData.get("id") ?? ""));
  } catch (error) {
    redirect(`/admin/courses?error=${encodeURIComponent(errorMessage(error))}`);
  }
  revalidatePath("/admin/courses");
  redirect("/admin/courses?deleted=1");
}

export async function saveModuleAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const courseId = String(formData.get("courseId") ?? "");
  try {
    const moduleId = String(formData.get("moduleId") ?? "").trim();
    if (moduleId) {
      await updateCourseModule(actor, moduleId, {
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? ""),
        position: Number(formData.get("position") ?? 0),
      });
    } else {
      await addCourseModule(
        actor,
        courseId,
        String(formData.get("title") ?? ""),
        String(formData.get("description") ?? ""),
      );
    }
  } catch (error) {
    redirect(withNotice(`/admin/courses/${courseId}`, "error", errorMessage(error)));
  }
  revalidatePath(`/admin/courses/${courseId}`);
  redirect(withNotice(`/admin/courses/${courseId}`, "saved", "Module saved."));
}

export async function deleteModuleAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const courseId = String(formData.get("courseId") ?? "");
  try {
    await deleteCourseModule(actor, String(formData.get("moduleId") ?? ""));
  } catch (error) {
    redirect(withNotice(`/admin/courses/${courseId}`, "error", errorMessage(error)));
  }
  revalidatePath(`/admin/courses/${courseId}`);
  redirect(withNotice(`/admin/courses/${courseId}`, "deleted", "Module removed."));
}

function lessonFormInput(formData: FormData) {
  return {
    ...formToObject(formData),
    relatedArticleIds: formData.getAll("relatedArticleIds").map(String),
    relatedTemplateIds: formData.getAll("relatedTemplateIds").map(String),
    resourceIds: formData.getAll("resourceIds").map(String),
  };
}

export async function saveLessonAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  const courseId = String(formData.get("courseId") ?? "");
  const lessonId = String(formData.get("lessonId") ?? "").trim();
  const parsed = lessonInputSchema.safeParse(lessonFormInput(formData));
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    if (lessonId) {
      await updateCourseLesson(actor, lessonId, courseId, parsed.data);
    } else {
      await addCourseLesson(actor, courseId, parsed.data);
    }
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath(`/admin/courses/${courseId}`);
  redirect(withNotice(`/admin/courses/${courseId}`, "saved", "Lesson saved."));
}

export async function deleteLessonAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const courseId = String(formData.get("courseId") ?? "");
  try {
    await deleteCourseLesson(actor, String(formData.get("lessonId") ?? ""));
  } catch (error) {
    redirect(withNotice(`/admin/courses/${courseId}`, "error", errorMessage(error)));
  }
  revalidatePath(`/admin/courses/${courseId}`);
  redirect(withNotice(`/admin/courses/${courseId}`, "deleted", "Lesson removed."));
}

export async function saveQuizAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await getActor();
  const courseId = String(formData.get("courseId") ?? "");
  const lessonId = String(formData.get("lessonId") ?? "");
  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("quizJson") ?? "{}"));
  } catch {
    return { error: "The quiz editor could not read its question data. Reload and try again." };
  }
  let parsed: ReturnType<typeof quizInputSchema.safeParse>;
  try {
    parsed = quizInputSchema.safeParse(raw);
  } catch (error) {
    if (error instanceof ZodError) return { error: firstZodError(error) };
    return { error: "Check the quiz questions and try again." };
  }
  if (!parsed.success) return { error: firstZodError(parsed.error) };
  try {
    await saveCourseQuiz(actor, courseId, lessonId, parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath(`/learning-center`);
  redirect(withNotice(`/admin/courses/${courseId}`, "saved", "Knowledge check saved."));
}

export async function deleteQuizAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const courseId = String(formData.get("courseId") ?? "");
  const lessonId = String(formData.get("lessonId") ?? "");
  try {
    await deleteCourseQuiz(actor, courseId, lessonId);
  } catch (error) {
    redirect(withNotice(`/admin/courses/${courseId}`, "error", errorMessage(error)));
  }
  revalidatePath(`/admin/courses/${courseId}`);
  redirect(withNotice(`/admin/courses/${courseId}`, "deleted", "Knowledge check removed."));
}
