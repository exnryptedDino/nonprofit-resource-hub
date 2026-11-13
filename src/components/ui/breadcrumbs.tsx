import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({
  items,
  tone = "light",
  className,
}: {
  items: Crumb[];
  tone?: "light" | "dark";
  className?: string;
}) {
  const isLight = tone === "light";

  return (
    <nav aria-label="Breadcrumb" className={cn("text-xs sm:text-[13px]", className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className={cn(
                    "rounded-sm underline-offset-4 hover:underline",
                    isLight ? "text-navy-100 " : "text-ink-600",
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLight ? "font-medium text-navy-100" : "font-medium text-ink-700"}
                >
                  {item.label}
                </span>
              )}
              {!isLast ? (
                <ChevronRight
                  className={cn("h-3.5 w-3.5", isLight ? "text-navy-100/50" : "text-ink-300")}
                  aria-hidden="true"
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
