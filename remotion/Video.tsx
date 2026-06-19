import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { useMemo } from "react";
import type {
  NarrationSelection,
  RenderStyleConfig,
  Scene,
  SceneEmotion,
  SceneMotion,
  TtsAudioSegment,
  VideoProps,
} from "../lib/types";
import { getColorGradePreset } from "./style/color-grade-presets";
import { resolveStyleConfig } from "./style/defaults";
import { applyMotionPreset } from "./style/motion-presets";
import { DEFAULT_MOTION_VALUES, type MotionValues } from "./style/motion-types";
import {
  BlurRevealOverlay,
  CinematicStoryBackground,
  LuxuryBackground,
  LuxuryPosterFrame,
  LuxuryVignette,
  NeonBackground,
  ParticleField,
  ShakeOverlay,
  TextFirstReveal,
  ViralHypeBackground,
  ZoomBurstOverlay,
  buildBg3dTransform,
  buildFg3dTransform,
  buildPseudo3dMotion,
  getDepthShadow,
  getLuxuryCaptionStyle,
  getNeonCaptionStyle,
  getReflectionStyle,
  getStoryCaptionStyle,
  getViralCaptionStyle,
} from "./style/render-modes";
import {
  getDuckingRatio,
  getSceneEnterFrames,
  shouldPlaySfx,
} from "./style/timing-engine";
import { getTypographyConfig } from "./style/typography-presets";
import {
  getCaptionColorTheme,
  type CaptionColorTheme,
} from "./style/caption-color-theme";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

const FLASH_FRAMES = 3;
const CAPTION_BASE_SIZE = Math.round(WIDTH * 0.065);
const HIGHLIGHT_COLOR = "#4ade80";
const TEXT_SHADOW =
  "0 2px 24px rgba(0,0,0,0.95), 0 4px 48px rgba(0,0,0,0.6), 0 0 80px rgba(0,0,0,0.4)";

export function calculateDuration(scenes: Scene[]): number {
  return scenes.reduce((sum, scene) => sum + scene.duration * FPS, 0);
}

// ─── Easing helpers ───────────────────────────────────────────────────────────

const cinematicEase = Easing.inOut(Easing.cubic);

// ─── Emotion-based color grading ──────────────────────────────────────────────

function getEmotionGrade(emotion: SceneEmotion): {
  filter: string;
  overlay: string;
  highlightColor: string;
} {
  switch (emotion) {
    case "urgent":
      return {
        filter: "contrast(1.15) saturate(1.25) brightness(1.02)",
        overlay: "rgba(255, 80, 40, 0.06)",
        highlightColor: "#fb923c",
      };
    case "energetic":
      return {
        filter: "contrast(1.2) saturate(1.35) brightness(1.05)",
        overlay: "rgba(255, 200, 0, 0.05)",
        highlightColor: "#facc15",
      };
    case "luxury":
      return {
        filter: "contrast(1.08) saturate(0.9) brightness(0.98)",
        overlay: "rgba(180, 140, 60, 0.08)",
        highlightColor: "#d4a853",
      };
    case "inspiring":
      return {
        filter: "contrast(1.1) saturate(1.2) brightness(1.06) hue-rotate(-8deg)",
        overlay: "rgba(60, 120, 255, 0.06)",
        highlightColor: "#60a5fa",
      };
    default:
      return {
        filter: "contrast(1.12) saturate(1.15) brightness(1.02)",
        overlay: "rgba(255, 255, 255, 0.03)",
        highlightColor: HIGHLIGHT_COLOR,
      };
  }
}

// ─── Motion system ────────────────────────────────────────────────────────────

