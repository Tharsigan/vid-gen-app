"use client";

import type {
  AdStyleProfile,
  BgmGenre,
  BgmIntensity,
  CaptionStyle,
  ColorMood,
  CutFrequency,
  HookTimingPattern,
  SceneMotion,
  SceneTransition,
  SfxDensity,
  StyleTempo,
} from "@/lib/types";
import { mergeStyleProfileEdits } from "@/lib/validate-style-profile";

type StyleProfileEditorProps = {
  profile: AdStyleProfile;
  onChange: (profile: AdStyleProfile) => void;
  analysisProvider?: string;
  confidence?: number;
};

function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-wide text-text-muted">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="rounded-lg border border-border bg-surface-elevated px-2.5 py-1.5 text-sm text-text"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function StyleProfileEditor({
  profile,
  onChange,
  analysisProvider,
  confidence,
}: StyleProfileEditorProps) {
  const update = (edits: Partial<AdStyleProfile>) => {
    onChange(mergeStyleProfileEdits(profile, edits));
  };

  const updateAudio = (
    edits: Partial<AdStyleProfile["audioProfile"]>,
  ) => {
    onChange(
      mergeStyleProfileEdits(profile, {
        audioProfile: { ...profile.audioProfile, ...edits },
      }),
    );
  };

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-surface-elevated p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-heading">
          Detected Style Profile
        </h3>
        {analysisProvider && (
          <span className="text-[11px] text-text-muted">
            via {analysisProvider}
            {confidence !== undefined && ` · ${Math.round(confidence * 100)}%`}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <SelectField<StyleTempo>
          label="Tempo"
          value={profile.tempo}
          options={[
            { value: "fast", label: "Fast" },
            { value: "medium", label: "Medium" },
            { value: "slow", label: "Slow" },
          ]}
          onChange={(tempo) => update({ tempo })}
        />
        <SelectField<CutFrequency>
          label="Cut Frequency"
          value={profile.cutFrequency}
          options={[
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            { value: "high", label: "High" },
          ]}
          onChange={(cutFrequency) => update({ cutFrequency })}
        />
        <SelectField<ColorMood>
          label="Color Mood"
          value={profile.colorMood}
          options={[
            { value: "cinematic", label: "Cinematic" },
            { value: "dark", label: "Dark" },
            { value: "neon", label: "Neon" },
            { value: "warm", label: "Warm" },
            { value: "luxury", label: "Luxury" },
            { value: "high-contrast", label: "High Contrast" },
          ]}
          onChange={(colorMood) => update({ colorMood })}
        />
        <SelectField<SceneMotion | "mixed">
          label="Motion Style"
          value={profile.motionStyle}
          options={[
            { value: "mixed", label: "Mixed" },
            { value: "zoom-in", label: "Zoom In" },
            { value: "parallax", label: "Parallax" },
            { value: "whip-pan", label: "Whip Pan" },
            { value: "handheld-shake", label: "Handheld" },
            { value: "smooth-drift", label: "Smooth Drift" },
          ]}
          onChange={(motionStyle) => update({ motionStyle })}
        />
        <SelectField<CaptionStyle>
          label="Caption Style"
          value={profile.captionStyle}
          options={[
            { value: "kinetic", label: "Kinetic" },
            { value: "bold", label: "Bold" },
            { value: "minimal", label: "Minimal" },
            { value: "subtitle", label: "Subtitle" },
          ]}
          onChange={(captionStyle) => update({ captionStyle })}
        />
        <SelectField<HookTimingPattern>
          label="Hook Timing"
          value={profile.hookTimingPattern}
          options={[
            { value: "immediate", label: "Immediate" },
            { value: "delayed", label: "Delayed" },
            { value: "build-up", label: "Build-up" },
          ]}
          onChange={(hookTimingPattern) => update({ hookTimingPattern })}
        />
        <SelectField<BgmGenre>
          label="BGM Genre"
          value={
            [
              "lofi",
              "cinematic",
              "trap",
              "pop",
              "corporate",
              "electronic",
              "acoustic",
            ].includes(profile.audioProfile.genre)
              ? (profile.audioProfile.genre as BgmGenre)
              : "cinematic"
          }
          options={[
            { value: "trap", label: "Trap" },
            { value: "electronic", label: "Electronic" },
            { value: "cinematic", label: "Cinematic" },
            { value: "pop", label: "Pop" },
            { value: "lofi", label: "Lo-fi" },
            { value: "acoustic", label: "Acoustic" },
            { value: "corporate", label: "Corporate" },
          ]}
          onChange={(genre) => updateAudio({ genre })}
        />
        <SelectField<BgmIntensity>
          label="Energy"
          value={profile.audioProfile.energy}
          options={[
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            { value: "high", label: "High" },
          ]}
          onChange={(energy) => updateAudio({ energy })}
        />
        <SelectField<SfxDensity>
          label="SFX Density"
          value={profile.audioProfile.sfxDensity}
          options={[
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            { value: "high", label: "High" },
          ]}
          onChange={(sfxDensity) => updateAudio({ sfxDensity })}
        />
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-[11px] font-medium uppercase tracking-wide text-text-muted">
          Overall Vibe
        </span>
        <textarea
          value={profile.overallVibe}
          onChange={(e) => update({ overallVibe: e.target.value })}
          rows={2}
          className="resize-none rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text"
        />
      </label>

      <div className="flex flex-wrap gap-1.5">
        <span className="w-full text-[11px] font-medium uppercase tracking-wide text-text-muted">
          Transitions
        </span>
        {(
          [
            "fade",
            "zoom-blur",
            "glitch",
            "swipe",
            "flash-cut",
          ] as SceneTransition[]
        ).map((t) => {
          const active = profile.transitionTypes.includes(t);
          return (
            <button
              key={t}
              type="button"
              onClick={() => {
                const next = active
                  ? profile.transitionTypes.filter((x) => x !== t)
                  : [...profile.transitionTypes, t];
                update({
                  transitionTypes: next.length ? next : ["fade"],
                });
              }}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                active
                  ? "bg-accent text-white"
                  : "bg-surface border border-border text-text-secondary hover:text-text"
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-text-muted">
        ~{profile.pacing.avgSceneDuration}s scenes · {profile.pacing.sceneCountHint}{" "}
        scenes · ~{profile.audioProfile.bpmEstimate} BPM
      </p>
    </div>
  );
}
