import { HeuristicAnalyzer } from "./heuristic-analyzer";
import { MockAnalyzer } from "./mock-analyzer";
import type { VideoStyleAnalyzer } from "./types";

const PROVIDERS: Record<string, () => VideoStyleAnalyzer> = {
  mock: () => new MockAnalyzer(),
  heuristic: () => new HeuristicAnalyzer(),
};

export function getStyleAnalyzer(): VideoStyleAnalyzer {
  const provider = process.env.STYLE_ANALYZER_PROVIDER ?? "heuristic";
  const factory = PROVIDERS[provider] ?? PROVIDERS.heuristic;
  return factory();
}

export function getAnalyzerWithFallback(): VideoStyleAnalyzer {
  const primary = getStyleAnalyzer();
  const fallback = new HeuristicAnalyzer();
  const mock = new MockAnalyzer();

  return {
    name: primary.name,
    async analyze(input) {
      try {
        return await primary.analyze(input);
      } catch {
        try {
          return await fallback.analyze(input);
        } catch {
          return mock.analyze(input);
        }
      }
    },
  };
}
