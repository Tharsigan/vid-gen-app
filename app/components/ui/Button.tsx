import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "micro";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
  loading?: boolean;
};

const variantStyles: Record<ButtonVariant, string> = {
  primary: cn(
    "relative overflow-hidden bg-gradient-to-r from-primary-from to-primary-to text-primary-text",
    "shadow-[0_4px_14px_var(--glow)]",
    "hover:-translate-y-0.5 hover:shadow-[0_8px_24px_var(--glow)]",
    "before:absolute before:inset-0 before:-z-10 before:rounded-xl",
    "before:bg-gradient-to-r before:from-primary-from/20 before:to-primary-to/20",
    "before:blur-xl before:opacity-0 before:transition-opacity hover:before:opacity-100",
    "disabled:hover:translate-y-0",
  ),
  secondary: cn(
    "border border-border bg-surface-elevated text-text",
    "backdrop-blur-sm",
    "hover:bg-accent-muted hover:border-[color:var(--card-border)]",
    "hover:shadow-[0_2px_12px_var(--shadow-color)]",
  ),
  ghost: cn(
    "text-text-secondary hover:bg-accent-muted hover:text-text",
  ),
  micro: cn(
    "bg-surface-elevated text-text-secondary backdrop-blur-sm border border-border",
    "hover:text-text hover:border-[color:var(--accent)] hover:bg-accent-muted",
    "text-xs px-2 py-1 rounded-lg",
  ),
};

export function Button({
  variant = "primary",
  children,
  loading = false,
  disabled,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold",
        "transition-[transform,box-shadow,opacity,background-color,border-color] duration-300 ease-out",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]",
        "active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2"
          style={{
            borderColor: "var(--spinner-track)",
            borderTopColor: "var(--spinner-head)",
          }}
        />
      )}
      {children}
    </button>
  );
}
