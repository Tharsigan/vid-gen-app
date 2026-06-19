import type { RawAnalysisResult, VideoStyleAnalyzer } from "../types";

/** Stub for future OpenAI video understanding integration */
export class OpenAIVideoAnalyzer implements VideoStyleAnalyzer {
  readonly name = "openai";

  async analyze(): Promise<RawAnalysisResult> {
    throw new Error("OpenAI video analyzer not yet implemented");
  }
}
