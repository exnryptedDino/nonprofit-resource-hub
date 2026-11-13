"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/server/actions/types";
import { cn } from "@/lib/cn";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

export function ActionForm({
  action,
  children,
  submitLabel,
  className,
  footer,
}: {
  action: Action;
  children: ReactNode;
  submitLabel?: string;
  className?: string;
  footer?: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className={className} encType="multipart/form-data">
      {state?.error ? (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {state.error}
        </div>
      ) : null}
      {state?.success ? (
        <div
          role="status"
          className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-900"
        >
          {state.success}
        </div>
      ) : null}
      {children}
      {submitLabel || footer ? (
        <div className="mt-6 flex items-center gap-3">
          {submitLabel ? (
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-green-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-800 disabled:cursor-wait disabled:opacity-60"
            >
              {pending ? "Saving…" : submitLabel}
            </button>
          ) : null}
          {footer}
        </div>
      ) : null}
    </form>
  );
}

export function SubmitButton({
  children,
  pendingLabel = "Saving…",
  className,
  variant = "primary",
}: {
  children: ReactNode;
  pendingLabel?: string;
  className?: string;
  variant?: "primary" | "secondary" | "danger" | "quiet";
}) {
  const { pending } = useFormStatus();

  const styles = {
    primary:
      "bg-green-700 text-white hover:bg-green-800",
    secondary: "bg-navy-900 text-white hover:bg-navy-800",
    danger: "border border-red-300 bg-white text-red-700 hover:bg-red-50",
    quiet: "border border-ink-300 bg-white text-navy-900 hover:bg-ink-100",
  }[variant];

  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm font-semibold transition-colors disabled:cursor-wait disabled:opacity-60",
        styles,
        className,
      )}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
