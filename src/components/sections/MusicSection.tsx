"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  Disc3,
  ExternalLink,
  Heart,
  ListMusic,
  Music2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import {
  DEFAULT_SECTION_COPY,
  type MusicTrackItem,
  type SectionCopyConfig,
} from "@/lib/section-copy";
import { cn } from "@/lib/utils";

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function getEmbedInfo(url: string | undefined): {
  kind: "spotify" | "youtube" | "audio" | "none";
  embedUrl?: string;
} {
  const clean = (url || "").trim();
  if (!clean) return { kind: "none" };

  try {
    const u = new URL(clean);
    if (u.hostname.includes("spotify.com")) {
      const parts = u.pathname.split("/").filter(Boolean);
      const typeIdx = parts.findIndex((p) =>
        ["track", "album", "playlist", "episode"].includes(p)
      );
      if (typeIdx !== -1 && parts[typeIdx + 1]) {
        return {
          kind: "spotify",
          embedUrl: `https://open.spotify.com/embed/${parts[typeIdx]}/${parts[typeIdx + 1]}?utm_source=generator&theme=0`,
        };
      }
    }
    if (u.hostname.includes("youtube.com") || u.hostname === "youtu.be") {
      let id: string | null = null;
      if (u.hostname === "youtu.be") {
        id = u.pathname.slice(1) || null;
      } else {
        id =
          u.searchParams.get("v") ||
          (u.pathname.startsWith("/shorts/") ? u.pathname.split("/")[2] : null) ||
          (u.pathname.startsWith("/embed/") ? u.pathname.split("/")[2] : null);
      }
      if (id) {
        return {
          kind: "youtube",
          embedUrl: `https://www.youtube.com/embed/${id}?rel=0&autoplay=1`,
        };
      }
    }
  } catch {
    // Relative paths like /uploads/song.mp3 fall through to native audio
  }

  return { kind: "audio" };
}

function EqualizerBars({ active }: { active: boolean }) {
  const delays = ["0ms", "150ms", "300ms", "90ms"];
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-end gap-[2px] h-3.5 w-4 shrink-0"
    >
      {delays.map((delay, idx) => (
        <span
          key={idx}
          style={{
            animationDelay: delay,
            animationPlayState: active ? "running" : "paused",
          }}
          className={cn(
            "w-[2.5px] h-full rounded-full bg-[#1DB954] transition-opacity",
            active ? "animate-eq-bar opacity-100" : "opacity-40 scale-y-[0.3]"
          )}
        />
      ))}
    </span>
  );
}

/**
 * Apple Music x Spotify Inspired Favorite Songs Experience (#music):
 * - Ambient blurred cover-art backdrop glow (Apple Music Now Playing atmosphere)
 * - Left: Breathing cover art, track info, like button, scrubber, Shuffle/Prev/Play/Next/Repeat, Volume
 * - Right: Spotify-style interactive playlist table with animated green equalizer & instant track switching
 * - Supports direct MP3 audio, Spotify embeds, YouTube embeds, and floating mini player
 */
