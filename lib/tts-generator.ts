import OpenAI from "openai";
import type {
  Scene,
  TtsAudioSegment,
  TtsGenerationResult,
  VoicePreset,
} from "./types";

export const DEFAULT_VOICE_PRESET: VoicePreset = {
  gender: "female",
  energy: "calm",
  brandTone: "luxury",
  language: "english",
};

const OPENAI_VOICES = [
  "alloy",
  "ash",
  "coral",
  "echo",
  "fable",
  "nova",
  "onyx",
  "sage",
  "shimmer",
] as const;

type OpenAiVoice = (typeof OPENAI_VOICES)[number];

/** Map extensible voice presets to OpenAI TTS voices */
export function resolveOpenAiVoice(preset: VoicePreset = DEFAULT_VOICE_PRESET): OpenAiVoice {
  const { gender, energy, brandTone } = { ...DEFAULT_VOICE_PRESET, ...preset };

  if (brandTone === "hype" || energy === "energetic") return "fable";
  if (brandTone === "corporate" || gender === "male") return "onyx";
  if (brandTone === "luxury" || energy === "calm") return "nova";
  if (gender === "female") return "shimmer";

  return "nova";
}

/** Persuasive marketing narration speed — slightly slower for cinematic feel */
export function resolveSpeechSpeed(preset: VoicePreset = DEFAULT_VOICE_PRESET): number {
  const { energy, brandTone } = { ...DEFAULT_VOICE_PRESET, ...preset };

  if (brandTone === "hype" || energy === "energetic") return 1.05;
  if (brandTone === "luxury" || energy === "calm") return 0.95;
  if (brandTone === "corporate") return 1.0;

  return 0.98;
}

function buildNarrationInput(text: string): string {
  return text.trim();
}

/** Rough MP3 duration estimate from buffer size (OpenAI speech ~48–64 kbps) */
export function estimateMp3DurationSeconds(buffer: Buffer): number {
  const bitrateKbps = 64;
  return Math.max(0.4, (buffer.length * 8) / (bitrateKbps * 1000));
}

/** Word-count fallback when audio metadata is unavailable */
export function estimateSpeechDuration(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1.2, words / 2.2);
}

export type TtsProvider = {
  synthesize: (
    text: string,
    preset: VoicePreset,
  ) => Promise<{ buffer: Buffer; duration: number }>;
};

export function createOpenAiTtsProvider(apiKey: string): TtsProvider {
  const openai = new OpenAI({ apiKey });

  return {
    async synthesize(text, preset) {
      const voice = resolveOpenAiVoice(preset);
      const speed = resolveSpeechSpeed(preset);
      const input = buildNarrationInput(text);

      const response = await openai.audio.speech.create({
        model: "tts-1",
        voice,
        input,
        speed,
        response_format: "mp3",
      });

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const duration = estimateMp3DurationSeconds(buffer);

      return { buffer, duration };
    },
  };
}

function bufferToDataUrl(buffer: Buffer): string {
  return `data:audio/mpeg;base64,${buffer.toString("base64")}`;
}

export type GenerateSceneSpeechInput = {
  scenes: Pick<Scene, "text" | "duration">[];
  voicePreset?: VoicePreset;
  provider?: TtsProvider;
};

/**
 * Convert scene captions into per-scene speech segments.
 * Pluggable via `provider` — defaults to OpenAI when OPENAI_API_KEY is set.
 */
export async function generateSceneSpeech({
  scenes,
  voicePreset = DEFAULT_VOICE_PRESET,
  provider,
}: GenerateSceneSpeechInput): Promise<TtsGenerationResult> {
  const ttsProvider =
    provider ??
    (process.env.OPENAI_API_KEY
      ? createOpenAiTtsProvider(process.env.OPENAI_API_KEY)
      : null);

  if (!ttsProvider) {
    return generateMockSpeechSegments(scenes);
  }

  const results = await Promise.all(
    scenes.map(async (scene, i) => {
      const text = scene.text.trim();
      if (!text) return null;

      const { buffer, duration } = await ttsProvider.synthesize(text, voicePreset);
      const playbackRate = computePlaybackRate(duration, scene.duration);

      return {
        text,
        audioUrl: bufferToDataUrl(buffer),
        duration,
        sceneIndex: i,
        playbackRate,
      } satisfies TtsAudioSegment;
    }),
  );

  const audioSegments = results.filter(
    (segment): segment is NonNullable<(typeof results)[number]> =>
      segment !== null,
  );

  return { audioSegments };
}

/** Fit natural speech into scene window without jarring speed changes */
export function computePlaybackRate(
  naturalDuration: number,
  sceneDuration: number,
): number {
  if (naturalDuration <= 0 || sceneDuration <= 0) return 1;
  const rate = naturalDuration / sceneDuration;
  return Math.min(1.25, Math.max(0.85, rate));
}

/** Sync scene durations to natural speech length for premium pacing */
export function syncScenesToSpeech(
  scenes: Scene[],
  segments: TtsAudioSegment[],
  options?: { minDuration?: number; maxDuration?: number; maxTotal?: number },
): Scene[] {
  const minDuration = options?.minDuration ?? 2;
  const maxDuration = options?.maxDuration ?? 8;
  const maxTotal = options?.maxTotal ?? 35;

  const synced = scenes.map((scene, index) => {
    const segment = segments.find((s) => s.sceneIndex === index);
    if (!segment) return scene;

    const duration = Math.min(
      maxDuration,
      Math.max(minDuration, Math.round(segment.duration * 10) / 10),
    );

    return { ...scene, duration };
  });

  const total = synced.reduce((sum, s) => sum + s.duration, 0);
  if (total <= maxTotal) return synced;

  const scale = maxTotal / total;
  return synced.map((scene) => ({
    ...scene,
    duration: Math.max(minDuration, Math.round(scene.duration * scale * 10) / 10),
  }));
}

/** Recompute playback rates after scene durations change */
export function attachPlaybackRates(
  segments: TtsAudioSegment[],
  scenes: Scene[],
): TtsAudioSegment[] {
  return segments.map((segment) => {
    const scene = scenes[segment.sceneIndex];
    if (!scene) return segment;

    return {
      ...segment,
      playbackRate: computePlaybackRate(segment.duration, scene.duration),
    };
  });
}

function generateMockSpeechSegments(
  scenes: Pick<Scene, "text" | "duration">[],
): TtsGenerationResult {
  const audioSegments: TtsAudioSegment[] = [];

  scenes.forEach((scene, index) => {
    const text = scene.text.trim();
    if (!text) return;

    const duration = estimateSpeechDuration(text);
    audioSegments.push({
      text,
      audioUrl: "",
      duration,
      sceneIndex: index,
      playbackRate: computePlaybackRate(duration, scene.duration),
    });
  });

  return { audioSegments };
}

export function isValidTtsSegment(segment: TtsAudioSegment): boolean {
  return Boolean(
    segment.audioUrl &&
      (segment.audioUrl.startsWith("data:audio") ||
        segment.audioUrl.startsWith("http")),
  );
}
