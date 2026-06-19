"use client";

import { Wand2 } from "lucide-react";
import { Button } from "../ui/Button";

type GenerateVideoButtonProps = {
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
  hint?: string;
};

export function GenerateVideoButton({
  loading,
  disabled,
  onClick,
  hint,
}: GenerateVideoButtonProps) {
  return (
    <div className="space-y-2">
      <div className="group relative">
        <div
          aria-hidden
          className="absolute -inset-1 rounded-2xl opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-30"
          style={{
            background:
              "linear-gradient(to right, var(--primary-from), var(--primary-to))",
          }}
        />
        <Button
          variant="primary"
          loading={loading}
          disabled={disabled}
          onClick={onClick}
          className="relative w-full py-3.5"
        >
          {!loading && <Wand2 className="h-4 w-4" />}
          {loading ? "Generating..." : "Generate Video"}
        </Button>
      </div>
      {hint && disabled && !loading && (
        <p className="text-center text-xs text-text-secondary">{hint}</p>
      )}
    </div>
  );
}
