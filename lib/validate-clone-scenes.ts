import { MOCK_SCENES } from "./mock-scenes";
import type {
  Scene,
  SceneConstraints,
  SceneEmotion,
  SceneMotion,
  SceneTransition,
} from "./types";

const VALID_MOTIONS: SceneMotion[] = [
  "zoom-in",
  "parallax",
  "whip-pan",
  "handheld-shake",
  "smooth-drift",
];

const VALID_TRANSITIONS: SceneTransition[] = [
  "fade",
  "zoom-blur",
  "glitch",
  "swipe",
  "flash-cut",
];

const VALID_EMOTIONS: SceneEmotion[] = [
  "premium",
  "urgent",
  "energetic",
  "luxury",
  "inspiring",
];

function clampDuration(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return Math.round((min + max) / 2);
  return Math.min(max, Math.max(min, Math.round(value)));
}

function trimWords(text: string, maxWords = 7): string {
  return text.trim().split(/\s+/).filter(Boolean).slice(0, maxWords).join(" ");
}

function normalizeMotion(value: unknown, allowed: SceneMotion[]): SceneMotion {
  if (typeof value !== "string") return allowed[0] ?? "smooth-drift";
  const normalized = value.toLowerCase().replace(/\s+/g, "-") as SceneMotion;
  if (allowed.includes(normalized)) return normalized;
  return VALID_MOTIONS.includes(normalized) ? normalized : (allowed[0] ?? "smooth-drift");
}

function normalizeTransition(
  value: unknown,
  allowed: SceneTransition[],
): SceneTransition {
  if (typeof value !== "string") return allowed[0] ?? "fade";
  const normalized = value.toLowerCase().replace(/\s+/g, "-") as SceneTransition;
  if (allowed.includes(normalized)) return normalized;
  return VALID_TRANSITIONS.includes(normalized)
    ? normalized
    : (allowed[0] ?? "fade");
}

function normalizeEmotion(value: unknown, fallback: SceneEmotion): SceneEmotion {
  if (typeof value !== "string") return fallback;
  const normalized = value.toLowerCase() as SceneEmotion;
  return VALID_EMOTIONS.includes(normalized) ? normalized : fallback;
}

function normalizeHighlightWords(value: unknown, text: string): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (!Array.isArray(value)) return words.slice(0, 2);

  const highlights = value
    .filter((item): item is string => typeof item === "string")
    .map((word) => word.trim())
    .filter(Boolean)
    .slice(0, 4);

  return highlights.length > 0 ? highlights : words.slice(0, 2);
}

function normalizeTotalDuration(scenes: Scene[], maxTotal: number): Scene[] {
  const total = scenes.reduce((sum, scene) => sum + scene.duration, 0);
  if (total <= maxTotal) return scenes;

  const scale = maxTotal / total;
  return scenes.map((scene) => ({
    ...scene,
    duration: Math.max(2, Math.round(scene.duration * scale)),
  }));
}

export function validateScenesWithConstraints(
  raw: unknown,
  constraints: SceneConstraints,
): Scene[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return MOCK_SCENES;
  }

  const [minScenes, maxScenes] = constraints.sceneCount;

  const scenes: Scene[] = raw
    .slice(0, maxScenes)
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      const text = trimWords(
        typeof record.text === "string" ? record.text : "",
        constraints.captionMaxWords,
      );
      const duration = clampDuration(
        Number(record.duration),
        constraints.minDuration,
        constraints.maxDuration,
      );
      if (!text) return null;

      const visualStyle =
        typeof record.visualStyle === "string" && record.visualStyle.trim()
          ? record.visualStyle.trim()
          : "style-matched cinematic shot";

      return {
        text,
        duration,
        visualStyle,
        motion: normalizeMotion(record.motion, constraints.allowedMotions),
        transition: normalizeTransition(
          record.transition,
          constraints.allowedTransitions,
        ),
        emotion: normalizeEmotion(record.emotion, constraints.dominantEmotion),
        highlightWords: normalizeHighlightWords(record.highlightWords, text),
      };
    })
    .filter((scene): scene is Scene => scene !== null);

  if (scenes.length < minScenes) return MOCK_SCENES;

  return normalizeTotalDuration(scenes, constraints.totalDurationMax);
}

export function parseCloneScenesFromContent(
  content: string,
  constraints: SceneConstraints,
): Scene[] {
  const trimmed = content.trim();
  if (!trimmed) return MOCK_SCENES;

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return validateScenesWithConstraints(parsed, constraints);
    }
    if (
      parsed &&
      typeof parsed === "object" &&
      Array.isArray((parsed as { scenes?: unknown }).scenes)
    ) {
      return validateScenesWithConstraints(
        (parsed as { scenes: unknown[] }).scenes,
        constraints,
      );
    }
  } catch {
    // fall through
  }

  return MOCK_SCENES;
}
