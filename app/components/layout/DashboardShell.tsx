import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type DashboardShellProps = {
  children: ReactNode;
  className?: string;
};

export function DashboardShell({ children, className }: DashboardShellProps) {
  return (
    <div
      className={cn(
        "relative min-h-full bg-gradient-to-b from-shell-from via-shell-via to-shell-to",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-orb-1 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-48 w-72 rounded-full bg-orb-2 blur-3xl" />
        <div className="absolute bottom-0 -left-24 h-48 w-72 rounded-full bg-orb-3 blur-3xl" />
      </div>
      <main className="relative mx-auto max-w-2xl px-4 py-8 sm:py-12">
        {children}
      </main>
    </div>
  );
}
