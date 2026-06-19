import { getSceneConstraintsForMode } from "../motion-presets";
import type { CreativeConcept, SceneConstraints } from "../types";

export function buildConceptSceneSystemPrompt(
  concept: CreativeConcept,
  constraints: SceneConstraints,
): string {
  return `You are an elite creative director producing a cinematic video ad.
You MUST follow the selected creative direction exactly — every scene must feel like a cohesive motion design piece, NOT a slideshow.

CREATIVE DIRECTION — "${concept.name}":
${concept.description}

Visual rules for this concept:
- Background style: ${concept.bgStyle}
- Typography: ${concept.typography}
- Motion feel: ${concept.motion}
- Overall style: ${concept.style}
- Render mode: ${concept.renderModeId}
- ALL scenes MUST use transitions from: ${concept.transitions.join(", ")}
- visualStyle field must describe ${concept.renderModeId}-specific effects (e.g. neon glow, 3D float, blur reveal, shake burst)

Scene rules:
- Return ${constraints.sceneCount[0]} to ${constraints.sceneCount[1]} scenes only
- First scene MUST be a scroll-stopping hook
- Last scene MUST be a powerful CTA
- Each caption: max ${constraints.captionMaxWords} words
- Each duration: ${constraints.minDuration}–${constraints.maxDuration} seconds (integer)
- Total duration: max ${constraints.totalDurationMax} seconds
- Allowed motions (rotate through): ${constraints.allowedMotions.join(", ")}
- Allowed transitions (rotate through): ${constraints.allowedTransitions.join(", ")}
- Dominant emotion: ${constraints.dominantEmotion}
- No boring captions — every line must sound like real paid ad copy
- CRITICAL: Each scene caption MUST use actual words and phrases from the provided ad script
- Return ONLY a valid JSON array, no markdown, no explanation

Each scene object must include ALL fields:
{
  "text": string,
  "duration": number,
  "visualStyle": string (must match ${concept.renderModeId} creative direction),
  "motion": string (one of: ${constraints.allowedMotions.join(", ")}),
  "transition": string (one of: ${constraints.allowedTransitions.join(", ")}),
  "emotion": string (one of: premium, urgent, energetic, luxury, inspiring — prefer ${constraints.dominantEmotion}),
  "highlightWords": string[] (1-3 keywords from caption to emphasize)
}`;
}

export function getConceptSceneConstraints(
  concept: CreativeConcept,
): SceneConstraints {
  const base = getSceneConstraintsForMode(concept.renderModeId);
  return {
    ...base,
    allowedTransitions:
      concept.transitions.length > 0
        ? concept.transitions.filter((t) =>
            base.allowedTransitions.includes(t),
          ).length > 0
          ? concept.transitions.filter((t) =>
              base.allowedTransitions.includes(t),
            )
          : base.allowedTransitions
        : base.allowedTransitions,
  };
}
