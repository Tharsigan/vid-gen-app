import {
  getRenderConfigForMode,
  getRenderModePreset,
} from "./motion-presets";
import type { CreativeConcept, RenderStyleConfig } from "./types";

const BASE_RENDER_CONFIG: RenderStyleConfig = {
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

export function conceptToRenderConfig(
  concept: CreativeConcept,
): RenderStyleConfig {
  const modeConfig = getRenderConfigForMode(concept.renderModeId);

  return {
    ...BASE_RENDER_CONFIG,
    ...modeConfig,
    renderMode: concept.renderModeId,
    audioSync: {
      ...BASE_RENDER_CONFIG.audioSync,
      ...modeConfig.audioSync,
    },
  };
}

export function getConceptStyleHints(concept: CreativeConcept): string {
  const preset = getRenderModePreset(concept.renderModeId);
  return [
    `Typography: ${concept.typography || preset.typographyHint}`,
    `Background: ${concept.bgStyle || preset.bgStyleHint}`,
    `Motion feel: ${concept.motion}`,
    `Style: ${concept.style}`,
  ].join("\n");
}
