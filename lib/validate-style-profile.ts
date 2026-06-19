import type {
  AdStyleProfile,
  BgmGenre,
  BgmIntensity,
  CaptionStyle,
  ColorMood,
  CutFrequency,
  HookTimingPattern,
  SceneMotion,
  SceneTransition,
  SfxDensity,
  StyleTempo,
  TypographyPlacement,
} from "./types";

const VALID_TEMPOS: StyleTempo[] = ["fast", "medium", "slow"];
const VALID_CUT_FREQ: CutFrequency[] = ["low", "medium", "high"];
const VALID_TRANSITIONS: SceneTransition[] = [
  "fade",
  "zoom-blur",
  "glitch",
  "swipe",
  "flash-cut",
];
const VALID_MOTIONS: SceneMotion[] = [
  "zoom-in",
  "parallax",
  "whip-pan",
  "handheld-shake",
  "smooth-drift",
];
const VALID_COLOR_MOODS: ColorMood[] = [
  "dark",
  "neon",
  "warm",
  "luxury",
  "high-contrast",
  "cinematic",
];
const VALID_CAPTION_STYLES: CaptionStyle[] = [
  "kinetic",
  "bold",
  "minimal",
  "subtitle",
];
const VALID_PLACEMENTS: TypographyPlacement[] = [
  "center",
  "lower-third",
  "top",
];
const VALID_HOOK_PATTERNS: HookTimingPattern[] = [
  "immediate",
  "delayed",
  "build-up",
];
const VALID_GENRES: BgmGenre[] = [
  "lofi",
  "cinematic",
  "trap",
  "pop",
  "corporate",
  "electronic",
  "acoustic",
];
const VALID_INTENSITY: BgmIntensity[] = ["low", "medium", "high"];
const VALID_SFX_DENSITY: SfxDensity[] = ["low", "medium", "high"];

function pickEnum<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  if (typeof value === "string" && allowed.includes(value as T)) {
    return value as T;
  }
  return fallback;
}

function normalizeTransitions(value: unknown): SceneTransition[] {
  if (!Array.isArray(value)) return ["fade"];
  const result = value
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.toLowerCase().replace(/\s+/g, "-") as SceneTransition)
    .filter((v) => VALID_TRANSITIONS.includes(v));
  return result.length > 0 ? result.slice(0, 4) : ["fade"];
}

function normalizeMotionStyle(value: unknown): SceneMotion | "mixed" {
  if (value === "mixed") return "mixed";
  if (typeof value !== "string") return "smooth-drift";
  const normalized = value.toLowerCase().replace(/\s+/g, "-") as SceneMotion;
  return VALID_MOTIONS.includes(normalized) ? normalized : "smooth-drift";
}

export const DEFAULT_STYLE_PROFILE: AdStyleProfile = {
  tempo: "medium",
  cutFrequency: "medium",
  transitionTypes: ["fade", "zoom-blur"],
  motionStyle: "smooth-drift",
  colorMood: "cinematic",
  audioProfile: {
    genre: "cinematic",
    energy: "medium",
    bpmEstimate: 100,
    sfxDensity: "medium",
  },
  captionStyle: "kinetic",
  typographyPlacement: "lower-third",
  overallVibe: "cinematic marketing ad with smooth pacing",
  hookTimingPattern: "immediate",
  pacing: {
    avgSceneDuration: 4,
    sceneCountHint: 4,
    totalDurationHint: 16,
  },
};

export function validateStyleProfile(raw: unknown): AdStyleProfile {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_STYLE_PROFILE };
  }

  const record = raw as Record<string, unknown>;
  const audio =
    record.audioProfile && typeof record.audioProfile === "object"
      ? (record.audioProfile as Record<string, unknown>)
      : {};
  const pacing =
    record.pacing && typeof record.pacing === "object"
      ? (record.pacing as Record<string, unknown>)
      : {};

  const dropTimings = Array.isArray(audio.dropTimings)
    ? audio.dropTimings
        .map((t) => Number(t))
        .filter((t) => !Number.isNaN(t) && t >= 0)
    : undefined;

  return {
    tempo: pickEnum(record.tempo, VALID_TEMPOS, DEFAULT_STYLE_PROFILE.tempo),
    cutFrequency: pickEnum(
      record.cutFrequency,
      VALID_CUT_FREQ,
      DEFAULT_STYLE_PROFILE.cutFrequency,
    ),
    transitionTypes: normalizeTransitions(record.transitionTypes),
    motionStyle: normalizeMotionStyle(record.motionStyle),
    colorMood: pickEnum(
      record.colorMood,
      VALID_COLOR_MOODS,
      DEFAULT_STYLE_PROFILE.colorMood,
    ),
    audioProfile: {
      genre: pickEnum(
        audio.genre,
        VALID_GENRES,
        DEFAULT_STYLE_PROFILE.audioProfile.genre as BgmGenre,
      ),
      energy: pickEnum(
        audio.energy,
        VALID_INTENSITY,
        DEFAULT_STYLE_PROFILE.audioProfile.energy,
      ),
      bpmEstimate: Math.min(
        200,
        Math.max(60, Number(audio.bpmEstimate) || 100),
      ),
      dropTimings: dropTimings?.length ? dropTimings : undefined,
      sfxDensity: pickEnum(
        audio.sfxDensity,
        VALID_SFX_DENSITY,
        DEFAULT_STYLE_PROFILE.audioProfile.sfxDensity,
      ),
    },
    captionStyle: pickEnum(
      record.captionStyle,
      VALID_CAPTION_STYLES,
      DEFAULT_STYLE_PROFILE.captionStyle,
    ),
    typographyPlacement: pickEnum(
      record.typographyPlacement,
      VALID_PLACEMENTS,
      DEFAULT_STYLE_PROFILE.typographyPlacement,
    ),
    overallVibe:
      typeof record.overallVibe === "string" && record.overallVibe.trim()
        ? record.overallVibe.trim()
        : DEFAULT_STYLE_PROFILE.overallVibe,
    hookTimingPattern: pickEnum(
      record.hookTimingPattern,
      VALID_HOOK_PATTERNS,
      DEFAULT_STYLE_PROFILE.hookTimingPattern,
    ),
    pacing: {
      avgSceneDuration: Math.min(
        8,
        Math.max(2, Number(pacing.avgSceneDuration) || 4),
      ),
      sceneCountHint: Math.min(
        8,
        Math.max(3, Number(pacing.sceneCountHint) || 4),
      ),
      totalDurationHint: Math.min(
        30,
        Math.max(10, Number(pacing.totalDurationHint) || 16),
      ),
    },
  };
}

export function mergeStyleProfileEdits(
  base: AdStyleProfile,
  edits: Partial<AdStyleProfile>,
): AdStyleProfile {
  return validateStyleProfile({
    ...base,
    ...edits,
    audioProfile: {
      ...base.audioProfile,
      ...(edits.audioProfile ?? {}),
    },
    pacing: {
      ...base.pacing,
      ...(edits.pacing ?? {}),
    },
  });
}
