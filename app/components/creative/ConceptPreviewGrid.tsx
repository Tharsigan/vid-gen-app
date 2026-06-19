"use client";

import type { CreativeConcept } from "@/lib/types";
import { ConceptPreviewCard } from "./ConceptPreviewCard";

type ConceptPreviewGridProps = {
  concepts: CreativeConcept[];
  selectedId: string | null;
  onSelect?: (concept: CreativeConcept) => void;
  selectionReason?: string;
};

export function ConceptPreviewGrid({
  concepts,
  selectedId,
  onSelect,
  selectionReason,
}: ConceptPreviewGridProps) {
  if (concepts.length === 0) return null;

  return (
    <div className="space-y-3">
      {selectionReason && (
        <p className="text-xs text-text-muted">{selectionReason}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {concepts.map((concept) => (
          <ConceptPreviewCard
            key={concept.id}
            concept={concept}
            selected={concept.id === selectedId}
            onSelect={onSelect ? () => onSelect(concept) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
