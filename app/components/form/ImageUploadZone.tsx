"use client";

import { ImagePlus, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type ImageUploadZoneProps = {
  imageUrls: string[];
  onChange: (urls: string[]) => void;
  maxImages?: number;
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function ImageUploadZone({
  imageUrls,
  onChange,
  maxImages = 3,
}: ImageUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFiles = useCallback(
    async (files: FileList | File[]) => {
      const imageFiles = Array.from(files)
        .filter((f) => f.type.startsWith("image/"))
        .slice(0, maxImages);

      if (imageFiles.length === 0) return;

      const urls = await Promise.all(imageFiles.map(readFileAsDataUrl));
      onChange(urls);
    },
    [maxImages, onChange],
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    void processFiles(e.dataTransfer.files);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) void processFiles(files);
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    onChange(imageUrls.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-text-heading">
        Product Images
      </label>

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
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10",
          "transition-[border-color,background-color,transform,box-shadow] duration-300",
          "hover:border-[color:var(--accent)] hover:bg-accent-muted",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]",
          isDragging
            ? "scale-[1.01] border-[color:var(--accent)] bg-accent-hover"
            : "border-border bg-surface-elevated",
        )}
        style={{ boxShadow: "var(--card-shadow)" }}
        aria-label="Upload images by clicking or dragging"
      >
        <div
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-xl bg-accent-muted",
            "group-hover:bg-accent-hover transition-colors duration-300",
          )}
        >
          <ImagePlus className="h-6 w-6 text-accent" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-text-heading">
            Drop images here or click to browse
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Up to {maxImages} images · JPG, PNG, WebP
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleInputChange}
          className="sr-only"
          aria-hidden
        />
      </div>

      {imageUrls.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {imageUrls.map((url, i) => (
            <div
              key={`${url}-${i}`}
              className="group/thumb relative aspect-square overflow-hidden rounded-xl ring-1 ring-border transition-transform duration-300 hover:scale-[1.02]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Upload ${i + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeImage(i);
                }}
                className={cn(
                  "absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full backdrop-blur-sm",
                  "bg-[color:var(--overlay)] text-overlay-text",
                  "opacity-0 transition-[opacity,background-color] duration-300",
                  "hover:bg-[color:var(--overlay-hover)]",
                  "group-hover/thumb:opacity-100",
                  "focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--overlay-ring)]",
                )}
                aria-label={`Remove image ${i + 1}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
