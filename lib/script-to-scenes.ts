import type { Scene, SceneEmotion, SceneMotion, SceneTransition } from "./types";

const MOTIONS: SceneMotion[] = [
  "parallax",
  "zoom-in",
  "smooth-drift",
  "handheld-shake",
  "whip-pan",
];
const TRANSITIONS: SceneTransition[] = [
  "zoom-blur",
  "swipe",
  "glitch",
  "flash-cut",
  "fade",
];
const EMOTIONS: SceneEmotion[] = [
  "urgent",
  "premium",
  "energetic",
  "inspiring",
  "luxury",
];

function splitScriptLines(script: string): string[] {
  const normalized = script
    .replace(/\r\n/g, "\n")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (normalized.length > 1) return normalized;

  const sentences = script
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length > 1) return sentences;

  const words = script.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 7) return [words.join(" ")];

  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 7) {
    chunks.push(words.slice(i, i + 7).join(" "));
  }
  return chunks;
}

function trimToMaxWords(text: string, maxWords = 7): string {
  return text.trim().split(/\s+/).filter(Boolean).slice(0, maxWords).join(" ");
}

function pickHighlightWords(text: string): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= 2) return [...words];
  const mid = Math.floor(words.length / 2);
  return [words[mid]!, words[words.length - 1]!].filter(Boolean);
}

/**
 * Build scene captions directly from ad script text so on-screen words
 * always come from the user's script.
 */
export function scenesFromScript(script: string): Scene[] {
  const trimmed = script.trim();
  if (!trimmed) return [];

  const lines = splitScriptLines(trimmed).map((line) => trimToMaxWords(line));
  const capped = lines.slice(0, 6);

  if (capped.length === 0) return [];

  return capped.map((text, index) => {
    const isLast = index === capped.length - 1;
    return {
      text,
      duration: isLast ? 5 : 4,
      visualStyle: "cinematic push-in with depth",
      motion: MOTIONS[index % MOTIONS.length]!,
      transition: TRANSITIONS[index % TRANSITIONS.length]!,
      emotion: isLast ? "inspiring" : EMOTIONS[index % EMOTIONS.length]!,
      highlightWords: pickHighlightWords(text),
    };
  });
}
