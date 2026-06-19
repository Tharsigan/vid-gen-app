"use client";

import { SegmentedControl } from "../ui/SegmentedControl";
import type { GenerationMode } from "@/lib/types";

const MODE_OPTIONS = [
  { value: "standard" as const, label: "Standard Mode" },
  { value: "clone" as const, label: "Clone Ad Style" },
];

type GenerationModeSwitchProps = {
  mode: GenerationMode;
  onChange: (mode: GenerationMode) => void;
};

export function GenerationModeSwitch({
  mode,
  onChange,
}: GenerationModeSwitchProps) {
  return (
    <SegmentedControl
      options={MODE_OPTIONS}
      value={mode}
      onChange={onChange}
    />
  );
}
