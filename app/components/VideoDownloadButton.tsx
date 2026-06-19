"use client";

import { Download } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { VideoProps } from "@/lib/types";
import { AdVideo, FPS, HEIGHT, WIDTH } from "@/remotion/Video";
import { Button } from "./ui/Button";

type VideoDownloadButtonProps = {
  inputProps: VideoProps;
  durationInFrames: number;
};

function hasWebCodecs(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof VideoEncoder !== "undefined" &&
    typeof VideoDecoder !== "undefined"
  );
}

export function VideoDownloadButton({
  inputProps,
  durationInFrames,
}: VideoDownloadButtonProps) {
  const [supported, setSupported] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!hasWebCodecs()) return;

    let cancelled = false;

    import("@remotion/web-renderer")
      .then(() => {
        if (!cancelled) setSupported(true);
      })
      .catch(() => {
        // Download unavailable — preview unaffected
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDownload = useCallback(async () => {
    if (!supported || rendering || durationInFrames <= 0) return;

    setRendering(true);
    setProgress(0);

    try {
      const { renderMediaOnWeb } = await import("@remotion/web-renderer");

      const result = await renderMediaOnWeb({
        composition: {
          id: "AdVideo",
          component: AdVideo,
          width: WIDTH,
          height: HEIGHT,
          fps: FPS,
          durationInFrames,
          defaultProps: inputProps,
        },
        inputProps,
        licenseKey: "free-license",
        onProgress: ({ progress: renderProgress }) =>
          setProgress(renderProgress),
      });

      const blob = await result.getBlob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "ad-video.mp4";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch {
      setSupported(false);
    } finally {
      setRendering(false);
    }
  }, [supported, rendering, durationInFrames, inputProps]);

  if (!supported) {
    return null;
  }

  return (
    <Button
      variant="secondary"
      onClick={handleDownload}
      disabled={rendering}
      loading={rendering}
      className="w-full"
    >
      {!rendering && <Download className="h-4 w-4" />}
      {rendering
        ? `Rendering… ${Math.round(progress * 100)}%`
        : "Download MP4"}
    </Button>
  );
}
