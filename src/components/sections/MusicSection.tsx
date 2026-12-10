"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  Disc3,
  ExternalLink,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { ScribbleUnderline } from "../ui/HandDrawnPrimitives";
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
      // Convert open.spotify.com/track/<id> -> open.spotify.com/embed/track/<id>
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
  const delays = ["0ms", "160ms", "320ms", "110ms", "260ms"];
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-end gap-[2.5px] h-3.5 w-5 shrink-0"
    >
      {delays.map((delay, idx) => (
        <span
          key={idx}
          style={{
            animationDelay: delay,
            animationPlayState: active ? "running" : "paused",
          }}
          className={cn(
            "w-[2.5px] h-full rounded-full bg-accent transition-opacity",
            active ? "animate-eq-bar opacity-100" : "opacity-35 scale-y-[0.3]"
          )}
        />
      ))}
    </span>
  );
}

export function MusicSection({
  enabled = true,
  doodlesVisible,
  copy,
}: {
  enabled?: boolean;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["music"];
}) {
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
  const [muted, setMuted] = useState(false);
  const [audioError, setAudioError] = useState("");

  const safeIdx = tracks.length > 0 ? Math.min(activeIdx, tracks.length - 1) : 0;
  const activeTrack = tracks[safeIdx] ?? null;
  const embedInfo = useMemo(
    () => getEmbedInfo(activeTrack?.audioUrl),
    [activeTrack?.audioUrl]
  );

  const isVisualPlaying =
    embedInfo.kind === "audio" ? isPlaying : embedActive;

  // Reset playback state cleanly when switching tracks
  useEffect(() => {
    const audio = audioRef.current;
    setCurrentTime(0);
    setDuration(0);
    setAudioError("");
    if (embedInfo.kind !== "audio") {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      setIsPlaying(false);
    } else {
      setEmbedActive(false);
    }
  }, [safeIdx, activeTrack?.id, embedInfo.kind]);

  // Track whether #music is visible so the Floating Mini Player only appears after scrolling away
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

  useEffect(() => {
    if (isVisualPlaying) {
      setMiniDismissed(false);
    }
  }, [isVisualPlaying]);

  // Stop audio cleanly on unmount
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  if (!enabled || !c.enabled) return null;

  const selectTrack = (idx: number, autoPlay = false) => {
    const target = tracks[idx];
    if (!target) return;
    setActiveIdx(idx);
    const info = getEmbedInfo(target.audioUrl);
    if (info.kind === "audio") {
      setEmbedActive(false);
      if (autoPlay) {
        window.setTimeout(() => {
          const audio = audioRef.current;
          if (!audio) return;
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {
              setIsPlaying(false);
              setAudioError("Klik tombol Play untuk memutar audio.");
            });
        }, 40);
      } else {
        setIsPlaying(false);
      }
    } else {
      if (audioRef.current) audioRef.current.pause();
      setIsPlaying(false);
      setEmbedActive(autoPlay);
    }
  };

  const togglePlay = () => {
    if (!activeTrack) return;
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
    const next = (safeIdx + dir + tracks.length) % tracks.length;
    selectTrack(next, isVisualPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (audioRef.current && Number.isFinite(val)) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !muted;
    }
    setMuted((prev) => !prev);
  };

  const stopAndCloseMini = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setEmbedActive(false);
    setMiniDismissed(true);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const showMiniPlayer =
    Boolean(activeTrack) && isVisualPlaying && !inMusicView && !miniDismissed;

  return (
    <>
    <section
      id="music"
      ref={sectionRef}
      aria-label="Favorite Songs"
      className="section-pad border-t border-ink/15 bg-canvas relative overflow-x-clip"
    >
      {/* Hidden native audio engine */}
      {activeTrack && embedInfo.kind === "audio" && (
        <audio
          ref={audioRef}
          src={activeTrack.audioUrl}
          preload="metadata"
          muted={muted}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onEnded={() => {
            if (tracks.length > 1) {
              stepTrack(1);
            } else {
              setIsPlaying(false);
            }
          }}
          onError={() => {
            setIsPlaying(false);
          }}
        />
      )}

      <div className="page-container">
        {/* Editorial Masthead */}
        <div className="pb-8 sm:pb-12 border-b border-ink/15 mb-10 sm:mb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-end">
            <div className="lg:col-span-8 min-w-0">
              {c.eyebrow && (
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted block mb-3">
                  {c.eyebrow}
                </span>
              )}
              <h2 className="font-display font-extrabold tracking-tight leading-[0.95] text-[clamp(1.85rem,5.5vw,4.25rem)] text-balance break-words">
                <MaskedTextReveal text={c.title} trigger="scroll" />
              </h2>
              {doodlesVisible && (
                <ScribbleUnderline className="mt-3 w-28 sm:w-36 text-orange/80" />
              )}
            </div>

            {(c.annotation || c.subtitle) && (
              <div className="lg:col-span-4 lg:text-right">
                {c.annotation && (
                  <p className="font-hand text-xl sm:text-2xl text-accent leading-snug">
                    {c.annotation}
                  </p>
                )}
                {c.subtitle && (
                  <p className="mt-2 text-sm text-muted leading-relaxed">
                    {c.subtitle}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Empty State */}
        {tracks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink/25 bg-paper/60 p-10 sm:p-14 text-center max-w-2xl mx-auto space-y-3">
            <Disc3 className="w-9 h-9 mx-auto text-muted" />
            <h3 className="font-display text-xl font-bold text-ink">
              Belum ada Lagu Favorit yang ditambahkan
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Buka <strong className="text-ink">/studio → Favorite Songs</strong> untuk upload cover lagu, file MP3, atau tempel link Spotify / YouTube lagu favoritmu.
            </p>
          </div>
        ) : activeTrack ? (
          <div className="relative rounded-3xl border border-ink/15 bg-paper/80 backdrop-blur-xl overflow-hidden shadow-[0_30px_90px_-36px_rgba(0,0,0,0.55)]">
            {/* Ambient Blurred Album-Art Color Aura */}
            <AnimatePresence mode="wait">
              {activeTrack.coverUrl && (
                <motion.div
                  key={`aura-${activeTrack.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <Image
                    src={activeTrack.coverUrl}
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover scale-125 blur-[72px] opacity-25 dark:opacity-35 saturate-150"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-paper/85 via-paper/70 to-paper/92 dark:from-[#121216]/80 dark:via-[#121216]/65 dark:to-[#121216]/90" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Main Grid: Left Turntable Deck + Right Tracklist */}
            <div className="relative z-10 p-6 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* LEFT: Spinning Vinyl + Cover Sleeve + Player Controls */}
              <div className="lg:col-span-7 flex flex-col items-center lg:items-start gap-7 min-w-0">
                {/* Turntable Visual Stage */}
                <div className="relative flex items-center justify-center lg:justify-start w-full max-w-[340px] sm:max-w-[390px] pr-12 sm:pr-16">
                  {/* Sliding & Spinning Vinyl Disc */}
                  <motion.div
                    aria-hidden="true"
                    animate={
                      reducedMotion
                        ? undefined
                        : {
                            x: isVisualPlaying ? "36%" : "14%",
                          }
                    }
                    transition={{ type: "spring", stiffness: 180, damping: 24 }}
                    className="absolute right-12 sm:right-16 w-[200px] h-[200px] sm:w-[235px] sm:h-[235px] rounded-full z-0"
                  >
                    <div
                      style={{
                        animationPlayState:
                          isVisualPlaying && !reducedMotion ? "running" : "paused",
                        background:
                          "repeating-radial-gradient(circle at center, #141418 0px, #141418 2px, #23232b 3px, #111115 5px)",
                      }}
                      className="w-full h-full rounded-full animate-vinyl-spin shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)] border border-white/10 flex items-center justify-center relative overflow-hidden"
                    >
                      {/* Vinyl specular light reflection */}
                      <div
                        className="absolute inset-0 rounded-full opacity-35"
                        style={{
                          background:
                            "conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.28) 32deg, transparent 70deg, transparent 190deg, rgba(255,255,255,0.22) 225deg, transparent 265deg)",
                        }}
                      />
                      {/* Center Vinyl Label */}
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-black/80 shadow-inner bg-accent/80 flex items-center justify-center">
                        {activeTrack.coverUrl ? (
                          <Image
                            src={activeTrack.coverUrl}
                            alt=""
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        ) : (
                          <Music2 className="w-6 h-6 text-white" />
                        )}
                        <span className="relative z-10 w-3.5 h-3.5 rounded-full bg-[#101014] border border-white/30" />
                      </div>
                    </div>
                  </motion.div>

                  {/* Album Cover Art Sleeve */}
                  <motion.button
                    type="button"
                    onClick={togglePlay}
                    whileHover={reducedMotion ? undefined : { scale: 1.02 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                    aria-label={isVisualPlaying ? `Pause ${activeTrack.title}` : `Play ${activeTrack.title}`}
                    className="group relative z-10 w-[210px] h-[210px] sm:w-[250px] sm:h-[250px] rounded-2xl overflow-hidden border border-ink/20 bg-canvas shadow-[0_24px_60px_-18px_rgba(0,0,0,0.65)] shrink-0"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeTrack.id}
                        initial={reducedMotion ? false : { opacity: 0, scale: 1.06 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.35 }}
                        className="relative w-full h-full"
                      >
                        {activeTrack.coverUrl ? (
                          <Image
                            src={activeTrack.coverUrl}
                            alt={activeTrack.title}
                            fill
                            sizes="(max-width: 640px) 210px, 250px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-ink text-canvas p-5 text-center">
                            <Disc3 className="w-10 h-10 mb-2 opacity-60" />
                            <span className="font-display font-bold text-sm line-clamp-2">
                              {activeTrack.title}
                            </span>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>

                    {/* Subtle diagonal sleeve sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/35 via-transparent to-white/15"
                    />

                    {/* Play/Pause Hover Overlay */}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="w-14 h-14 rounded-full bg-canvas/95 text-ink flex items-center justify-center shadow-xl">
                        {isVisualPlaying ? (
                          <Pause className="w-6 h-6 fill-current" />
                        ) : (
                          <Play className="w-6 h-6 ml-0.5 fill-current" />
                        )}
                      </span>
                    </span>
                  </motion.button>
                </div>

                {/* Track Info + Controls */}
                <div className="w-full space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 mb-1">
                        <EqualizerBars active={isVisualPlaying} />
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                          {isVisualPlaying ? "NOW PLAYING" : "READY TO SPIN"} ·{" "}
                          {String(safeIdx + 1).padStart(2, "0")}/
                          {String(tracks.length).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink truncate">
                        {activeTrack.title}
                      </h3>
                      <p className="text-sm sm:text-base text-muted truncate mt-0.5">
                        {activeTrack.artist}
                        {activeTrack.album ? ` · ${activeTrack.album}` : ""}
                      </p>
                    </div>

                    {activeTrack.externalUrl && (
                      <a
                        href={activeTrack.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${activeTrack.title} externally`}
                        className="w-10 h-10 rounded-full border border-ink/20 bg-canvas/80 inline-flex items-center justify-center text-muted hover:text-ink hover:border-ink transition-colors shrink-0"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>

                  {activeTrack.note && (
                    <p className="font-hand text-lg sm:text-xl text-ink/80 leading-snug">
                      &ldquo;{activeTrack.note}&rdquo;
                    </p>
                  )}

                  {/* Native Audio Scrubber OR Spotify/YouTube Embed */}
                  {embedInfo.kind === "audio" ? (
                    <div className="space-y-2">
                      <div className="relative flex items-center">
                        <input
                          type="range"
                          min={0}
                          max={duration || 100}
                          step={0.1}
                          value={currentTime}
                          onChange={handleSeek}
                          aria-label="Seek track position"
                          className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-ink/15 accent-[var(--accent-primary)]"
                          style={{
                            background: `linear-gradient(to right, var(--accent-primary) ${progressPct}%, color-mix(in srgb, var(--fg-primary) 16%, transparent) ${progressPct}%)`,
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between font-mono text-[10px] text-muted">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>
                  ) : embedActive && embedInfo.embedUrl ? (
                    <div className="rounded-xl overflow-hidden border border-ink/15 bg-black/80">
                      <iframe
                        src={embedInfo.embedUrl}
                        title={activeTrack.title}
                        width="100%"
                        height={embedInfo.kind === "spotify" ? 152 : 200}
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        loading="lazy"
                        className="border-0 block"
                      />
                    </div>
                  ) : null}

                  {audioError && (
                    <p className="text-xs text-accent font-mono">{audioError}</p>
                  )}

                  {/* Transport Controls */}
                  <div className="flex items-center justify-between gap-4 pt-1">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => stepTrack(-1)}
                        disabled={tracks.length <= 1}
                        aria-label="Previous song"
                        className="w-11 h-11 rounded-full border border-ink/20 bg-canvas/80 inline-flex items-center justify-center text-ink hover:border-ink disabled:opacity-40 active:scale-90 transition-all"
                      >
                        <SkipBack className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={togglePlay}
                        disabled={embedInfo.kind === "none"}
                        aria-label={isVisualPlaying ? "Pause" : "Play"}
                        className="h-12 px-6 rounded-full bg-ink text-canvas hover:bg-accent hover:text-white disabled:opacity-40 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] font-semibold shadow-lg active:scale-95 transition-all"
                      >
                        {isVisualPlaying ? (
                          <>
                            <Pause className="w-4 h-4 fill-current" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 ml-0.5 fill-current" />
                            <span>
                              {embedInfo.kind === "spotify"
                                ? "Play Spotify"
                                : embedInfo.kind === "youtube"
                                  ? "Play Video"
                                  : "Play"}
                            </span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => stepTrack(1)}
                        disabled={tracks.length <= 1}
                        aria-label="Next song"
                        className="w-11 h-11 rounded-full border border-ink/20 bg-canvas/80 inline-flex items-center justify-center text-ink hover:border-ink disabled:opacity-40 active:scale-90 transition-all"
                      >
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>

                    {embedInfo.kind === "audio" && (
                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={muted ? "Unmute" : "Mute"}
                        className="w-10 h-10 rounded-full border border-ink/15 bg-canvas/75 inline-flex items-center justify-center text-muted hover:text-ink transition-colors"
                      >
                        {muted ? (
                          <VolumeX className="w-4 h-4" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* RIGHT: Interactive Tracklist Queue */}
              <div className="lg:col-span-5 min-w-0 lg:border-l lg:border-ink/15 lg:pl-8 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-ink/10">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                    UP NEXT / TRACKLIST
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                    {tracks.length} {tracks.length === 1 ? "TRACK" : "TRACKS"}
                  </span>
                </div>

                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                  {tracks.map((track, idx) => {
                    const isCurrent = idx === safeIdx;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => selectTrack(idx, true)}
                        className={cn(
                          "w-full flex items-center gap-3.5 p-2.5 rounded-xl border text-left transition-all active:scale-[0.99]",
                          isCurrent
                            ? "bg-ink/10 dark:bg-white/10 border-accent/60 shadow-sm"
                            : "bg-canvas/55 border-ink/10 hover:border-ink/30 hover:bg-canvas/90"
                        )}
                      >
                        <span className="font-mono text-[10px] text-muted w-5 text-center shrink-0">
                          {isCurrent && isVisualPlaying ? (
                            <EqualizerBars active />
                          ) : (
                            String(idx + 1).padStart(2, "0")
                          )}
                        </span>

                        <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-ink/15 bg-ink shrink-0">
                          {track.coverUrl ? (
                            <Image
                              src={track.coverUrl}
                              alt={track.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-canvas/60">
                              <Music2 className="w-4 h-4" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "font-display font-bold text-sm truncate",
                              isCurrent ? "text-accent" : "text-ink"
                            )}
                          >
                            {track.title}
                          </p>
                          <p className="text-xs text-muted truncate">
                            {track.artist}
                            {track.album ? ` · ${track.album}` : ""}
                          </p>
                        </div>

                        <span className="w-8 h-8 rounded-full border border-ink/15 inline-flex items-center justify-center text-muted shrink-0">
                          {isCurrent && isVisualPlaying ? (
                            <Pause className="w-3.5 h-3.5 fill-current text-accent" />
                          ) : (
                            <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                          )}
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

    {/* Global Floating Mini Music Player (appears when playing and scrolled away from #music) */}
    <AnimatePresence>
      {showMiniPlayer && activeTrack && (
        <motion.aside
          aria-label="Mini Music Player"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.94 }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          className="fixed top-[4.4rem] right-3 lg:top-auto lg:bottom-6 lg:right-6 z-[62] max-w-[calc(100vw-1.5rem)]"
        >
          <div className="flex items-center gap-2.5 pl-2 pr-2 py-1.5 rounded-full border border-ink/15 bg-paper/88 dark:bg-[#111115]/92 backdrop-blur-2xl ring-1 ring-white/15 dark:ring-white/10 shadow-[0_18px_46px_-12px_rgba(0,0,0,0.6)]">
            {/* Spinning Mini Disc */}
            <button
              type="button"
              onClick={() => scrollTo("#music")}
              aria-label="Jump to Favorite Songs section"
              className="relative w-9 h-9 rounded-full overflow-hidden border border-ink/25 bg-ink shrink-0"
            >
              <div
                style={{
                  animationPlayState:
                    isVisualPlaying && !reducedMotion ? "running" : "paused",
                }}
                className="relative w-full h-full animate-vinyl-spin"
              >
                {activeTrack.coverUrl ? (
                  <Image
                    src={activeTrack.coverUrl}
                    alt={activeTrack.title}
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-canvas">
                    <Music2 className="w-4 h-4" />
                  </div>
                )}
              </div>
              <span className="pointer-events-none absolute inset-0 m-auto w-2 h-2 rounded-full bg-[#101014] border border-white/40" />
            </button>

            {/* Title & Artist (click to jump back to #music) */}
            <button
              type="button"
              onClick={() => scrollTo("#music")}
              className="min-w-0 max-w-[120px] sm:max-w-[165px] text-left pr-1"
            >
              <div className="flex items-center gap-1.5">
                <EqualizerBars active={isVisualPlaying} />
                <p className="font-display font-bold text-xs text-ink truncate">
                  {activeTrack.title}
                </p>
              </div>
              <p className="text-[10px] font-mono text-muted truncate">
                {activeTrack.artist}
              </p>
            </button>

            {/* Compact Transport Controls */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isVisualPlaying ? "Pause" : "Play"}
                className="w-8 h-8 rounded-full bg-ink text-canvas hover:bg-accent hover:text-white inline-flex items-center justify-center active:scale-90 transition-all"
              >
                {isVisualPlaying ? (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                )}
              </button>
              {tracks.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepTrack(1)}
                  aria-label="Next track"
                  className="w-8 h-8 rounded-full border border-ink/15 bg-canvas/70 text-ink hover:border-ink inline-flex items-center justify-center active:scale-90 transition-all"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={stopAndCloseMini}
                aria-label="Stop and close mini player"
                className="w-7 h-7 rounded-full text-muted hover:text-ink inline-flex items-center justify-center active:scale-90 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
    </>
  );
}
