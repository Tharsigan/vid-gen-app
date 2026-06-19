import type { MotionPreset } from "../../lib/types";
import type { MotionValues } from "./motion-types";

export type { MotionValues };

export function applyMotionPreset(
  base: MotionValues,
  preset: MotionPreset,
  zoomIntensity: number,
): MotionValues {
  const z = zoomIntensity;

  switch (preset) {
    case "hype":
      return {
        ...base,
        bgScale: 1 + (base.bgScale - 1) * z * 1.3,
        fgScale: 1 + (base.fgScale - 1) * z * 1.2,
        shakeX: base.shakeX * 0.9,
        shakeY: base.shakeY * 0.9,
      };
    case "glitch":
      return {
        ...base,
        shakeX: base.shakeX + Math.sin(base.bgTranslateX * 3) * 2,
        rotation: base.rotation * 1.5,
      };
    case "minimal":
      return {
        ...base,
        bgScale: 1 + (base.bgScale - 1) * 0.4,
        fgScale: 1 + (base.fgScale - 1) * 0.3,
        shakeX: base.shakeX * 0.2,
        shakeY: base.shakeY * 0.2,
        rotation: base.rotation * 0.3,
      };
    case "luxury":
      return {
        ...base,
        bgScale: 1 + (base.bgScale - 1) * z * 0.7,
        fgScale: 1 + (base.fgScale - 1) * z * 0.6,
        bgTranslateY: base.bgTranslateY * 0.6,
      };
    case "cinematic":
    default:
      return {
        ...base,
        bgScale: 1 + (base.bgScale - 1) * z,
        fgScale: 1 + (base.fgScale - 1) * z,
      };
  }
}
