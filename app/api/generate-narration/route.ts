import { NextResponse } from "next/server";
import { selectAmbientForProfile } from "@/lib/ambient-selector";
import { buildHeuristicMusicProfile } from "@/lib/bgm-selector";
import {
  attachPlaybackRates,
  DEFAULT_VOICE_PRESET,
  generateSceneSpeech,
  syncScenesToSpeech,
} from "@/lib/tts-generator";
import type { MusicProfile, Scene, VoicePreset } from "@/lib/types";

type RequestBody = {
  scenes?: Scene[];
  voicePreset?: VoicePreset;
  musicProfile?: MusicProfile;
  syncDurations?: boolean;
};

export async function POST(request: Request) {
  let scenes: Scene[] = [];
  let voicePreset: VoicePreset = DEFAULT_VOICE_PRESET;
  let musicProfile: MusicProfile | undefined;
  let syncDurations = true;

  try {
    const body = (await request.json()) as RequestBody;
    scenes = Array.isArray(body.scenes) ? body.scenes : [];
    voicePreset = body.voicePreset ?? DEFAULT_VOICE_PRESET;
    musicProfile = body.musicProfile;
    syncDurations = body.syncDurations !== false;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!scenes.length) {
    return NextResponse.json({ error: "No scenes provided" }, { status: 400 });
  }

  const script = scenes.map((s) => s.text).join(" ");
  const profile =
    musicProfile ?? buildHeuristicMusicProfile(scenes as Scene[], script);
  const ambient = selectAmbientForProfile(profile);

  try {
    const { audioSegments } = await generateSceneSpeech({
      scenes: scenes.map((s) => ({ text: s.text, duration: s.duration })),
      voicePreset,
    });

    const hasAudio = audioSegments.some((s) => s.audioUrl);
    if (!hasAudio && !process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        audioSegments,
        ambient,
        voicePreset,
        fallback: true,
        message:
          "Set OPENAI_API_KEY for AI narration. Duration estimates are available for preview layout.",
      });
    }

    if (syncDurations) {
      const synced = syncScenesToSpeech(scenes, audioSegments);
      const segmentsWithRates = attachPlaybackRates(audioSegments, synced);

      return NextResponse.json({
        audioSegments: segmentsWithRates,
        syncedScenes: synced,
        ambient,
        voicePreset,
      });
    }

    return NextResponse.json({
      audioSegments,
      ambient,
      voicePreset,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Narration generation failed";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
