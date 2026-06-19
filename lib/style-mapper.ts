import type {
  AdStyleProfile,
  BgmGenre,
  BgmIntensity,
  BgmMood,
  BgmTempo,
  ColorMood,
  MotionPreset,
  MusicProfile,
  RenderStyleConfig,
  SceneConstraints,
  SceneEmotion,
  SceneMotion,
  SceneTransition,
} from "./types";
import { DEFAULT_STYLE_PROFILE } from "./validate-style-profile";

const COLOR_TO_EMOTION: Record<ColorMood, SceneEmotion> = {
  dark: "premium",
  neon: "energetic",
  warm: "inspiring",
  luxury: "luxury",
  "high-contrast": "urgent",
  cinematic: "premium",
};

const COLOR_TO_MOOD: Record<ColorMood, BgmMood> = {
  dark: "cinematic",
  neon: "hype",
  warm: "emotional",
  luxury: "luxury",
  "high-contrast": "energetic",
  cinematic: "cinematic",
};

const TEMPO_TO_BGM: Record<AdStyleProfile["tempo"], BgmTempo> = {
  fast: "fast",
  medium: "medium",
  slow: "slow",
};

function resolveMotionPreset(profile: AdStyleProfile): MotionPreset {
  if (
    profile.transitionTypes.includes("glitch") ||
    profile.transitionTypes.includes("flash-cut")
  ) {
    return profile.tempo === "fast" ? "hype" : "glitch";
  }
  if (profile.colorMood === "luxury" || profile.tempo === "slow") {
    return "luxury";
  }
  if (profile.tempo === "fast" && profile.cutFrequency === "high") {
    return "hype";
  }
  if (profile.captionStyle === "minimal") {
    return "minimal";
  }
  return "cinematic";
}

function resolveTransitionFrames(profile: AdStyleProfile): number {
  if (profile.tempo === "fast") return 8;
  if (profile.tempo === "slow") return 20;
  return 15;
}

function resolveEnterFrames(profile: AdStyleProfile): number {
  if (profile.hookTimingPattern === "immediate") return 6;
  if (profile.hookTimingPattern === "build-up") return 18;
  return 12;
}

function resolveZoomIntensity(profile: AdStyleProfile): number {
  if (profile.tempo === "fast") return 1.25;
  if (profile.tempo === "slow") return 0.85;
  return 1;
}

function resolveSfxInterval(
  profile: AdStyleProfile,
): RenderStyleConfig["sfxInterval"] {
  if (profile.audioProfile.sfxDensity === "high") return "every-cut";
  if (profile.audioProfile.sfxDensity === "low") return "hook-only";
  return "every-cut";
}

function resolveAllowedMotions(profile: AdStyleProfile): SceneMotion[] {
  if (profile.motionStyle !== "mixed") {
    return [profile.motionStyle];
  }

  if (profile.tempo === "fast") {
    return ["whip-pan", "handheld-shake", "zoom-in"];
  }
  if (profile.tempo === "slow") {
    return ["smooth-drift", "parallax", "zoom-in"];
  }
  return ["smooth-drift", "parallax", "zoom-in", "whip-pan"];
}

function resolveDurationRange(profile: AdStyleProfile): {
  min: number;
  max: number;
} {
  const avg = profile.pacing.avgSceneDuration;
  if (profile.tempo === "fast") {
    return { min: Math.max(2, avg - 1), max: Math.min(4, avg + 1) };
  }
  if (profile.tempo === "slow") {
    return { min: Math.max(4, avg - 1), max: Math.min(7, avg + 2) };
  }
  return { min: Math.max(3, avg - 1), max: Math.min(5, avg + 1) };
}

