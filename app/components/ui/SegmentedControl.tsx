"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

type SegmentedControlProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pillStyle, setPillStyle] = useState({ width: 0, left: 0 });

  const activeIndex = options.findIndex((o) => o.value === value);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const buttons = container.querySelectorAll<HTMLButtonElement>("[data-segment]");
    const active = buttons[activeIndex];
    if (!active) return;

    setPillStyle({
      width: active.offsetWidth,
      left: active.offsetLeft,
    });
  }, [activeIndex, options]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex rounded-xl bg-segmented-bg p-1",
        className,
      )}
      role="tablist"
    >
      <span
        aria-hidden
        className="absolute top-1 bottom-1 rounded-lg bg-gradient-to-r from-primary-from to-primary-to shadow-md transition-[left,width] duration-200 ease-out"
        style={{ width: pillStyle.width, left: pillStyle.left }}
      />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          data-segment
          aria-selected={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "relative z-10 flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-300",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]",
            value === option.value
              ? "text-segmented-active-text"
              : "text-text-secondary hover:text-text",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
