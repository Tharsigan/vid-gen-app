"use client";

import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { cn } from "@/lib/utils";
import type { CreativeConcept } from "@/lib/types";

type ConceptPreviewCardProps = {
  concept: CreativeConcept;
  selected: boolean;
  onSelect?: () => void;
};

export function ConceptPreviewCard({
  concept,
  selected,
  onSelect,
}: ConceptPreviewCardProps) {
  const content = (
    <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-text">{concept.name}</h4>
          <Badge className={selected ? undefined : "border-border bg-surface text-text-muted"}>
            {concept.style}
          </Badge>
        </div>
        <p className="text-xs leading-relaxed text-text-secondary">
          {concept.description}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {concept.transitions.map((t) => (
            <span
              key={t}
              className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-text-muted"
            >
              {t}
            </span>
          ))}
        </div>
        <p className="text-[10px] text-text-muted">
          {concept.motion} · {concept.typography}
        </p>
      </div>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={onSelect}
        className={cn(
          "w-full rounded-2xl text-left transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]",
        )}
      >
        <Card
          variant="glass"
          interactive
          className={cn(
            selected
              ? "border-primary-from ring-2 ring-primary-from/40"
              : "hover:border-border-strong",
          )}
        >
          {content}
        </Card>
      </button>
    );
  }

  return (
    <Card variant="glass" className={selected ? "border-primary-from ring-2 ring-primary-from/40" : undefined}>
      {content}
    </Card>
  );
}
