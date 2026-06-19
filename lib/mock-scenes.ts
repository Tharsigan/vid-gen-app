import type { Scene } from "./types";

export const MOCK_SCENES: Scene[] = [
  {
    text: "Stop scrolling. This changes everything.",
    duration: 4,
    visualStyle: "slow cinematic zoom with parallax depth",
    motion: "parallax",
    transition: "zoom-blur",
    emotion: "urgent",
    highlightWords: ["changes", "everything"],
  },
  {
    text: "Built for founders who move fast",
    duration: 4,
    visualStyle: "smooth drift with subtle rotation",
    motion: "smooth-drift",
    transition: "swipe",
    emotion: "premium",
    highlightWords: ["founders", "fast"],
  },
  {
    text: "Launch in minutes. Scale for years.",
    duration: 4,
    visualStyle: "dramatic push-in with depth layers",
    motion: "zoom-in",
    transition: "glitch",
    emotion: "energetic",
    highlightWords: ["minutes", "Scale"],
  },
  {
    text: "Claim your edge — start free today",
    duration: 5,
    visualStyle: "hero close-up with light leak glow",
    motion: "handheld-shake",
    transition: "flash-cut",
    emotion: "inspiring",
    highlightWords: ["edge", "free"],
  },
];
