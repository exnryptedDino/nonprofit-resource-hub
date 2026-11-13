import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "light" | "outlineLight";
type Size = "sm" | "md" | "lg";

const variantStyles: Record<Variant, string> = {
  primary: "bg-green-700 text-white hover:bg-green-800",
  secondary: "bg-navy-900 text-white hover:bg-navy-800",
  outline: "border border-ink-300 bg-white text-navy-900 hover:border-navy-800 hover:bg-navy-50",
  ghost: "text-navy-900 hover:bg-ink-100",
  light: "bg-white text-navy-900 hover:bg-navy-50",
  outlineLight: "border border-white/35 text-white hover:border-white/70 hover:bg-white/10",
};

const sizeStyles: Record<Size, string> = {
  sm: "h-9 gap-1.5 px-3.5 text-sm",
  md: "h-11 gap-2 px-5 text-sm",
  lg: "h-12 gap-2 px-6 text-base",
};

const baseStyles =
  "inline-flex shrink-0 items-center justify-center rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

type BaseProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

type LinkButtonProps = BaseProps & {
  href: string;
} & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">;

type NativeButtonProps = BaseProps & {
  href?: undefined;
} & Omit<ComponentProps<"button">, "className" | "children">;

export type ButtonProps = LinkButtonProps | NativeButtonProps;

export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", className, children } = props;
  const classes = cn(baseStyles, variantStyles[variant], sizeStyles[size], className);

  if (props.href !== undefined) {
    const { href, variant: _variant, size: _size, className: _className, children: _children, ...rest } = props;
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  const { variant: _variant, size: _size, className: _className, children: _children, href: _href, ...rest } = props;
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