function computeMotion(
  motion: SceneMotion,
  frame: number,
  durationFrames: number,
  styleConfig: RenderStyleConfig,
): MotionValues {
  const progress = interpolate(frame, [0, durationFrames], [0, 1], {
    extrapolateRight: "clamp",
    easing: cinematicEase,
  });

  const base: MotionValues = { ...DEFAULT_MOTION_VALUES };

  let result: MotionValues;

  switch (motion) {
    case "zoom-in":
      result = {
        ...base,
        bgScale: interpolate(progress, [0, 1], [1, 1.18]),
        fgScale: interpolate(progress, [0, 1], [1, 1.12]),
        bgTranslateY: interpolate(progress, [0, 1], [0, -2]),
        fgTranslateY: interpolate(progress, [0, 1], [0, -1]),
      };
      break;

    case "parallax":
      result = {
        ...base,
        bgScale: interpolate(progress, [0, 1], [1.05, 1.22]),
        fgScale: interpolate(progress, [0, 1], [1, 1.08]),
        bgTranslateX: interpolate(progress, [0, 1], [-3, 3]),
        bgTranslateY: interpolate(progress, [0, 1], [1, -2]),
        fgTranslateX: interpolate(progress, [0, 1], [-1, 1.5]),
        fgTranslateY: interpolate(progress, [0, 1], [0.5, -0.8]),
      };
      break;

    case "whip-pan": {
      const whipProgress = interpolate(frame, [0, durationFrames * 0.4], [0, 1], {
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.exp),
      });
      const panX = interpolate(whipProgress, [0, 1], [8, -6]);
      result = {
        ...base,
        bgScale: 1.12,
        fgScale: 1.1,
        bgTranslateX: panX,
        fgTranslateX: panX * 0.6,
        rotation: interpolate(whipProgress, [0, 1], [0, -0.8]),
      };
      break;
    }

    case "handheld-shake":
      result = {
        ...base,
        bgScale: interpolate(progress, [0, 1], [1, 1.1]),
        fgScale: interpolate(progress, [0, 1], [1, 1.06]),
        shakeX: Math.sin(frame * 0.85) * 1.5 + Math.sin(frame * 1.4) * 0.8,
        shakeY: Math.cos(frame * 0.75) * 1.2 + Math.cos(frame * 1.1) * 0.6,
        rotation: Math.sin(frame * 0.5) * 0.25,
      };
      break;

    case "smooth-drift":
    default:
      result = {
        ...base,
        bgScale: interpolate(progress, [0, 1], [1, 1.14]),
        fgScale: interpolate(progress, [0, 1], [1, 1.07]),
        bgTranslateX: interpolate(progress, [0, 1], [1.5, -2]),
        bgTranslateY: interpolate(progress, [0, 1], [0, -1.5]),
        fgTranslateX: interpolate(progress, [0, 1], [0.5, -1]),
        rotation: interpolate(
          spring({ frame, fps: FPS, config: { damping: 200, stiffness: 60 } }),
          [0, 1],
          [-0.8, 0.8],
        ),
      };
  }

  let applied = applyMotionPreset(
    result,
    styleConfig.motionPreset,
    styleConfig.zoomIntensity,
  );

  if (styleConfig.renderMode === "luxury-3d" && styleConfig.pseudo3dEnabled) {
    const pseudo3d = buildPseudo3dMotion(frame, durationFrames, 1);
    applied = { ...applied, ...pseudo3d };
  }

  if (styleConfig.renderMode === "viral-hype") {
    applied = {
      ...applied,
      shakeX: applied.shakeX + Math.sin(frame * 2.2) * 0.8,
      shakeY: applied.shakeY + Math.cos(frame * 1.9) * 0.5,
    };
  }

  if (styleConfig.renderMode === "neon-reveal") {
    applied = {
      ...applied,
      glowIntensity: 0.6 + Math.sin(frame * 0.1) * 0.2,
    };
  }

  return applied;
}

// ─── Scene opacity (entrance + exit) ───────────────────────────────────────────

