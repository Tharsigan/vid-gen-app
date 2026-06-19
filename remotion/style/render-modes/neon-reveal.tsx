import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { CSSProperties } from "react";
import type { RenderStyleConfig } from "../../../lib/types";

export function NeonBackground() {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 30%, #0a0a1a 0%, #000000 70%)",
      }}
    />
  );
}

export function ParticleField({ frame }: { frame: number }) {
  const particles = Array.from({ length: 24 }, (_, i) => {
    const seed = i * 137.5;
    const x = (seed * 7.3) % 100;
    const baseY = (seed * 3.7) % 100;
    const y = (baseY + frame * (0.3 + (i % 5) * 0.1)) % 110;
    const size = 2 + (i % 4);
    const opacity = 0.15 + (i % 3) * 0.1;
    const hue = i % 2 === 0 ? "180" : "300";

    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          width: size,
          height: size,
          borderRadius: "50%",
          backgroundColor: `hsla(${hue}, 100%, 70%, ${opacity})`,
          boxShadow: `0 0 ${size * 4}px hsla(${hue}, 100%, 60%, ${opacity})`,
        }}
      />
    );
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {particles}
    </AbsoluteFill>
  );
}

export function NeonTextGlow({
  children,
  intensity = 1,
}: {
  children: React.ReactNode;
  intensity?: number;
}) {
  return (
    <div
      style={{
        textShadow: [
          `0 0 ${20 * intensity}px rgba(0, 255, 255, 0.8)`,
          `0 0 ${40 * intensity}px rgba(255, 0, 200, 0.5)`,
          `0 0 ${60 * intensity}px rgba(0, 255, 255, 0.3)`,
        ].join(", "),
      }}
    >
      {children}
    </div>
  );
}

export function TextFirstReveal({
  showImage,
  children,
  durationFrames,
}: {
  showImage: boolean;
  children: React.ReactNode;
  durationFrames: number;
}) {
  const frame = useCurrentFrame();
  const imageOpacity = showImage
    ? interpolate(frame, [durationFrames * 0.35, durationFrames * 0.55], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  return (
    <AbsoluteFill style={{ opacity: imageOpacity }}>
      {children}
    </AbsoluteFill>
  );
}

export function getNeonCaptionStyle(
  _styleConfig: RenderStyleConfig,
): CSSProperties {
  return {
    color: "#00ffff",
    fontWeight: 900,
    letterSpacing: "0.05em",
    textTransform: "uppercase" as const,
  };
}
