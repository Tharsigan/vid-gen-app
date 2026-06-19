"use client";

import { useCallback, useState } from "react";
import { getTracksByLanguage } from "@/lib/bgm-catalog";
import { selectBgmFromProfile } from "@/lib/bgm-selector";
import { conceptToRenderConfig } from "@/lib/concept-mapper";
import { pickRandomConcept } from "@/lib/concept-selector";
import { analyzeImages } from "@/lib/image-color-analyzer";
import { mapProfileToRenderConfig } from "@/lib/style-mapper";
import { MOCK_SCENES } from "@/lib/mock-scenes";
import { extractVideoMetadata } from "@/lib/video-frame-extractor";
import type {
  AdStyleProfile,
  AudioMode,
  BgmMode,
  BgmSelection,
  CreativeConcept,
  CreativeMode,
  GenerationMode,
  ImageAnalysis,
  MusicLanguage,
  MusicProfile,
  NarrationSelection,
  RenderStyleConfig,
  Scene,
  StyleAnalysisMeta,
  VoicePreset,
} from "@/lib/types";
import { DEFAULT_VOICE_PRESET, isValidTtsSegment } from "@/lib/tts-generator";
import { AudioModeSelector } from "./form/AudioModeSelector";
import { CreativeModeSelector } from "./creative/CreativeModeSelector";
import { CloneAdStylePanel } from "./clone/CloneAdStylePanel";
import { GenerateVideoButton } from "./form/GenerateVideoButton";
import { GenerationModeSwitch } from "./form/GenerationModeSwitch";
import { ImageUploadZone } from "./form/ImageUploadZone";
import { MusicSettingsCard } from "./form/MusicSettingsCard";
import { ScriptTextarea } from "./form/ScriptTextarea";
import { SceneEditor } from "./SceneEditor";
import { VideoPreview } from "./VideoPreview";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function VideoForm() {
  const [generationMode, setGenerationMode] = useState<GenerationMode>("standard");

  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [script, setScript] = useState("");
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [loading, setLoading] = useState(false);
  const [enhancingScript, setEnhancingScript] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [referenceVideoUrl, setReferenceVideoUrl] = useState<string | null>(null);
  const [styleProfile, setStyleProfile] = useState<AdStyleProfile | null>(null);
  const [renderStyleConfig, setRenderStyleConfig] =
    useState<RenderStyleConfig | null>(null);
  const [analysisMeta, setAnalysisMeta] = useState<StyleAnalysisMeta | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const [bgmMode, setBgmMode] = useState<BgmMode>("auto");
  const [audioMode, setAudioMode] = useState<AudioMode>("bgm");
  const [voicePreset, setVoicePreset] = useState<VoicePreset>(DEFAULT_VOICE_PRESET);
  const [narrationSelection, setNarrationSelection] =
    useState<NarrationSelection | null>(null);
  const [narrationLoading, setNarrationLoading] = useState(false);
  const [musicLanguage, setMusicLanguage] = useState<MusicLanguage>("english");
  const [userTrackId, setUserTrackId] = useState("");
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);
  const [musicProfile, setMusicProfile] = useState<MusicProfile | null>(null);
  const [bgmSelection, setBgmSelection] = useState<BgmSelection | null>(null);

  const [creativeEnabled, setCreativeEnabled] = useState(true);
  const [creativeMode, setCreativeMode] = useState<CreativeMode>("auto");
  const [concepts, setConcepts] = useState<CreativeConcept[]>([]);
  const [selectedConcept, setSelectedConcept] = useState<CreativeConcept | null>(
    null,
  );
  const [selectionReason, setSelectionReason] = useState<string | undefined>();
  const [conceptsLoading, setConceptsLoading] = useState(false);
  const [imageAnalysis, setImageAnalysis] = useState<ImageAnalysis | null>(
    null,
  );

  const hasVoiceReady = Boolean(
    narrationSelection?.audioSegments.some((segment) =>
      isValidTtsSegment(segment),
    ),
  );

  const resolveBgmSelection = useCallback(
    (
      profile: MusicProfile,
      overrides?: {
        mode?: BgmMode;
        trackId?: string;
        audioUrl?: string | null;
        language?: MusicLanguage;
      },
    ): BgmSelection => {
      const mode = overrides?.mode ?? bgmMode;
      const trackId = overrides?.trackId ?? userTrackId;
      const audioUrl =
        overrides?.audioUrl !== undefined ? overrides.audioUrl : customAudioUrl;
      const language = overrides?.language ?? musicLanguage;
      const effectiveProfile = { ...profile, language };

      if (mode === "user" && audioUrl) {
        return selectBgmFromProfile(
          effectiveProfile,
          "user",
          undefined,
          audioUrl,
        );
      }

      if (mode === "user" && trackId) {
        return selectBgmFromProfile(effectiveProfile, "user", trackId);
      }

      return selectBgmFromProfile(effectiveProfile, "auto");
    },
    [bgmMode, customAudioUrl, musicLanguage, userTrackId],
  );

  const generateNarration = useCallback(
    async (
      finalScenes: Scene[],
      profile: MusicProfile,
    ): Promise<{ scenes: Scene[]; narration: NarrationSelection | null }> => {
      setNarrationLoading(true);

      try {
        const res = await fetch("/api/generate-narration", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scenes: finalScenes,
            voicePreset,
            musicProfile: profile,
            syncDurations: true,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error ?? "Narration generation failed");
          return { scenes: finalScenes, narration: null };
        }

        const syncedScenes = (data.syncedScenes as Scene[] | undefined) ?? finalScenes;
        const audioSegments = data.audioSegments ?? [];
        const ambient = data.ambient;

        if (!ambient || !audioSegments.length) {
          return { scenes: syncedScenes, narration: null };
        }

        const narration: NarrationSelection = {
          audioSegments,
          ambient,
          voicePreset: data.voicePreset ?? voicePreset,
        };

        return { scenes: syncedScenes, narration };
      } catch {
        setError("Narration generation failed — using scenes without voice");
        return { scenes: finalScenes, narration: null };
      } finally {
        setNarrationLoading(false);
      }
    },
    [voicePreset],
  );

  const handleVoicePreview = useCallback(() => {
    const firstSegment = narrationSelection?.audioSegments[0];
    if (!firstSegment?.audioUrl) return;

    const audio = new Audio(firstSegment.audioUrl);
    void audio.play();
  }, [narrationSelection]);

  const fetchScenesFromScript = useCallback(
    async (activeConcept: CreativeConcept | null): Promise<Scene[]> => {
      const res = await fetch("/api/generate-scenes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script,
          ...(activeConcept ? { creativeConcept: activeConcept } : {}),
        }),
      });
      const data = await res.json();
      const aiScenes = data.scenes as Scene[] | undefined;
      return aiScenes?.length ? aiScenes : MOCK_SCENES;
    },
    [script],
  );

  const handleGenerateVoice = useCallback(async () => {
    const trimmedScript = script.trim();
    if (!trimmedScript || !imageUrls.length || narrationLoading) return;

    setNarrationLoading(true);
    setError(null);

    try {
      const analysis = await analyzeImages(imageUrls);
      setImageAnalysis(analysis);

      const finalScenes = await fetchScenesFromScript(
        creativeEnabled ? selectedConcept : null,
      );
      setScenes(finalScenes);

      const bgmRes = await fetch("/api/generate-bgm-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script: trimmedScript,
          images: imageUrls,
          language: musicLanguage,
        }),
      });
      const bgmData = await bgmRes.json();
      const profile = bgmData.profile as MusicProfile | undefined;

      if (!profile) {
        setError("Could not prepare ambient audio for narration");
        return;
      }

      setMusicProfile(profile);

      const { scenes: narratedScenes, narration } = await generateNarration(
        finalScenes,
        profile,
      );
      setScenes(narratedScenes);
      setNarrationSelection(narration);
      setBgmSelection(null);

      if (!narration?.audioSegments.some((segment) => isValidTtsSegment(segment))) {
        setError(
          "Voice generation failed — set OPENAI_API_KEY for AI narration",
        );
      }
    } catch {
      setError("Voice generation failed — try again");
    } finally {
      setNarrationLoading(false);
    }
  }, [
    script,
    imageUrls,
    narrationLoading,
    creativeEnabled,
    selectedConcept,
    musicLanguage,
    fetchScenesFromScript,
    generateNarration,
  ]);

  const handleStyleProfileChange = (profile: AdStyleProfile) => {
    setStyleProfile(profile);
    setRenderStyleConfig(mapProfileToRenderConfig(profile));
  };

  const handleAnalyzeStyle = async () => {
    if (!referenceVideoUrl || analyzing) return;

    setAnalyzing(true);
    setError(null);

    try {
      const videoMetadata = await extractVideoMetadata(referenceVideoUrl);

      const res = await fetch("/api/analyze-video-style", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoMetadata }),
      });

      const data = await res.json();

      if (data.styleProfile) {
        setStyleProfile(data.styleProfile);
        setRenderStyleConfig(
          data.renderStyleConfig ?? mapProfileToRenderConfig(data.styleProfile),
        );
        setAnalysisMeta(data.analysisMeta ?? null);
      } else {
        setError("Style analysis failed — try again");
      }
    } catch {
      setError("Style analysis failed — try again");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleConceptSelect = (concept: CreativeConcept) => {
    setSelectedConcept(concept);
    setRenderStyleConfig(conceptToRenderConfig(concept));
  };

  const handleGenerateStandard = async () => {
    if (!imageUrls.length || !script.trim() || loading) return;
    if (audioMode === "narration" && !hasVoiceReady) return;

    setLoading(true);
    setConceptsLoading(creativeEnabled);
    setError(null);

    const skipSceneRegen = audioMode === "narration" && hasVoiceReady && scenes.length > 0;
    if (!skipSceneRegen) {
      setScenes(MOCK_SCENES);
    }

    let activeConcept: CreativeConcept | null = null;

    try {
      const analysis = await analyzeImages(imageUrls);
      setImageAnalysis(analysis);

      if (creativeEnabled) {
        const conceptsRes = await fetch("/api/generate-ad-concepts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            script,
            images: imageUrls,
            imageAnalysis: analysis,
            creativeMode,
          }),
        });

        const conceptsData = await conceptsRes.json();
        const fetchedConcepts = (conceptsData.concepts ??
          []) as CreativeConcept[];

        setConcepts(fetchedConcepts);
        setSelectionReason(conceptsData.selectionReason);

        if (fetchedConcepts.length > 0) {
          if (creativeMode === "manual" && selectedConcept) {
            activeConcept =
              fetchedConcepts.find((c) => c.id === selectedConcept.id) ??
              selectedConcept;
          } else if (creativeMode === "shuffle") {
            activeConcept = pickRandomConcept(fetchedConcepts);
          } else {
            const selectedId = conceptsData.selectedConceptId as string;
            activeConcept =
              fetchedConcepts.find((c) => c.id === selectedId) ??
              fetchedConcepts[0];
          }

          setSelectedConcept(activeConcept);
          setRenderStyleConfig(conceptToRenderConfig(activeConcept));
        }
      } else {
        setRenderStyleConfig(null);
        setConcepts([]);
        setSelectedConcept(null);
        setSelectionReason(undefined);
      }

      setConceptsLoading(false);

      let finalScenes = scenes;

      if (!skipSceneRegen) {
        const [scenesRes, bgmRes] = await Promise.all([
          fetch("/api/generate-scenes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              script,
              ...(activeConcept ? { creativeConcept: activeConcept } : {}),
            }),
          }),
          fetch("/api/generate-bgm-profile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              script,
              images: imageUrls,
              language: musicLanguage,
            }),
          }),
        ]);

        const scenesData = await scenesRes.json();
        const bgmData = await bgmRes.json();

        const aiScenes = scenesData.scenes as Scene[] | undefined;
        const profile = bgmData.profile as MusicProfile | undefined;

        finalScenes = aiScenes?.length ? aiScenes : MOCK_SCENES;

        if (profile) {
          setMusicProfile(profile);

          if (audioMode === "narration") {
            setScenes(finalScenes);
            setBgmSelection(null);
          } else {
            setScenes(finalScenes);
            setNarrationSelection(null);
            setBgmSelection(resolveBgmSelection(profile));
          }
        } else {
          setScenes(finalScenes);
          setError("Using fallback scenes");
        }
      } else if (audioMode === "narration") {
        setBgmSelection(null);
      }

      if (renderStyleConfig && analysis) {
        setRenderStyleConfig({
          ...renderStyleConfig,
          colorGradePreset: analysis.dominantMood,
        });
      } else if (activeConcept && analysis) {
        setRenderStyleConfig({
          ...conceptToRenderConfig(activeConcept),
          colorGradePreset: analysis.dominantMood,
        });
      }
    } catch {
      setError("Using fallback scenes");
    } finally {
      setLoading(false);
      setConceptsLoading(false);
    }
  };

  const handleGenerateClone = async () => {
    if (!imageUrls.length || !script.trim() || !styleProfile || loading) return;
    if (audioMode === "narration" && !hasVoiceReady) return;

    setLoading(true);
    setError(null);

    const skipSceneRegen = audioMode === "narration" && hasVoiceReady && scenes.length > 0;
    if (!skipSceneRegen) {
      setScenes(MOCK_SCENES);
    }

    const config = renderStyleConfig ?? mapProfileToRenderConfig(styleProfile);
    setRenderStyleConfig(config);

    try {
      const analysis = await analyzeImages(imageUrls);
      setImageAnalysis(analysis);

      if (!skipSceneRegen) {
        const [scenesRes, bgmRes] = await Promise.all([
          fetch("/api/generate-clone-scenes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              script,
              images: imageUrls,
              styleProfile,
            }),
          }),
          fetch("/api/generate-bgm-profile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              script,
              images: imageUrls,
              language: musicLanguage,
              styleProfile,
            }),
          }),
        ]);

        const scenesData = await scenesRes.json();
        const bgmData = await bgmRes.json();

        const aiScenes = scenesData.scenes as Scene[] | undefined;
        const profile = bgmData.profile as MusicProfile | undefined;

        const finalScenes = aiScenes?.length ? aiScenes : MOCK_SCENES;

        if (profile) {
          setMusicProfile(profile);

          if (audioMode === "narration") {
            setScenes(finalScenes);
            setBgmSelection(null);
          } else {
            setScenes(finalScenes);
            setNarrationSelection(null);
            setBgmSelection(resolveBgmSelection(profile));
          }
        } else {
          setScenes(finalScenes);
          setError("Using fallback scenes");
        }
      } else if (audioMode === "narration") {
        setBgmSelection(null);
      }

      setRenderStyleConfig({
        ...config,
        colorGradePreset: analysis.dominantMood,
      });
    } catch {
      setError("Using fallback scenes");
    } finally {
      setLoading(false);
    }
  };

  const handleBgmSettingsChange = (overrides?: {
    mode?: BgmMode;
    trackId?: string;
    audioUrl?: string | null;
    language?: MusicLanguage;
  }) => {
    if (!musicProfile) return;
    setBgmSelection(resolveBgmSelection(musicProfile, overrides));
  };

  const handleLanguageChange = (lang: MusicLanguage) => {
    setMusicLanguage(lang);
    const tracks = getTracksByLanguage(lang);
    if (tracks.length && !tracks.some((t) => t.id === userTrackId)) {
      setUserTrackId(tracks[0].id);
    }
    if (musicProfile) {
      const updated = { ...musicProfile, language: lang };
      setMusicProfile(updated);
      setBgmSelection(resolveBgmSelection(updated, { language: lang }));
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      setError("Please upload an audio file (MP3, WAV, etc.)");
      return;
    }

    const url = await readFileAsDataUrl(file);
    setCustomAudioUrl(url);
    setCustomAudioName(file.name);
    setUserTrackId("");
    handleBgmSettingsChange({ audioUrl: url, trackId: "" });
  };

  const handleEnhanceScript = async () => {
    const trimmed = script.trim();
    if (!trimmed || enhancingScript) return;

    setEnhancingScript(true);
    setError(null);

    try {
      const res = await fetch("/api/enhance-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script: trimmed, images: imageUrls }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Script enhancement failed");
        return;
      }

      if (typeof data.script === "string" && data.script.trim()) {
        setScript(data.script.trim());
      }

      if (data.fallback) {
        setError("AI enhancement unavailable — using original script");
      }
    } catch {
      setError("Script enhancement failed — try again");
    } finally {
      setEnhancingScript(false);
    }
  };

  const handleModeChange = (mode: GenerationMode) => {
    setGenerationMode(mode);
    setScenes([]);
    setError(null);
    if (mode === "standard") {
      setRenderStyleConfig(null);
    }
  };

  const handleScriptChange = (value: string) => {
    setScript(value);
    if (audioMode === "narration") {
      setNarrationSelection(null);
      setScenes([]);
    }
  };

  const canGenerateVoice = Boolean(script.trim() && imageUrls.length);
  const videoGenerateDisabled =
    !imageUrls.length ||
    !script.trim() ||
    (audioMode === "narration" && !hasVoiceReady);
  const videoGenerateHint =
    audioMode === "narration" && !hasVoiceReady
      ? "Generate voice first to unlock video generation"
      : !script.trim()
        ? "Add an ad script — captions are pulled from your script"
        : undefined;

  return (
    <div className="flex w-full flex-col gap-6">
      <GenerationModeSwitch mode={generationMode} onChange={handleModeChange} />

      <ImageUploadZone imageUrls={imageUrls} onChange={setImageUrls} />

      <AudioModeSelector
        audioMode={audioMode}
        voicePreset={voicePreset}
        narrationLoading={narrationLoading}
        hasVoicePreview={hasVoiceReady}
        canGenerateVoice={canGenerateVoice}
        onAudioModeChange={(mode) => {
          setAudioMode(mode);
          if (mode === "bgm" && musicProfile) {
            setBgmSelection(resolveBgmSelection(musicProfile));
            setNarrationSelection(null);
          } else if (mode === "narration") {
            setBgmSelection(null);
          }
        }}
        onVoicePresetChange={(preset) => {
          setVoicePreset(preset);
          if (audioMode === "narration") {
            setNarrationSelection(null);
          }
        }}
        onVoicePreview={handleVoicePreview}
        onGenerateVoice={handleGenerateVoice}
      />

      {generationMode === "clone" ? (
        <CloneAdStylePanel
          referenceVideoUrl={referenceVideoUrl}
          onReferenceVideoChange={setReferenceVideoUrl}
          imageUrls={imageUrls}
          onImageUrlsChange={setImageUrls}
          script={script}
          onScriptChange={handleScriptChange}
          styleProfile={styleProfile}
          onStyleProfileChange={handleStyleProfileChange}
          analysisMeta={analysisMeta}
          analyzing={analyzing}
          enhancingScript={enhancingScript}
          generating={loading}
          generateDisabled={videoGenerateDisabled}
          generateHint={videoGenerateHint}
          onAnalyzeStyle={handleAnalyzeStyle}
          onEnhanceScript={handleEnhanceScript}
          onGenerate={handleGenerateClone}
          error={error}
        />
      ) : (
        <>
          <ScriptTextarea
            value={script}
            onChange={handleScriptChange}
            onEnhance={handleEnhanceScript}
            enhancing={enhancingScript}
          />

          <CreativeModeSelector
            enabled={creativeEnabled}
            onEnabledChange={setCreativeEnabled}
            creativeMode={creativeMode}
            onCreativeModeChange={setCreativeMode}
            concepts={concepts}
            selectedConceptId={selectedConcept?.id ?? null}
            onConceptSelect={handleConceptSelect}
            selectionReason={selectionReason}
            loading={conceptsLoading}
          />

          <MusicSettingsCard
            bgmMode={bgmMode}
            musicLanguage={musicLanguage}
            userTrackId={userTrackId}
            customAudioName={customAudioName}
            musicProfile={musicProfile}
            disabled={audioMode === "narration"}
            onModeChange={(mode) => {
              setBgmMode(mode);
              handleBgmSettingsChange({ mode });
            }}
            onLanguageChange={handleLanguageChange}
            onTrackChange={(trackId) => {
              setUserTrackId(trackId);
              setCustomAudioUrl(null);
              setCustomAudioName(null);
              handleBgmSettingsChange({ trackId, audioUrl: null });
            }}
            onAudioUpload={handleAudioUpload}
          />

          <GenerateVideoButton
            loading={loading}
            disabled={videoGenerateDisabled}
            hint={videoGenerateHint}
            onClick={handleGenerateStandard}
          />

          {error && (
            <p className="text-center text-sm text-warning">{error}</p>
          )}
        </>
      )}

      {generationMode === "clone" && (scenes.length > 0 || musicProfile) && (
        <MusicSettingsCard
          bgmMode={bgmMode}
          musicLanguage={musicLanguage}
          userTrackId={userTrackId}
          customAudioName={customAudioName}
          musicProfile={musicProfile}
          disabled={audioMode === "narration"}
          onModeChange={(mode) => {
            setBgmMode(mode);
            handleBgmSettingsChange({ mode });
          }}
          onLanguageChange={handleLanguageChange}
          onTrackChange={(trackId) => {
            setUserTrackId(trackId);
            setCustomAudioUrl(null);
            setCustomAudioName(null);
            handleBgmSettingsChange({ trackId, audioUrl: null });
          }}
          onAudioUpload={handleAudioUpload}
        />
      )}

      {scenes.length > 0 && (
        <SceneEditor
          scenes={scenes}
          imageUrls={imageUrls}
          onChange={setScenes}
        />
      )}

      {scenes.length > 0 && (
        <VideoPreview
          imageUrls={imageUrls}
          scenes={scenes}
          audioMode={audioMode}
          bgm={bgmSelection ?? undefined}
          narration={narrationSelection ?? undefined}
          renderStyleConfig={renderStyleConfig ?? undefined}
          imageMood={imageAnalysis?.dominantMood}
        />
      )}
    </div>
  );
}
