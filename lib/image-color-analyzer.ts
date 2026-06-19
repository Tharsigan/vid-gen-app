import type { ColorMood, ImageAnalysis, ImageCategory } from "./types";

function sampleImagePixels(
  data: Uint8ClampedArray,
): { brightness: number; saturation: number } {
  let totalBrightness = 0;
  let totalSaturation = 0;
  const pixelCount = data.length / 4;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] / 255;
    const g = data[i + 1] / 255;
    const b = data[i + 2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const s =
      max === min
        ? 0
        : l > 0.5
          ? (max - min) / (2 - max - min)
          : (max - min) / (max + min);
    totalBrightness += l;
    totalSaturation += s;
  }

  return {
    brightness: totalBrightness / pixelCount,
    saturation: totalSaturation / pixelCount,
  };
}

function inferDominantMood(
  brightness: number,
  saturation: number,
): ColorMood {
  if (brightness < 0.35) return "dark";
  if (saturation > 0.55) return "neon";
  if (brightness > 0.65 && saturation < 0.4) return "warm";
  if (brightness < 0.5 && saturation < 0.35) return "luxury";
  if (saturation > 0.45 && brightness > 0.45) return "high-contrast";
  return "cinematic";
}

async function analyzeSingleImage(
  dataUrl: string,
): Promise<{ brightness: number; saturation: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const size = 160;
      canvas.width = size;
      canvas.height = Math.round(size * (img.height / img.width)) || size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      resolve(sampleImagePixels(imageData.data));
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export async function analyzeImages(
  imageUrls: string[],
): Promise<ImageAnalysis> {
  const samples = await Promise.all(
    imageUrls.slice(0, 3).map(analyzeSingleImage),
  );
  const valid = samples.filter(
    (s): s is { brightness: number; saturation: number } => s !== null,
  );

  if (valid.length === 0) {
    return {
      avgBrightness: 0.5,
      avgSaturation: 0.4,
      dominantMood: "cinematic",
      imageCategory: "general",
    };
  }

  const avgBrightness =
    valid.reduce((sum, s) => sum + s.brightness, 0) / valid.length;
  const avgSaturation =
    valid.reduce((sum, s) => sum + s.saturation, 0) / valid.length;

  return {
    avgBrightness,
    avgSaturation,
    dominantMood: inferDominantMood(avgBrightness, avgSaturation),
    imageCategory: "general",
  };
}

export function mergeImageCategory(
  analysis: ImageAnalysis,
  category?: ImageCategory,
): ImageAnalysis {
  if (!category || category === "general") return analysis;
  return { ...analysis, imageCategory: category };
}
