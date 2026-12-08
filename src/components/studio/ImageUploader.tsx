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

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/studio/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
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
