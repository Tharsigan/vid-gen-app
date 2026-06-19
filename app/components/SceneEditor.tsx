"use client";

import type { Scene, SceneEmotion, SceneMotion, SceneTransition } from "@/lib/types";
import { Card } from "./ui/Card";
import { Select } from "./ui/Select";
import { cn } from "@/lib/utils";

type SceneEditorProps = {
  scenes: Scene[];
  imageUrls: string[];
  onChange: (scenes: Scene[]) => void;
};

function clampDuration(value: number): number {
  if (Number.isNaN(value)) return 4;
  return Math.min(5, Math.max(3, Math.round(value)));
}

const MOTIONS: SceneMotion[] = [
  "zoom-in",
  "parallax",
  "whip-pan",
  "handheld-shake",
  "smooth-drift",
];

const TRANSITIONS: SceneTransition[] = [
  "fade",
  "zoom-blur",
  "glitch",
  "swipe",
  "flash-cut",
];

const EMOTIONS: SceneEmotion[] = [
  "premium",
  "urgent",
  "energetic",
  "luxury",
  "inspiring",
];

const inputClass = cn(
  "rounded-xl border border-border bg-input-bg px-3 py-2 text-sm text-text",
  "outline-none focus:border-[color:var(--accent)] focus:ring-2 focus:ring-[color:var(--focus-ring)]",
  "transition-[border-color,box-shadow] duration-300",
);

export function SceneEditor({ scenes, imageUrls, onChange }: SceneEditorProps) {
  const updateScene = (index: number, patch: Partial<Scene>) => {
    const next = scenes.map((scene, i) =>
      i === index ? { ...scene, ...patch } : scene,
    );
    onChange(next);
  };

  return (
    <Card interactive className="space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
        Edit Scenes
      </h2>
      {scenes.map((scene, index) => (
        <div
          key={`scene-${index}`}
          className="space-y-3 rounded-xl border border-border bg-surface-muted p-3"
        >
          <div className="flex items-center gap-3">
            {imageUrls[index % imageUrls.length] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrls[index % imageUrls.length]}
                alt={`Scene ${index + 1}`}
                className="h-12 w-12 rounded-lg object-cover ring-1 ring-border"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-surface-elevated text-xs text-text-muted">
                {index + 1}
              </div>
            )}
            <div>
              <span className="text-xs font-medium text-text">
                Scene {index + 1}
                {index === 0 && (
                  <span className="ml-2 rounded bg-danger-bg px-1.5 py-0.5 text-[10px] text-danger">
                    HOOK
                  </span>
                )}
                {index === scenes.length - 1 && (
                  <span className="ml-2 rounded bg-cta-bg px-1.5 py-0.5 text-[10px] text-cta">
                    CTA
                  </span>
                )}
              </span>
              <p className="text-[11px] text-text-muted">{scene.visualStyle}</p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-[1fr_80px]">
            <input
              type="text"
              value={scene.text}
              onChange={(e) => updateScene(index, { text: e.target.value })}
              className={inputClass}
            />
            <input
              type="number"
              min={3}
              max={5}
              value={scene.duration}
              onChange={(e) =>
                updateScene(index, {
                  duration: clampDuration(Number(e.target.value)),
                })
              }
              className={inputClass}
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <Select
              id={`motion-${index}`}
              value={scene.motion}
              onChange={(e) =>
                updateScene(index, { motion: e.target.value as SceneMotion })
              }
              options={MOTIONS.map((m) => ({ value: m, label: m }))}
              className="text-xs"
            />
            <Select
              id={`transition-${index}`}
              value={scene.transition}
              onChange={(e) =>
                updateScene(index, {
                  transition: e.target.value as SceneTransition,
                })
              }
              options={TRANSITIONS.map((t) => ({ value: t, label: t }))}
              className="text-xs"
            />
            <Select
              id={`emotion-${index}`}
              value={scene.emotion}
              onChange={(e) =>
                updateScene(index, { emotion: e.target.value as SceneEmotion })
              }
              options={EMOTIONS.map((em) => ({ value: em, label: em }))}
              className="text-xs"
            />
          </div>
        </div>
      ))}
    </Card>
  );
}
