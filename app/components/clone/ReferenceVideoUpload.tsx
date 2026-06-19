"use client";

import { Film, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type ReferenceVideoUploadProps = {
  videoUrl: string | null;
  onChange: (url: string | null) => void;
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function ReferenceVideoUpload({
  videoUrl,
  onChange,
}: ReferenceVideoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("video/")) return;
      const url = await readFileAsDataUrl(file);
      onChange(url);
    },
    [onChange],
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) void processFile(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-text-heading">
        Reference Ad Video
      </label>

      {!videoUrl ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragging(false);
          }}
          onDrop={handleDrop}
          className={cn(
            "group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-8",
            "transition-[border-color,background-color] duration-300",
            "hover:border-[color:var(--accent)] hover:bg-accent-muted",
            isDragging
              ? "border-[color:var(--accent)] bg-accent-hover"
              : "border-border bg-surface-elevated",
          )}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-muted">
            <Film className="h-6 w-6 text-accent" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-text-heading">
              Drop reference ad or click to browse
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              TikTok, Reels, or YouTube ad · MP4, MOV, WebM
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            onChange={handleInputChange}
            className="sr-only"
          />
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-border bg-preview-bg ring-1 ring-[color:var(--preview-ring)]">
          <video
            src={videoUrl}
            controls
            className="aspect-video w-full object-contain"
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[color:var(--overlay)] text-overlay-text backdrop-blur-sm hover:bg-[color:var(--overlay-hover)]"
            aria-label="Remove reference video"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
