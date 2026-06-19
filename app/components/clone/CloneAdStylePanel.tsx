"use client";

import { ScanSearch } from "lucide-react";
import type {
  AdStyleProfile,
  RenderStyleConfig,
  StyleAnalysisMeta,
} from "@/lib/types";
import { Button } from "../ui/Button";
import { ScriptTextarea } from "../form/ScriptTextarea";
import { ReferenceVideoUpload } from "./ReferenceVideoUpload";
import { StyleProfileEditor } from "./StyleProfileEditor";

type CloneAdStylePanelProps = {
  referenceVideoUrl: string | null;
  onReferenceVideoChange: (url: string | null) => void;
  imageUrls: string[];
  onImageUrlsChange: (urls: string[]) => void;
  script: string;
  onScriptChange: (script: string) => void;
  styleProfile: AdStyleProfile | null;
  onStyleProfileChange: (profile: AdStyleProfile) => void;
  analysisMeta: StyleAnalysisMeta | null;
  analyzing: boolean;
  enhancingScript: boolean;
  generating: boolean;
  generateDisabled?: boolean;
  generateHint?: string;
  onAnalyzeStyle: () => void;
  onEnhanceScript: () => void;
  onGenerate: () => void;
  error: string | null;
};

export function CloneAdStylePanel({
  referenceVideoUrl,
  onReferenceVideoChange,
  imageUrls,
  onImageUrlsChange,
  script,
  onScriptChange,
  styleProfile,
  onStyleProfileChange,
  analysisMeta,
  analyzing,
  enhancingScript,
  generating,
  generateDisabled = false,
  generateHint,
  onAnalyzeStyle,
  onEnhanceScript,
  onGenerate,
  error,
}: CloneAdStylePanelProps) {
  const canAnalyze = !!referenceVideoUrl && !analyzing;
  const canGenerate =
    !!styleProfile &&
    imageUrls.length > 0 &&
    !generating &&
    !analyzing &&
    !generateDisabled;

  return (
    <div className="flex flex-col gap-6">
      <ReferenceVideoUpload
        videoUrl={referenceVideoUrl}
        onChange={onReferenceVideoChange}
      />

      <ScriptTextarea
        value={script}
        onChange={onScriptChange}
        onEnhance={onEnhanceScript}
        enhancing={enhancingScript}
      />

      <Button
        variant="secondary"
        loading={analyzing}
        disabled={!canAnalyze}
        onClick={onAnalyzeStyle}
        className="w-full"
      >
        {!analyzing && <ScanSearch className="h-4 w-4" />}
        {analyzing ? "Analyzing Style..." : "Analyze Style"}
      </Button>

      {styleProfile && (
        <StyleProfileEditor
          profile={styleProfile}
          onChange={onStyleProfileChange}
          analysisProvider={analysisMeta?.provider}
          confidence={analysisMeta?.confidence}
        />
      )}

      {styleProfile && (
        <div className="group relative">
          <div
            aria-hidden
            className="absolute -inset-1 rounded-2xl opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-30"
            style={{
              background:
                "linear-gradient(to right, var(--primary-from), var(--primary-to))",
            }}
          />
          <Button
            variant="primary"
            loading={generating}
            disabled={!canGenerate}
            onClick={onGenerate}
            className="relative w-full py-3.5"
          >
            {generating ? "Generating Matching Ad..." : "Generate Matching Ad"}
          </Button>
        </div>
      )}

      {generateHint && !canGenerate && !generating && (
        <p className="text-center text-xs text-text-secondary">{generateHint}</p>
      )}

      {error && (
        <p className="text-center text-sm text-warning">{error}</p>
      )}
    </div>
  );
}