function getSceneOpacity(
  frame: number,
  durationFrames: number,
  isFirst: boolean,
  styleConfig: RenderStyleConfig,
): number {
  const transitionFrames = styleConfig.transitionFrames;
  const enterFrames = getSceneEnterFrames(styleConfig, isFirst);
  const fadeIn = interpolate(frame, [0, enterFrames], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const fadeOut = interpolate(
    frame,
    [durationFrames - transitionFrames, durationFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      easing: Easing.in(Easing.cubic),
    },
  );
  return Math.min(fadeIn, fadeOut);
}

// ─── Transition overlays ──────────────────────────────────────────────────────

function TransitionOverlay({
  frame,
  durationFrames,
  transition,
  styleConfig,
}: {
  frame: number;
  durationFrames: number;
  transition: Scene["transition"];
  styleConfig: RenderStyleConfig;
}) {
  const transitionFrames = styleConfig.transitionFrames;
  const exitStart = durationFrames - transitionFrames;

  if (frame < exitStart) return null;

  const t = interpolate(frame, [exitStart, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  switch (transition) {
    case "zoom-blur": {
      const blur = interpolate(t, [0, 1], [0, 20]);
      const scale = interpolate(t, [0, 1], [1, 1.25]);
      return (
        <AbsoluteFill
          style={{
            backdropFilter: `blur(${blur}px)`,
            transform: `scale(${scale})`,
            backgroundColor: `rgba(0,0,0,${t * 0.5})`,
            pointerEvents: "none",
          }}
        />
      );
    }

    case "flash-cut": {
      const flashFrame = frame - (durationFrames - FLASH_FRAMES);
      if (flashFrame < 0) return null;
      const flashOpacity = interpolate(
        flashFrame,
        [0, FLASH_FRAMES],
        [0.95, 0],
        { extrapolateRight: "clamp" },
      );
      return (
        <AbsoluteFill
          style={{ backgroundColor: `rgba(255,255,255,${flashOpacity})` }}
        />
      );
    }

    case "glitch": {
      const offset = Math.sin(frame * 2.5) * 12 * t;
      const rOffset = offset;
      const bOffset = -offset;
      return (
        <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
          <AbsoluteFill
            style={{
              backgroundColor: `rgba(255,0,80,${t * 0.25})`,
              transform: `translateX(${rOffset}px)`,
            }}
          />
          <AbsoluteFill
            style={{
              backgroundColor: `rgba(0,200,255,${t * 0.25})`,
              transform: `translateX(${bOffset}px)`,
            }}
          />
          <AbsoluteFill
            style={{
              backgroundColor: `rgba(0,0,0,${t * 0.3})`,
            }}
          />
        </AbsoluteFill>
      );
    }

    case "swipe": {
      const swipeX = interpolate(t, [0, 1], [0, -110]);
      return (
        <AbsoluteFill
          style={{
            transform: `translateX(${swipeX}%)`,
            background:
              "linear-gradient(90deg, transparent 60%, rgba(255,255,255,0.15) 80%, transparent 100%)",
            filter: `blur(${t * 8}px)`,
            pointerEvents: "none",
          }}
        />
      );
    }

    case "fade":
    default:
      return (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(0,0,0,${t * 0.6})`,
            transform: `scale(${interpolate(t, [0, 1], [1, 1.05])})`,
          }}
        />
      );
  }
}

// ─── Visual polish layers ───────────────────────────────────────────────────────

function FilmGrain({ frame }: { frame: number }) {
  const seed = frame % 8;
  return (
    <AbsoluteFill
      style={{
        opacity: 0.045,
        mixBlendMode: "overlay",
        pointerEvents: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' seed='${seed}' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
        transform: `translate(${seed * 0.3}px, ${seed * 0.2}px)`,
      }}
    />
  );
}

function Vignette() {
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background:
          "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)",
      }}
    />
  );
}

function CinematicGradient() {
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: [
          "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, transparent 22%)",
          "linear-gradient(to top, rgba(0,0,0,0.82) 0%, transparent 45%)",
        ].join(", "),
      }}
    />
  );
}

function LightLeak({ frame, durationFrames }: { frame: number; durationFrames: number }) {
  const pulse = interpolate(
    frame,
    [0, durationFrames * 0.3, durationFrames * 0.7, durationFrames],
    [0, 0.18, 0.12, 0.05],
    { extrapolateRight: "clamp" },
  );
  const drift = Math.sin(frame * 0.03) * 5;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: pulse,
        mixBlendMode: "screen",
        background: `radial-gradient(ellipse at ${75 + drift}% ${20 + drift * 0.5}%, rgba(255,180,80,0.35) 0%, transparent 55%)`,
      }}
    />
  );
}

// ─── Layered image system ─────────────────────────────────────────────────────

function CinematicImageLayers({
  imageUrl,
  motion,
  emotion,
  frame,
  durationFrames,
  styleConfig,
}: {
  imageUrl: string;
  motion: MotionValues;
  emotion: SceneEmotion;
  frame: number;
  durationFrames: number;
  styleConfig: RenderStyleConfig;
}) {
  const grade = getEmotionGrade(emotion);
  const use3d = styleConfig.pseudo3dEnabled && styleConfig.renderMode === "luxury-3d";
  const useReflection = styleConfig.reflectionEnabled && use3d;

  const bgTransform = use3d
    ? buildBg3dTransform(motion)
    : [
        `scale(${motion.bgScale})`,
        `translate(${motion.bgTranslateX + motion.shakeX}%, ${motion.bgTranslateY + motion.shakeY}%)`,
        `rotate(${motion.rotation * 0.5}deg)`,
      ].join(" ");

  const fgTransform = use3d
    ? buildFg3dTransform(motion)
    : [
        `scale(${motion.fgScale})`,
        `translate(${motion.fgTranslateX + motion.shakeX * 0.5}%, ${motion.fgTranslateY + motion.shakeY * 0.5}%)`,
        `rotate(${motion.rotation}deg)`,
      ].join(" ");

  const depthShadow = use3d ? getDepthShadow(1) : undefined;

  const imageContent = (
    <>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img
          src={imageUrl}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            transform: bgTransform,
            filter: `blur(${use3d ? 10 : 6}px) ${grade.filter}`,
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img
          src={imageUrl}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            transform: fgTransform,
            filter: `${depthShadow ?? ""} ${grade.filter}`.trim(),
          }}
        />
      </AbsoluteFill>

      {useReflection && (
        <AbsoluteFill
          style={{
            overflow: "hidden",
            top: "55%",
            height: "35%",
            ...getReflectionStyle(0.25),
          }}
        >
          <Img
            src={imageUrl}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              transform: fgTransform,
              filter: grade.filter,
            }}
          />
        </AbsoluteFill>
      )}

      <AbsoluteFill
        style={{ backgroundColor: grade.overlay, pointerEvents: "none" }}
      />
    </>
  );

  if (use3d) {
    return <LuxuryPosterFrame frame={frame} durationFrames={durationFrames}>{imageContent}</LuxuryPosterFrame>;
  }

  return imageContent;
}

// ─── Kinetic typography ─────────────────────────────────────────────────────────

function isWordHighlighted(
  word: string,
  highlightWords: string[],
): boolean {
  const normalized = word.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  return highlightWords.some(
    (hw) => hw.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() === normalized,
  );
}

function buildBounceInputRange(
  wordStart: number,
  wordEnd: number,
): [number, number, number, number] {
  const span = wordEnd - wordStart;
  if (span < 3) {
    return [wordStart, wordStart + 1, wordStart + 2, wordEnd];
  }
  const k4 = wordEnd;
  const k3 = k4 - 1;
  const k2 = Math.max(
    wordStart + 1,
    k3 - Math.max(2, Math.floor(span * 0.25)),
  );
  const k1 = Math.max(wordStart, k2 - Math.max(2, Math.floor(span * 0.22)));
  return [k1, k2, k3, k4];
}

function KineticTypography({
  text,
  highlightWords,
  frame,
  durationFrames,
  isCTA,
  emotion,
  styleConfig,
  captionTheme,
}: {
  text: string;
  highlightWords: string[];
  frame: number;
  durationFrames: number;
  isCTA: boolean;
  emotion: SceneEmotion;
  styleConfig: RenderStyleConfig;
  captionTheme: CaptionColorTheme;
}) {
  const trimmed = text?.trim();
  if (!trimmed) return null;

  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const grade = getEmotionGrade(emotion);
  const typo = getTypographyConfig(
    styleConfig.captionPreset,
    "lower-third",
    isCTA,
  );
  const fontSize = Math.round(CAPTION_BASE_SIZE * typo.fontSizeScale);

  const modeCaptionStyle = (() => {
    switch (styleConfig.renderMode) {
      case "neon-reveal":
        return getNeonCaptionStyle(styleConfig);
      case "luxury-3d":
        return getLuxuryCaptionStyle();
      case "cinematic-story":
        return getStoryCaptionStyle();
      case "viral-hype":
        return getViralCaptionStyle();
      default:
        return {};
    }
  })();

  const staggerFrames = Math.max(
    4,
    Math.floor((durationFrames * typo.staggerRatio) / words.length),
  );
  const captionExitStart = durationFrames - 12;

  const containerOpacity = interpolate(
    frame,
    [captionExitStart, durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        position: "absolute",
        bottom: typo.bottomOffset,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        padding: "0 40px",
        opacity: containerOpacity,
      }}
    >
      <p
        style={{
          fontSize,
          fontWeight: typo.fontWeight,
          textAlign: "center",
          margin: 0,
          lineHeight: 1.15,
          maxWidth: "88%",
          textShadow: TEXT_SHADOW,
          letterSpacing: typo.letterSpacing,
          textTransform: typo.textTransform,
          ...modeCaptionStyle,
        }}
      >
        {words.map((word, index) => {
          const wordStart = index * staggerFrames;
          const wordEnd = wordStart + staggerFrames + 6;
          const highlighted = isWordHighlighted(word, highlightWords);

          const wordOpacity = interpolate(
            frame,
            [wordStart, wordStart + 5],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            },
          );

          const wordTranslateY = interpolate(
            frame,
            [wordStart, wordStart + 8],
            [highlighted ? 28 * typo.bounceIntensity : 20 * typo.bounceIntensity, 0],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.back(1.4)),
            },
          );

          const bounceInputRange = buildBounceInputRange(wordStart, wordEnd);

          const bounceScale = highlighted
            ? interpolate(
                frame,
                [...bounceInputRange],
                [0.7, 1.25, 1.08, 1],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                },
              )
            : interpolate(
                frame,
                [wordStart + 3, wordStart + 8],
                [0.85, 1],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.out(Easing.cubic),
                },
              );

          const highlightColor = isCTA
            ? captionTheme.ctaHighlight
            : highlighted
              ? captionTheme.highlight
              : grade.highlightColor;

          const gradientTextStyle = highlighted
            ? {
                color: highlightColor,
                fontWeight: highlighted ? 900 : isCTA ? 800 : 700,
                textShadow: `0 0 30px ${highlightColor}66, ${TEXT_SHADOW}`,
              }
            : {
                backgroundImage: captionTheme.gradient,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
                color: "transparent",
                fontWeight: isCTA ? 800 : 700,
                textShadow: "none",
                filter: `drop-shadow(0 2px 12px rgba(0,0,0,0.85))`,
              };

          return (
            <span key={`${word}-${index}`}>
              {index > 0 ? " " : ""}
              <span
                style={{
                  display: "inline-block",
                  opacity: wordOpacity,
                  transform: `translateY(${wordTranslateY}px) scale(${bounceScale})`,
                  ...gradientTextStyle,
                }}
              >
                {word}
              </span>
            </span>
          );
        })}
      </p>
    </div>
  );
}

// ─── Scene block ────────────────────────────────────────────────────────────────

function SceneBlock({
  imageUrl,
  scene,
  isFirst,
  isCTA,
  styleConfig,
  captionTheme,
}: {
  imageUrl: string;
  scene: Scene;
  isFirst: boolean;
  isCTA: boolean;
  styleConfig: RenderStyleConfig;
  captionTheme: CaptionColorTheme;
}) {
  const frame = useCurrentFrame();
  const durationFrames = scene.duration * FPS;
  const renderMode = styleConfig.renderMode;

  const motion = computeMotion(scene.motion, frame, durationFrames, styleConfig);
  const opacity = getSceneOpacity(frame, durationFrames, isFirst, styleConfig);

  const imageLayers = (
    <CinematicImageLayers
      imageUrl={imageUrl}
      motion={motion}
      emotion={scene.emotion}
      frame={frame}
      durationFrames={durationFrames}
      styleConfig={styleConfig}
    />
  );

  const wrappedImages =
    renderMode === "neon-reveal" && styleConfig.textRevealFirst && isFirst ? (
      <TextFirstReveal
        showImage
        durationFrames={durationFrames}
      >
        {imageLayers}
      </TextFirstReveal>
    ) : (
      imageLayers
    );

  const visualContent =
    renderMode === "viral-hype" ? (
      <ShakeOverlay frame={frame} intensity={0.35}>
        {wrappedImages}
      </ShakeOverlay>
    ) : (
      wrappedImages
    );

  const showLegacyPolish = !renderMode;

  return (
    <AbsoluteFill style={{ opacity, backgroundColor: "#000" }}>
      {renderMode === "neon-reveal" && <NeonBackground />}
      {renderMode === "neon-reveal" && styleConfig.particlesEnabled && (
        <ParticleField frame={frame} />
      )}
      {renderMode === "luxury-3d" && <LuxuryBackground frame={frame} />}
      {renderMode === "cinematic-story" && (
        <CinematicStoryBackground frame={frame} durationFrames={durationFrames} />
      )}
      {renderMode === "viral-hype" && <ViralHypeBackground frame={frame} />}

      {visualContent}

      {renderMode === "cinematic-story" && (
        <BlurRevealOverlay frame={frame} durationFrames={durationFrames} />
      )}
      {renderMode === "viral-hype" && (
        <ZoomBurstOverlay frame={frame} durationFrames={durationFrames} />
      )}

      {showLegacyPolish && <CinematicGradient />}
      {(showLegacyPolish || renderMode === "luxury-3d") && <Vignette />}
      {renderMode === "luxury-3d" && <LuxuryVignette />}
      {showLegacyPolish && (
        <LightLeak frame={frame} durationFrames={durationFrames} />
      )}
      {showLegacyPolish && <FilmGrain frame={frame} />}

      <TransitionOverlay
        frame={frame}
        durationFrames={durationFrames}
        transition={scene.transition}
        styleConfig={styleConfig}
      />

      <KineticTypography
        text={scene.text}
        highlightWords={scene.highlightWords}
        frame={frame}
        durationFrames={durationFrames}
        isCTA={isCTA}
        emotion={scene.emotion}
        styleConfig={styleConfig}
        captionTheme={captionTheme}
      />
    </AbsoluteFill>
  );
}

// ─── Audio layer ────────────────────────────────────────────────────────────────

const FADE_IN_FRAMES = FPS * 1.5;
const FADE_OUT_FRAMES = FPS * 1.5;
const MIN_BGM_VOLUME = 0.2;
const MAX_BGM_VOLUME = 0.5;

function clampVolume(volume: number): number {
  return Math.min(MAX_BGM_VOLUME, Math.max(MIN_BGM_VOLUME, volume));
}

function resolveBgmSrc(trackSrc: string): string {
  if (trackSrc.startsWith("data:") || trackSrc.startsWith("http")) {
    return trackSrc;
  }
  return staticFile(trackSrc);
}

/** Compute per-frame BGM volume with fade in/out and caption ducking */
function createBgmVolumeFn(
  scenes: Scene[],
  baseVolume: number,
  totalFrames: number,
  duckingRatio: number,
): (frame: number) => number {
  const captionWindows: { start: number; end: number }[] = [];
  let offset = 0;

  for (const scene of scenes) {
    const sceneFrames = scene.duration * FPS;
    const words = scene.text?.trim().split(/\s+/).filter(Boolean).length ?? 0;
    if (words > 0) {
      const staggerFrames = Math.max(4, Math.floor((sceneFrames * 0.55) / words));
      const captionStart = offset;
      const captionEnd = offset + (words - 1) * staggerFrames + staggerFrames + 6;
      captionWindows.push({ start: captionStart, end: Math.min(captionEnd, offset + sceneFrames) });
    }
    offset += sceneFrames;
  }

  const clampedBase = clampVolume(baseVolume);

  return (frame: number) => {
    const fadeIn = interpolate(frame, [0, FADE_IN_FRAMES], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });

    const fadeOut = interpolate(
      frame,
      [totalFrames - FADE_OUT_FRAMES, totalFrames],
      [1, 0],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.in(Easing.cubic),
      },
    );

    const inCaption = captionWindows.some(
      (w) => frame >= w.start && frame <= w.end,
    );

    const duckMultiplier = inCaption ? duckingRatio : 1;
    return clampedBase * fadeIn * fadeOut * duckMultiplier;
  };
}

function BgmAudio({
  trackSrc,
  baseVolume,
  scenes,
  totalFrames,
  duckingRatio,
}: {
  trackSrc: string;
  baseVolume: number;
  scenes: Scene[];
  totalFrames: number;
  duckingRatio: number;
}) {
  const getVolume = useMemo(
    () => createBgmVolumeFn(scenes, baseVolume, totalFrames, duckingRatio),
    [scenes, baseVolume, totalFrames, duckingRatio],
  );

  return (
    <Audio
      src={resolveBgmSrc(trackSrc)}
      volume={getVolume}
      loop
      pauseWhenBuffering={false}
      onError={() => {
        // Missing track should not block the visual preview.
      }}
    />
  );
}

const VOICE_FADE_FRAMES = 10;

function createVoiceVolumeFn(sceneFrames: number): (frame: number) => number {
  const fade = Math.min(VOICE_FADE_FRAMES, Math.floor(sceneFrames / 4));

  return (frame: number) => {
    const fadeIn = interpolate(frame, [0, fade], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const fadeOut = interpolate(
      frame,
      [sceneFrames - fade, sceneFrames],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    return fadeIn * fadeOut;
  };
}

function SceneVoiceover({
  segment,
  sceneDurationFrames,
}: {
  segment: TtsAudioSegment;
  sceneDurationFrames: number;
}) {
  const getVolume = useMemo(
    () => createVoiceVolumeFn(sceneDurationFrames),
    [sceneDurationFrames],
  );

  if (!segment.audioUrl) return null;

  return (
    <Audio
      src={resolveBgmSrc(segment.audioUrl)}
      volume={getVolume}
      playbackRate={segment.playbackRate ?? 1}
      pauseWhenBuffering={false}
      onError={() => {
        // Missing voiceover should not block the visual preview.
      }}
    />
  );
}

function AmbientAudio({
  trackSrc,
  volume,
  totalFrames,
}: {
  trackSrc: string;
  volume: number;
  totalFrames: number;
}) {
  const fadeFrames = Math.min(FPS * 2, Math.floor(totalFrames / 6));

  const getVolume = useMemo(() => {
    return (frame: number) => {
      const fadeIn = interpolate(frame, [0, fadeFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const fadeOut = interpolate(
        frame,
        [totalFrames - fadeFrames, totalFrames],
        [1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
      return volume * fadeIn * fadeOut;
    };
  }, [fadeFrames, totalFrames, volume]);

  return (
    <Audio
      src={resolveBgmSrc(trackSrc)}
      volume={getVolume}
      loop
      pauseWhenBuffering={false}
      onError={() => {
        // Missing ambient bed should not block the visual preview.
      }}
    />
  );
}

function NarrationAudioLayer({
  scenes,
  narration,
  totalFrames,
  sfxEnabled,
  styleConfig,
}: {
  scenes: Scene[];
  narration: NarrationSelection;
  totalFrames: number;
  sfxEnabled: boolean;
  styleConfig: RenderStyleConfig;
}) {
  let offset = 0;
  const voiceSequences: {
    from: number;
    durationInFrames: number;
    segment: TtsAudioSegment;
    key: string;
  }[] = [];
  const sfxMarkers: { from: number; key: string }[] = [];

  scenes.forEach((scene, index) => {
    const durationInFrames = scene.duration * FPS;
    const segment = narration.audioSegments.find((s) => s.sceneIndex === index);

    if (segment?.audioUrl) {
      voiceSequences.push({
        from: offset,
        durationInFrames,
        segment,
        key: `voice-${index}`,
      });
    }

    if (shouldPlaySfx(styleConfig, index) && sfxEnabled) {
      sfxMarkers.push({
        from: offset - 4,
        key: `whoosh-${index}`,
      });
    }

    offset += durationInFrames;
  });

  const ambientSrc = narration.ambient.trackSrc;
  const ambientVolume = narration.ambient.volume ?? 0.15;

  return (
    <>
      {ambientSrc && (
        <AmbientAudio
          trackSrc={ambientSrc}
          volume={ambientVolume}
          totalFrames={totalFrames}
        />
      )}
      {voiceSequences.map(({ from, durationInFrames, segment, key }) => (
        <Sequence key={key} from={from} durationInFrames={durationInFrames}>
          <SceneVoiceover
            segment={segment}
            sceneDurationFrames={durationInFrames}
          />
        </Sequence>
      ))}
      {sfxMarkers.map(({ from, key }) => (
        <Sequence key={key} from={Math.max(0, from)} durationInFrames={20}>
          <Audio
            src={staticFile("sfx/whoosh.wav")}
            volume={0.2}
            pauseWhenBuffering={false}
          />
        </Sequence>
      ))}
    </>
  );
}

function AudioLayer({
  scenes,
  audioMode = "bgm",
  musicEnabled,
  narrationEnabled,
  sfxEnabled,
  bgm,
  narration,
  totalFrames,
  styleConfig,
}: {
  scenes: Scene[];
  audioMode?: VideoProps["audioMode"];
  musicEnabled: boolean;
  narrationEnabled: boolean;
  sfxEnabled: boolean;
  bgm?: VideoProps["bgm"];
  narration?: NarrationSelection;
  totalFrames: number;
  styleConfig: RenderStyleConfig;
}) {
  if (audioMode === "narration" && narrationEnabled && narration) {
    return (
      <NarrationAudioLayer
        scenes={scenes}
        narration={narration}
        totalFrames={totalFrames}
        sfxEnabled={sfxEnabled}
        styleConfig={styleConfig}
      />
    );
  }

  if (!musicEnabled && !sfxEnabled) return null;

  let offset = 0;
  const sfxMarkers: { from: number; key: string }[] = [];

  scenes.forEach((scene, index) => {
    if (shouldPlaySfx(styleConfig, index) && sfxEnabled) {
      sfxMarkers.push({
        from: offset - 4,
        key: `whoosh-${index}`,
      });
    }
    offset += scene.duration * FPS;
  });

  const bgmTrackSrc = bgm?.trackSrc;
  const bgmVolume = bgm?.volume ?? 0.3;
  const duckingRatio = getDuckingRatio(styleConfig);

  return (
    <>
      {musicEnabled && bgmTrackSrc && (
        <BgmAudio
          trackSrc={bgmTrackSrc}
          baseVolume={bgmVolume}
          scenes={scenes}
          totalFrames={totalFrames}
          duckingRatio={duckingRatio}
        />
      )}
      {sfxMarkers.map(({ from, key }) => (
        <Sequence key={key} from={Math.max(0, from)} durationInFrames={20}>
          <Audio
            src={staticFile("sfx/whoosh.wav")}
            volume={0.35}
            pauseWhenBuffering={false}
          />
        </Sequence>
      ))}
    </>
  );
}

// ─── Main composition ───────────────────────────────────────────────────────────

export const AdVideo: React.FC<VideoProps> = ({
  imageUrls,
  scenes,
  audioMode = "bgm",
  bgm,
  narration,
  musicEnabled = false,
  narrationEnabled = false,
  sfxEnabled = false,
  renderStyleConfig,
  imageMood,
}) => {
  const styleConfig = resolveStyleConfig(renderStyleConfig);
  const colorGrade = getColorGradePreset(
    imageMood ?? styleConfig.colorGradePreset,
  );
  const captionTheme = getCaptionColorTheme(
    imageMood ?? styleConfig.colorGradePreset,
  );

  if (!imageUrls.length || !scenes.length) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#000",
          color: "#fff",
          justifyContent: "center",
          alignItems: "center",
          fontSize: 32,
        }}
      >
        Upload images to preview
      </AbsoluteFill>
    );
  }

  const totalFrames = calculateDuration(scenes);
  let offset = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AudioLayer
        scenes={scenes}
        audioMode={audioMode}
        musicEnabled={musicEnabled}
        narrationEnabled={narrationEnabled}
        sfxEnabled={sfxEnabled}
        bgm={bgm}
        narration={narration}
        totalFrames={totalFrames}
        styleConfig={styleConfig}
      />

      {scenes.map((scene, index) => {
        const from = offset;
        const durationInFrames = scene.duration * FPS;
        offset += durationInFrames;
        const imageUrl = imageUrls[index % imageUrls.length];
        const isCTA = index === scenes.length - 1;

        return (
          <Sequence
            key={`${index}-${scene.text}-${scene.duration}-${scene.transition}`}
            from={from}
            durationInFrames={durationInFrames}
          >
            <SceneBlock
              imageUrl={imageUrl}
              scene={scene}
              isFirst={index === 0}
              isCTA={isCTA}
              styleConfig={styleConfig}
              captionTheme={captionTheme}
            />
          </Sequence>
        );
      })}

      {colorGrade.globalOverlay !== "transparent" && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backgroundColor: colorGrade.globalOverlay,
            mixBlendMode: "overlay",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
