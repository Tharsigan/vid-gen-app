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

function trimWords(text: string, maxWords = 7): string {
  return text.trim().split(/\s+/).filter(Boolean).slice(0, maxWords).join(" ");
}

function clampDurationForConstraints(
  value: number,
  constraints?: SceneConstraints,
): number {
  const min = constraints?.minDuration ?? 3;
  const max = constraints?.maxDuration ?? 5;
  if (Number.isNaN(value)) return Math.round((min + max) / 2);
  return Math.min(max, Math.max(min, Math.round(value)));
}

function normalizeMotion(
  value: unknown,
  allowed?: SceneMotion[],
): SceneMotion {
  if (typeof value !== "string") return allowed?.[0] ?? "smooth-drift";
  const normalized = value.toLowerCase().replace(/\s+/g, "-") as SceneMotion;
  if (allowed?.length && !allowed.includes(normalized)) {
    return allowed[0];
  }
  return VALID_MOTIONS.includes(normalized) ? normalized : "smooth-drift";
}

function normalizeTransition(
  value: unknown,
  allowed?: SceneTransition[],
): SceneTransition {
  if (typeof value !== "string") return allowed?.[0] ?? "fade";
  const normalized = value.toLowerCase().replace(/\s+/g, "-") as SceneTransition;
  if (allowed?.length && !allowed.includes(normalized)) {
    return allowed[0];
  }
  return VALID_TRANSITIONS.includes(normalized) ? normalized : "fade";
}

function normalizeEmotion(
  value: unknown,
  dominant?: SceneEmotion,
): SceneEmotion {
  if (typeof value !== "string") return dominant ?? "premium";
  const normalized = value.toLowerCase() as SceneEmotion;
  return VALID_EMOTIONS.includes(normalized) ? normalized : dominant ?? "premium";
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

function normalizeTotalDuration(
  scenes: Scene[],
  maxTotal = 25,
): Scene[] {
  const total = scenes.reduce((sum, scene) => sum + scene.duration, 0);
  if (total <= maxTotal) return scenes;

  const scale = maxTotal / total;
  return scenes.map((scene) => ({
    ...scene,
    duration: Math.max(2, Math.round(scene.duration * scale)),
  }));
}

export function validateScenes(
  raw: unknown,
  constraints?: SceneConstraints,
): Scene[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return MOCK_SCENES;
  }

  const maxWords = constraints?.captionMaxWords ?? 7;
  const maxScenes = constraints?.sceneCount?.[1] ?? 6;

  const scenes: Scene[] = raw
    .slice(0, maxScenes)
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      const text =
        typeof record.text === "string" ? trimWords(record.text, maxWords) : "";
      const duration = clampDurationForConstraints(
        Number(record.duration),
        constraints,
      );
      if (!text) return null;

      const visualStyle =
        typeof record.visualStyle === "string" && record.visualStyle.trim()
          ? record.visualStyle.trim()
          : "cinematic push-in with depth";

      return {
        text,
        duration,
        visualStyle,
        motion: normalizeMotion(record.motion, constraints?.allowedMotions),
        transition: normalizeTransition(
          record.transition,
          constraints?.allowedTransitions,
        ),
        emotion: normalizeEmotion(record.emotion, constraints?.dominantEmotion),
        highlightWords: normalizeHighlightWords(record.highlightWords, text),
      };
    })
    .filter((scene): scene is Scene => scene !== null);

  if (scenes.length === 0) return MOCK_SCENES;

  return normalizeTotalDuration(
    scenes,
    constraints?.totalDurationMax ?? 25,
  );
}

export function parseScenesFromContent(
  content: string,
  constraints?: SceneConstraints,
): Scene[] {
  const trimmed = content.trim();
  if (!trimmed) return MOCK_SCENES;

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return validateScenes(parsed, constraints);
    }
    if (
      parsed &&
      typeof parsed === "object" &&
      Array.isArray((parsed as { scenes?: unknown }).scenes)
    ) {
      return validateScenes(
        (parsed as { scenes: unknown[] }).scenes,
        constraints,
      );
    }
  } catch {
    // fall through to mock
  }

  return MOCK_SCENES;
}
