import { CREATIVE_RENDER_MODES } from "./motion-presets";
import type { CreativeConcept } from "./types";

export const MOCK_CONCEPTS: CreativeConcept[] = [
  {
    id: "mock-neon-reveal",
    name: CREATIVE_RENDER_MODES["neon-reveal"].displayName,
    description: CREATIVE_RENDER_MODES["neon-reveal"].description,
    renderModeId: "neon-reveal",
    style: "high-energy",
    transitions: ["glitch", "flash-cut", "zoom-blur"],
    motion: "fast aggressive",
    typography: CREATIVE_RENDER_MODES["neon-reveal"].typographyHint,
    bgStyle: CREATIVE_RENDER_MODES["neon-reveal"].bgStyleHint,
  },
  {
    id: "mock-luxury-3d",
    name: CREATIVE_RENDER_MODES["luxury-3d"].displayName,
    description: CREATIVE_RENDER_MODES["luxury-3d"].description,
    renderModeId: "luxury-3d",
    style: "luxury",
    transitions: ["fade", "zoom-blur"],
    motion: "slow cinematic",
    typography: CREATIVE_RENDER_MODES["luxury-3d"].typographyHint,
    bgStyle: CREATIVE_RENDER_MODES["luxury-3d"].bgStyleHint,
  },
  {
    id: "mock-cinematic-story",
    name: CREATIVE_RENDER_MODES["cinematic-story"].displayName,
    description: CREATIVE_RENDER_MODES["cinematic-story"].description,
    renderModeId: "cinematic-story",
    style: "emotional",
    transitions: ["fade", "swipe"],
    motion: "medium paced storytelling",
    typography: CREATIVE_RENDER_MODES["cinematic-story"].typographyHint,
    bgStyle: CREATIVE_RENDER_MODES["cinematic-story"].bgStyleHint,
  },
  {
    id: "mock-viral-hype",
    name: CREATIVE_RENDER_MODES["viral-hype"].displayName,
    description: CREATIVE_RENDER_MODES["viral-hype"].description,
    renderModeId: "viral-hype",
    style: "hype",
    transitions: ["flash-cut", "glitch", "zoom-blur"],
    motion: "fast cuts with shake",
    typography: CREATIVE_RENDER_MODES["viral-hype"].typographyHint,
    bgStyle: CREATIVE_RENDER_MODES["viral-hype"].bgStyleHint,
  },
];

export const DEFAULT_MOCK_CONCEPT = MOCK_CONCEPTS[0];
