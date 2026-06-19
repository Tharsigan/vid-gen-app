import type { VideoMetadata } from "./style-analysis/types";

const FRAME_SAMPLE_COUNT = 12;
const CUT_THRESHOLD = 0.18;

async function sampleFrameAsync(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
  timeSec: number,
): Promise<{ brightness: number; saturation: number; dataUrl: string } | null> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  video.currentTime = timeSec;

  await new Promise<void>((resolve) => {
    const onSeeked = () => {
      video.removeEventListener("seeked", onSeeked);
      resolve();
    };
    video.addEventListener("seeked", onSeeked);
  });

  canvas.width = 160;
  canvas.height =
    Math.round(160 * (video.videoHeight / video.videoWidth)) || 284;
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = imageData;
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
    dataUrl: canvas.toDataURL("image/jpeg", 0.6),
  };
}

function detectCuts(
  samples: { time: number; brightness: number }[],
): number[] {
  const cuts: number[] = [];
  for (let i = 1; i < samples.length; i++) {
    const diff = Math.abs(samples[i].brightness - samples[i - 1].brightness);
    if (diff > CUT_THRESHOLD) {
      cuts.push(samples[i].time);
    }
  }
  return cuts;
}

export async function extractVideoMetadata(
  videoDataUrl: string,
): Promise<VideoMetadata> {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = videoDataUrl;

  await new Promise<void>((resolve, reject) => {
    video.onloadedmetadata = () => resolve();
    video.onerror = () => reject(new Error("Failed to load video"));
  });

  const duration = video.duration || 15;
  const canvas = document.createElement("canvas");
  const interval = duration / (FRAME_SAMPLE_COUNT + 1);

  const samples: {
    time: number;
    brightness: number;
    saturation: number;
    dataUrl: string;
  }[] = [];

  for (let i = 1; i <= FRAME_SAMPLE_COUNT; i++) {
    const time = interval * i;
    const sample = await sampleFrameAsync(video, canvas, time);
    if (sample) {
      samples.push({ time, ...sample });
    }
  }

  video.remove();

  const brightnesses = samples.map((s) => s.brightness);
  const saturations = samples.map((s) => s.saturation);
  const avgBrightness =
    brightnesses.reduce((a, b) => a + b, 0) / (brightnesses.length || 1);
  const avgSaturation =
    saturations.reduce((a, b) => a + b, 0) / (saturations.length || 1);
  const brightnessVariance =
    brightnesses.reduce((sum, b) => sum + (b - avgBrightness) ** 2, 0) /
    (brightnesses.length || 1);

  return {
    videoDurationSec: duration,
    frameCount: samples.length,
    sceneCutTimestamps: detectCuts(samples),
    avgBrightness,
    brightnessVariance,
    avgSaturation,
    frameDataUrls: samples.map((s) => s.dataUrl),
  };
}
