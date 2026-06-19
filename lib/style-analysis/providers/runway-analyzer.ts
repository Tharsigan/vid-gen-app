import type { RawAnalysisResult, VideoStyleAnalyzer } from "../types";

/** Stub for future Runway video analysis integration */
export class RunwayAnalyzer implements VideoStyleAnalyzer {
  readonly name = "runway";

  async analyze(): Promise<RawAnalysisResult> {
    throw new Error("Runway analyzer not yet implemented");
  }
}
