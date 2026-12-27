"use client";

import React, { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Disc3,
  Music2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { MusicTrackItem, SectionCopyConfig } from "@/lib/section-copy";
import { ImageUploader } from "./ImageUploader";

interface MusicStudioPanelProps {
  musicConfig: SectionCopyConfig["music"];
  onChange: (next: SectionCopyConfig["music"]) => void;
}

const EMPTY_TRACK: Omit<MusicTrackItem, "id"> = {
  title: "",
  artist: "",
  album: "",
  coverUrl: "",
  audioUrl: "",
  externalUrl: "",
  note: "",
};

function detectSourceBadge(url: string): string {
  const clean = (url || "").trim().toLowerCase();
  if (!clean) return "NO AUDIO";
  if (clean.includes("spotify.com")) return "SPOTIFY";
  if (clean.includes("youtube.com") || clean.includes("youtu.be")) return "YOUTUBE";
  return "AUDIO MP3";
}

export function MusicStudioPanel({
  musicConfig,
  onChange,
}: MusicStudioPanelProps) {
  const tracks = Array.isArray(musicConfig.tracks) ? musicConfig.tracks : [];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<MusicTrackItem, "id">>(EMPTY_TRACK);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [audioError, setAudioError] = useState("");
  const audioInputRef = useRef<HTMLInputElement>(null);

  const patchConfig = (patch: Partial<SectionCopyConfig["music"]>) => {
    onChange({
      ...musicConfig,
      ...patch,
    });
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAudio(true);
    setAudioError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/studio/upload", {
        method: "POST",
        body: fd,
      });
      const text = await res.text();
      let data: { url?: string; error?: string } = {};
      try {
        data = JSON.parse(text);
      } catch {
        data = {
          error:
            res.status === 413
              ? "File audio terlalu besar (maks 4.4 MB). Gunakan MP3 potongan/preview atau tempel link Spotify/YouTube."
              : text.slice(0, 140) || `Upload gagal (HTTP ${res.status})`,
        };
      }
      if (!res.ok) throw new Error(data.error || "Upload audio gagal");
      if (data.url) {
        setForm((prev) => ({ ...prev, audioUrl: data.url! }));
      }
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : "Upload audio gagal");
    } finally {
      setUploadingAudio(false);
      e.target.value = "";
    }
  };

  const handleSaveTrack = () => {
    if (!form.title.trim()) return;
    const cleanTrack: MusicTrackItem = {
      id: editingId || `track-${Date.now()}`,
      title: form.title.trim(),
      artist: form.artist.trim() || "Unknown Artist",
      album: form.album?.trim() || "",
      coverUrl: form.coverUrl.trim(),
      audioUrl: form.audioUrl.trim(),
      externalUrl: form.externalUrl?.trim() || "",
      note: form.note?.trim() || "",
    };

    const nextTracks = editingId
      ? tracks.map((t) => (t.id === editingId ? cleanTrack : t))
      : [...tracks, cleanTrack];

    patchConfig({ tracks: nextTracks });
    setEditingId(null);
    setForm(EMPTY_TRACK);
    setAudioError("");
  };

  const startEdit = (track: MusicTrackItem) => {
    setEditingId(track.id);
    setForm({
      title: track.title,
      artist: track.artist,
      album: track.album || "",
      coverUrl: track.coverUrl,
      audioUrl: track.audioUrl,
      externalUrl: track.externalUrl || "",
      note: track.note || "",
    });
    setAudioError("");
  };

  const deleteTrack = (id: string) => {
    if (!confirm("Hapus lagu ini dari daftar?")) return;
    patchConfig({ tracks: tracks.filter((t) => t.id !== id) });
    if (editingId === id) {
      setEditingId(null);
      setForm(EMPTY_TRACK);
    }
  };

  const moveTrack = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= tracks.length) return;
    const copy = [...tracks];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    patchConfig({ tracks: copy });
  };

  return (
    <div className="space-y-6">
      {/* 1. Section Settings */}
      <div className="sketch-box bg-paper p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg">
              Favorite Songs Section Settings
            </h3>
            <p className="text-xs text-muted">
              Atur judul, visibilitas, dan daftar lagu favorit. Klik{" "}
              <strong>Save Draft / Publish</strong> di kanan atas setelah selesai mengubah.
            </p>
          </div>
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={musicConfig.enabled}
              onChange={(e) => patchConfig({ enabled: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent-primary)]"
            />
            <span className="text-xs font-mono uppercase tracking-wider">
              Tampilkan Section
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            placeholder="Eyebrow (e.g. ROTATION / FAVORITE TRACKS)"
            value={musicConfig.eyebrow}
            onChange={(e) => patchConfig({ eyebrow: e.target.value })}
            className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
          />
          <input
            placeholder="Section Title (e.g. Favorite Songs.)"
            value={musicConfig.title}
            onChange={(e) => patchConfig({ title: e.target.value })}
            className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
          />
          <input
            placeholder="Handwritten Annotation (e.g. put on headphones)"
            value={musicConfig.annotation}
            onChange={(e) => patchConfig({ annotation: e.target.value })}
            className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
          />
          <input
            placeholder="Subtitle Description"
            value={musicConfig.subtitle}
            onChange={(e) => patchConfig({ subtitle: e.target.value })}
            className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
          />
        </div>
      </div>

      {/* 2. Add / Edit Track Form */}
      <div className="sketch-box bg-paper p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg">
            {editingId ? "Edit Lagu Favorit" : "Tambah Lagu Favorit"}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_TRACK);
                setAudioError("");
              }}
              className="p-1.5 rounded-lg hover:bg-canvas"
              aria-label="Cancel edit"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            placeholder="Judul Lagu *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
          />
          <input
            placeholder="Nama Artis / Penyanyi"
            value={form.artist}
            onChange={(e) => setForm({ ...form, artist: e.target.value })}
            className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
          />
          <input
            placeholder="Album / Tahun (Opsional)"
            value={form.album || ""}
            onChange={(e) => setForm({ ...form, album: e.target.value })}
            className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
          />
        </div>

        <ImageUploader
          label="Cover Lagu / Album Art (1:1)"
          value={form.coverUrl || null}
          onChange={(url) => setForm({ ...form, coverUrl: url || "" })}
        />

        {/* Audio File Upload OR Spotify / YouTube / MP3 URL */}
        <div className="space-y-2">
          <label className="block font-mono text-xs uppercase tracking-wider">
            Audio Source (Upload MP3 maks 4.4MB atau Tempel Link Spotify / YouTube / MP3)
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/aac,audio/webm"
              onChange={handleAudioUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => audioInputRef.current?.click()}
              disabled={uploadingAudio}
              className="px-3.5 py-2 rounded-lg border-2 border-ink bg-paper text-xs font-mono uppercase tracking-wider inline-flex items-center gap-2 hover:bg-lavender"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingAudio ? "Uploading..." : "Upload MP3"}</span>
            </button>
            <input
              type="text"
              placeholder="https://open.spotify.com/track/... atau https://youtu.be/... atau URL .mp3"
              value={form.audioUrl}
              onChange={(e) => setForm({ ...form, audioUrl: e.target.value })}
              className="flex-1 min-w-[220px] px-3 py-2 rounded-lg border border-ink/25 bg-canvas text-xs"
            />
          </div>
          {audioError && <p className="text-xs text-red-600">{audioError}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            placeholder="Catatan Singkat tentang Lagu Ini (Opsional)"
            value={form.note || ""}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
          />
          <input
            placeholder="Link Eksternal Spotify / YouTube (Opsional)"
            value={form.externalUrl || ""}
            onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
            className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
          />
        </div>

        <button
          type="button"
          onClick={handleSaveTrack}
          disabled={!form.title.trim()}
          className="px-5 py-2.5 rounded-xl bg-ink text-canvas hover:opacity-85 text-xs font-mono uppercase tracking-wider inline-flex items-center gap-1.5 disabled:opacity-40"
        >
          <Plus className="w-4 h-4" />
          <span>{editingId ? "Simpan Perubahan Lagu" : "Tambah ke Daftar Lagu"}</span>
        </button>
      </div>

      {/* 3. Tracklist Manager */}
      <div className="space-y-3">
        {tracks.length === 0 ? (
          <div className="sketch-box-sm bg-paper p-6 text-center text-sm text-muted flex flex-col items-center gap-2">
            <Disc3 className="w-6 h-6 opacity-60" />
            <p>Belum ada lagu favorit. Tambahkan lagu pertamamu di form atas!</p>
          </div>
        ) : (
          tracks.map((track, idx) => (
            <div
              key={track.id}
              className="sketch-box-sm bg-paper p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                {track.coverUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    className="w-14 h-14 object-cover rounded-lg border border-ink/20 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-lg border border-dashed border-ink/25 bg-canvas flex items-center justify-center shrink-0">
                    <Music2 className="w-5 h-5 text-muted" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-display font-bold truncate">
                      {track.title}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border border-ink/25 shrink-0">
                      {detectSourceBadge(track.audioUrl)}
                    </span>
                  </div>
                  <p className="text-xs text-muted truncate">
                    {track.artist}
                    {track.album ? ` · ${track.album}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moveTrack(idx, -1)}
                  className="p-2 rounded-lg border border-ink/20 hover:bg-canvas"
                  title="Move up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveTrack(idx, 1)}
                  className="p-2 rounded-lg border border-ink/20 hover:bg-canvas"
                  title="Move down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(track)}
                  className="px-3 py-1.5 rounded-lg border border-ink/30 text-xs font-mono"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteTrack(track.id)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
