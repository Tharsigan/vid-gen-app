"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, type ComponentType } from "react";
import type { PlayerRef } from "@remotion/player";
import type {
  AudioMode,
  BgmSelection,
  ColorMood,
  NarrationSelection,
  RenderStyleConfig,
  Scene,
} from "@/lib/types";
import { isValidTtsSegment } from "@/lib/tts-generator";
import { AdVideo, FPS, HEIGHT, WIDTH, calculateDuration } from "@/remotion/Video";
import { VideoDownloadButton } from "./VideoDownloadButton";

const Player = dynamic(
  () => import("@remotion/player").then((mod) => mod.Player),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-[9/16] max-h-[640px] w-full items-center justify-center rounded-2xl bg-preview-bg text-sm text-text-muted">
        Loading preview…
      </div>
    ),
  },
);

type VideoPreviewProps = {
  imageUrls: string[];
  scenes: Scene[];
  audioMode?: AudioMode;
  bgm?: BgmSelection;
  narration?: NarrationSelection;
  renderStyleConfig?: RenderStyleConfig;
  imageMood?: ColorMood;
};

function isPlayableAudioSrc(src: string | undefined): boolean {
  if (!src) return false;
  return (
    src.startsWith("data:audio") ||
    src.startsWith("data:application/octet-stream") ||
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("music/") ||
    src.startsWith("/music/") ||
    src.startsWith("sfx/") ||
    src.startsWith("/sfx/") ||
    src.endsWith(".mp3") ||
    src.endsWith(".wav") ||
    src.endsWith(".ogg")
  );
}

/** Skip the black fade-in at frame 0 so the preview looks alive immediately. */
function getPreviewStartFrame(scenes: Scene[]): number {
  if (!scenes.length) return 0;
  const firstSceneFrames = scenes[0].duration * FPS;
  return Math.min(Math.max(15, Math.floor(firstSceneFrames * 0.2)), 45);
}

export function VideoPreview({
  imageUrls,
  scenes,
  audioMode = "bgm",
  bgm,
  narration,
  renderStyleConfig,
  imageMood,
}: VideoPreviewProps) {
  const playerRef = useRef<PlayerRef>(null);

  const durationInFrames = useMemo(
    () => calculateDuration(scenes),
    [scenes],
  );

  const sceneKey = useMemo(
    () =>
      scenes
        .map(
          (s) =>
            `${s.text}:${s.duration}:${s.motion}:${s.transition}:${s.emotion}`,
        )
        .join("|"),
    [scenes],
  );

  const musicEnabled =
    audioMode === "bgm" && isPlayableAudioSrc(bgm?.trackSrc);
  const narrationEnabled =
    audioMode === "narration" &&
    Boolean(
      narration?.audioSegments.some((segment) => isValidTtsSegment(segment)),
    );
  const sfxEnabled = true;

  const numberOfSharedAudioTags = useMemo(
    () => Math.max(12, scenes.length * 3 + 4),
    [scenes.length],
  );

  const previewStartFrame = useMemo(
    () => getPreviewStartFrame(scenes),
    [scenes],
  );

  const inputProps = useMemo(
    () => ({
      imageUrls,
      scenes,
      audioMode,
      bgm: musicEnabled ? bgm : undefined,
      narration: narrationEnabled ? narration : undefined,
      musicEnabled,
      narrationEnabled,
      sfxEnabled,
      renderStyleConfig,
      imageMood,
    }),
    [
      imageUrls,
      scenes,
      audioMode,
      bgm,
      narration,
      musicEnabled,
      narrationEnabled,
      sfxEnabled,
      renderStyleConfig,
      imageMood,
    ],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      const player = playerRef.current;
      if (!player) return;
      player.seekTo(previewStartFrame);
      player.play();
    }, 200);
    return () => clearTimeout(timer);
  }, [sceneKey, previewStartFrame]);

  if (!imageUrls.length || !scenes.length) {
    return null;
  }

  return (
    <div className="w-full space-y-4 transition-all duration-500 ease-out">
      {audioMode === "bgm" && bgm && !musicEnabled && (
        <p className="text-center text-xs text-warning">
          No BGM selected — generate the video again or upload a song in USER
          SELECT mode
        </p>
      )}

      {audioMode === "narration" && !narrationEnabled && (
        <p className="text-center text-xs text-warning">
          Narration not ready — generate voice first, then generate the video
        </p>
      )}

      {(musicEnabled || narrationEnabled) && (
        <p className="text-center text-xs text-text-muted">
          No sound? Click play on the preview and check your volume is up
        </p>
      )}

      <div
        className="overflow-hidden rounded-2xl border border-border bg-preview-bg ring-1 ring-[color:var(--preview-ring)]"
        style={{ boxShadow: "var(--shadow-elevated)" }}
      >
        <Player
          key={sceneKey}
          ref={playerRef}
          component={AdVideo as ComponentType<Record<string, unknown>>}
          inputProps={inputProps}
          durationInFrames={durationInFrames}
          compositionWidth={WIDTH}
          compositionHeight={HEIGHT}
          fps={FPS}
          initialFrame={previewStartFrame}
          controls
          autoPlay
          loop
          clickToPlay
          numberOfSharedAudioTags={numberOfSharedAudioTags}
          acknowledgeRemotionLicense
          errorFallback={({ error }) => (
            <div className="flex aspect-[9/16] max-h-[640px] w-full flex-col items-center justify-center gap-2 rounded-2xl bg-preview-bg p-6 text-center text-sm text-warning">
              <p className="font-medium">Preview failed to load</p>
              <p className="text-xs text-text-muted">{error.message}</p>
            </div>
          )}
          style={{
            width: "100%",
            aspectRatio: "9 / 16",
            maxHeight: 640,
          }}
        />
      </div>

      <VideoDownloadButton
        inputProps={inputProps}
        durationInFrames={durationInFrames}
      />
    </div>
  );
}