export function MusicSection({
  enabled = true,
  doodlesVisible,
  copy,
  inHorizontalTrack = false,
}: {
  enabled?: boolean;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["music"];
  inHorizontalTrack?: boolean;
}) {
  void doodlesVisible;
  void inHorizontalTrack;

  const c = copy ?? DEFAULT_SECTION_COPY.music;
  const tracks: MusicTrackItem[] = useMemo(
    () => (Array.isArray(c.tracks) ? c.tracks : []),
    [c.tracks]
  );

  const { reducedMotion, scrollTo } = useAnimationConfig();
  const sectionRef = useRef<HTMLElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [embedActive, setEmbedActive] = useState(false);
  const [inMusicView, setInMusicView] = useState(true);
  const [miniDismissed, setMiniDismissed] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatOne, setRepeatOne] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [audioError, setAudioError] = useState("");

  const safeIdx = tracks.length > 0 ? Math.min(activeIdx, tracks.length - 1) : 0;
  const activeTrack = tracks[safeIdx] ?? null;
  const embedInfo = useMemo(
    () => getEmbedInfo(activeTrack?.audioUrl),
    [activeTrack?.audioUrl]
  );

  const isVisualPlaying =
    embedInfo.kind === "audio" ? isPlaying : embedActive;

  // Observe section visibility for floating mini-player
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInMusicView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [tracks.length]);

  // Sync audio element volume/mute
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
    audio.muted = muted;
  }, [volume, muted, safeIdx]);

  // Cleanup audio on unmount
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) audio.pause();
    };
  }, []);

  if (!enabled || !c.enabled) return null;

  const selectTrack = (idx: number, autoPlay = false) => {
    const target = tracks[idx];
    if (!target) return;

    setActiveIdx(idx);
    setCurrentTime(0);
    setDuration(0);
    setAudioError("");
    setMiniDismissed(false);

    const info = getEmbedInfo(target.audioUrl);
    if (info.kind === "audio") {
      setEmbedActive(false);
      if (autoPlay) {
        window.setTimeout(() => {
          const audio = audioRef.current;
          if (!audio) return;
          audio.currentTime = 0;
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {
              setIsPlaying(false);
              setAudioError("Klik tombol Play untuk memutar audio.");
            });
        }, 45);
      } else {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }
        setIsPlaying(false);
      }
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsPlaying(false);
      setEmbedActive(autoPlay);
    }
  };

  const togglePlay = () => {
    if (!activeTrack) return;
    setMiniDismissed(false);

    if (embedInfo.kind === "spotify" || embedInfo.kind === "youtube") {
      setEmbedActive((prev) => !prev);
      return;
    }
    if (embedInfo.kind !== "audio") return;
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError("");
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setAudioError("File audio tidak dapat diputar. Pastikan link/file MP3 valid.");
        });
    }
  };

  const stepTrack = (dir: 1 | -1) => {
    if (tracks.length <= 1) return;
    let next = (safeIdx + dir + tracks.length) % tracks.length;
    if (shuffle && tracks.length > 2) {
      let candidate = safeIdx;
      let guard = 0;
      while (candidate === safeIdx && guard < 8) {
        candidate = Math.floor(Math.random() * tracks.length);
        guard += 1;
      }
      next = candidate;
    }
    selectTrack(next, isVisualPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (audioRef.current && Number.isFinite(val)) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (!Number.isFinite(val)) return;
    setVolume(val);
    if (val > 0 && muted) setMuted(false);
  };

  const toggleMute = () => {
    setMuted((prev) => !prev);
  };

  const toggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const stopAndCloseMini = () => {
    if (audioRef.current) audioRef.current.pause();
    setIsPlaying(false);
    setEmbedActive(false);
    setMiniDismissed(true);
  };

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const volPct = (muted ? 0 : volume) * 100;
  const showMiniPlayer =
    Boolean(activeTrack) && isVisualPlaying && !inMusicView && !miniDismissed;

  return (
    <>
      <section
        id="music"
        ref={sectionRef}
        aria-label="Favorite Songs"
        className="relative z-10 py-16 sm:py-24"
      >
        {/* Native Audio Engine */}
        {activeTrack && embedInfo.kind === "audio" && (
          <audio
            ref={audioRef}
            src={activeTrack.audioUrl}
            preload="metadata"
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onEnded={() => {
              if (repeatOne && audioRef.current) {
                audioRef.current.currentTime = 0;
                audioRef.current.play().catch(() => {});
              } else if (tracks.length > 1) {
                stepTrack(1);
              } else {
                setIsPlaying(false);
              }
            }}
            onError={() => setIsPlaying(false)}
          />
        )}

        <div className="page-container">
          {/* Clean Section Heading */}
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <h2 className="font-display font-bold tracking-[-0.03em] leading-[1.08] text-[clamp(2.1rem,5vw,3.6rem)] text-white">
              {c.title || "Favorite Songs"}
            </h2>
            {c.subtitle && (
              <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
                {c.subtitle}
              </p>
            )}
          </div>

          {tracks.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.03] p-10 sm:p-14 text-center max-w-xl mx-auto space-y-3">
              <Disc3 className="w-8 h-8 mx-auto text-zinc-400" />
              <h3 className="font-display font-bold text-xl text-white">
                Belum ada Lagu Favorit
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Buka <strong className="text-white">/studio -&gt; Favorite Songs</strong> untuk upload cover lagu, file MP3, atau tempel link Spotify / YouTube.
              </p>
            </div>
          ) : activeTrack ? (
            /* Apple Music x Spotify Glass Music App Shell */
            <div className="relative rounded-[28px] border border-white/12 bg-[#0d111a]/92 overflow-hidden shadow-[0_32px_90px_-28px_rgba(0,0,0,0.9)]">
              {/* Dynamic Ambient Cover-Art Glow (Apple Music Now Playing style) */}
              {activeTrack.coverUrl && (
                <div
                  aria-hidden="true"
                  style={{ contain: "paint" }}
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <Image
                    src={activeTrack.coverUrl}
                    alt=""
                    fill
                    sizes="50vw"
                    className="object-cover scale-115 blur-3xl opacity-30 saturate-150 transition-opacity duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-[#090d16]/75 via-[#090d16]/60 to-[#050810]/90" />
                </div>
              )}

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
                {/* ===========================================================
                    LEFT PANEL (5 cols): APPLE MUSIC NOW PLAYING DECK
                   =========================================================== */}
                <div className="lg:col-span-5 p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-white/10">
                  {/* Top Status Pill */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.07] border border-white/10">
                      <EqualizerBars active={isVisualPlaying} />
                      <span className="text-[11px] font-semibold text-zinc-200 tracking-wide">
                        {isVisualPlaying ? "Now Playing" : "Paused"}
                      </span>
                    </div>

                    {activeTrack.externalUrl && (
                      <a
                        href={activeTrack.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${activeTrack.title} externally`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {/* Breathing Rounded-2xl Album Cover Art */}
                  <div className="flex justify-center py-1">
                    <motion.button
                      type="button"
                      onClick={togglePlay}
                      animate={
                        reducedMotion
                          ? undefined
                          : { scale: isVisualPlaying ? 1 : 0.94 }
                      }
                      transition={{ type: "spring", stiffness: 260, damping: 24 }}
                      aria-label={
                        isVisualPlaying
                          ? `Pause ${activeTrack.title}`
                          : `Play ${activeTrack.title}`
                      }
                      className="group relative w-full max-w-[275px] sm:max-w-[300px] aspect-square rounded-2xl overflow-hidden bg-zinc-900 shadow-[0_28px_64px_-16px_rgba(0,0,0,0.85)] ring-1 ring-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB954]"
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeTrack.id}
                          initial={reducedMotion ? false : { opacity: 0, scale: 1.05 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.3 }}
                          className="relative w-full h-full"
                        >
                          {activeTrack.coverUrl ? (
                            <Image
                              src={activeTrack.coverUrl}
                              alt={activeTrack.title}
                              fill
                              sizes="(max-width: 640px) 275px, 300px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-950 p-6 text-center">
                              <Music2 className="w-12 h-12 text-zinc-500 mb-3" />
                              <span className="font-display font-bold text-base text-white line-clamp-2">
                                {activeTrack.title}
                              </span>
                            </div>
                          )}
                        </motion.div>
                      </AnimatePresence>

                      {/* Subtle Hover Play/Pause Circle */}
                      <span className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center shadow-2xl">
                          {isVisualPlaying ? (
                            <Pause className="w-6 h-6 fill-current" />
                          ) : (
                            <Play className="w-6 h-6 ml-0.5 fill-current" />
                          )}
                        </span>
                      </span>
                    </motion.button>
                  </div>

                  {/* Track Title, Artist & Like Toggle */}
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.02em] text-white truncate">
                          {activeTrack.title}
                        </h3>
                        <p className="text-sm text-zinc-400 truncate mt-0.5">
                          {activeTrack.artist}
                          {activeTrack.album ? ` · ${activeTrack.album}` : ""}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleLike(activeTrack.id)}
                        aria-label={
                          likedIds[activeTrack.id]
                            ? "Remove from liked"
                            : "Like song"
                        }
                        aria-pressed={Boolean(likedIds[activeTrack.id])}
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 active:scale-90",
                          likedIds[activeTrack.id]
                            ? "text-[#1DB954] bg-[#1DB954]/15"
                            : "text-zinc-400 hover:text-white hover:bg-white/10"
                        )}
                      >
                        <Heart
                          className={cn(
                            "w-5 h-5",
                            likedIds[activeTrack.id] && "fill-current"
                          )}
                        />
                      </button>
                    </div>

                    {activeTrack.note && (
                      <p className="rounded-xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5 text-xs text-zinc-300 leading-relaxed">
                        &ldquo;{activeTrack.note}&rdquo;
                      </p>
                    )}

                    {/* Audio Scrubber OR Spotify/YouTube Embed */}
                    {embedInfo.kind === "audio" ? (
                      <div className="space-y-1.5">
                        <input
                          type="range"
                          min={0}
                          max={duration || 100}
                          step={0.1}
                          value={currentTime}
                          onChange={handleSeek}
                          aria-label="Seek track position"
                          className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-white"
                          style={{
                            background: `linear-gradient(to right, #ffffff ${progressPct}%, rgba(255,255,255,0.2) ${progressPct}%)`,
                          }}
                        />
                        <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400 tabular-nums">
                          <span>{formatTime(currentTime)}</span>
                          <span>{formatTime(duration)}</span>
                        </div>
                      </div>
                    ) : embedActive && embedInfo.embedUrl ? (
                      <div className="rounded-xl overflow-hidden border border-white/12 bg-black">
                        <iframe
                          src={embedInfo.embedUrl}
                          title={activeTrack.title}
                          width="100%"
                          height={embedInfo.kind === "spotify" ? 152 : 190}
                          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                          loading="lazy"
                          className="border-0 block"
                        />
                      </div>
                    ) : null}

                    {audioError && (
                      <p className="text-xs text-amber-400">{audioError}</p>
                    )}

                    {/* Centered Spotify / Apple Music Transport Bar */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShuffle((prev) => !prev)}
                        aria-label="Toggle shuffle"
                        aria-pressed={shuffle}
                        className={cn(
                          "w-9 h-9 rounded-full flex items-center justify-center transition-colors",
                          shuffle
                            ? "text-[#1DB954] bg-[#1DB954]/15"
                            : "text-zinc-400 hover:text-white"
                        )}
                      >
                        <Shuffle className="w-4 h-4" />
                      </button>

                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => stepTrack(-1)}
                          disabled={tracks.length <= 1}
                          aria-label="Previous song"
                          className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-200 hover:text-white disabled:opacity-35 active:scale-90 transition-all"
                        >
                          <SkipBack className="w-5 h-5 fill-current" />
                        </button>

                        <button
                          type="button"
                          onClick={togglePlay}
                          disabled={embedInfo.kind === "none"}
                          aria-label={isVisualPlaying ? "Pause" : "Play"}
                          className="w-14 h-14 rounded-full bg-white text-black hover:scale-105 active:scale-95 disabled:opacity-40 inline-flex items-center justify-center shadow-[0_12px_28px_-6px_rgba(255,255,255,0.35)] transition-all"
                        >
                          {isVisualPlaying ? (
                            <Pause className="w-6 h-6 fill-current" />
                          ) : (
                            <Play className="w-6 h-6 ml-0.5 fill-current" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => stepTrack(1)}
                          disabled={tracks.length <= 1}
                          aria-label="Next song"
                          className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-200 hover:text-white disabled:opacity-35 active:scale-90 transition-all"
                        >
                          <SkipForward className="w-5 h-5 fill-current" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setRepeatOne((prev) => !prev)}
                        aria-label="Toggle repeat one"
                        aria-pressed={repeatOne}
                        className={cn(
                          "w-9 h-9 rounded-full flex items-center justify-center transition-colors",
                          repeatOne
                            ? "text-[#1DB954] bg-[#1DB954]/15"
                            : "text-zinc-400 hover:text-white"
                        )}
                      >
                        {repeatOne ? (
                          <Repeat1 className="w-4 h-4" />
                        ) : (
                          <Repeat className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {/* Volume Slider (for native audio) */}
                    {embedInfo.kind === "audio" && (
                      <div className="flex items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={toggleMute}
                          aria-label={muted ? "Unmute" : "Mute"}
                          className="text-zinc-400 hover:text-white transition-colors"
                        >
                          {muted || volume === 0 ? (
                            <VolumeX className="w-4 h-4" />
                          ) : (
                            <Volume2 className="w-4 h-4" />
                          )}
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.02}
                          value={muted ? 0 : volume}
                          onChange={handleVolumeChange}
                          aria-label="Volume"
                          className="w-full h-1 rounded-full appearance-none cursor-pointer accent-white"
                          style={{
                            background: `linear-gradient(to right, rgba(255,255,255,0.85) ${volPct}%, rgba(255,255,255,0.18) ${volPct}%)`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* ===========================================================
                    RIGHT PANEL (7 cols): SPOTIFY PLAYLIST QUEUE
                   =========================================================== */}
                <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 flex flex-col min-w-0">
                  {/* Playlist Header */}
                  <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/10">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-11 h-11 rounded-xl bg-[#1DB954]/15 border border-[#1DB954]/30 text-[#1DB954] flex items-center justify-center shrink-0">
                        <ListMusic className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1DB954]">
                          On Repeat Playlist
                        </p>
                        <p className="text-sm text-zinc-400 truncate">
                          {tracks.length}{" "}
                          {tracks.length === 1 ? "song" : "songs"} in rotation
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isVisualPlaying ? "Pause playlist" : "Play playlist"}
                      className="w-12 h-12 rounded-full bg-[#1DB954] hover:bg-[#1ed760] hover:scale-105 active:scale-95 text-black inline-flex items-center justify-center shadow-[0_12px_28px_-8px_rgba(29,185,84,0.55)] transition-all shrink-0"
                    >
                      {isVisualPlaying ? (
                        <Pause className="w-5 h-5 fill-current" />
                      ) : (
                        <Play className="w-5 h-5 ml-0.5 fill-current" />
                      )}
                    </button>
                  </div>

                  {/* Spotify-Style Column Labels */}
                  <div className="grid grid-cols-[28px_1fr_auto] sm:grid-cols-[28px_minmax(0,1.4fr)_minmax(0,1fr)_auto] gap-3 px-3 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-500 border-b border-white/5">
                    <span className="text-center">#</span>
                    <span>Title</span>
                    <span className="hidden sm:block">Album</span>
                    <span className="text-right">Source</span>
                  </div>

                  {/* Interactive Track Queue */}
                  <div
                    data-lenis-prevent
                    className="mt-1 space-y-1 max-h-[430px] overflow-y-auto overscroll-y-contain pr-1"
                  >
                    {tracks.map((track, idx) => {
                      const isCurrent = idx === safeIdx;
                      const trackEmbed = getEmbedInfo(track.audioUrl);
                      const badgeLabel =
                        trackEmbed.kind === "spotify"
                          ? "Spotify"
                          : trackEmbed.kind === "youtube"
                            ? "YouTube"
                            : trackEmbed.kind === "audio"
                              ? "Audio"
                              : "Track";

                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => {
                            if (isCurrent) {
                              togglePlay();
                            } else {
                              selectTrack(idx, true);
                            }
                          }}
                          className={cn(
                            "group w-full grid grid-cols-[28px_1fr_auto] sm:grid-cols-[28px_minmax(0,1.4fr)_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors",
                            isCurrent
                              ? "bg-white/[0.1]"
                              : "hover:bg-white/[0.06]"
                          )}
                        >
                          {/* Index / Hover Play / Equalizer */}
                          <span className="flex items-center justify-center text-xs font-mono tabular-nums text-zinc-400">
                            {isCurrent && isVisualPlaying ? (
                              <EqualizerBars active />
                            ) : (
                              <>
                                <span className="group-hover:hidden">
                                  {idx + 1}
                                </span>
                                <Play className="hidden group-hover:block w-3.5 h-3.5 text-white fill-current" />
                              </>
                            )}
                          </span>

                          {/* Cover + Title + Artist */}
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-zinc-800 shrink-0 ring-1 ring-white/10">
                              {track.coverUrl ? (
                                <Image
                                  src={track.coverUrl}
                                  alt={track.title}
                                  fill
                                  sizes="44px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-500">
                                  <Music2 className="w-4 h-4" />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0">
                              <p
                                className={cn(
                                  "text-sm font-semibold truncate",
                                  isCurrent ? "text-[#1DB954]" : "text-white"
                                )}
                              >
                                {track.title}
                              </p>
                              <p className="text-xs text-zinc-400 truncate">
                                {track.artist}
                              </p>
                            </div>
                          </div>

                          {/* Album */}
                          <span className="hidden sm:block text-xs text-zinc-400 truncate">
                            {track.album || "Single"}
                          </span>

                          {/* Source Tag */}
                          <span className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[10px] font-medium text-zinc-300 shrink-0">
                            {badgeLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Global Floating Apple Music / Spotify Mini Player */}
      <AnimatePresence>
        {showMiniPlayer && activeTrack && (
          <motion.aside
            aria-label="Mini Music Player"
            initial={
              reducedMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.95 }
            }
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="fixed bottom-[calc(0.9rem+env(safe-area-inset-bottom))] right-4 z-[62] max-w-[calc(100vw-2rem)]"
          >
            <div className="flex items-center gap-2.5 sm:gap-3 pl-2.5 pr-2 py-2 rounded-2xl border border-white/15 bg-[#0e131e]/94 backdrop-blur-2xl shadow-[0_20px_50px_-14px_rgba(0,0,0,0.85)]">
              <button
                type="button"
                onClick={() => scrollTo("#music")}
                aria-label="Jump to Favorite Songs"
                className="relative w-10 h-10 rounded-xl overflow-hidden bg-zinc-800 shrink-0 ring-1 ring-white/15"
              >
                {activeTrack.coverUrl ? (
                  <Image
                    src={activeTrack.coverUrl}
                    alt={activeTrack.title}
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-400">
                    <Music2 className="w-4 h-4" />
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={() => scrollTo("#music")}
                className="min-w-0 max-w-[130px] sm:max-w-[180px] text-left"
              >
                <div className="flex items-center gap-1.5">
                  <EqualizerBars active={isVisualPlaying} />
                  <p className="text-xs font-semibold text-white truncate">
                    {activeTrack.title}
                  </p>
                </div>
                <p className="text-[11px] text-zinc-400 truncate">
                  {activeTrack.artist}
                </p>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isVisualPlaying ? "Pause" : "Play"}
                  className="w-10 h-10 rounded-full bg-white text-black hover:scale-105 active:scale-90 inline-flex items-center justify-center transition-all"
                >
                  {isVisualPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5 fill-current" />
                  )}
                </button>
                {tracks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => stepTrack(1)}
                    aria-label="Next track"
                    className="w-9 h-9 rounded-full text-zinc-300 hover:text-white inline-flex items-center justify-center active:scale-90 transition-all"
                  >
                    <SkipForward className="w-4 h-4 fill-current" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={stopAndCloseMini}
                  aria-label="Stop and close mini player"
                  className="w-9 h-9 rounded-full text-zinc-400 hover:text-white inline-flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
