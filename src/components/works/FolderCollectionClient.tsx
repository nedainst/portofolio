"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  ExternalLink,
  Film,
  Play,
  X,
} from "lucide-react";
import TiltedCard from "../TiltedCard";
import Magnet from "../Magnet";
import { usePageTransition } from "../layout/PageTransition";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import {
  ScribbleUnderline,
  SketchFrame,
} from "../ui/HandDrawnPrimitives";
import type {
  FolderPhotoItem,
  ProjectItem,
} from "../sections/ProjectsSection";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { cn } from "@/lib/utils";

function extractYouTubeId(url: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return v;
      if (u.pathname.startsWith("/shorts/")) {
        return u.pathname.split("/")[2] || null;
      }
      if (u.pathname.startsWith("/embed/")) {
        return u.pathname.split("/")[2] || null;
      }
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
  if (ytId) return `https://www.youtube.com/embed/${ytId}?rel=0`;
  try {
    const u = new URL(url);
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function FolderTopBar({
  active,
  counts,
}: {
  active: "projects" | "photography" | "films";
  counts: { projects: number; photography: number; films: number };
}) {
  const { navigateWithTransition, prefetchRoute, signalPageReady } =
    usePageTransition();

  useEffect(() => {
    signalPageReady();
  }, [active, signalPageReady]);

  const tabs: Array<{
    key: "projects" | "photography" | "films";
    label: string;
    href: string;
    count: number;
  }> = [
    { key: "projects", label: "Projects", href: "/works/projects", count: counts.projects },
    { key: "photography", label: "Photography", href: "/works/photography", count: counts.photography },
    { key: "films", label: "Short Films", href: "/works/films", count: counts.films },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/15 pb-5 mb-10 sm:mb-14">
      <button
        type="button"
        onClick={() => navigateWithTransition("/#works", "HOME")}
        onMouseEnter={() => prefetchRoute("/")}
        onFocus={() => prefetchRoute("/")}
        className="inline-flex items-center gap-2 min-h-[44px] font-mono text-[11px] uppercase tracking-[0.2em] text-muted hover:text-ink transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Folders</span>
      </button>

      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const isCurrent = tab.key === active;
          return (
            <button
              key={tab.key}
              type="button"
              onMouseEnter={() => {
                if (!isCurrent) prefetchRoute(tab.href);
              }}
              onFocus={() => {
                if (!isCurrent) prefetchRoute(tab.href);
              }}
              onClick={() => {
                if (!isCurrent) navigateWithTransition(tab.href, tab.label);
              }}
              className={cn(
                "min-h-[44px] px-3.5 rounded-[2px] border font-mono text-[11px] uppercase tracking-[0.16em] active:scale-[0.98] transition-all",
                isCurrent
                  ? "bg-ink text-canvas border-ink font-semibold"
                  : "bg-paper text-muted border-ink/20 hover:border-ink hover:text-ink"
              )}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** 1. PROJECTS FOLDER PAGE VIEW */
export function ProjectsFolderView({
  projects,
  counts,
  doodlesVisible,
}: {
  projects: ProjectItem[];
  counts: { projects: number; photography: number; films: number };
  doodlesVisible: boolean;
}) {
  const { reducedMotion } = useAnimationConfig();

  return (
    <section className="section-pad">
      <div className="page-container">
        <FolderTopBar active="projects" counts={counts} />

        <header className="mb-12 sm:mb-16">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted block mb-3">
            FOLDER 01 // CODE &amp; INTERACTIVE BUILDS
          </span>
          <h1 className="font-display font-extrabold tracking-tight leading-[0.95] text-[clamp(2.1rem,6vw,4.5rem)]">
            <MaskedTextReveal text="Selected Projects" trigger="mount" />
          </h1>
          {doodlesVisible && (
            <ScribbleUnderline className="mt-3 w-36 text-orange/80" />
          )}
        </header>

        {projects.length === 0 ? (
          <div className="py-16 text-center border-y border-ink/15 text-sm text-muted font-mono uppercase tracking-widest">
            No projects published yet. Add them in /studio → Projects.
          </div>
        ) : (
          <div className="divide-y divide-ink/15 border-t border-ink/15">
            {projects.map((project, idx) => {
              const indexStr = String(idx + 1).padStart(2, "0");
              const accent = project.accentColor || "#2B59FF";
              const isReversed = idx % 2 === 1;

              return (
                <article
                  key={project.id}
                  className="py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
                >
                  <div
                    className={cn(
                      "lg:col-span-7 min-w-0",
                      isReversed ? "lg:order-2" : "lg:order-1"
                    )}
                  >
                    <SketchFrame showFrame={doodlesVisible}>
                      <div className="relative aspect-[16/10] w-full">
                        <div className="absolute inset-0">
                          <TiltedCard
                            containerHeight="100%"
                            containerWidth="100%"
                            imageWidth="100%"
                            imageHeight="100%"
                            rotateAmplitude={reducedMotion ? 0 : 7}
                            scaleOnHover={reducedMotion ? 1 : 1.015}
                            glare={reducedMotion ? 0 : 0.16}
                            shadow={0.2}
                            radius="2px"
                            showTooltip={false}
                            className="w-full h-full"
                          >
                            <Link
                              href={`/projects/${project.slug}`}
                              className="block relative w-full h-full overflow-hidden border border-ink/15 rounded-[2px] bg-paper"
                            >
                              {project.thumbnail ? (
                                <Image
                                  src={project.thumbnail}
                                  alt={project.title}
                                  fill
                                  sizes="(max-width: 1024px) 94vw, 56vw"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="w-full h-full relative flex flex-col justify-between p-6 sm:p-9 select-none">
                                  <div
                                    aria-hidden="true"
                                    className="absolute inset-0"
                                    style={{
                                      background: `radial-gradient(circle at 82% 24%, ${accent}24 0%, transparent 58%)`,
                                    }}
                                  />
                                  <span className="relative font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                                    {project.category}
                                  </span>
                                  <p className="relative font-display text-3xl sm:text-4xl font-extrabold text-ink">
                                    {project.title}
                                  </p>
                                  <span className="relative font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                                    {project.technologiesList.join(" / ")}
                                  </span>
                                </div>
                              )}
                            </Link>
                          </TiltedCard>
                        </div>
                      </div>
                    </SketchFrame>
                  </div>

                  <div
                    className={cn(
                      "lg:col-span-5 min-w-0 space-y-5",
                      isReversed ? "lg:order-1" : "lg:order-2"
                    )}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                      <span>
                        NO. {indexStr} / {project.category}
                      </span>
                      {project.completionDate && (
                        <span>{project.completionDate}</span>
                      )}
                    </div>
                    <Link href={`/projects/${project.slug}`} className="block group">
                      <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1] group-hover:text-accent transition-colors">
                        {project.title}
                      </h2>
                    </Link>
                    <p className="text-base text-ink/75 leading-relaxed">
                      {project.shortDescription}
                    </p>
                    {project.technologiesList.length > 0 && (
                      <p className="pt-3 border-t border-ink/15 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                        {project.technologiesList.join(" · ")}
                      </p>
                    )}
                    <div className="pt-2 flex flex-wrap items-center gap-5">
                      <Magnet disabled={reducedMotion} padding={28} magnetStrength={3.5}>
                        <Link
                          href={`/projects/${project.slug}`}
                          className="inline-flex items-center gap-2 min-h-[46px] px-5 bg-ink text-canvas rounded-[2px] font-mono text-xs uppercase tracking-[0.18em] font-semibold hover:bg-accent hover:text-white transition-colors"
                        >
                          <span>Read Case Study</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      </Magnet>
                      {project.projectUrl && (
                        <a
                          href={project.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted hover:text-ink underline underline-offset-4"
                        >
                          Live ↗
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted hover:text-ink underline underline-offset-4"
                        >
                          Source ↗
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

/** 2. PHOTOGRAPHY FOLDER PAGE VIEW */
export function PhotographyFolderView({
  photos,
  counts,
  doodlesVisible,
  copy,
}: {
  photos: FolderPhotoItem[];
  counts: { projects: number; photography: number; films: number };
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["photography"];
}) {
  const c = copy ?? DEFAULT_SECTION_COPY.photography;
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const categories = useMemo(() => {
    const s = new Set<string>();
    photos.forEach((p) => {
      if (p.category) s.add(p.category);
    });
    return Array.from(s);
  }, [photos]);

  const visible = useMemo(
    () =>
      selectedCategory
        ? photos.filter((p) => p.category === selectedCategory)
        : photos,
    [photos, selectedCategory]
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight") {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % visible.length));
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + visible.length) % visible.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, visible.length]);

  const btnCls =
    "w-11 h-11 inline-flex items-center justify-center border border-ink/30 rounded-[2px] hover:bg-ink hover:text-canvas transition-colors";

  return (
    <section className="section-pad">
      <div className="page-container">
        <FolderTopBar active="photography" counts={counts} />

        <header className="mb-10 sm:mb-14">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted block mb-3">
            {c.eyebrow}
          </span>
          <h1 className="font-display font-extrabold tracking-tight leading-[0.95] text-[clamp(2.1rem,6vw,4.5rem)]">
            <MaskedTextReveal text={c.title} trigger="mount" />
          </h1>
          {doodlesVisible && (
            <ScribbleUnderline className="mt-3 w-36 text-orange/80" />
          )}
          <p className="font-hand text-xl sm:text-2xl text-muted mt-4">
            {c.subtitle}
          </p>
        </header>

        {categories.length > 1 && (
          <div className="mb-10 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className={cn(
                "min-h-[44px] px-3.5 rounded-[2px] border font-mono text-[11px] uppercase tracking-wider active:scale-[0.98] transition-all",
                !selectedCategory
                  ? "bg-ink text-canvas border-ink"
                  : "bg-paper text-muted border-ink/20 hover:text-ink"
              )}
            >
              All ({photos.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  setSelectedCategory((prev) => (prev === cat ? null : cat))
                }
                className={cn(
                  "min-h-[36px] px-3 rounded-[2px] border font-mono text-[11px] uppercase tracking-wider transition-colors",
                  selectedCategory === cat
                    ? "bg-ink text-canvas border-ink"
                    : "bg-paper text-muted border-ink/20 hover:text-ink"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {visible.length === 0 ? (
          <div className="py-16 text-center border-y border-ink/15 space-y-2">
            <Camera className="w-7 h-7 mx-auto text-muted" />
            <p className="font-mono text-xs uppercase tracking-widest text-muted">
              {c.emptyMessage}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {visible.map((photo, idx) => {
              const title =
                photo.title && photo.title !== "Untitled"
                  ? photo.title
                  : `Frame ${String(idx + 1).padStart(2, "0")}`;
              return (
                <figure key={photo.id} className="group">
                  <SketchFrame showFrame={doodlesVisible}>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      className="block relative aspect-[4/5] w-full overflow-hidden border border-ink/15 bg-paper rounded-[2px] cursor-zoom-in"
                    >
                      <Image
                        src={photo.url}
                        alt={title}
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </button>
                  </SketchFrame>
                  <figcaption className="mt-3.5 flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink truncate">
                      {title}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </figcaption>
                  {(photo.description || photo.category) && (
                    <p className="font-hand text-lg text-muted truncate mt-0.5">
                      {photo.description || photo.category}
                    </p>
                  )}
                </figure>
              );
            })}
          </div>
        )}
      </div>

      {/* Keyboard Lightbox */}
      {lightboxIdx !== null && visible[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo Lightbox"
          className="fixed inset-0 z-[80] bg-canvas/95 backdrop-blur-md flex flex-col justify-between p-5 sm:p-8"
        >
          <div className="flex items-center justify-between gap-4 border-b border-ink/15 pb-3">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
              {visible[lightboxIdx].title || `Frame ${lightboxIdx + 1}`} /{" "}
              {String(lightboxIdx + 1).padStart(2, "0")} /{" "}
              {String(visible.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className={btnCls}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="relative flex-1 my-6 max-w-5xl w-full mx-auto">
            <Image
              src={visible[lightboxIdx].url}
              alt={visible[lightboxIdx].title || "Photograph"}
              fill
              sizes="92vw"
              className="object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-ink/15 pt-3">
            <p className="font-hand text-xl text-muted truncate">
              {visible[lightboxIdx].description || visible[lightboxIdx].category}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx - 1 + visible.length) % visible.length)
                }
                aria-label="Previous"
                className={btnCls}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % visible.length)
                }
                aria-label="Next"
                className={btnCls}
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/** 3. SHORT FILMS FOLDER PAGE VIEW */
export function ShortFilmsFolderView({
  films,
  counts,
  doodlesVisible,
  copy,
}: {
  films: ProjectItem[];
  counts: { projects: number; photography: number; films: number };
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["films"];
}) {
  const c = copy ?? DEFAULT_SECTION_COPY.films;
  const [activeFilm, setActiveFilm] = useState<ProjectItem | null>(null);
  const [playingInModal, setPlayingInModal] = useState(false);

  useEffect(() => {
    if (!activeFilm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveFilm(null);
        setPlayingInModal(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeFilm]);

  const openFilmModal = (film: ProjectItem, autoPlay = false) => {
    setActiveFilm(film);
    setPlayingInModal(autoPlay);
  };

  return (
    <section className="section-pad">
      <div className="page-container">
        <FolderTopBar active="films" counts={counts} />

        <header className="mb-10 sm:mb-12 max-w-3xl">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted block mb-3">
            {c.eyebrow}
          </span>
          <h1 className="font-display font-extrabold tracking-tight leading-[0.95] text-[clamp(2.1rem,6vw,4.5rem)]">
            <MaskedTextReveal text={c.title} trigger="mount" />
          </h1>
          {doodlesVisible && (
            <ScribbleUnderline className="mt-3 w-36 text-orange/80" />
          )}
          <p className="font-hand text-xl sm:text-2xl text-muted mt-4">
            {c.subtitle}
          </p>
        </header>

        {films.length === 0 ? (
          <div className="border border-dashed border-ink/25 bg-ink/[0.04] p-10 sm:p-14 text-center max-w-2xl mx-auto space-y-3 rounded-[4px]">
            <Film className="w-8 h-8 mx-auto text-muted" />
            <h2 className="font-display text-xl font-bold text-ink">
              {c.emptyTitle}
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              {c.emptyMessage}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {films.map((film, idx) => {
              const indexStr = String(idx + 1).padStart(2, "0");
              const ytId = extractYouTubeId(film.projectUrl);
              const posterSrc =
                film.thumbnail ||
                (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null);

              return (
                <article
                  key={film.id}
                  className="group flex flex-col border border-ink/15 hover:border-accent/60 bg-paper rounded-xl overflow-hidden transition-colors duration-300"
                >
                  {/* 16:9 Card Thumbnail */}
                  <button
                    type="button"
                    onClick={() => openFilmModal(film, true)}
                    aria-label={`Play ${film.title}`}
                    className="relative aspect-video w-full bg-ink overflow-hidden border-b border-ink/15 text-left"
                  >
                    {posterSrc ? (
                      <Image
                        src={posterSrc}
                        alt={film.title}
                        fill
                        sizes="(max-width: 640px) 94vw, (max-width: 1024px) 46vw, 32vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center bg-ink text-canvas">
                        <Film className="w-7 h-7 mb-2 text-canvas/50" />
                        <span className="font-display text-base font-bold line-clamp-2">
                          {film.title}
                        </span>
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                    />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                      <span className="px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-sm text-white font-mono text-[10px] uppercase tracking-[0.16em]">
                        {indexStr}
                      </span>
                      {film.completionDate && (
                        <span className="px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-sm text-white/90 font-mono text-[10px] uppercase tracking-[0.14em]">
                          {film.completionDate}
                        </span>
                      )}
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-canvas/95 text-ink flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
                        <Play className="w-5 h-5 ml-0.5 fill-current" />
                      </span>
                    </div>
                  </button>

                  {/* Compact Card Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight leading-snug text-ink line-clamp-2">
                        {film.title}
                      </h2>
                      {film.shortDescription && (
                        <p className="text-sm text-muted leading-relaxed line-clamp-2">
                          {film.shortDescription}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3 pt-3 border-t border-ink/10">
                      {film.technologiesList.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {film.technologiesList.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded border border-ink/15 bg-canvas text-[10px] font-mono text-muted"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openFilmModal(film, false)}
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] font-semibold text-ink hover:text-accent transition-colors"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Detail &amp; Play</span>
                        </button>
                        {film.projectUrl && (
                          <a
                            href={film.projectUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink transition-colors"
                          >
                            <span>Watch</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Clean Cinema Modal for Full Video & Synopsis */}
      {activeFilm && (() => {
        const embedUrl = extractVideoEmbedUrl(activeFilm.projectUrl);
        const ytId = extractYouTubeId(activeFilm.projectUrl);
        const posterSrc =
          activeFilm.thumbnail ||
          (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null);

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeFilm.title}
            onClick={() => {
              setActiveFilm(null);
              setPlayingInModal(false);
            }}
            className="fixed inset-0 z-[85] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl bg-paper border border-ink/20 rounded-2xl overflow-hidden shadow-2xl my-auto max-h-[90vh] flex flex-col"
            >
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-ink/15 shrink-0">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted truncate">
                  {activeFilm.completionDate || "SHORT FILM"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilm(null);
                    setPlayingInModal(false);
                  }}
                  aria-label="Close modal"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-ink/20 hover:bg-ink hover:text-canvas transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Modal Body */}
              <div className="overflow-y-auto">
                <div className="relative aspect-video w-full bg-ink border-b border-ink/15">
                  {playingInModal && embedUrl ? (
                    <iframe
                      src={`${embedUrl}&autoplay=1`}
                      title={activeFilm.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  ) : (
                    <>
                      {posterSrc && (
                        <Image
                          src={posterSrc}
                          alt={activeFilm.title}
                          fill
                          sizes="(max-width: 1024px) 94vw, 896px"
                          className="object-cover"
                        />
                      )}
                      {embedUrl ? (
                        <button
                          type="button"
                          onClick={() => setPlayingInModal(true)}
                          aria-label={`Play ${activeFilm.title}`}
                          className="absolute inset-0 bg-black/35 hover:bg-black/45 transition-colors flex items-center justify-center group"
                        >
                          <span className="w-16 h-16 rounded-full bg-canvas text-ink flex items-center justify-center shadow-xl transition-transform group-hover:scale-110">
                            <Play className="w-6 h-6 ml-0.5 fill-current" />
                          </span>
                        </button>
                      ) : activeFilm.projectUrl ? (
                        <a
                          href={activeFilm.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="absolute inset-0 bg-black/35 hover:bg-black/45 transition-colors flex items-center justify-center group"
                        >
                          <span className="w-16 h-16 rounded-full bg-canvas text-ink flex items-center justify-center shadow-xl transition-transform group-hover:scale-110">
                            <Play className="w-6 h-6 ml-0.5 fill-current" />
                          </span>
                        </a>
                      ) : null}
                    </>
                  )}
                </div>

                <div className="p-6 sm:p-7 space-y-4">
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
                    {activeFilm.title}
                  </h2>
                  {activeFilm.shortDescription && (
                    <p className="text-sm sm:text-base text-ink/80 leading-relaxed whitespace-pre-line">
                      {activeFilm.shortDescription}
                    </p>
                  )}
                  {activeFilm.technologiesList.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {activeFilm.technologiesList.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-md border border-ink/15 bg-canvas text-xs font-mono text-ink/80"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  {activeFilm.projectUrl && (
                    <div className="pt-3 border-t border-ink/15 flex flex-wrap items-center gap-3">
                      <a
                        href={activeFilm.projectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 min-h-[44px] px-5 bg-ink text-canvas rounded-lg font-mono text-xs uppercase tracking-[0.16em] font-semibold hover:bg-accent hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Buka Link Video</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
