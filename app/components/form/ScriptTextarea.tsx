"use client";

import { Sparkles } from "lucide-react";
import { useMemo } from "react";
import { Button } from "../ui/Button";
import { cn } from "@/lib/utils";

type ScriptTextareaProps = {
  value: string;
  onChange: (value: string) => void;
  onEnhance: () => void;
  enhancing?: boolean;
};

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export function ScriptTextarea({
  value,
  onChange,
  onEnhance,
  enhancing = false,
}: ScriptTextareaProps) {
  const charCount = value.length;
  const wordCount = useMemo(() => countWords(value), [value]);

  return (
    <div className="space-y-2">
      <label htmlFor="script" className="text-sm font-medium text-text-heading">
        Ad Script
      </label>
      <div className="relative">
        <div className="absolute top-3 right-3 z-10">
          <Button
            variant="micro"
            type="button"
            onClick={onEnhance}
            loading={enhancing}
            disabled={!value.trim() || enhancing}
            className="gap-1"
          >
            {!enhancing && <Sparkles className="h-3 w-3" />}
            {enhancing ? "Enhancing..." : "AI Enhance"}
          </Button>
        </div>
        <textarea
          id="script"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={5}
          placeholder="Paste your ad copy here..."
          className={cn(
            "w-full resize-none rounded-2xl border border-border bg-input-bg px-4 py-3 pt-12 text-sm text-text",
            "outline-none placeholder:text-text-muted",
            "focus:border-[color:var(--accent)] focus:ring-2 focus:ring-[color:var(--focus-ring)]",
            "transition-[border-color,box-shadow] duration-300",
          )}
          style={{ boxShadow: "var(--card-shadow)" }}
        />
        <div className="pointer-events-none absolute right-3 bottom-3 text-xs text-text-muted">
          {charCount} chars · {wordCount} words
        </div>
      </div>
    </div>
  );
}
