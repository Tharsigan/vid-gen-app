import {
  BGM_TRACKS,
  FALLBACK_TRACK_ID,
  getTrackById,
  type BgmTrack,
} from "./bgm-catalog";
import type {
  BgmGenre,
  BgmIntensity,
  BgmMood,
  BgmSelection,
  BgmTempo,
  MusicLanguage,
  MusicProfile,
  Scene,
} from "./types";

const DEFAULT_VOLUME = 0.3;

const MOOD_SCORE: Record<BgmMood, number> = {
  luxury: 0,
  energetic: 1,
  emotional: 2,
  hype: 3,
  calm: 4,
  cinematic: 5,
  corporate: 6,
};

const TEMPO_SCORE: Record<BgmTempo, number> = {
  slow: 0,
  medium: 1,
  fast: 2,
};

const INTENSITY_SCORE: Record<BgmIntensity, number> = {
  low: 0,
  medium: 1,
  high: 2,
};

const EMOTION_TO_MOOD: Record<Scene["emotion"], BgmMood> = {
  luxury: "luxury",
  premium: "cinematic",
  urgent: "hype",
  energetic: "energetic",
  inspiring: "emotional",
};

const EMOTION_TO_TEMPO: Record<Scene["emotion"], BgmTempo> = {
  luxury: "slow",
  premium: "medium",
  urgent: "fast",
  energetic: "fast",
  inspiring: "medium",
};

const EMOTION_TO_INTENSITY: Record<Scene["emotion"], BgmIntensity> = {
  luxury: "low",
  premium: "medium",
  urgent: "high",
  energetic: "high",
  inspiring: "medium",
};

// ─── Language inference from script ───────────────────────────────────────────

const LANGUAGE_PATTERNS: { language: MusicLanguage; patterns: RegExp[] }[] = [
  {
    language: "sinhala",
    patterns: [/[\u0D80-\u0DFF]/, /\b(sri lanka|colombo|lankan|sinhala)\b/i],
  },
  {
    language: "tamil",
    patterns: [/[\u0B80-\u0BFF]/, /\b(tamil|chennai|jaffna|kollywood)\b/i],
  },
  {
    language: "hindi",
    patterns: [/[\u0900-\u097F]/, /\b(hindi|bollywood|india|delhi|mumbai)\b/i],
  },
  {
    language: "korean",
    patterns: [/[\uAC00-\uD7AF]/, /\b(korean|korea|seoul|k-pop|kpop)\b/i],
  },
  {
    language: "japanese",
    patterns: [/[\u3040-\u30FF\u4E00-\u9FFF]/, /\b(japan|tokyo|anime|japanese)\b/i],
  },
];

export function inferLanguageFromScript(script: string): MusicLanguage {
  const text = script.trim();
  if (!text) return "english";

  for (const { language, patterns } of LANGUAGE_PATTERNS) {
    if (patterns.some((p) => p.test(text))) return language;
  }

  return "english";
}

// ─── Heuristic profile from scenes + script (no AI) ─────────────────────────

export function buildHeuristicMusicProfile(
  scenes: Scene[],
  script: string,
): MusicProfile {
  const language = inferLanguageFromScript(script);

  if (!scenes.length) {
    return {
      mood: "cinematic",
      tempo: "medium",
      genre: "cinematic",
      intensity: "low",
      language,
      recommendedBGM: "Soft cinematic piano with ambient pads",
    };
  }

  const moodCounts = new Map<BgmMood, number>();
  const tempoCounts = new Map<BgmTempo, number>();
  const intensityCounts = new Map<BgmIntensity, number>();

  for (const scene of scenes) {
    const mood = EMOTION_TO_MOOD[scene.emotion];
    const tempo = EMOTION_TO_TEMPO[scene.emotion];
    const intensity = EMOTION_TO_INTENSITY[scene.emotion];
    moodCounts.set(mood, (moodCounts.get(mood) ?? 0) + 1);
    tempoCounts.set(tempo, (tempoCounts.get(tempo) ?? 0) + 1);
    intensityCounts.set(intensity, (intensityCounts.get(intensity) ?? 0) + 1);
  }

  const dominant = <T extends string>(map: Map<T, number>, fallback: T): T => {
    let best = fallback;
    let max = 0;
    for (const [key, count] of map) {
      if (count > max) {
        max = count;
        best = key;
      }
    }
    return best;
  };

  const mood = dominant(moodCounts, "cinematic");
  const tempo = dominant(tempoCounts, "medium");
  const intensity = dominant(intensityCounts, "medium");
  const genre = moodToGenre(mood, script);

  return {
    mood,
    tempo,
    genre,
    intensity,
    language,
    recommendedBGM: describeRecommendedBgm(mood, genre),
  };
}

function moodToGenre(mood: BgmMood, script: string): BgmGenre {
  const lower = script.toLowerCase();

  if (/\b(food|restaurant|cafe|recipe|kitchen|dining)\b/.test(lower)) {
    return "acoustic";
  }
  if (/\b(fitness|gym|sport|workout|athlete|training)\b/.test(lower)) {
    return "trap";
  }
  if (/\b(tech|saas|software|app|startup|ai|cloud)\b/.test(lower)) {
    return "electronic";
  }
  if (/\b(fashion|style|beauty|luxury|jewelry|premium)\b/.test(lower)) {
    return mood === "luxury" ? "cinematic" : "electronic";
  }
  if (/\b(corporate|business|enterprise|b2b|professional)\b/.test(lower)) {
    return "corporate";
  }

  const genreMap: Record<BgmMood, BgmGenre> = {
    luxury: "cinematic",
    energetic: "pop",
    emotional: "cinematic",
    hype: "trap",
    calm: "acoustic",
    cinematic: "cinematic",
    corporate: "corporate",
  };

  return genreMap[mood];
}

