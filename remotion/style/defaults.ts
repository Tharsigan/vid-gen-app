import type { RenderStyleConfig } from "../../lib/types";

export const DEFAULT_RENDER_STYLE_CONFIG: RenderStyleConfig = {
  motionPreset: "cinematic",
  transitionFrames: 15,
  enterFrames: 8,
  captionPreset: "kinetic",
  colorGradePreset: "cinematic",
  sfxEnabled: true,
  sfxInterval: "every-cut",
  zoomIntensity: 1,
  audioSync: {
    duckingStrength: 0.55,
    beatAlignedCuts: false,
  },
};

export function resolveStyleConfig(
  config?: RenderStyleConfig,
): RenderStyleConfig {
  if (!config) return { ...DEFAULT_RENDER_STYLE_CONFIG };
  return {
    ...DEFAULT_RENDER_STYLE_CONFIG,
    ...config,
    audioSync: {
      ...DEFAULT_RENDER_STYLE_CONFIG.audioSync,
      ...config.audioSync,
    },
  };
}
