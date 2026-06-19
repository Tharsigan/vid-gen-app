"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        className="h-9 w-16 rounded-full"
        style={{ backgroundColor: "var(--surface-muted)" }}
        aria-hidden
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative h-9 w-16 shrink-0 rounded-full border border-border p-1",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]",
        "hover:border-[color:var(--card-border)] active:scale-[0.98]",
        "transition-[transform,border-color,background-color] duration-300",
      )}
      style={{ backgroundColor: "var(--toggle-track)" }}
    >
      <span
        className={cn(
          "absolute top-1 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-primary-from to-primary-to shadow-md",
          "transition-transform duration-300 ease-out",
          isDark ? "translate-x-7" : "translate-x-0",
        )}
      >
        {isDark ? (
          <Moon className="h-3.5 w-3.5 text-primary-text" />
        ) : (
          <Sun className="h-3.5 w-3.5 text-primary-text" />
        )}
      </span>
      <span className="sr-only">
        Current theme: {theme}. Toggle to {isDark ? "light" : "dark"} mode.
      </span>
    </button>
  );
}
