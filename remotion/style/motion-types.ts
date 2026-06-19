export type MotionValues = {
  bgScale: number;
  fgScale: number;
  bgTranslateX: number;
  bgTranslateY: number;
  fgTranslateX: number;
  fgTranslateY: number;
  rotation: number;
  shakeX: number;
  shakeY: number;
  rotateX: number;
  rotateY: number;
  perspective: number;
  floatY: number;
  glowIntensity: number;
};

export const DEFAULT_MOTION_VALUES: MotionValues = {
  bgScale: 1,
  fgScale: 1,
  bgTranslateX: 0,
  bgTranslateY: 0,
  fgTranslateX: 0,
  fgTranslateY: 0,
  rotation: 0,
  shakeX: 0,
  shakeY: 0,
  rotateX: 0,
  rotateY: 0,
  perspective: 1200,
  floatY: 0,
  glowIntensity: 0,
};
