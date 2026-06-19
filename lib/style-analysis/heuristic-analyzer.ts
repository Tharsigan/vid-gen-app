import type { AdStyleProfile, SceneMotion, SceneTransition } from "../types";
import type { RawAnalysisResult, VideoStyleAnalyzer } from "./types";

function avgShotLength(
  durationSec: number,
  cutTimestamps: number[],
): number {
  if (cutTimestamps.length === 0) return durationSec;
  const boundaries = [0, ...cutTimestamps, durationSec];
  let total = 0;
  for (let i = 1; i < boundaries.length; i++) {
    total += boundaries[i] - boundaries[i - 1];
  }
  return total / (boundaries.length - 1);
}

function inferTempo(avgShot: number): AdStyleProfile["tempo"] {
  if (avgShot < 2.5) return "fast";
  if (avgShot > 4.5) return "slow";
  return "medium";
}

function inferCutFrequency(
  durationSec: number,
  cutCount: number,
): AdStyleProfile["cutFrequency"] {
  const cutsPerSec = cutCount / Math.max(durationSec, 1);
  if (cutsPerSec > 0.35) return "high";
  if (cutsPerSec > 0.15) return "medium";
  return "low";
}

function inferColorMood(
  brightness: number,
  saturation: number,
  variance: number,
): AdStyleProfile["colorMood"] {
  if (brightness < 0.35) return "dark";
  if (saturation > 0.55 && variance > 0.08) return "neon";
  if (brightness > 0.65 && saturation < 0.4) return "warm";
  if (brightness < 0.5 && saturation < 0.35) return "luxury";
  if (variance > 0.12) return "high-contrast";
  return "cinematic";
}

function inferTransitions(
  tempo: AdStyleProfile["tempo"],
  colorMood: AdStyleProfile["colorMood"],
): SceneTransition[] {
  if (tempo === "fast" && colorMood === "neon") {
    return ["glitch", "flash-cut", "swipe"];
  }
  if (tempo === "fast") return ["flash-cut", "swipe", "zoom-blur"];
  if (colorMood === "luxury") return ["fade", "zoom-blur"];
  if (tempo === "slow") return ["fade", "zoom-blur"];
  return ["fade", "zoom-blur", "swipe"];
}

function inferMotion(
  tempo: AdStyleProfile["tempo"],
  cutFreq: AdStyleProfile["cutFrequency"],
): SceneMotion | "mixed" {
  if (tempo === "fast" && cutFreq === "high") return "whip-pan";
  if (tempo === "fast") return "handheld-shake";
  if (tempo === "slow") return "smooth-drift";
  return "mixed";
}

function inferCaptionStyle(
  tempo: AdStyleProfile["tempo"],
): AdStyleProfile["captionStyle"] {
  if (tempo === "fast") return "kinetic";
  if (tempo === "slow") return "minimal";
  return "bold";
}

function inferBpm(tempo: AdStyleProfile["tempo"], energy: number): number {
  const base = tempo === "fast" ? 125 : tempo === "slow" ? 85 : 105;
  return Math.round(base + energy * 10);
}

function buildVibe(
  tempo: AdStyleProfile["tempo"],
  colorMood: AdStyleProfile["colorMood"],
  cutFreq: AdStyleProfile["cutFrequency"],
): string {
  const tempoLabel =
    tempo === "fast" ? "rapid-fire" : tempo === "slow" ? "cinematic slow" : "balanced";
  return `${tempoLabel} ${colorMood} ad with ${cutFreq} cut frequency and ${colorMood} visual tone`;
}

export class HeuristicAnalyzer implements VideoStyleAnalyzer {
  readonly name = "heuristic";

  async analyze(input: import("./types").AnalysisInput): Promise<RawAnalysisResult> {
    const { videoDurationSec, sceneCutTimestamps, avgBrightness, brightnessVariance, avgSaturation } =
      input;

    const avgShot = avgShotLength(videoDurationSec, sceneCutTimestamps);
    const tempo = inferTempo(avgShot);
    const cutFrequency = inferCutFrequency(
      videoDurationSec,
      sceneCutTimestamps.length,
    );
    const colorMood = inferColorMood(
      avgBrightness,
      avgSaturation,
      brightnessVariance,
    );
    const transitionTypes = inferTransitions(tempo, colorMood);
    const motionStyle = inferMotion(tempo, cutFrequency);
    const captionStyle = inferCaptionStyle(tempo);
    const energy =
      tempo === "fast" ? "high" : tempo === "slow" ? "low" : "medium";
    const energyNum = energy === "high" ? 2 : energy === "low" ? 0 : 1;

    const sceneCountHint = Math.min(
      6,
      Math.max(3, Math.round(videoDurationSec / avgShot)),
    );

    const profile: Partial<AdStyleProfile> = {
      tempo,
      cutFrequency,
      transitionTypes,
      motionStyle,
      colorMood,
      audioProfile: {
        genre: tempo === "fast" ? "trap" : colorMood === "luxury" ? "cinematic" : "electronic",
        energy: energy as AdStyleProfile["audioProfile"]["energy"],
        bpmEstimate: inferBpm(tempo, energyNum),
        sfxDensity:
          cutFrequency === "high"
            ? "high"
            : cutFrequency === "low"
              ? "low"
              : "medium",
      },
      captionStyle,
      typographyPlacement: captionStyle === "kinetic" ? "center" : "lower-third",
      overallVibe: buildVibe(tempo, colorMood, cutFrequency),
      hookTimingPattern: tempo === "fast" ? "immediate" : "build-up",
      pacing: {
        avgSceneDuration: Math.round(avgShot * 10) / 10,
        sceneCountHint,
        totalDurationHint: Math.min(25, Math.round(videoDurationSec)),
      },
    };

    const confidence = Math.min(
      0.9,
      0.5 + sceneCutTimestamps.length * 0.05 + input.frameCount * 0.02,
    );

    return { profile, confidence };
  }
}
