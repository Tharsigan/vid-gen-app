import type { CaptionStyle, TypographyPlacement } from "../../lib/types";

export type TypographyConfig = {
  fontSizeScale: number;
  fontWeight: number;
  staggerRatio: number;
  bounceIntensity: number;
  bottomOffset: string;
  textTransform: "none" | "uppercase";
  letterSpacing: string;
};

export function getTypographyConfig(
  preset: CaptionStyle,
  placement: TypographyPlacement,
  isCTA: boolean,
): TypographyConfig {
  const base: TypographyConfig = {
    fontSizeScale: isCTA ? 1.15 : 0.95,
    fontWeight: isCTA ? 900 : 800,
    staggerRatio: 0.55,
    bounceIntensity: 1,
    bottomOffset: placement === "top" ? "72%" : placement === "center" ? "42%" : isCTA ? "14%" : "16%",
    textTransform: isCTA ? "uppercase" : "none",
    letterSpacing: isCTA ? "-0.02em" : "-0.01em",
  };

  switch (preset) {
    case "minimal":
      return {
        ...base,
        fontSizeScale: isCTA ? 1.05 : 0.88,
        fontWeight: isCTA ? 700 : 600,
        staggerRatio: 0.4,
        bounceIntensity: 0.3,
      };
    case "subtitle":
      return {
        ...base,
        fontSizeScale: isCTA ? 1.0 : 0.82,
        fontWeight: 500,
        staggerRatio: 0.35,
        bounceIntensity: 0,
        bottomOffset: "10%",
      };
    case "bold":
      return {
        ...base,
        fontSizeScale: isCTA ? 1.2 : 1.0,
        fontWeight: 900,
        staggerRatio: 0.5,
        bounceIntensity: 1.2,
      };
    case "kinetic":
    default:
      return base;
  }
}
