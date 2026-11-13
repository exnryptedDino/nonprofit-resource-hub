import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  const isLight = tone === "light";

  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5 rounded-lg", className)}
      aria-label="Nonprofit Resource Hub — home"
    >
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] transition-colors",
          isLight ? "bg-white/10 ring-1 ring-inset ring-white/20" : "bg-navy-900",
        )}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="7.5" fill="none" stroke="white" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="2.75" fill="#3d8562" />
          <path
            d="M12 4.5v2.6M12 16.9v2.6M4.5 12h2.6M16.9 12h2.6"
            stroke="white"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span
        className={cn(
          "text-[13px] font-semibold leading-[1.15] tracking-tight",
          isLight ? "text-white" : "text-navy-900",
        )}
      >
        Nonprofit
        <br />
        <span className={isLight ? "text-navy-100" : "text-ink-600"}>Resource Hub</span>
      </span>
    </Link>
  );
}
