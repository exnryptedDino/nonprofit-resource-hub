import Link from "next/link";
import { ArrowRight, BookOpen, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section-heading";
import {
  COURSE_CATEGORY_LABELS,
  COURSE_LEVEL_LABELS,
  type CourseLevel,
} from "@/lib/learning/constants";
import { listPublishedCourses } from "@/server/learning";

export async function LearningPreview() {
  const { items } = await listPublishedCourses({});
  const featured = items.slice(0, 3);

  return (
    <Section tone="green">
      <Container>
        <SectionHeading
          eyebrow="Learning center"
          title="Practical courses for the work in front of you"
          description="Structured lessons, readable materials, approved videos, and knowledge checks built for nonprofit founders, staff, board members, and volunteers."
          action={{ href: "/learning-center", label: "Browse all courses" }}
        />

        {featured.length === 0 ? (
          <div className="mt-10 rounded-xl border border-green-100 bg-white p-6 text-sm leading-relaxed text-ink-600 shadow-card">
            The course catalog is being prepared.{" "}
            <Link href="/library" className="font-semibold text-green-800 hover:underline">
              Browse the knowledge center
            </Link>{" "}
            in the meantime.
          </div>
        ) : (
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {featured.map((course) => (
              <Link
                key={course.id}
                href={`/learning-center/${course.slug}`}
                className="flex flex-col rounded-xl border border-green-100 bg-white p-5 shadow-card transition-colors hover:border-green-600/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-800 ring-1 ring-inset ring-green-100">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <Badge variant="green">
                    {COURSE_LEVEL_LABELS[course.level as CourseLevel] ?? course.level}
                  </Badge>
                </div>
                <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.12em] text-green-800">
                  {COURSE_CATEGORY_LABELS[course.category]}
                </p>
                <h3 className="mt-1.5 text-base font-semibold text-navy-900">
                  {course.title}
                </h3>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-600">
                  {course.description}
                </p>
                <p className="mt-4 flex items-center gap-1.5 text-[11px] font-medium text-ink-600">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  {course.lessonCount} lessons
                  {course.estimatedMinutes > 0
                    ? ` · ${course.estimatedMinutes} minutes`
                    : ""}
                </p>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          <Link
            href="/learning-center"
            className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-green-900 underline-offset-4 hover:underline"
          >
            Visit the learning center
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-green-900 underline-offset-4 hover:underline"
          >
            Read the guides available now
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </Section>
  );
}
