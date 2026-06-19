import type { ColorMood } from "../../lib/types";

export type CaptionColorTheme = {
  /** CSS linear-gradient for base caption text */
  gradient: string;
  /** Solid accent for highlighted words */
  highlight: string;
  /** CTA highlight (often warmer / more urgent) */
  ctaHighlight: string;
};

const THEMES: Record<ColorMood, CaptionColorTheme> = {
  dark: {
    gradient: "linear-gradient(135deg, #f8fafc 0%, #cbd5e1 45%, #94a3b8 100%)",
    highlight: "#e2e8f0",
    ctaHighlight: "#fbbf24",
  },
  neon: {
    gradient: "linear-gradient(135deg, #f0abfc 0%, #c084fc 40%, #22d3ee 100%)",
    highlight: "#e879f9",
    ctaHighlight: "#fb7185",
  },
  warm: {
    gradient: "linear-gradient(135deg, #fef3c7 0%, #fdba74 50%, #f97316 100%)",
    highlight: "#fcd34d",
    ctaHighlight: "#f59e0b",
  },
  luxury: {
    gradient: "linear-gradient(135deg, #faf5e6 0%, #d4a853 55%, #b8860b 100%)",
    highlight: "#e8c872",
    ctaHighlight: "#f5d78e",
  },
  "high-contrast": {
    gradient: "linear-gradient(135deg, #ffffff 0%, #e2e8f0 50%, #38bdf8 100%)",
    highlight: "#7dd3fc",
    ctaHighlight: "#facc15",
  },
  cinematic: {
    gradient: "linear-gradient(135deg, #f8fafc 0%, #a5b4fc 50%, #67e8f9 100%)",
    highlight: "#86efac",
    ctaHighlight: "#fbbf24",
  },
};

export function getCaptionColorTheme(mood: ColorMood): CaptionColorTheme {
  return THEMES[mood] ?? THEMES.cinematic;
}
