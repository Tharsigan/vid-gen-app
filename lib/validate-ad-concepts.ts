import { ALL_RENDER_MODE_IDS, getRenderModePreset } from "./motion-presets";
import { MOCK_CONCEPTS } from "./mock-concepts";
import type {
  CreativeConcept,
  CreativeRenderModeId,
  SceneTransition,
} from "./types";

const VALID_TRANSITIONS: SceneTransition[] = [
  "fade",
  "zoom-blur",
  "glitch",
  "swipe",
  "flash-cut",
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

function normalizeTransitions(value: unknown): SceneTransition[] {
  if (!Array.isArray(value)) return ["fade"];
  const normalized = value
    .filter((t): t is string => typeof t === "string")
    .map((t) => t.toLowerCase().replace(/\s+/g, "-") as SceneTransition)
    .filter((t) => VALID_TRANSITIONS.includes(t));
  return normalized.length > 0 ? normalized : ["fade"];
}

function normalizeConcept(raw: unknown, index: number): CreativeConcept | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;

  const renderModeId = record.renderModeId ?? record.renderMode;
  if (
    typeof renderModeId !== "string" ||
    !ALL_RENDER_MODE_IDS.includes(renderModeId as CreativeRenderModeId)
  ) {
    return null;
  }

  const mode = renderModeId as CreativeRenderModeId;
  const preset = getRenderModePreset(mode);

  const name =
    typeof record.name === "string" && record.name.trim()
      ? record.name.trim()
      : preset.displayName;

  const description =
    typeof record.description === "string" && record.description.trim()
      ? record.description.trim()
      : preset.description;

  const id =
    typeof record.id === "string" && record.id.trim()
      ? record.id.trim()
      : `concept-${slugify(name)}-${index}`;

  return {
    id,
    name,
    description,
    renderModeId: mode,
    style:
      typeof record.style === "string" && record.style.trim()
        ? record.style.trim()
        : preset.styleTags[0] ?? "cinematic",
    transitions: normalizeTransitions(record.transitions),
    motion:
      typeof record.motion === "string" && record.motion.trim()
        ? record.motion.trim()
        : "cinematic",
    typography:
      typeof record.typography === "string" && record.typography.trim()
        ? record.typography.trim()
        : preset.typographyHint,
    bgStyle:
      typeof record.bgStyle === "string" && record.bgStyle.trim()
        ? record.bgStyle.trim()
        : preset.bgStyleHint,
  };
}

export function validateAdConcepts(raw: unknown): CreativeConcept[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return MOCK_CONCEPTS;
  }

  const concepts = raw
    .map((item, index) => normalizeConcept(item, index))
    .filter((c): c is CreativeConcept => c !== null);

  if (concepts.length === 0) return MOCK_CONCEPTS;

  return concepts.slice(0, 5);
}

export function parseConceptsFromContent(content: string): CreativeConcept[] {
  const trimmed = content.trim();
  if (!trimmed) return MOCK_CONCEPTS;

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return validateAdConcepts(parsed);
    }
    if (parsed && typeof parsed === "object") {
      const record = parsed as Record<string, unknown>;
      if (Array.isArray(record.concepts)) {
        return validateAdConcepts(record.concepts);
      }
    }
  } catch {
    // fall through
  }

  return MOCK_CONCEPTS;
}

export function ensureUniqueConcepts(
  concepts: CreativeConcept[],
): CreativeConcept[] {
  const seen = new Set<CreativeRenderModeId>();
  const unique: CreativeConcept[] = [];

  for (const concept of concepts) {
    if (!seen.has(concept.renderModeId)) {
      seen.add(concept.renderModeId);
      unique.push(concept);
    }
  }

  if (unique.length < 3) {
    for (const mock of MOCK_CONCEPTS) {
      if (!seen.has(mock.renderModeId)) {
        unique.push({ ...mock, id: `${mock.id}-${unique.length}` });
        seen.add(mock.renderModeId);
      }
      if (unique.length >= 3) break;
    }
  }

  return unique;
}
