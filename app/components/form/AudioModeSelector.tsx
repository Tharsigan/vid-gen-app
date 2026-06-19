"use client";

import { Mic, Music } from "lucide-react";
import type { AudioMode, VoicePreset } from "@/lib/types";
import { Card } from "../ui/Card";
import { SegmentedControl } from "../ui/SegmentedControl";
import { Select } from "../ui/Select";

const BRAND_TONE_OPTIONS: { value: VoicePreset["brandTone"]; label: string }[] = [
  { value: "luxury", label: "Luxury (Apple-style)" },
  { value: "corporate", label: "Corporate (SaaS)" },
  { value: "hype", label: "Hype (Launch energy)" },
  { value: "default", label: "Cinematic default" },
];

const VOICE_GENDER_OPTIONS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
];

const VOICE_ENERGY_OPTIONS = [
  { value: "calm", label: "Calm & persuasive" },
  { value: "energetic", label: "Energetic" },
];

type AudioModeSelectorProps = {
  audioMode: AudioMode;
  voicePreset: VoicePreset;
  narrationLoading?: boolean;
  hasVoicePreview?: boolean;
  canGenerateVoice?: boolean;
  onAudioModeChange: (mode: AudioMode) => void;
  onVoicePresetChange: (preset: VoicePreset) => void;
  onVoicePreview?: () => void;
  onGenerateVoice?: () => void;
};

export function AudioModeSelector({
  audioMode,
  voicePreset,
  narrationLoading = false,
  hasVoicePreview = false,
  canGenerateVoice = false,
  onAudioModeChange,
  onVoicePresetChange,
  onVoicePreview,
  onGenerateVoice,
}: AudioModeSelectorProps) {
  const isNarration = audioMode === "narration";

  return (
    <Card variant="glass" interactive>
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-muted">
          {isNarration ? (
            <Mic className="h-4 w-4 text-accent" />
          ) : (
            <Music className="h-4 w-4 text-accent" />
          )}
        </div>
        <h3 className="text-sm font-semibold text-text-heading">Audio Mode</h3>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-medium text-text-secondary">
            Choose one audio style
          </label>
          <SegmentedControl
            options={[
              { value: "bgm" as AudioMode, label: "BGM Mode" },
              { value: "narration" as AudioMode, label: "Narration Mode" },
            ]}
            value={audioMode}
            onChange={onAudioModeChange}
          />
          <p className="text-xs leading-relaxed text-text-secondary">
            {isNarration
              ? "AI reads every scene caption with a cinematic English voice, over soft ambient music."
              : "AI selects background music that plays throughout — no voice narration."}
          </p>
        </div>

        {isNarration && (
          <div className="space-y-3 border-t border-border pt-4">
            <p className="text-xs font-medium text-text-secondary">
              Voice style (extensible presets)
            </p>

            <Select
              id="voice-brand-tone"
              label="Brand tone"
              value={voicePreset.brandTone ?? "luxury"}
              onChange={(e) =>
                onVoicePresetChange({
                  ...voicePreset,
                  brandTone: e.target.value as VoicePreset["brandTone"],
                })
              }
              options={BRAND_TONE_OPTIONS.map((o) => ({
                value: o.value ?? "default",
                label: o.label,
              }))}
            />

            <div className="grid grid-cols-2 gap-3">
              <Select
                id="voice-gender"
                label="Voice"
                value={voicePreset.gender ?? "female"}
                onChange={(e) =>
                  onVoicePresetChange({
                    ...voicePreset,
                    gender: e.target.value as VoicePreset["gender"],
                  })
                }
                options={VOICE_GENDER_OPTIONS}
              />
              <Select
                id="voice-energy"
                label="Energy"
                value={voicePreset.energy ?? "calm"}
                onChange={(e) =>
                  onVoicePresetChange({
                    ...voicePreset,
                    energy: e.target.value as VoicePreset["energy"],
                  })
                }
                options={VOICE_ENERGY_OPTIONS}
              />
            </div>

            {onGenerateVoice && (
              <button
                type="button"
                onClick={onGenerateVoice}
                disabled={!canGenerateVoice || narrationLoading}
                className="w-full rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white transition-opacity duration-300 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {narrationLoading
                  ? "Generating voice…"
                  : hasVoicePreview
                    ? "Regenerate voice"
                    : "Generate voice"}
              </button>
            )}

            {onVoicePreview && (
              <button
                type="button"
                onClick={onVoicePreview}
                disabled={!hasVoicePreview || narrationLoading}
                className="w-full rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-xs font-medium text-text-secondary transition-[border-color,background-color] duration-300 hover:border-[color:var(--accent)] hover:bg-accent-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                {hasVoicePreview
                  ? "Preview voice (first scene)"
                  : "Generate voice first to preview"}
              </button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
