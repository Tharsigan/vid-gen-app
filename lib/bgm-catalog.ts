import type {
  BgmGenre,
  BgmIntensity,
  BgmMood,
  BgmTempo,
  MusicLanguage,
} from "./types";

export type BgmTrack = {
  id: string;
  name: string;
  description: string;
  mood: BgmMood;
  genre: BgmGenre;
  tempo: BgmTempo;
  intensity: BgmIntensity;
  language: MusicLanguage;
  /** Path relative to public/, e.g. music/english/cinematic-neutral.mp3 */
  file: string;
  tags: string[];
};

export const BGM_TRACKS: BgmTrack[] = [
  // English
  {
    id: "en-cinematic-neutral",
    name: "Cinematic Neutral",
    description: "Soft cinematic piano with ambient pads — versatile fallback",
    mood: "cinematic",
    genre: "cinematic",
    tempo: "medium",
    intensity: "low",
    language: "english",
    file: "music/english/cinematic-neutral.mp3",
    tags: ["fallback", "neutral", "versatile"],
  },
  {
    id: "en-luxury-piano",
    name: "Luxury Piano",
    description: "Soft cinematic piano with ambient pads for premium brands",
    mood: "luxury",
    genre: "cinematic",
    tempo: "slow",
    intensity: "low",
    language: "english",
    file: "music/english/luxury-piano.mp3",
    tags: ["luxury", "fashion", "premium", "jewelry"],
  },
  {
    id: "en-tech-minimal",
    name: "Tech Minimal",
    description: "Clean electronic minimal synth for SaaS and tech ads",
    mood: "corporate",
    genre: "electronic",
    tempo: "medium",
    intensity: "low",
    language: "english",
    file: "music/english/tech-minimal.mp3",
    tags: ["tech", "saas", "startup", "corporate"],
  },
  {
    id: "en-fitness-trap",
    name: "Fitness Trap",
    description: "High-energy trap and EDM for sports and fitness",
    mood: "hype",
    genre: "trap",
    tempo: "fast",
    intensity: "high",
    language: "english",
    file: "music/english/fitness-trap.mp3",
    tags: ["fitness", "sports", "gym", "energy"],
  },
  {
    id: "en-food-acoustic",
    name: "Warm Acoustic",
    description: "Warm acoustic and light pop for food and lifestyle",
    mood: "calm",
    genre: "acoustic",
    tempo: "medium",
    intensity: "low",
    language: "english",
    file: "music/english/food-acoustic.mp3",
    tags: ["food", "restaurant", "cafe", "lifestyle"],
  },
  {
    id: "en-emotional-strings",
    name: "Emotional Strings",
    description: "Piano and strings for heartfelt storytelling ads",
    mood: "emotional",
    genre: "cinematic",
    tempo: "slow",
    intensity: "medium",
    language: "english",
    file: "music/english/emotional-strings.mp3",
    tags: ["emotional", "story", "heartfelt", "charity"],
  },
  {
    id: "en-fashion-house",
    name: "Fashion Deep House",
    description: "Stylish deep house beats for fashion and lifestyle",
    mood: "luxury",
    genre: "electronic",
    tempo: "medium",
    intensity: "medium",
    language: "english",
    file: "music/english/fashion-house.mp3",
    tags: ["fashion", "style", "beauty", "lifestyle"],
  },
  {
    id: "en-energetic-pop",
    name: "Energetic Pop",
    description: "Upbeat pop for product launches and hype ads",
    mood: "energetic",
    genre: "pop",
    tempo: "fast",
    intensity: "high",
    language: "english",
    file: "music/english/energetic-pop.mp3",
    tags: ["launch", "sale", "urgent", "hype"],
  },
  {
    id: "en-lofi-chill",
    name: "Lo-Fi Chill",
    description: "Relaxed lo-fi beats for casual and creator content",
    mood: "calm",
    genre: "lofi",
    tempo: "slow",
    intensity: "low",
    language: "english",
    file: "music/english/lofi-chill.mp3",
    tags: ["lofi", "chill", "creator", "casual"],
  },
  // Hindi
  {
    id: "hi-bollywood-upbeat",
    name: "Bollywood Upbeat",
    description: "Upbeat Bollywood-style instrumental energy",
    mood: "energetic",
    genre: "pop",
    tempo: "fast",
    intensity: "high",
    language: "hindi",
    file: "music/hindi/bollywood-upbeat.mp3",
    tags: ["bollywood", "festive", "celebration"],
  },
  {
    id: "hi-cinematic-emotional",
    name: "Hindi Cinematic",
    description: "Emotional cinematic strings with Indian melodic influence",
    mood: "emotional",
    genre: "cinematic",
    tempo: "slow",
    intensity: "medium",
    language: "hindi",
    file: "music/hindi/cinematic-emotional.mp3",
    tags: ["emotional", "drama", "story"],
  },
  {
    id: "hi-luxury-ambient",
    name: "Hindi Luxury Ambient",
    description: "Soft ambient pads with subtle Indian classical tones",
    mood: "luxury",
    genre: "cinematic",
    tempo: "slow",
    intensity: "low",
    language: "hindi",
    file: "music/hindi/luxury-ambient.mp3",
    tags: ["luxury", "wedding", "premium"],
  },
  // Tamil
  {
    id: "ta-cinematic-warm",
    name: "Tamil Cinematic Warm",
    description: "Warm cinematic instrumental with South Indian melodic feel",
    mood: "cinematic",
    genre: "cinematic",
    tempo: "medium",
    intensity: "medium",
    language: "tamil",
    file: "music/tamil/cinematic-warm.mp3",
    tags: ["cinematic", "regional", "warm"],
  },
  {
    id: "ta-energetic-folk",
    name: "Tamil Energetic Folk",
    description: "Energetic folk-inspired beats for local brand ads",
    mood: "energetic",
    genre: "pop",
    tempo: "fast",
    intensity: "high",
    language: "tamil",
    file: "music/tamil/energetic-folk.mp3",
    tags: ["folk", "local", "festive"],
  },
  {
    id: "ta-emotional-piano",
    name: "Tamil Emotional Piano",
    description: "Gentle piano with emotional South Indian melodic undertones",
    mood: "emotional",
    genre: "cinematic",
    tempo: "slow",
    intensity: "low",
    language: "tamil",
    file: "music/tamil/emotional-piano.mp3",
    tags: ["emotional", "family", "story"],
  },
  // Sinhala
  {
    id: "si-warm-acoustic",
    name: "Sinhala Warm Acoustic",
    description: "Warm acoustic instrumental with Sri Lankan melodic vibe",
    mood: "calm",
    genre: "acoustic",
    tempo: "medium",
    intensity: "low",
    language: "sinhala",
    file: "music/sinhala/warm-acoustic.mp3",
    tags: ["food", "local", "hospitality", "tourism"],
  },
  {
    id: "si-festive-upbeat",
    name: "Sinhala Festive",
    description: "Festive upbeat instrumental for celebrations and events",
    mood: "energetic",
    genre: "pop",
    tempo: "fast",
    intensity: "high",
    language: "sinhala",
    file: "music/sinhala/festive-upbeat.mp3",
    tags: ["festive", "celebration", "event"],
  },
  {
    id: "si-cinematic-neutral",
    name: "Sinhala Cinematic",
    description: "Neutral cinematic pads for professional Sri Lankan ads",
    mood: "cinematic",
    genre: "cinematic",
    tempo: "medium",
    intensity: "medium",
    language: "sinhala",
    file: "music/sinhala/cinematic-neutral.mp3",
    tags: ["corporate", "professional", "neutral"],
  },
  // Korean
  {
    id: "ko-kpop-instrumental",
    name: "K-Pop Instrumental",
    description: "Stylish K-pop inspired instrumental beats",
    mood: "energetic",
    genre: "pop",
    tempo: "fast",
    intensity: "high",
    language: "korean",
    file: "music/korean/kpop-instrumental.mp3",
    tags: ["kpop", "beauty", "fashion", "youth"],
  },
  {
    id: "ko-cinematic-minimal",
    name: "Korean Cinematic Minimal",
    description: "Clean cinematic minimal for tech and lifestyle brands",
    mood: "cinematic",
    genre: "electronic",
    tempo: "medium",
    intensity: "low",
    language: "korean",
    file: "music/korean/cinematic-minimal.mp3",
    tags: ["tech", "minimal", "lifestyle"],
  },
  // Japanese
  {
    id: "ja-anime-cinematic",
    name: "Anime Cinematic",
    description: "Cinematic orchestral with anime-inspired energy",
    mood: "cinematic",
    genre: "cinematic",
    tempo: "medium",
    intensity: "medium",
    language: "japanese",
    file: "music/japanese/anime-cinematic.mp3",
    tags: ["anime", "gaming", "cinematic"],
  },
  {
    id: "ja-lofi-tokyo",
    name: "Tokyo Lo-Fi",
    description: "Lo-fi chill beats with Japanese aesthetic",
    mood: "calm",
    genre: "lofi",
    tempo: "slow",
    intensity: "low",
    language: "japanese",
    file: "music/japanese/lofi-tokyo.mp3",
    tags: ["lofi", "cafe", "aesthetic", "chill"],
  },
];

export const FALLBACK_TRACK_ID = "en-cinematic-neutral";

export const MUSIC_LANGUAGE_LABELS: Record<MusicLanguage, string> = {
  english: "English",
  hindi: "Hindi",
  tamil: "Tamil",
  sinhala: "Sinhala",
  korean: "Korean",
  japanese: "Japanese",
};

export function getTrackById(id: string): BgmTrack | undefined {
  return BGM_TRACKS.find((t) => t.id === id);
}

export function getTracksByLanguage(language: MusicLanguage): BgmTrack[] {
  return BGM_TRACKS.filter((t) => t.language === language);
}

export function getTrackPublicPath(track: BgmTrack): string {
  return `/${track.file}`;
}
