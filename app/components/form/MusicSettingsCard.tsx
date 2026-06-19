"use client";

import { Music } from "lucide-react";
import {
  getTracksByLanguage,
  MUSIC_LANGUAGE_LABELS,
} from "@/lib/bgm-catalog";
import type { BgmMode, MusicLanguage, MusicProfile } from "@/lib/types";
import { Card } from "../ui/Card";
import { SegmentedControl } from "../ui/SegmentedControl";
import { Select } from "../ui/Select";

const MUSIC_LANGUAGES = Object.keys(MUSIC_LANGUAGE_LABELS) as MusicLanguage[];

type MusicSettingsCardProps = {
  bgmMode: BgmMode;
  musicLanguage: MusicLanguage;
  userTrackId: string;
  customAudioName: string | null;
  musicProfile: MusicProfile | null;
  disabled?: boolean;
  onModeChange: (mode: BgmMode) => void;
  onLanguageChange: (lang: MusicLanguage) => void;
  onTrackChange: (trackId: string) => void;
  onAudioUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export function MusicSettingsCard({
  bgmMode,
  musicLanguage,
  userTrackId,
  customAudioName,
  musicProfile,
  disabled = false,
  onModeChange,
  onLanguageChange,
  onTrackChange,
  onAudioUpload,
}: MusicSettingsCardProps) {
  const languageTracks = getTracksByLanguage(musicLanguage);

  const modeHelperText =
    bgmMode === "auto"
      ? "AI analyzes your images + script to pick emotionally matched music"
      : "Choose a preset track or upload your own song";

  return (
    <Card variant="glass" interactive className={disabled ? "opacity-60" : undefined}>
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-muted">
          <Music className="h-4 w-4 text-accent" />
        </div>
        <h3 className="text-sm font-semibold text-text-heading">
          Background Music
        </h3>
      </div>

      {disabled && (
        <p className="mb-4 rounded-xl border border-border-subtle bg-surface-muted px-3 py-2 text-xs text-text-secondary">
          Disabled in Narration Mode — ambient music is selected automatically
          underneath the AI voiceover.
        </p>
      )}

      <fieldset disabled={disabled} className="space-y-4 disabled:pointer-events-none">
        <div className="space-y-2">
          <label className="text-xs font-medium text-text-secondary">
            Background Music Mode
          </label>
          <SegmentedControl
            options={[
              { value: "auto" as BgmMode, label: "AUTO (AI Select)" },
              { value: "user" as BgmMode, label: "USER SELECT" },
            ]}
            value={bgmMode}
            onChange={onModeChange}
          />
          <p className="text-xs leading-relaxed text-text-secondary">
            {modeHelperText}
          </p>
        </div>

        <Select
          id="music-language"
          label="Music Language"
          value={musicLanguage}
          onChange={(e) =>
            onLanguageChange(e.target.value as MusicLanguage)
          }
          options={MUSIC_LANGUAGES.map((lang) => ({
            value: lang,
            label: MUSIC_LANGUAGE_LABELS[lang],
          }))}
          helperText="One language per video. AUTO mode infers language from script and visuals."
        />

        {bgmMode === "user" && (
          <div className="space-y-3 border-t border-border pt-4">
            <Select
              id="preset-track"
              label="Preset Track"
              value={userTrackId}
              onChange={(e) => onTrackChange(e.target.value)}
              options={[
                { value: "", label: "— Select a track —" },
                ...languageTracks.map((track) => ({
                  value: track.id,
                  label: `${track.name} — ${track.description}`,
                })),
              ]}
            />

            <div className="space-y-2">
              <label className="text-xs font-medium text-text-secondary">
                Or upload your own
              </label>
              <label
                htmlFor="audio-upload"
                className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-border bg-surface-muted px-4 py-3 text-xs text-text-secondary transition-[border-color,background-color,box-shadow] duration-300 hover:border-[color:var(--accent)] hover:bg-accent-muted"
              >
                Click to upload audio file
              </label>
              <input
                id="audio-upload"
                type="file"
                accept="audio/*"
                onChange={onAudioUpload}
                className="sr-only"
              />
              {customAudioName && (
                <p className="inline-flex items-center gap-1.5 rounded-lg border border-success-border bg-success-bg px-2.5 py-1 text-xs font-medium text-success">
                  Using: {customAudioName}
                </p>
              )}
            </div>
          </div>
        )}

        {musicProfile && bgmMode === "auto" && (
          <div
            className="rounded-xl border border-border-subtle bg-surface-muted px-3 py-2.5 text-xs text-text-secondary"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <span className="font-medium text-accent">AI Music Profile:</span>{" "}
            {musicProfile.mood} · {musicProfile.genre} · {musicProfile.tempo} ·{" "}
            {MUSIC_LANGUAGE_LABELS[musicProfile.language]}
            <br />
            <span className="text-text-muted">
              {musicProfile.recommendedBGM}
            </span>
          </div>
        )}
      </fieldset>
    </Card>
  );
}