function describeRecommendedBgm(mood: BgmMood, genre: BgmGenre): string {
  const descriptions: Record<BgmMood, string> = {
    luxury: "Soft cinematic piano with ambient pads",
    energetic: "Upbeat pop with driving rhythm",
    emotional: "Piano and strings for heartfelt storytelling",
    hype: "High-energy trap and EDM beats",
    calm: "Warm acoustic with light melodic elements",
    cinematic: "Cinematic neutral with ambient pads",
    corporate: "Clean electronic minimal synth",
  };
  return `${descriptions[mood]} (${genre})`;
}

// ─── Track matching ───────────────────────────────────────────────────────────

function scoreTrack(track: BgmTrack, profile: MusicProfile): number {
  let score = 0;

  if (track.language === profile.language) score += 40;
  if (track.mood === profile.mood) score += 30;
  if (track.genre === profile.genre) score += 20;
  if (track.tempo === profile.tempo) score += 8;
  if (track.intensity === profile.intensity) score += 6;

  // Penalize mood distance
  const moodDist = Math.abs(MOOD_SCORE[track.mood] - MOOD_SCORE[profile.mood]);
  score -= moodDist * 2;

  const tempoDist = Math.abs(TEMPO_SCORE[track.tempo] - TEMPO_SCORE[profile.tempo]);
  score -= tempoDist * 1.5;

  const intensityDist = Math.abs(
    INTENSITY_SCORE[track.intensity] - INTENSITY_SCORE[profile.intensity],
  );
  score -= intensityDist;

  return score;
}

export function matchTrackToProfile(profile: MusicProfile): BgmTrack {
  const languageTracks = BGM_TRACKS.filter((t) => t.language === profile.language);
  const pool = languageTracks.length > 0 ? languageTracks : BGM_TRACKS;

  let bestTrack = getTrackById(FALLBACK_TRACK_ID)!;
  let bestScore = -Infinity;

  for (const track of pool) {
    const score = scoreTrack(track, profile);
    if (score > bestScore) {
      bestScore = score;
      bestTrack = track;
    }
  }

  return bestTrack;
}

export function selectBgmFromProfile(
  profile: MusicProfile,
  mode: "auto" | "user" = "auto",
  userTrackId?: string,
  customAudioUrl?: string,
): BgmSelection {
  if (mode === "user" && customAudioUrl) {
    return {
      mode: "user",
      trackId: "custom",
      trackSrc: customAudioUrl,
      language: profile.language,
      volume: DEFAULT_VOLUME,
      profile,
    };
  }

  const track =
    mode === "user" && userTrackId
      ? getTrackById(userTrackId) ?? matchTrackToProfile(profile)
      : matchTrackToProfile(profile);

  return {
    mode,
    trackId: track.id,
    trackSrc: track.file,
    language: profile.language,
    volume: intensityToVolume(profile.intensity),
    profile,
  };
}

export function selectBgmFromScenes(
  scenes: Scene[],
  script: string,
  options?: {
    mode?: "auto" | "user";
    language?: MusicLanguage;
    userTrackId?: string;
    customAudioUrl?: string;
  },
): BgmSelection {
  const profile = buildHeuristicMusicProfile(scenes, script);
  if (options?.language) {
    profile.language = options.language;
  }

  return selectBgmFromProfile(
    profile,
    options?.mode ?? "auto",
    options?.userTrackId,
    options?.customAudioUrl,
  );
}

function intensityToVolume(intensity: BgmIntensity): number {
  switch (intensity) {
    case "low":
      return 0.22;
    case "medium":
      return 0.3;
    case "high":
      return 0.38;
    default:
      return DEFAULT_VOLUME;
  }
}

export function normalizeMusicProfile(raw: Partial<MusicProfile>): MusicProfile {
  const validMoods: BgmMood[] = [
    "luxury",
    "energetic",
    "emotional",
    "hype",
    "calm",
    "cinematic",
    "corporate",
  ];
  const validTempos: BgmTempo[] = ["slow", "medium", "fast"];
  const validGenres: BgmGenre[] = [
    "lofi",
    "cinematic",
    "trap",
    "pop",
    "corporate",
    "electronic",
    "acoustic",
  ];
  const validIntensities: BgmIntensity[] = ["low", "medium", "high"];
  const validLanguages: MusicLanguage[] = [
    "english",
    "hindi",
    "tamil",
    "sinhala",
    "korean",
    "japanese",
  ];

  return {
    mood: validMoods.includes(raw.mood as BgmMood)
      ? (raw.mood as BgmMood)
      : "cinematic",
    tempo: validTempos.includes(raw.tempo as BgmTempo)
      ? (raw.tempo as BgmTempo)
      : "medium",
    genre: validGenres.includes(raw.genre as BgmGenre)
      ? (raw.genre as BgmGenre)
      : "cinematic",
    intensity: validIntensities.includes(raw.intensity as BgmIntensity)
      ? (raw.intensity as BgmIntensity)
      : "low",
    language: validLanguages.includes(raw.language as MusicLanguage)
      ? (raw.language as MusicLanguage)
      : "english",
    recommendedBGM:
      typeof raw.recommendedBGM === "string" && raw.recommendedBGM.trim()
        ? raw.recommendedBGM.trim()
        : "Soft cinematic piano with ambient pads",
  };
}
