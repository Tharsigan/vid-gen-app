import { NextResponse } from "next/server";
import { getAnalyzerWithFallback } from "@/lib/style-analysis/analyzer-registry";
import { MockAnalyzer } from "@/lib/style-analysis/mock-analyzer";
import type { VideoMetadata } from "@/lib/style-analysis/types";
import { mapProfileToRenderConfig } from "@/lib/style-mapper";
import { validateStyleProfile } from "@/lib/validate-style-profile";

type RequestBody = {
  videoMetadata?: VideoMetadata;
  useMock?: boolean;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RequestBody;
    const metadata = body.videoMetadata;

    if (!metadata || !metadata.videoDurationSec) {
      return NextResponse.json(
        { error: "videoMetadata with videoDurationSec is required" },
        { status: 400 },
      );
    }

    const analyzer = body.useMock ? new MockAnalyzer() : getAnalyzerWithFallback();
    const result = await analyzer.analyze(metadata);

    const styleProfile = validateStyleProfile(result.profile);
    const renderStyleConfig = mapProfileToRenderConfig(styleProfile);

    return NextResponse.json({
      styleProfile,
      renderStyleConfig,
      analysisMeta: {
        provider: analyzer.name,
        confidence: result.confidence,
        frameCount: metadata.frameCount,
        videoDurationSec: metadata.videoDurationSec,
      },
    });
  } catch {
    const mock = new MockAnalyzer();
    const result = await mock.analyze({
      videoDurationSec: 15,
      frameCount: 0,
      sceneCutTimestamps: [],
      avgBrightness: 0.5,
      brightnessVariance: 0.1,
      avgSaturation: 0.4,
    });
    const styleProfile = validateStyleProfile(result.profile);
    return NextResponse.json({
      styleProfile,
      renderStyleConfig: mapProfileToRenderConfig(styleProfile),
      analysisMeta: {
        provider: "mock",
        confidence: 0.5,
        frameCount: 0,
        videoDurationSec: 15,
      },
    });
  }
}
