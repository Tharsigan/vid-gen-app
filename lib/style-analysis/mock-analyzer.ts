import type { AnalysisInput, RawAnalysisResult, VideoStyleAnalyzer } from "./types";

export class MockAnalyzer implements VideoStyleAnalyzer {
  readonly name = "mock";

  async analyze(_input: AnalysisInput): Promise<RawAnalysisResult> {
    return {
      confidence: 0.65,
      profile: {
        tempo: "fast",
        cutFrequency: "high",
        transitionTypes: ["glitch", "flash-cut", "swipe"],
        motionStyle: "whip-pan",
        colorMood: "neon",
        audioProfile: {
          genre: "trap",
          energy: "high",
          bpmEstimate: 128,
          sfxDensity: "high",
        },
        captionStyle: "kinetic",
        typographyPlacement: "center",
        overallVibe:
          "High-energy TikTok ad with rapid cuts, glitch transitions, and bold kinetic captions",
        hookTimingPattern: "immediate",
        pacing: {
          avgSceneDuration: 2.5,
          sceneCountHint: 5,
          totalDurationHint: 14,
        },
      },
    };
  }
}
