import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "navy" | "green" | "neutral" | "warning" | "light";

const variants: Record<Variant, string> = {
  navy: "bg-navy-50 text-navy-800 ring-navy-100",
  green: "bg-green-50 text-green-800 ring-green-100",
  neutral: "bg-surface-50 text-ink-600 ring-ink-200",
  warning: "bg-amber-50 text-warning ring-amber-200",
  light: "bg-white/10 text-white ring-white/20",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
