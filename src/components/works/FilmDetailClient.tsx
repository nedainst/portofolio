"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Film, Play } from "lucide-react";
import { usePageTransition } from "../layout/PageTransition";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { ScribbleUnderline } from "../ui/HandDrawnPrimitives";
import type { ProjectItem } from "../sections/ProjectsSection";

function extractYouTubeId(url: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return v;
      if (u.pathname.startsWith("/shorts/")) return u.pathname.split("/")[2] || null;
      if (u.pathname.startsWith("/embed/")) return u.pathname.split("/")[2] || null;
    }
    if (u.hostname === "youtu.be") {
      return u.pathname.slice(1) || null;
    }
  } catch {
    return null;
  }
  return null;
}

function extractVideoEmbedUrl(url: string | null): string | null {
  if (!url) return null;
  const ytId = extractYouTubeId(url);
  if (ytId) return `https://www.youtube.com/embed/${ytId}?rel=0&enablejsapi=1`;
  try {
    const u = new URL(url);
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function FilmDetailClient({
  film,
  index,
  total,
  prevFilm,
  nextFilm,
  doodlesVisible,
}: {
  film: ProjectItem & { overview?: string };
  index: number;
  total: number;
  prevFilm: { slug: string; title: string } | null;
  nextFilm: { slug: string; title: string } | null;
  doodlesVisible: boolean;
}) {
  const { navigateWithTransition, prefetchRoute, signalPageReady, isTransitioning } =
    usePageTransition();
  const pathname = usePathname();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [playing, setPlaying] = useState(false);

  const stopVideo = useCallback(() => {
    const iframe = iframeRef.current;
    if (iframe) {
      try {
        iframe.contentWindow?.postMessage(
          JSON.stringify({ event: "command", func: "stopVideo", args: "" }),
          "*"
        );
        iframe.contentWindow?.postMessage(
          JSON.stringify({ method: "pause" }),
          "*"
        );
      } catch {
        // Ignore cross-origin postMessage restrictions
      }
      iframe.src = "about:blank";
    }
    setPlaying(false);
  }, []);

  useEffect(() => {
    signalPageReady();
  }, [film.slug, signalPageReady]);

  // Immediately stop playback when any page transition starts
  useEffect(() => {
    if (isTransitioning && playing) {
      stopVideo();
    }
  }, [isTransitioning, playing, stopVideo]);

  // Stop playback if route changes away from this film page
  useEffect(() => {
    const expectedPath = `/works/films/${film.slug}`;
    if (pathname && pathname !== expectedPath) {
      stopVideo();
    }
  }, [pathname, film.slug, stopVideo]);

  // Stop playback on browser Back/Forward, pagehide, or unmount
  useEffect(() => {
    const handleExit = () => stopVideo();
    window.addEventListener("popstate", handleExit);
    window.addEventListener("pagehide", handleExit);
    window.addEventListener("beforeunload", handleExit);
    return () => {
      window.removeEventListener("popstate", handleExit);
      window.removeEventListener("pagehide", handleExit);
      window.removeEventListener("beforeunload", handleExit);
      stopVideo();
    };
  }, [stopVideo]);

  const handleNavigate = (href: string, label: string) => {
    stopVideo();
    navigateWithTransition(href, label);
  };

  const embedUrl = extractVideoEmbedUrl(film.projectUrl);
  const ytId = extractYouTubeId(film.projectUrl);
  const posterSrc =
    film.thumbnail ||
    (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null);
  const synopsis =
    (film.overview && film.overview.length > (film.shortDescription || "").length
      ? film.overview
      : film.shortDescription) || "";

  return (
    <section className="section-pad">
      <div className="page-container max-w-5xl">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/15 pb-5 mb-8 sm:mb-10">
          <button
            type="button"
            onClick={() => handleNavigate("/works/films", "SHORT FILMS")}
            onMouseEnter={() => prefetchRoute("/works/films")}
            onFocus={() => prefetchRoute("/works/films")}
            className="inline-flex items-center gap-2 min-h-[44px] font-mono text-[11px] uppercase tracking-[0.2em] text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Short Films</span>
          </button>

          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            REEL {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
            {film.completionDate ? ` · ${film.completionDate}` : ""}
          </span>
        </div>

        {/* Title Header */}
        <header className="mb-8 sm:mb-10">
          <h1 className="font-display font-extrabold tracking-tight leading-[1.04] text-[clamp(1.8rem,4.5vw,3.4rem)] text-ink">
            <MaskedTextReveal text={film.title} trigger="mount" />
          </h1>
          {doodlesVisible && (
            <ScribbleUnderline className="mt-3 w-32 text-orange/80" />
          )}
        </header>

        {/* 16:9 Video Player / Poster Stage */}
        <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-ink/20 bg-ink mb-10 shadow-lg">
          {playing && embedUrl ? (
            <iframe
              ref={iframeRef}
              src={`${embedUrl}&autoplay=1`}
              title={film.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <>
              {posterSrc ? (
                <Image
                  src={posterSrc}
                  alt={film.title}
                  fill
                  sizes="(max-width: 1024px) 94vw, 1024px"
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-ink text-canvas">
                  <Film className="w-10 h-10 mb-3 text-canvas/50" />
                  <p className="font-display text-2xl font-bold">{film.title}</p>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent"
              />

              {embedUrl ? (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  aria-label={`Play ${film.title}`}
                  className="absolute inset-0 flex items-center justify-center group"
                >
                  <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-canvas/95 text-ink flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110">
                    <Play className="w-6 h-6 sm:w-7 sm:h-7 ml-0.5 fill-current" />
                  </span>
                </button>
              ) : film.projectUrl ? (
                <a
                  href={film.projectUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Watch ${film.title}`}
                  className="absolute inset-0 flex items-center justify-center group"
                >
                  <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-canvas/95 text-ink flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110">
                    <Play className="w-6 h-6 sm:w-7 sm:h-7 ml-0.5 fill-current" />
                  </span>
                </a>
              ) : null}
            </>
          )}
        </div>

        {/* Film Details: Synopsis + Metadata */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pb-12 border-b border-ink/15">
          <div className="lg:col-span-8 min-w-0 space-y-3">
            <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              SYNOPSIS
            </span>
            {synopsis ? (
              <p className="text-base sm:text-[17px] text-ink/85 leading-[1.8] whitespace-pre-line">
                {synopsis}
              </p>
            ) : (
              <p className="text-sm text-muted">Belum ada sinopsis untuk film ini.</p>
            )}
          </div>

          <aside className="lg:col-span-4 min-w-0 p-5 sm:p-6 rounded-xl border border-ink/15 bg-paper space-y-5">
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted mb-1">
                RELEASE
              </span>
              <p className="text-sm font-semibold text-ink">
                {film.completionDate || "Short Film"}
              </p>
            </div>

            {film.technologiesList.length > 0 && (
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted mb-2">
                  CREDITS &amp; ROLE
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {film.technologiesList.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md border border-ink/15 bg-canvas text-xs font-mono text-ink/85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-ink/15 flex flex-col gap-2.5">
              {embedUrl && !playing && (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 bg-ink text-canvas rounded-lg font-mono text-xs uppercase tracking-[0.16em] font-semibold hover:bg-accent hover:text-white transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play Video</span>
                </button>
              )}
              {film.projectUrl && (
                <a
                  href={film.projectUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 border border-ink/25 bg-canvas text-ink rounded-lg font-mono text-xs uppercase tracking-[0.16em] font-semibold hover:border-ink transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka Link Video</span>
                </a>
              )}
            </div>
          </aside>
        </div>

        {/* Prev / Next Short Film Navigation */}
        {(prevFilm || nextFilm) && (
          <nav
            aria-label="Film navigation"
            className="pt-8 flex flex-wrap items-center justify-between gap-4"
          >
            {prevFilm ? (
              <button
                type="button"
                onClick={() =>
                  handleNavigate(`/works/films/${prevFilm.slug}`, prevFilm.title)
                }
                onMouseEnter={() => prefetchRoute(`/works/films/${prevFilm.slug}`)}
                className="inline-flex items-center gap-2 min-h-[44px] text-left font-mono text-xs uppercase tracking-[0.14em] text-muted hover:text-ink transition-colors max-w-[46%]"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="truncate">{prevFilm.title}</span>
              </button>
            ) : (
              <span />
            )}

            {nextFilm && (
              <button
                type="button"
                onClick={() =>
                  handleNavigate(`/works/films/${nextFilm.slug}`, nextFilm.title)
                }
                onMouseEnter={() => prefetchRoute(`/works/films/${nextFilm.slug}`)}
                className="inline-flex items-center gap-2 min-h-[44px] text-right font-mono text-xs uppercase tracking-[0.14em] text-muted hover:text-ink transition-colors max-w-[46%] ml-auto"
              >
                <span className="truncate">{nextFilm.title}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
