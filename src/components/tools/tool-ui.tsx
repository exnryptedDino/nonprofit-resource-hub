"use client";

import type { ReactNode } from "react";
import { Download, Printer, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { downloadTextFile } from "@/lib/tools/format";

const fieldClass =
  "h-11 w-full rounded-lg border border-ink-300 bg-white px-3 text-sm text-ink-900 shadow-sm outline-none transition-colors placeholder:text-ink-600/55 focus:border-green-700 focus:ring-2 focus:ring-green-700/15";

const labelClass = "block text-sm font-semibold text-ink-900";

export function NumberField({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  hint,
  error,
  placeholder,
  min = 0,
  max,
  step = "0.01",
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
  hint?: string;
  error?: string | null;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: string;
  required?: boolean;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {required ? <span className="ml-1 text-red-700">*</span> : null}
      </label>
      <div className="relative mt-1.5">
        {prefix ? (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-600">
            {prefix}
          </span>
        ) : null}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          aria-describedby={describedBy}
          className={cn(
            fieldClass,
            prefix && "pl-8",
            suffix && "pr-12",
            error && "border-red-400 focus:border-red-600 focus:ring-red-600/15",
          )}
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-ink-600">
            {suffix}
          </span>
        ) : null}
      </div>
      {hint ? (
        <p id={hintId} className="mt-1.5 text-xs leading-relaxed text-ink-600">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  hint,
  error,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  placeholder?: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {required ? <span className="ml-1 text-red-700">*</span> : null}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        className={cn(fieldClass, "mt-1.5", error && "border-red-400 focus:border-red-600")}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint ? (
        <p id={hintId} className="mt-1.5 text-xs leading-relaxed text-ink-600">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  hint,
  error,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "date" | "time";
  placeholder?: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {required ? <span className="ml-1 text-red-700">*</span> : null}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        className={cn(fieldClass, "mt-1.5", error && "border-red-400 focus:border-red-600")}
      />
      {hint ? (
        <p id={hintId} className="mt-1.5 text-xs leading-relaxed text-ink-600">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  value,
  onChange,
  hint,
  error,
  rows = 4,
  placeholder,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string | null;
  rows?: number;
  placeholder?: string;
  required?: boolean;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {required ? <span className="ml-1 text-red-700">*</span> : null}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        className={cn(
          "mt-1.5 w-full rounded-lg border border-ink-300 bg-white px-3 py-2.5 text-sm leading-relaxed text-ink-900 shadow-sm outline-none transition-colors placeholder:text-ink-600/55 focus:border-green-700 focus:ring-2 focus:ring-green-700/15",
          error && "border-red-400 focus:border-red-600",
        )}
      />
      {hint ? (
        <p id={hintId} className="mt-1.5 text-xs leading-relaxed text-ink-600">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ToolActions({
  onReset,
  exportName,
  exportContent,
  mimeType = "text/csv;charset=utf-8",
  exportLabel = "Download CSV",
}: {
  onReset: () => void;
  exportName: string;
  exportContent: string | null;
  mimeType?: string;
  exportLabel?: string;
}) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-ink-100 pt-5 print:hidden">
      <Button type="button" variant="outline" size="sm" onClick={onReset}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Reset
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => window.print()}
        disabled={!exportContent}
      >
        <Printer className="h-4 w-4" aria-hidden="true" />
        Print / save PDF
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => {
          if (exportContent) downloadTextFile(exportName, exportContent, mimeType);
        }}
        disabled={!exportContent}
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        {exportLabel}
      </Button>
    </div>
  );
}

export function ResultPanel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-live="polite"
      className="rounded-xl border border-green-200 bg-green-50/50 p-5 print:border-ink-300 print:bg-white print:p-0 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-navy-950">{title}</h2>
          {description ? (
            <p className="mt-1 text-sm leading-relaxed text-ink-600">{description}</p>
          ) : null}
        </div>
        <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-green-800 ring-1 ring-inset ring-green-200">
          Calculated
        </span>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function EmptyResult({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-ink-300 bg-surface-50 p-6 text-sm leading-relaxed text-ink-600">
      {children}
    </div>
  );
}

export function Stat({
  label,
  value,
  detail,
  emphasis = false,
}: {
  label: string;
  value: string;
  detail?: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-ink-200 bg-white p-4",
        emphasis && "border-green-300 bg-green-50",
      )}
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-600">{label}</p>
      <p
        className={cn(
          "mt-1.5 text-xl font-semibold tracking-[-0.02em] text-navy-950",
          emphasis && "text-green-900",
        )}
      >
        {value}
      </p>
      {detail ? <p className="mt-1 text-xs leading-relaxed text-ink-600">{detail}</p> : null}
    </div>
  );
}

export function FormulaDetails({
  children,
  summary = "How this is calculated",
}: {
  children: ReactNode;
  summary?: string;
}) {
  return (
    <details className="mt-6 rounded-lg border border-ink-200 bg-surface-50 p-4 text-sm text-ink-700 print:hidden">
      <summary className="cursor-pointer font-semibold text-navy-900">{summary}</summary>
      <div className="mt-3 space-y-2 leading-relaxed">{children}</div>
    </details>
  );
}

export function ToolNotice({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "warning";
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border px-4 py-3 text-sm leading-relaxed",
        tone === "warning"
          ? "border-amber-200 bg-amber-50/75 text-ink-700"
          : "border-ink-200 bg-surface-50 text-ink-700",
      )}
    >
      {children}
    </div>
  );
}
