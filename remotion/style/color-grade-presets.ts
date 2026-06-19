import type { ColorMood } from "../../lib/types";

export type ColorGrade = {
  filter: string;
  overlay: string;
  globalOverlay: string;
};

const PRESETS: Record<ColorMood, ColorGrade> = {
  dark: {
    filter: "contrast(1.2) saturate(0.85) brightness(0.88)",
    overlay: "rgba(0, 0, 0, 0.12)",
    globalOverlay: "rgba(0, 0, 0, 0.15)",
  },
  neon: {
    filter: "contrast(1.25) saturate(1.5) brightness(1.08)",
    overlay: "rgba(120, 0, 255, 0.08)",
    globalOverlay: "rgba(255, 0, 120, 0.06)",
  },
  warm: {
    filter: "contrast(1.08) saturate(1.2) brightness(1.05) sepia(0.12)",
    overlay: "rgba(255, 160, 60, 0.08)",
    globalOverlay: "rgba(255, 180, 80, 0.05)",
  },
  luxury: {
    filter: "contrast(1.05) saturate(0.85) brightness(0.95)",
    overlay: "rgba(180, 140, 60, 0.1)",
    globalOverlay: "rgba(120, 90, 40, 0.08)",
  },
  "high-contrast": {
    filter: "contrast(1.35) saturate(1.3) brightness(1.04)",
    overlay: "rgba(255, 255, 255, 0.04)",
    globalOverlay: "rgba(0, 0, 0, 0.1)",
  },
  cinematic: {
    filter: "contrast(1.12) saturate(1.15) brightness(1.02)",
    overlay: "rgba(255, 255, 255, 0.03)",
    globalOverlay: "transparent",
  },
};

export function getColorGradePreset(mood: ColorMood): ColorGrade {
  return PRESETS[mood] ?? PRESETS.cinematic;
}
