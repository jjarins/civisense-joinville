"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function buttonClassName({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  const variants: Record<ButtonVariant, string> = {
    primary:
      "border-accent bg-accent text-white shadow-[0_8px_24px_rgb(3_105_161_/_0.22)] hover:border-accent-strong hover:bg-accent-strong",
    secondary:
      "border-border bg-surface text-primary hover:border-accent hover:bg-accent-soft",
    ghost: "border-transparent bg-transparent text-primary hover:bg-surface-muted",
    danger: "border-danger bg-danger text-white hover:bg-critical",
  };
  const sizes: Record<ButtonSize, string> = {
    sm: "min-h-10 px-4 py-2 text-sm",
    md: "min-h-11 px-5 py-2.5 text-sm",
    lg: "min-h-12 px-6 py-3 text-base",
    icon: "h-11 w-11 p-0",
  };

  return cn(
    "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl border font-semibold transition-[background-color,border-color,color,box-shadow] duration-200 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-55",
    variants[variant],
    sizes[size],
    className,
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", children, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClassName({ variant, size, className })}
      {...props}
    >
      <span
        className="absolute inset-0 translate-y-full bg-white/10 transition-transform duration-300 ease-out group-hover:translate-y-0"
        aria-hidden="true"
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-2">{children}</span>
    </button>
  );
});
