import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const inputClass =
  "h-10 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm text-ink-900 shadow-sm outline-none transition-colors placeholder:text-ink-600/60 focus:border-green-700 focus:ring-2 focus:ring-green-700/15";

export const textareaClass =
  "w-full rounded-lg border border-ink-300 bg-white px-3 py-2.5 text-sm leading-relaxed text-ink-900 shadow-sm outline-none transition-colors placeholder:text-ink-600/60 focus:border-green-700 focus:ring-2 focus:ring-green-700/15";

export const selectClass = inputClass;

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
  required,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
  required?: boolean;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-semibold text-navy-900"
      >
        {label}
        {required ? <span className="ml-0.5 text-red-600">*</span> : null}
      </label>
      {children}
      {hint ? <p className="text-xs leading-relaxed text-ink-600">{hint}</p> : null}
    </div>
  );
}

export function AdminPanel({
  title,
  description,
  children,
  className,
  actions,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-ink-200 bg-white shadow-card",
        className,
      )}
    >
      {title ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-navy-900">{title}</h2>
            {description ? (
              <p className="mt-1 text-sm text-ink-600">{description}</p>
            ) : null}
          </div>
          {actions}
        </div>
      ) : null}
      <div className="p-5">{children}</div>
    </section>
  );
}
