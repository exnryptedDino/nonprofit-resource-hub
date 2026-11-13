"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/cn";

export function ConfirmSubmit({
  children,
  message,
  className,
  variant = "danger",
}: {
  children: ReactNode;
  message: string;
  className?: string;
  variant?: "danger" | "quiet";
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm font-semibold transition-colors disabled:cursor-wait disabled:opacity-60",
        variant === "danger"
          ? "border border-red-300 bg-white text-red-700 hover:bg-red-50"
          : "border border-ink-300 bg-white text-navy-900 hover:bg-ink-100",
        className,
      )}
    >
      {pending ? "Working…" : children}
    </button>
  );
}
