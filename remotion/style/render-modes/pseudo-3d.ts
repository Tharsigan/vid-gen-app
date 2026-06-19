import type { CSSProperties } from "react";
import { Easing, interpolate } from "remotion";
import type { MotionValues } from "../motion-types";

export function buildPseudo3dMotion(
  frame: number,
  durationFrames: number,
  intensity = 1,
): Pick<
  MotionValues,
  "rotateX" | "rotateY" | "perspective" | "floatY" | "glowIntensity"
> {
  const progress = interpolate(frame, [0, durationFrames], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const rotateY = interpolate(progress, [0, 0.5, 1], [-8, 6, -4]) * intensity;
  const rotateX = interpolate(progress, [0, 0.5, 1], [4, -3, 2]) * intensity;
  const floatY = Math.sin(frame * 0.04) * 12 * intensity;

  return {
    rotateX,
    rotateY,
    perspective: 1200,
    floatY,
    glowIntensity: 0.3 * intensity,
  };
}

export function buildFg3dTransform(motion: MotionValues): string {
  const parts = [
    `perspective(${motion.perspective}px)`,
    `rotateX(${motion.rotateX}deg)`,
    `rotateY(${motion.rotateY}deg)`,
    `translateY(${motion.floatY}px)`,
    `scale(${motion.fgScale})`,
    `translate(${motion.fgTranslateX + motion.shakeX}%, ${motion.fgTranslateY + motion.shakeY}%)`,
    `rotate(${motion.rotation}deg)`,
  ];
  return parts.join(" ");
}

export function buildBg3dTransform(motion: MotionValues): string {
  const parts = [
    `scale(${motion.bgScale * 1.05})`,
    `translate(${motion.bgTranslateX - motion.rotateY * 0.3 + motion.shakeX}%, ${motion.bgTranslateY + motion.shakeY}%)`,
    `rotate(${motion.rotation * 0.3}deg)`,
  ];
  return parts.join(" ");
}

export function getReflectionStyle(opacity: number): CSSProperties {
  return {
    transform: "scaleY(-1) translateY(-100%)",
    opacity,
    filter: "blur(4px)",
    maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 60%)",
    WebkitMaskImage:
      "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 60%)",
  };
}

export function getDepthShadow(intensity: number): string {
  return [
    `drop-shadow(0 ${20 * intensity}px ${40 * intensity}px rgba(0,0,0,0.5))`,
    `drop-shadow(0 ${8 * intensity}px ${16 * intensity}px rgba(0,0,0,0.3))`,
  ].join(" ");
}
