import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Notice } from "@/components/admin/notice";
import {
  QuizEditor,
  type QuizEditorInitial,
} from "@/components/admin/quiz-editor";
import { can } from "@/lib/permissions";
import { deleteQuizAction } from "@/server/actions/courses";
import { requireAdmin } from "@/server/auth";
import { getLessonForAdmin } from "@/server/courses";
import { NotFoundError } from "@/server/errors";

export const metadata = { title: "Course knowledge check" };

export default async function CourseQuizPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; lessonId: string }>;
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  if (!can(user.role, "courses.manage")) redirect("/admin");
  const { id: courseId, lessonId } = await params;
  let lesson;
  try {
    lesson = await getLessonForAdmin(courseId, lessonId);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
  const sp = await searchParams;
  const initial: QuizEditorInitial = lesson.quiz
    ? {
        title: lesson.quiz.title,
        instructions: lesson.quiz.instructions,
        passingScore: lesson.quiz.passingScore,
        questions: lesson.quiz.questions.map((question) => ({
          prompt: question.prompt,
          explanation: question.explanation ?? "",
          options: question.options.map((option) => ({
            text: option.text,
            isCorrect: option.isCorrect,
          })),
        })),
      }
    : {
        title: "Knowledge check",
        instructions: "Choose the best answer for each question.",
        passingScore: 70,
        questions: [],
      };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Knowledge check"
        title={lesson.title}
        description="One optional knowledge check per lesson. Learners must answer every question; passing is required before a completion certificate is issued."
        actions={
          <Link
            href={`/admin/courses/${courseId}/lessons/${lessonId}`}
            className="text-xs font-semibold text-green-800 hover:underline"
          >
            Back to lesson
          </Link>
        }
      />
      <Notice
        error={sp.error}
        success={sp.saved ? "Knowledge check saved." : sp.deleted ? "Knowledge check removed." : undefined}
      />

      <QuizEditor
        courseId={courseId}
        lessonId={lessonId}
        initial={initial}
        hasExistingQuiz={Boolean(lesson.quiz)}
      />

      {lesson.quiz ? (
        <div className="mt-6 max-w-4xl rounded-xl border border-red-200 bg-red-50/50 p-5">
          <h2 className="text-sm font-semibold text-navy-900">
            Remove this knowledge check
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-600">
            This removes the questions and all quiz attempts. Earned course
            completion certificates remain.
          </p>
          <form action={deleteQuizAction} className="mt-3">
            <input type="hidden" name="courseId" value={courseId} />
            <input type="hidden" name="lessonId" value={lessonId} />
            <ConfirmSubmit message="Remove this knowledge check and its attempts?">
              Remove knowledge check
            </ConfirmSubmit>
          </form>
        </div>
      ) : null}
    </div>
  );
}
