import type { AdStyleProfile } from "../types";

export type VideoMetadata = {
  videoDurationSec: number;
  frameCount: number;
  sceneCutTimestamps: number[];
  avgBrightness: number;
  brightnessVariance: number;
  avgSaturation: number;
  frameDataUrls?: string[];
};

export type RawAnalysisResult = {
  profile: Partial<AdStyleProfile>;
  confidence: number;
};

export type AnalysisInput = VideoMetadata;

export interface VideoStyleAnalyzer {
  readonly name: string;
  analyze(input: AnalysisInput): Promise<RawAnalysisResult>;
}
