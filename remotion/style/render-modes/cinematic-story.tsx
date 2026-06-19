import { AbsoluteFill, interpolate } from "remotion";
import type { CSSProperties } from "react";

export function CinematicStoryBackground({
  frame,
  durationFrames,
}: {
  frame: number;
  durationFrames: number;
}) {
  const lightProgress = interpolate(
    frame,
    [0, durationFrames * 0.6, durationFrames],
    [0, 0.4, 0.7],
    { extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, 
          rgba(10,10,20,${1 - lightProgress * 0.3}) 0%, 
          rgba(30,30,45,${0.8 - lightProgress * 0.2}) 50%, 
          rgba(50,50,65,${0.6 + lightProgress * 0.2}) 100%)`,
      }}
    />
  );
}

export function BlurRevealOverlay({
  frame,
  durationFrames,
}: {
  frame: number;
  durationFrames: number;
}) {
  const blurAmount = interpolate(
    frame,
    [0, durationFrames * 0.4],
    [24, 0],
    { extrapolateRight: "clamp" },
  );

  const opacity = interpolate(
    frame,
    [0, durationFrames * 0.3],
    [0.7, 0],
    { extrapolateRight: "clamp" },
  );

  if (opacity <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        backdropFilter: `blur(${blurAmount}px)`,
        backgroundColor: `rgba(0,0,0,${opacity * 0.5})`,
        pointerEvents: "none",
      }}
    />
  );
}

export function getStoryCaptionStyle(): CSSProperties {
  return {
    fontWeight: 500,
    letterSpacing: "0.02em",
    lineHeight: 1.4,
    fontStyle: "italic",
  };
}
