import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type CardProps = {
  children: ReactNode;
  variant?: "default" | "glass";
  interactive?: boolean;
  className?: string;
};

export function Card({
  children,
  variant = "default",
  interactive = false,
  className,
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5",
        variant === "glass"
          ? "border-[color:var(--card-border)] bg-[color:var(--card)] backdrop-blur-md"
          : "border-border bg-surface-elevated",
        interactive && "card-interactive",
        className,
      )}
      style={
        variant === "glass" || interactive
          ? { boxShadow: "var(--card-shadow)" }
          : undefined
      }
    >
      {children}
    </div>
  );
}
