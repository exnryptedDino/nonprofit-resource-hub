import { z } from "zod";
import { COURSE_LEVELS, slugFormSchema } from "@/lib/cms-schemas";
import { COURSE_CATEGORY_VALUES } from "@/lib/learning/constants";
import { isApprovedVideoUrl } from "@/lib/learning/video";

const idList = z.array(z.string().trim().min(1).max(64)).max(12).default([]);

export const lessonInputSchema = z.object({
  moduleId: z.string().trim().min(1, "Choose a module.").max(64),
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(160),
  slug: z.union([slugFormSchema, z.literal("")]).optional().default(""),
  summary: z.string().trim().max(600).optional().default(""),
  content: z.string().max(200_000, "Lesson content is too long.").default(""),
  readingMaterials: z
    .string()
    .max(30_000, "Reading materials are too long.")
    .default(""),
  videoUrl: z
    .string()
    .trim()
    .max(500)
    .refine(isApprovedVideoUrl, "Use an approved YouTube or Vimeo URL.")
    .optional()
    .default(""),
  estimatedMinutes: z.coerce
    .number()
    .int()
    .min(0, "Estimated time cannot be negative.")
    .max(10_000)
    .default(0),
  position: z.coerce.number().int().min(1).max(999).default(1),
  relatedArticleIds: idList,
  relatedTemplateIds: idList,
  resourceIds: idList,
});

export type LessonInput = z.infer<typeof lessonInputSchema>;

export const quizOptionInputSchema = z.object({
  text: z.string().trim().min(1, "Add option text.").max(500),
  isCorrect: z.boolean(),
});

export const quizQuestionInputSchema = z.object({
  prompt: z.string().trim().min(3, "Add a question.").max(1_000),
  explanation: z.string().trim().max(2_000).optional().default(""),
  options: z
    .array(quizOptionInputSchema)
    .min(2, "Each question needs at least two options.")
    .max(6, "Each question can have at most six options."),
});

export const quizInputSchema = z
  .object({
    title: z.string().trim().min(3).max(160).default("Knowledge check"),
    instructions: z.string().trim().max(1_000).default("Choose the best answer for each question."),
    passingScore: z.coerce.number().int().min(50).max(100).default(70),
    questions: z
      .array(quizQuestionInputSchema)
      .min(1, "Add at least one question.")
      .max(20, "Use 20 questions or fewer."),
  })
  .superRefine((value, ctx) => {
    value.questions.forEach((question, questionIndex) => {
      const correct = question.options.filter((option) => option.isCorrect).length;
      if (correct !== 1) {
        ctx.addIssue({
          code: "custom",
          path: ["questions", questionIndex, "options"],
          message: "Each question must have exactly one correct answer.",
        });
      }
    });
  });

export type QuizInput = z.infer<typeof quizInputSchema>;

export const courseCategorySchema = z.enum(COURSE_CATEGORY_VALUES);
export const courseLevelSchema = z.enum(COURSE_LEVELS);
