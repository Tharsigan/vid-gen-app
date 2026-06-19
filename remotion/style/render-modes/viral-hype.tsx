import { AbsoluteFill, interpolate } from "remotion";
import type { CSSProperties } from "react";

export function ViralHypeBackground({ frame }: { frame: number }) {
  const pulse = Math.sin(frame * 0.15) * 0.5 + 0.5;

  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(ellipse at 50% 50%, rgba(255,50,50,${0.05 + pulse * 0.05}) 0%, transparent 60%)`,
          "linear-gradient(135deg, #0a0a0a 0%, #1a0a0a 50%, #0a0a0a 100%)",
        ].join(", "),
      }}
    />
  );
}

export function ZoomBurstOverlay({
  frame,
  durationFrames,
}: {
  frame: number;
  durationFrames: number;
}) {
  const burstStart = durationFrames - 8;
  if (frame < burstStart) return null;

  const t = interpolate(frame, [burstStart, durationFrames], [0, 1], {
    extrapolateRight: "clamp",
  });

  const scale = interpolate(t, [0, 0.3, 1], [1, 1.15, 1.05]);

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale})`,
        backgroundColor: `rgba(255,255,255,${t < 0.2 ? t * 2 : 0})`,
        pointerEvents: "none",
        mixBlendMode: "overlay",
      }}
    />
  );
}

export function ShakeOverlay({
  frame,
  intensity = 1,
  children,
}: {
  frame: number;
  intensity?: number;
  children?: React.ReactNode;
}) {
  const shakeX = Math.sin(frame * 1.8) * 2 * intensity;
  const shakeY = Math.cos(frame * 2.1) * 1.5 * intensity;

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

export function getViralCaptionStyle(): CSSProperties {
  return {
    fontWeight: 900,
    letterSpacing: "-0.02em",
    textTransform: "uppercase" as const,
    fontSize: "1.1em",
  };
}
