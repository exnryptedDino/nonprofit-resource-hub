import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  tone = "dark",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
  tone?: "dark" | "light";
  className?: string;
}) {
  const isLight = tone === "light";

  return (
    <div className={cn("flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow ? (
          <p
            className={cn(
              "mb-2.5 text-xs font-bold uppercase tracking-[0.14em]",
              isLight ? "text-green-100/80" : "text-green-800",
            )}
          >
            {eyebrow}
          </p>
        ) : null}
        <h2
          className={cn(
            "text-balance text-2xl font-semibold tracking-[-0.02em] sm:text-3xl",
            isLight ? "text-white" : "text-navy-900",
          )}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              "mt-3 text-pretty text-[15px] leading-relaxed sm:text-base",
              isLight ? "text-navy-100" : "text-ink-600",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className={cn(
            "group inline-flex shrink-0 items-center gap-1.5 rounded-md text-sm font-semibold",
            isLight ? "text-white hover:text-green-100" : "text-green-800 hover:text-green-900",
          )}
        >
          {action.label}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

export function Section({
  children,
  tone = "white",
  className,
  id,
}: {
  children: ReactNode;
  tone?: "white" | "light" | "navy" | "green";
  className?: string;
  id?: string;
}) {
  const tones = {
    white: "bg-surface",
    light: "bg-surface-50",
    navy: "bg-navy-950 text-white",
    green: "bg-green-50",
  } as const;

  return (
    <section id={id} className={cn("py-16 sm:py-20 lg:py-24", tones[tone], className)}>
      {children}
    </section>
  );
}
