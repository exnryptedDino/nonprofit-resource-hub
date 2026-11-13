import type { ComponentType, SVGProps } from "react";
import { cn } from "@/lib/cn";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export function IconTile({
  icon: Icon,
  tone = "green",
  size = "md",
  className,
}: {
  icon: IconComponent;
  tone?: "green" | "navy" | "light";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const tones = {
    green: "bg-green-50 text-green-800 ring-green-100",
    navy: "bg-navy-50 text-navy-800 ring-navy-100",
    light: "bg-white/10 text-white ring-white/15",
  } as const;

  const sizes = {
    sm: "h-8 w-8 rounded-lg",
    md: "h-11 w-11 rounded-[10px]",
    lg: "h-14 w-14 rounded-xl",
  } as const;

  const iconSizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center ring-1 ring-inset",
        tones[tone],
        sizes[size],
        className,
      )}
      aria-hidden="true"
    >
      <Icon className={iconSizes[size]} />
    </span>
  );
}
