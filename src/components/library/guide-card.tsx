import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CONTENT_TYPE_LABELS } from "@/lib/cms-schemas";
import { formatEditorialDate } from "@/lib/format";
import type { ContentWithRelations } from "@/server/content";

export function GuideCard({ item }: { item: ContentWithRelations }) {
  return (
    <Link
      href={`/library/${item.slug}`}
      className="group flex h-full flex-col rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-green-600/45 hover:shadow-lift"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="navy">{CONTENT_TYPE_LABELS[item.type]}</Badge>
        {item.stateCode ? <Badge>{item.stateCode}</Badge> : null}
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-navy-900 group-hover:text-green-800">
        {item.title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-600">
        {item.summary}
      </p>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink-100 pt-3">
        <p className="text-[11px] text-ink-600">
          {item.publishedAt
            ? `Published ${formatEditorialDate(item.publishedAt)}`
            : "Published"}
          {item.lastReviewedAt
            ? ` · Reviewed ${formatEditorialDate(item.lastReviewedAt)}`
            : ""}
        </p>
        <ArrowRight className="h-4 w-4 text-green-700" aria-hidden="true" />
      </div>
    </Link>
  );
}