export function mapProfileToRenderConfig(
  profile: AdStyleProfile,
): RenderStyleConfig {
  const motionPreset = resolveMotionPreset(profile);
  const duckingStrength =
    profile.captionStyle === "minimal"
      ? 0.75
      : profile.captionStyle === "bold"
        ? 0.45
        : 0.55;

  return {
    motionPreset,
    transitionFrames: resolveTransitionFrames(profile),
    enterFrames: resolveEnterFrames(profile),
    captionPreset: profile.captionStyle,
    colorGradePreset: profile.colorMood,
    sfxEnabled: profile.audioProfile.sfxDensity !== "low",
    sfxInterval: resolveSfxInterval(profile),
    zoomIntensity: resolveZoomIntensity(profile),
    audioSync: {
      duckingStrength,
      beatAlignedCuts: profile.audioProfile.bpmEstimate > 110,
    },
  };
}

export function mapProfileToSceneConstraints(
  profile: AdStyleProfile,
): SceneConstraints {
  const durationRange = resolveDurationRange(profile);
  const captionMaxWords =
    profile.captionStyle === "minimal" || profile.captionStyle === "subtitle"
      ? 5
      : profile.captionStyle === "bold"
        ? 6
        : 7;

  const hookDuration =
    profile.hookTimingPattern === "immediate"
      ? durationRange.min
      : profile.hookTimingPattern === "build-up"
        ? durationRange.max
        : Math.round((durationRange.min + durationRange.max) / 2);

  return {
    minDuration: durationRange.min,
    maxDuration: durationRange.max,
    sceneCount: [
      Math.max(3, profile.pacing.sceneCountHint - 1),
      Math.min(6, profile.pacing.sceneCountHint + 1),
    ],
    allowedMotions: resolveAllowedMotions(profile),
    allowedTransitions:
      profile.transitionTypes.length > 0
        ? profile.transitionTypes
        : ["fade"],
    dominantEmotion: COLOR_TO_EMOTION[profile.colorMood],
    hookDuration,
    captionMaxWords,
    totalDurationMax: profile.pacing.totalDurationHint,
  };
}

export function mapProfileToMusicHints(
  profile: AdStyleProfile,
): Partial<MusicProfile> {
  const genre = profile.audioProfile.genre;
  const normalizedGenre = [
    "lofi",
    "cinematic",
    "trap",
    "pop",
    "corporate",
    "electronic",
    "acoustic",
  ].includes(genre)
    ? (genre as BgmGenre)
    : ("cinematic" as BgmGenre);

  return {
    mood: COLOR_TO_MOOD[profile.colorMood],
    tempo: TEMPO_TO_BGM[profile.tempo],
    genre: normalizedGenre,
    intensity: profile.audioProfile.energy,
    recommendedBGM: `Match reference ad vibe: ${profile.overallVibe}. Genre: ${normalizedGenre}, ${profile.audioProfile.energy} energy, ~${profile.audioProfile.bpmEstimate} BPM.`,
  };
}

export function buildStylePromptBlock(profile: AdStyleProfile): string {
  const constraints = mapProfileToSceneConstraints(profile);
  return `
REFERENCE AD STYLE PROFILE — match this editing style exactly:
- Overall vibe: ${profile.overallVibe}
- Pacing tempo: ${profile.tempo} (${profile.cutFrequency} cut frequency)
- Scene durations: ${constraints.minDuration}–${constraints.maxDuration} seconds each
- Total scenes: ${constraints.sceneCount[0]}–${constraints.sceneCount[1]}
- Total duration target: ~${profile.pacing.totalDurationHint} seconds (max ${constraints.totalDurationMax}s)
- Hook timing: ${profile.hookTimingPattern} (first scene ~${constraints.hookDuration}s)
- Allowed motions (rotate through): ${constraints.allowedMotions.join(", ")}
- Allowed transitions (rotate through): ${constraints.allowedTransitions.join(", ")}
- Dominant emotion/mood: ${constraints.dominantEmotion}
- Caption style: ${profile.captionStyle} (max ${constraints.captionMaxWords} words per caption)
- Color mood: ${profile.colorMood}
- Typography placement: ${profile.typographyPlacement}
`.trim();
}

export function getDefaultStyleProfile(): AdStyleProfile {
  return { ...DEFAULT_STYLE_PROFILE };
}
