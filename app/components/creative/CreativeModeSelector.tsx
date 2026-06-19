"use client";

import type { CreativeConcept, CreativeMode } from "@/lib/types";
import { Card } from "../ui/Card";
import { SegmentedControl } from "../ui/SegmentedControl";
import { ConceptPreviewGrid } from "./ConceptPreviewGrid";

const CREATIVE_MODE_OPTIONS = [
  { value: "auto" as const, label: "Auto" },
  { value: "manual" as const, label: "Manual" },
  { value: "shuffle" as const, label: "Shuffle" },
];

type CreativeModeSelectorProps = {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  creativeMode: CreativeMode;
  onCreativeModeChange: (mode: CreativeMode) => void;
  concepts: CreativeConcept[];
  selectedConceptId: string | null;
  onConceptSelect: (concept: CreativeConcept) => void;
  selectionReason?: string;
  loading?: boolean;
};

export function CreativeModeSelector({
  enabled,
  onEnabledChange,
  creativeMode,
  onCreativeModeChange,
  concepts,
  selectedConceptId,
  onConceptSelect,
  selectionReason,
  loading,
}: CreativeModeSelectorProps) {
  return (
    <Card variant="glass">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-text">
              Creative Director
            </h3>
            <p className="mt-0.5 text-xs text-text-secondary">
              AI generates multiple editing concepts and picks the best one
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => onEnabledChange(!enabled)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${
              enabled ? "bg-primary-from" : "bg-segmented-bg"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ${
                enabled ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {enabled && (
          <>
            <SegmentedControl
              options={CREATIVE_MODE_OPTIONS}
              value={creativeMode}
              onChange={onCreativeModeChange}
            />

            {loading && (
              <p className="text-center text-xs text-text-muted">
                Generating creative concepts…
              </p>
            )}

            {!loading && concepts.length > 0 && (
              <ConceptPreviewGrid
                concepts={concepts}
                selectedId={selectedConceptId}
                onSelect={
                  creativeMode === "manual" ? onConceptSelect : undefined
                }
                selectionReason={
                  creativeMode === "auto" ? selectionReason : undefined
                }
              />
            )}

            {creativeMode === "manual" && concepts.length > 0 && (
              <p className="text-xs text-text-muted">
                Tap a concept card to select your creative direction
              </p>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
