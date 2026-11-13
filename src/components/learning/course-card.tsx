import Image from "next/image";
import Link from "next/link";
import { BookOpen, Clock3, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  COURSE_CATEGORY_LABELS,
  COURSE_LEVEL_LABELS,
  type CourseLevel,
} from "@/lib/learning/constants";
import type { CourseCategory } from "@prisma/client";

export type CourseCardData = {
  title: string;
  slug: string;
  description: string;
  level: string;
  category: CourseCategory;
  estimatedMinutes: number;
  lessonCount: number;
  featuredImage?: { id: string; altText: string | null; filename: string } | null;
};

export function CourseCard({ course }: { course: CourseCardData }) {
  const level =
    COURSE_LEVEL_LABELS[course.level as CourseLevel] ?? course.level;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card transition-colors hover:border-green-600/40">
      <div className="relative aspect-[16/7] overflow-hidden bg-navy-950">
        {course.featuredImage ? (
          <Image
            src={`/api/public/media/${course.featuredImage.id}`}
            alt={course.featuredImage.altText ?? course.featuredImage.filename}
            width={960}
            height={420}
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#0B2545_0%,#123A63_60%,#27573F_100%)]">
            <BookOpen className="h-9 w-9 text-white/80" aria-hidden="true" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/80 to-transparent px-4 pb-3 pt-8">
          <Badge className="border-white/20 bg-white/95 text-navy-900">
            {COURSE_CATEGORY_LABELS[course.category]}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-600">
          <span>{level}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            {course.lessonCount} {course.lessonCount === 1 ? "lesson" : "lessons"}
          </span>
          {course.estimatedMinutes > 0 ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                {course.estimatedMinutes} min
              </span>
            </>
          ) : null}
        </div>
        <h3 className="mt-2 text-lg font-semibold leading-snug text-navy-900">
          <Link
            href={`/learning-center/${course.slug}`}
            className="hover:text-green-800 hover:underline"
          >
            {course.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-600">
          {course.description}
        </p>
        <Link
          href={`/learning-center/${course.slug}`}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
        >
          View course
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
