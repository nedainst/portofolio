"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ExternalLink,
  Film,
  FolderCode,
  Play,
  X,
} from "lucide-react";
import { usePageTransition } from "../layout/PageTransition";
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
  const { navigateWithTransition, prefetchRoute } = usePageTransition();

  return (
    <section className="section-pad">
      <div className="page-container">
        <FolderTopBar active="projects" counts={counts} />

        <header className="mb-10 sm:mb-12 max-w-3xl">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted block mb-3">
            FOLDER 01 / CODE &amp; INTERACTIVE BUILDS
          </span>
          <h1 className="font-display font-extrabold tracking-tight leading-[0.95] text-[clamp(2.1rem,6vw,4.5rem)]">
            <MaskedTextReveal text="Selected Projects" trigger="mount" />
          </h1>
          {doodlesVisible && (
            <ScribbleUnderline className="mt-3 w-36 text-orange/80" />
          )}
          <p className="font-hand text-xl sm:text-2xl text-muted mt-4">
            web apps, interfaces &amp; interactive builds
          </p>
        </header>

        {projects.length === 0 ? (
          <div className="border border-dashed border-ink/25 bg-ink/[0.04] p-10 sm:p-14 text-center max-w-2xl mx-auto space-y-3 rounded-[4px]">
            <FolderCode className="w-8 h-8 mx-auto text-muted" />
            <h2 className="font-display text-xl font-bold text-ink">
              Belum ada Project yang ditambahkan
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Buka /studio → Projects untuk menambahkan proyek pertamamu.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {projects.map((project, idx) => {
              const indexStr = String(idx + 1).padStart(2, "0");
              const accent = project.accentColor || "#B84416";
              const detailHref = `/projects/${project.slug}`;

              return (
                <article
                  key={project.id}
                  onMouseEnter={() => prefetchRoute(detailHref)}
                  className="group flex flex-col border border-ink/15 hover:border-accent/60 bg-paper rounded-xl overflow-hidden transition-colors duration-300"
                >
                  {/* 16:9 Card Thumbnail -> opens dedicated project detail page */}
                  <button
                    type="button"
                    onClick={() => navigateWithTransition(detailHref, project.title)}
                    onFocus={() => prefetchRoute(detailHref)}
                    aria-label={`Open ${project.title}`}
                    className="relative aspect-video w-full bg-ink overflow-hidden border-b border-ink/15 text-left"
                  >
                    {project.thumbnail ? (
                      <Image
                        src={project.thumbnail}
                        alt={project.title}
                        fill
                        sizes="(max-width: 640px) 94vw, (max-width: 1024px) 46vw, 32vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full relative flex flex-col items-center justify-center p-5 text-center bg-ink text-canvas">
                        <div
                          aria-hidden="true"
                          className="absolute inset-0"
                          style={{
                            background: `radial-gradient(circle at 80% 25%, ${accent}38 0%, transparent 62%)`,
                          }}
                        />
                        <FolderCode className="relative w-7 h-7 mb-2 text-canvas/55" />
                        <span className="relative font-display text-base font-bold line-clamp-2">
                          {project.title}
                        </span>
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent"
                    />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                      <span className="px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-sm text-white font-mono text-[10px] uppercase tracking-[0.16em]">
                        {indexStr}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-sm text-white/90 font-mono text-[10px] uppercase tracking-[0.14em] truncate max-w-[70%]">
                        {project.completionDate || project.category}
                      </span>
                    </div>
                  </button>

                  {/* Compact Card Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => navigateWithTransition(detailHref, project.title)}
                        className="text-left block w-full"
                      >
                        <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight leading-snug text-ink group-hover:text-accent transition-colors line-clamp-2">
                          {project.title}
                        </h2>
                      </button>
                      {project.shortDescription && (
                        <p className="text-sm text-muted leading-relaxed line-clamp-2">
                          {project.shortDescription}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3 pt-3 border-t border-ink/10">
                      {project.technologiesList.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {project.technologiesList.slice(0, 3).map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded border border-ink/15 bg-canvas text-[10px] font-mono text-muted"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => navigateWithTransition(detailHref, project.title)}
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] font-semibold text-ink hover:text-accent transition-colors"
                        >
                          <span>Lihat Detail</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <div className="flex items-center gap-3">
                          {project.projectUrl && (
                            <a
                              href={project.projectUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink transition-colors"
                            >
                              <span>Live</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink transition-colors"
                            >
                              <span>Code</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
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
  const { navigateWithTransition, prefetchRoute } = usePageTransition();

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
              const detailHref = `/works/films/${film.slug}`;

              return (
                <article
                  key={film.id}
                  onMouseEnter={() => prefetchRoute(detailHref)}
                  className="group flex flex-col border border-ink/15 hover:border-accent/60 bg-paper rounded-xl overflow-hidden transition-colors duration-300"
                >
                  {/* 16:9 Card Thumbnail -> opens dedicated film detail page */}
                  <button
                    type="button"
                    onClick={() => navigateWithTransition(detailHref, film.title)}
                    onFocus={() => prefetchRoute(detailHref)}
                    aria-label={`Open ${film.title}`}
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
                      <button
                        type="button"
                        onClick={() => navigateWithTransition(detailHref, film.title)}
                        className="text-left block w-full"
                      >
                        <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight leading-snug text-ink group-hover:text-accent transition-colors line-clamp-2">
                          {film.title}
                        </h2>
                      </button>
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
                          onClick={() => navigateWithTransition(detailHref, film.title)}
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] font-semibold text-ink hover:text-accent transition-colors"
                        >
                          <span>Lihat Detail</span>
                          <ArrowRight className="w-3.5 h-3.5" />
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
    </section>
  );
}
