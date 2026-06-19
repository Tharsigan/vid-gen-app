import type {
  CreativeRenderModeId,
  RenderStyleConfig,
  SceneConstraints,
} from "./types";

export type CreativeRenderModePreset = {
  id: CreativeRenderModeId;
  displayName: string;
  description: string;
  styleTags: string[];
  renderConfig: Partial<RenderStyleConfig>;
  sceneConstraints: SceneConstraints;
  typographyHint: string;
  bgStyleHint: string;
};

const NEON_REVEAL: CreativeRenderModePreset = {
  id: "neon-reveal",
  displayName: "Neon Reveal Blast",
  description:
    "Black background, glowing neon text appears first, image reveals with glitch explosion",
  styleTags: ["high-energy", "viral", "dark"],
  renderConfig: {
    motionPreset: "glitch",
    captionPreset: "bold",
    colorGradePreset: "neon",
    transitionFrames: 8,
    enterFrames: 6,
    zoomIntensity: 1.3,
    sfxEnabled: true,
    sfxInterval: "every-cut",
    renderMode: "neon-reveal",
    particlesEnabled: true,
    pseudo3dEnabled: false,
    textRevealFirst: true,
    reflectionEnabled: false,
    audioSync: { duckingStrength: 0.45, beatAlignedCuts: true },
  },
  sceneConstraints: {
    minDuration: 3,
    maxDuration: 4,
    sceneCount: [3, 5],
    allowedMotions: ["whip-pan", "handheld-shake", "zoom-in"],
    allowedTransitions: ["glitch", "flash-cut", "zoom-blur"],
    dominantEmotion: "energetic",
    hookDuration: 3,
    captionMaxWords: 6,
    totalDurationMax: 20,
  },
  typographyHint: "bold neon kinetic text with cyan/magenta glow",
  bgStyleHint: "dark cinematic with light particles",
};

const LUXURY_3D: CreativeRenderModePreset = {
  id: "luxury-3d",
  displayName: "Luxury 3D Poster Float",
  description:
    "Image floats in 3D space with depth, slow cinematic rotation, premium lighting",
  styleTags: ["luxury", "premium", "minimal"],
  renderConfig: {
    motionPreset: "luxury",
    captionPreset: "minimal",
    colorGradePreset: "luxury",
    transitionFrames: 20,
    enterFrames: 18,
    zoomIntensity: 0.75,
    sfxEnabled: false,
    sfxInterval: "hook-only",
    renderMode: "luxury-3d",
    particlesEnabled: false,
    pseudo3dEnabled: true,
    textRevealFirst: false,
    reflectionEnabled: true,
    audioSync: { duckingStrength: 0.7, beatAlignedCuts: false },
  },
  sceneConstraints: {
    minDuration: 4,
    maxDuration: 6,
    sceneCount: [3, 5],
    allowedMotions: ["smooth-drift", "parallax", "zoom-in"],
    allowedTransitions: ["fade", "zoom-blur"],
    dominantEmotion: "luxury",
    hookDuration: 5,
    captionMaxWords: 5,
    totalDurationMax: 25,
  },
  typographyHint: "minimal elegant serif, lower opacity",
  bgStyleHint: "soft gradient luxury lighting with gold accents",
};

const CINEMATIC_STORY: CreativeRenderModePreset = {
  id: "cinematic-story",
  displayName: "Story Reveal Sequence",
  description:
    "Text builds suspense, then image reveals with dramatic emotional impact",
  styleTags: ["emotional", "storytelling", "cinematic"],
  renderConfig: {
    motionPreset: "cinematic",
    captionPreset: "subtitle",
    colorGradePreset: "cinematic",
    transitionFrames: 18,
    enterFrames: 15,
    zoomIntensity: 0.9,
    sfxEnabled: true,
    sfxInterval: "hook-only",
    renderMode: "cinematic-story",
    particlesEnabled: false,
    pseudo3dEnabled: false,
    textRevealFirst: false,
    reflectionEnabled: false,
    audioSync: { duckingStrength: 0.6, beatAlignedCuts: false },
  },
  sceneConstraints: {
    minDuration: 4,
    maxDuration: 6,
    sceneCount: [3, 5],
    allowedMotions: ["smooth-drift", "parallax", "zoom-in"],
    allowedTransitions: ["fade", "swipe", "zoom-blur"],
    dominantEmotion: "inspiring",
    hookDuration: 5,
    captionMaxWords: 7,
    totalDurationMax: 25,
  },
  typographyHint: "story-driven captions with slow build",
  bgStyleHint: "dark-to-light transition background",
};

const VIRAL_HYPE: CreativeRenderModePreset = {
  id: "viral-hype",
  displayName: "Viral Hype Mode",
  description:
    "Fast cuts, shake effects, zoom bursts, bold typography for maximum scroll-stop",
  styleTags: ["hype", "viral", "urgent"],
  renderConfig: {
    motionPreset: "hype",
    captionPreset: "kinetic",
    colorGradePreset: "high-contrast",
    transitionFrames: 6,
    enterFrames: 4,
    zoomIntensity: 1.4,
    sfxEnabled: true,
    sfxInterval: "every-cut",
    renderMode: "viral-hype",
    particlesEnabled: false,
    pseudo3dEnabled: false,
    textRevealFirst: false,
    reflectionEnabled: false,
    audioSync: { duckingStrength: 0.4, beatAlignedCuts: true },
  },
  sceneConstraints: {
    minDuration: 2,
    maxDuration: 4,
    sceneCount: [4, 6],
    allowedMotions: ["whip-pan", "handheld-shake", "zoom-in"],
    allowedTransitions: ["flash-cut", "glitch", "zoom-blur", "swipe"],
    dominantEmotion: "urgent",
    hookDuration: 3,
    captionMaxWords: 6,
    totalDurationMax: 18,
  },
  typographyHint: "bold kinetic typography with bounce",
  bgStyleHint: "high contrast with flash accents",
};

export const CREATIVE_RENDER_MODES: Record<
  CreativeRenderModeId,
  CreativeRenderModePreset
> = {
  "neon-reveal": NEON_REVEAL,
  "luxury-3d": LUXURY_3D,
  "cinematic-story": CINEMATIC_STORY,
  "viral-hype": VIRAL_HYPE,
};

export const ALL_RENDER_MODE_IDS: CreativeRenderModeId[] = [
  "neon-reveal",
  "luxury-3d",
  "cinematic-story",
  "viral-hype",
];

export function getRenderModePreset(
  id: CreativeRenderModeId,
): CreativeRenderModePreset {
  return CREATIVE_RENDER_MODES[id];
}

export function getSceneConstraintsForMode(
  id: CreativeRenderModeId,
): SceneConstraints {
  return { ...CREATIVE_RENDER_MODES[id].sceneConstraints };
}

export function getRenderConfigForMode(
  id: CreativeRenderModeId,
): Partial<RenderStyleConfig> {
  return { ...CREATIVE_RENDER_MODES[id].renderConfig };
}

export function isValidRenderModeId(
  value: unknown,
): value is CreativeRenderModeId {
  return (
    typeof value === "string" &&
    ALL_RENDER_MODE_IDS.includes(value as CreativeRenderModeId)
  );
}
