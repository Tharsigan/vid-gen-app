import type {
  CreativeConcept,
  CreativeRenderModeId,
  ImageAnalysis,
} from "./types";

export type SelectionSignals = {
  script: string;
  imageAnalysis: ImageAnalysis;
};

const URGENT_KEYWORDS = [
  "now",
  "hurry",
  "limited",
  "last",
  "don't miss",
  "act fast",
  "today",
  "urgent",
  "sale",
  "free",
];

const LUXURY_KEYWORDS = [
  "luxury",
  "premium",
  "exclusive",
  "elegant",
  "crafted",
  "refined",
  "bespoke",
  "heritage",
];

const EMOTIONAL_KEYWORDS = [
  "story",
  "journey",
  "dream",
  "believe",
  "transform",
  "inspire",
  "feel",
  "heart",
  "life",
];

const HYPE_KEYWORDS = [
  "insane",
  "viral",
  "crazy",
  "explosive",
  "game-changer",
  "mind-blowing",
  "hype",
  "fire",
];

function scoreScriptTone(script: string): Record<CreativeRenderModeId, number> {
  const lower = script.toLowerCase();
  const scores: Record<CreativeRenderModeId, number> = {
    "neon-reveal": 0,
    "luxury-3d": 0,
    "cinematic-story": 0,
    "viral-hype": 0,
  };

  for (const kw of URGENT_KEYWORDS) {
    if (lower.includes(kw)) scores["viral-hype"] += 2;
  }
  for (const kw of LUXURY_KEYWORDS) {
    if (lower.includes(kw)) scores["luxury-3d"] += 2;
  }
  for (const kw of EMOTIONAL_KEYWORDS) {
    if (lower.includes(kw)) scores["cinematic-story"] += 2;
  }
  for (const kw of HYPE_KEYWORDS) {
    if (lower.includes(kw)) scores["neon-reveal"] += 2;
    scores["viral-hype"] += 1;
  }

  return scores;
}

function scoreImageAnalysis(
  analysis: ImageAnalysis,
): Record<CreativeRenderModeId, number> {
  const scores: Record<CreativeRenderModeId, number> = {
    "neon-reveal": 0,
    "luxury-3d": 0,
    "cinematic-story": 0,
    "viral-hype": 0,
  };

  if (analysis.avgBrightness < 0.4 && analysis.avgSaturation > 0.5) {
    scores["neon-reveal"] += 3;
  }
  if (analysis.avgSaturation < 0.4 && analysis.avgBrightness > 0.45) {
    scores["luxury-3d"] += 3;
  }
  if (analysis.dominantMood === "luxury" || analysis.dominantMood === "warm") {
    scores["luxury-3d"] += 2;
  }
  if (analysis.dominantMood === "neon" || analysis.dominantMood === "dark") {
    scores["neon-reveal"] += 2;
  }
  if (analysis.dominantMood === "cinematic") {
    scores["cinematic-story"] += 2;
  }
  if (analysis.dominantMood === "high-contrast") {
    scores["viral-hype"] += 3;
  }

  switch (analysis.imageCategory) {
    case "food":
    case "fashion":
      scores["luxury-3d"] += 2;
      break;
    case "tech":
      scores["neon-reveal"] += 2;
      break;
    case "product":
      scores["luxury-3d"] += 1;
      scores["cinematic-story"] += 1;
      break;
  }

  return scores;
}

function scoreConceptStyle(
  concept: CreativeConcept,
): Record<CreativeRenderModeId, number> {
  const scores: Record<CreativeRenderModeId, number> = {
    "neon-reveal": 0,
    "luxury-3d": 0,
    "cinematic-story": 0,
    "viral-hype": 0,
  };

  const style = concept.style.toLowerCase();
  if (style.includes("energy") || style.includes("neon")) {
    scores["neon-reveal"] += 1;
  }
  if (style.includes("luxury") || style.includes("premium")) {
    scores["luxury-3d"] += 1;
  }
  if (style.includes("emotional") || style.includes("story")) {
    scores["cinematic-story"] += 1;
  }
  if (style.includes("hype") || style.includes("viral")) {
    scores["viral-hype"] += 1;
  }

  scores[concept.renderModeId] += 2;
  return scores;
}

const REASON_LABELS: Record<CreativeRenderModeId, string> = {
  "neon-reveal": "High-energy neon style matches dark, saturated visuals and hype copy",
  "luxury-3d": "Premium luxury aesthetic suits product imagery and refined script tone",
  "cinematic-story": "Emotional storytelling pacing fits the script and visual mood",
  "viral-hype": "Fast-cut viral energy aligns with urgent copy and bold visuals",
};

export function selectBestConcept(
  concepts: CreativeConcept[],
  signals: SelectionSignals,
): { selectedId: string; reason: string } {
  if (concepts.length === 0) {
    return { selectedId: "", reason: "No concepts available" };
  }

  if (concepts.length === 1) {
    return {
      selectedId: concepts[0].id,
      reason: REASON_LABELS[concepts[0].renderModeId],
    };
  }

  const scriptScores = scoreScriptTone(signals.script);
  const imageScores = scoreImageAnalysis(signals.imageAnalysis);

  let bestConcept = concepts[0];
  let bestScore = -1;

  for (const concept of concepts) {
    const styleScores = scoreConceptStyle(concept);
    const total =
      styleScores[concept.renderModeId] +
      scriptScores[concept.renderModeId] * 1.5 +
      imageScores[concept.renderModeId] * 1.5;

    if (total > bestScore) {
      bestScore = total;
      bestConcept = concept;
    }
  }

  return {
    selectedId: bestConcept.id,
    reason: REASON_LABELS[bestConcept.renderModeId],
  };
}

export function pickRandomConcept(concepts: CreativeConcept[]): CreativeConcept {
  return concepts[Math.floor(Math.random() * concepts.length)];
}
