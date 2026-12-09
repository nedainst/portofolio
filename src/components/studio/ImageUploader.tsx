"use client";

import React, { useRef, useState } from "react";
import { Upload, X } from "lucide-react";

export function ImageUploader({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string | null | undefined;
  onChange: (url: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const compressIfNeeded = async (file: File): Promise<File> => {
    const compressible =
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      file.type === "image/webp";
    if (!compressible || file.size < 900 * 1024) return file;

    try {
      const bitmap = await createImageBitmap(file);
      const maxDim = 1920;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;
      ctx.drawImage(bitmap, 0, 0, width, height);
      bitmap.close();

      const outType = file.type === "image/png" ? "image/webp" : "image/jpeg";
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outType, 0.84)
      );
      if (!blob || blob.size >= file.size) return file;
      const ext = outType === "image/webp" ? ".webp" : ".jpg";
      const base = file.name.replace(/\.[^.]+$/, "");
      return new File([blob], `${base}${ext}`, { type: outType });
    } catch {
      return file;
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setUploading(true);
    setError("");
    try {
      const file = await compressIfNeeded(rawFile);
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/studio/upload", {
        method: "POST",
        body: formData,
      });
      const text = await res.text();
      let data: { url?: string; error?: string } = {};
      try {
        data = JSON.parse(text);
      } catch {
        data = {
          error:
            res.status === 413
              ? "Ukuran gambar terlalu besar untuk server (maks 4 MB)."
              : text.slice(0, 140) || `Upload gagal (HTTP ${res.status})`,
        };
      }
      if (!res.ok) throw new Error(data.error || "Upload failed");
      if (data.url) onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block font-mono text-xs uppercase tracking-wider">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="px-3.5 py-2 rounded-lg border-2 border-ink bg-paper text-xs font-mono uppercase tracking-wider flex items-center gap-2 hover:bg-lavender"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? "Uploading..." : "Upload Image"}</span>
        </button>

        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value || null)}
          placeholder="/uploads/... or https://..."
          className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-ink/25 bg-canvas text-xs"
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Clear image"
            className="p-2 rounded-lg border border-ink/25 hover:bg-red-100 dark:hover:bg-red-950"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {value && (
        <div className="mt-2 relative w-32 h-20 rounded-lg overflow-hidden border border-ink/20 bg-canvas">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
