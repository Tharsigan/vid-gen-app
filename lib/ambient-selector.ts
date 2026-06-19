import { getTrackById } from "./bgm-catalog";
import type { AmbientSelection, BgmMood, MusicProfile } from "./types";

/** Default ambient bed volume — voice stays primary */
export const AMBIENT_VOLUME = 0.15;

/**
 * Mood → soft ambient track for narration mode.
 * Luxury → piano pad, tech → minimal synth, emotional → strings, hype → light pulse.
 */
const AMBIENT_TRACK_BY_MOOD: Record<BgmMood, string> = {
  luxury: "en-luxury-piano",
  cinematic: "en-cinematic-neutral",
  corporate: "en-tech-minimal",
  emotional: "en-emotional-strings",
  calm: "en-lofi-chill",
  energetic: "en-cinematic-neutral",
  hype: "en-lofi-chill",
};

export function selectAmbientForProfile(profile: MusicProfile): AmbientSelection {
  const trackId = AMBIENT_TRACK_BY_MOOD[profile.mood] ?? "en-cinematic-neutral";
  const track = getTrackById(trackId) ?? getTrackById("en-cinematic-neutral")!;

  return {
    trackId: track.id,
    trackSrc: track.file,
    volume: AMBIENT_VOLUME,
    mood: profile.mood,
  };
}

export function describeAmbientStyle(mood: BgmMood): string {
  const descriptions: Record<BgmMood, string> = {
    luxury: "Soft piano pad — understated premium ambience",
    cinematic: "Neutral cinematic pads — versatile storytelling bed",
    corporate: "Minimal synth ambient — clean tech ad feel",
    emotional: "Soft strings — heartfelt underscore",
    calm: "Gentle lo-fi ambience — warm and unobtrusive",
    energetic: "Light cinematic pulse — subtle momentum",
    hype: "Very light rhythmic pulse — energy without overpowering voice",
  };

  return descriptions[mood];
}
