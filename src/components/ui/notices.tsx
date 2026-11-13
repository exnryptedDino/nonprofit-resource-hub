import { AlertTriangle, Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function InDevelopmentNotice({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 sm:p-5",
        className,
      )}
    >
      <Info className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
      <div className="text-sm leading-relaxed text-ink-700">
        <p className="font-semibold text-ink-900">This section is still being built</p>
        <div className="mt-1 text-ink-700">
          {children ?? (
            <p>
              The introduction below is complete. Expanded guides, downloadable worksheets, and
              state-specific detail are in development and will be published as they are reviewed.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function DisclaimerNotice({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border border-ink-200 bg-surface-50 p-4 sm:p-5",
        className,
      )}
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-ink-600" aria-hidden="true" />
      <p className="text-sm leading-relaxed text-ink-600">
        <span className="font-semibold text-ink-900">General information, not professional advice.</span>{" "}
        Nonprofit Resource Hub explains common practices and requirements. It is not a substitute for
        legal, tax, or accounting advice from a qualified professional who knows your organization and
        jurisdiction.
      </p>
    </div>
  );
}
