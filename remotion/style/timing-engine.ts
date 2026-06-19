import type { RenderStyleConfig } from "../../lib/types";

export function getSceneEnterFrames(
  styleConfig: RenderStyleConfig,
  isFirst: boolean,
): number {
  return isFirst ? Math.min(styleConfig.enterFrames, 10) : styleConfig.transitionFrames;
}

export function getCaptionStaggerRatio(styleConfig: RenderStyleConfig): number {
  switch (styleConfig.captionPreset) {
    case "minimal":
      return 0.4;
    case "subtitle":
      return 0.35;
    case "bold":
      return 0.5;
    case "kinetic":
    default:
      return 0.55;
  }
}

export function shouldPlaySfx(
  styleConfig: RenderStyleConfig,
  sceneIndex: number,
): boolean {
  if (!styleConfig.sfxEnabled) return false;
  if (sceneIndex === 0) return false;

  switch (styleConfig.sfxInterval) {
    case "hook-only":
      return sceneIndex === 1;
    case "drops-only":
      return sceneIndex % 2 === 0;
    case "every-cut":
    default:
      return true;
  }
}

export function getDuckingRatio(styleConfig: RenderStyleConfig): number {
  return styleConfig.audioSync.duckingStrength;
}
