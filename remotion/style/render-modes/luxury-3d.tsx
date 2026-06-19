import { AbsoluteFill, interpolate } from "remotion";
import type { CSSProperties } from "react";

export function LuxuryBackground({ frame }: { frame: number }) {
  const drift = Math.sin(frame * 0.02) * 3;

  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(ellipse at ${45 + drift}% 25%, rgba(212,168,83,0.15) 0%, transparent 50%)`,
          `radial-gradient(ellipse at ${60 - drift}% 75%, rgba(180,140,60,0.1) 0%, transparent 45%)`,
          "linear-gradient(160deg, #1a1510 0%, #0d0b08 40%, #151210 100%)",
        ].join(", "),
      }}
    />
  );
}

export function LuxuryVignette() {
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background:
          "radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.65) 100%)",
      }}
    />
  );
}

export function LuxuryPosterFrame({
  children,
  frame,
  durationFrames,
}: {
  children: React.ReactNode;
  frame: number;
  durationFrames: number;
}) {
  const enterScale = interpolate(frame, [0, 20], [0.92, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "8%",
      }}
    >
      <div
        style={{
          width: "85%",
          height: "70%",
          transform: `scale(${enterScale})`,
          borderRadius: 4,
          overflow: "hidden",
          boxShadow:
            "0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(212,168,83,0.15)",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
}

export function getLuxuryCaptionStyle(): CSSProperties {
  return {
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontWeight: 400,
    letterSpacing: "0.12em",
    textTransform: "uppercase" as const,
    color: "rgba(255,255,255,0.9)",
  };
}
