export type SceneMotion =
  | "zoom-in"
  | "parallax"
  | "whip-pan"
  | "handheld-shake"
  | "smooth-drift";

export type SceneTransition =
  | "fade"
  | "zoom-blur"
  | "glitch"
  | "swipe"
  | "flash-cut";

export type SceneEmotion =
  | "premium"
  | "urgent"
  | "energetic"
  | "luxury"
  | "inspiring";

export type Scene = {
  text: string;
  duration: number;
  visualStyle: string;
  motion: SceneMotion;
  transition: SceneTransition;
  emotion: SceneEmotion;
  highlightWords: string[];
};

export type BgmMood =
  | "luxury"
  | "energetic"
  | "emotional"
  | "hype"
  | "calm"
  | "cinematic"
  | "corporate";

export type BgmTempo = "slow" | "medium" | "fast";

export type BgmGenre =
  | "lofi"
  | "cinematic"
  | "trap"
  | "pop"
  | "corporate"
  | "electronic"
  | "acoustic";

export type BgmIntensity = "low" | "medium" | "high";

export type MusicLanguage =
  | "english"
  | "hindi"
  | "tamil"
  | "sinhala"
  | "korean"
  | "japanese";

export type BgmMode = "auto" | "user";

export type MusicProfile = {
  mood: BgmMood;
  tempo: BgmTempo;
  genre: BgmGenre;
  intensity: BgmIntensity;
  language: MusicLanguage;
  recommendedBGM: string;
};

export type BgmSelection = {
  mode: BgmMode;
  trackId: string;
  trackSrc: string;
  language: MusicLanguage;
  volume: number;
  profile?: MusicProfile;
};

// ─── Audio Mode (BGM vs Narration) ───────────────────────────────────────────

export type AudioMode = "bgm" | "narration";

export type NarrationLanguage = "english";

export type VoiceGender = "male" | "female";
export type VoiceEnergy = "energetic" | "calm";
export type BrandVoicePreset = "luxury" | "hype" | "corporate" | "default";

/** Extensible voice configuration — English first, more languages later */
export type VoicePreset = {
  gender?: VoiceGender;
  energy?: VoiceEnergy;
  brandTone?: BrandVoicePreset;
  language?: NarrationLanguage;
};

export type TtsAudioSegment = {
  text: string;
  audioUrl: string;
  /** Natural speech duration in seconds (before scene sync) */
  duration: number;
  sceneIndex: number;
  /** Playback rate to fit scene duration when durations differ */
  playbackRate?: number;
};

export type TtsGenerationResult = {
  audioSegments: TtsAudioSegment[];
};

export type AmbientSelection = {
  trackId: string;
  trackSrc: string;
  volume: number;
  mood: BgmMood;
};

export type NarrationSelection = {
  audioSegments: TtsAudioSegment[];
  ambient: AmbientSelection;
  voicePreset: VoicePreset;
};

// ─── Ad Style Clone Mode ─────────────────────────────────────────────────────

export type GenerationMode = "standard" | "clone";

export type StyleTempo = "fast" | "medium" | "slow";
export type CutFrequency = "low" | "medium" | "high";
export type ColorMood =
  | "dark"
  | "neon"
  | "warm"
  | "luxury"
  | "high-contrast"
  | "cinematic";

export type CaptionStyle = "kinetic" | "bold" | "minimal" | "subtitle";
export type TypographyPlacement = "center" | "lower-third" | "top";
export type HookTimingPattern = "immediate" | "delayed" | "build-up";
export type SfxDensity = "low" | "medium" | "high";
export type MotionPreset = "cinematic" | "hype" | "glitch" | "minimal" | "luxury";
export type SfxInterval = "every-cut" | "hook-only" | "drops-only";

export type AdStyleProfile = {
  tempo: StyleTempo;
  cutFrequency: CutFrequency;
  transitionTypes: SceneTransition[];
  motionStyle: SceneMotion | "mixed";
  colorMood: ColorMood;
  audioProfile: {
    genre: BgmGenre | string;
    energy: BgmIntensity;
    bpmEstimate: number;
    dropTimings?: number[];
    sfxDensity: SfxDensity;
  };
  captionStyle: CaptionStyle;
  typographyPlacement: TypographyPlacement;
  overallVibe: string;
  hookTimingPattern: HookTimingPattern;
  pacing: {
    avgSceneDuration: number;
    sceneCountHint: number;
    totalDurationHint: number;
  };
};

export type RenderStyleConfig = {
  motionPreset: MotionPreset;
  transitionFrames: number;
  enterFrames: number;
  captionPreset: CaptionStyle;
  colorGradePreset: ColorMood;
  sfxEnabled: boolean;
  sfxInterval: SfxInterval;
  zoomIntensity: number;
  audioSync: {
    duckingStrength: number;
    beatAlignedCuts: boolean;
  };
  renderMode?: CreativeRenderModeId;
  particlesEnabled?: boolean;
  pseudo3dEnabled?: boolean;
  textRevealFirst?: boolean;
  reflectionEnabled?: boolean;
};

// ─── Creative Director Mode ──────────────────────────────────────────────────

export type CreativeRenderModeId =
  | "neon-reveal"
  | "luxury-3d"
  | "cinematic-story"
  | "viral-hype";

export type CreativeConcept = {
  id: string;
  name: string;
  description: string;
  renderModeId: CreativeRenderModeId;
  style: string;
  transitions: SceneTransition[];
  motion: string;
  typography: string;
  bgStyle: string;
};

export type CreativeMode = "auto" | "manual" | "shuffle";

export type ImageCategory =
  | "product"
  | "food"
  | "fashion"
  | "tech"
  | "general";

export type ImageAnalysis = {
  avgBrightness: number;
  avgSaturation: number;
  dominantMood: ColorMood;
  imageCategory: ImageCategory;
};

export type AdConceptsResponse = {
  concepts: CreativeConcept[];
  selectedConceptId: string;
  selectionReason?: string;
};

export type SceneConstraints = {
  minDuration: number;
  maxDuration: number;
  sceneCount: [number, number];
  allowedMotions: SceneMotion[];
  allowedTransitions: SceneTransition[];
  dominantEmotion: SceneEmotion;
  hookDuration: number;
  captionMaxWords: number;
  totalDurationMax: number;
};

export type StyleAnalysisMeta = {
  provider: string;
  confidence: number;
  frameCount: number;
  videoDurationSec: number;
};

export type VideoProps = {
  imageUrls: string[];
  scenes: Scene[];
  audioMode?: AudioMode;
  bgm?: BgmSelection;
  narration?: NarrationSelection;
  musicEnabled?: boolean;
  narrationEnabled?: boolean;
  sfxEnabled?: boolean;
  renderStyleConfig?: RenderStyleConfig;
  /** Image-derived mood for caption gradient colors */
  imageMood?: ColorMood;
};
