"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Camera, Film } from "lucide-react";
import { SectionHeader } from "../ui/SectionHeader";
import { SocialPlatformIcon } from "../ui/SocialBrandBadge";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { usePageTransition } from "../layout/PageTransition";
import type { ProgrammingLanguageItem } from "./LanguagesSection";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { isShortFilmProject } from "@/lib/works";
import { cn } from "@/lib/utils";

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  thumbnail: string | null;
  category: string;
  technologiesList: string[];
  projectUrl: string | null;
  githubUrl: string | null;
  completionDate: string | null;
  featured: boolean;
  accentColor: string | null;
}

export interface FolderPhotoItem {
  id: string;
  url: string;
  title: string;
  description: string | null;
  category: string;
}

export { isShortFilmProject };

function isDirectVideoUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(url.trim());
}

/**
 * Interactive Hover-Play Video or Static Image Surface with Subtle Pointer Parallax
 */
function GalleryMediaSurface({
  project,
  isActive,
  isInactive,
  reducedMotion,
  parallaxRef,
}: {
  project: ProjectItem;
  isActive: boolean;
  isInactive: boolean;
  reducedMotion: boolean;
  parallaxRef?: (el: HTMLDivElement | null) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasVideo = isDirectVideoUrl(project.thumbnail);
  const accent = project.accentColor || "var(--accent-primary)";

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !hasVideo) return;
    if (isActive && !reducedMotion) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isActive, hasVideo, reducedMotion]);

  return (
    <div
      ref={parallaxRef}
      className={cn(
        "absolute inset-[-4%] will-change-transform transition-[transform,filter,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
        isActive
          ? "scale-[1.03] grayscale-0 brightness-100 opacity-100"
          : isInactive
            ? "scale-100 grayscale brightness-[0.48] opacity-85"
            : "scale-100 grayscale-[35%] brightness-[0.82] opacity-95"
      )}
    >
      {hasVideo && project.thumbnail ? (
        <video
          ref={videoRef}
          src={project.thumbnail}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="w-full h-full object-cover"
        />
      ) : project.thumbnail ? (
        <Image
          src={project.thumbnail}
          alt={project.title}
          fill
          sizes="(max-width: 768px) 94vw, (max-width: 1280px) 52vw, 48vw"
          className="object-cover"
        />
      ) : (
        <div
          style={{
            background: `radial-gradient(circle at 25% 25%, color-mix(in srgb, ${accent} 24%, #151515), #0a0a0a 75%)`,
          }}
          className="w-full h-full flex flex-col items-center justify-center p-8 text-center"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#A58B69] mb-3">
            {project.category}
          </span>
          <span className="font-display font-bold text-2xl lg:text-4xl tracking-[-0.03em] text-[#F1F0EC]/35 line-clamp-2 max-w-[14ch]">
            {project.title}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * SECTION 03: INTERACTIVE CINEMATIC PROJECT GALLERY
 * - Desktop & Tablet: continuous horizontal expanding exhibition panels with smooth flex-grow,
 *   full-color active focus vs desaturated/darkened inactive siblings, masked title/metadata reveal,
 *   subtle pointer parallax, optional muted hover video preview, and custom circular "VIEW PROJECT" cursor
 * - Click opens /projects/[slug] via connected Morph page transition from the panel's bounding rect
 * - Mobile: touch-friendly vertical expanding exhibition accordion (tap to expand, zero hover dependency)
 * - Preserves direct portals to /works/projects, /works/photography, and /works/films
 */
export function ProjectsSection({
  projects,
  languages = [],
  languagesContent,
  galleryImages = [],
  doodlesVisible,
  copy,
  photographyCopy,
  filmsCopy,
}: {
  projects: ProjectItem[];
  languages?: ProgrammingLanguageItem[];
  languagesContent?: {
    sectionTitle: string;
    subtitle: string;
    annotation: string;
  };
  galleryImages?: FolderPhotoItem[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["works"];
  photographyCopy?: SectionCopyConfig["photography"];
  filmsCopy?: SectionCopyConfig["films"];
}) {
  void languages;
  void languagesContent;
  void doodlesVisible;

  const c = copy ?? DEFAULT_SECTION_COPY.works;
  const pc = photographyCopy ?? DEFAULT_SECTION_COPY.photography;
  const fc = filmsCopy ?? DEFAULT_SECTION_COPY.films;
  const { reducedMotion } = useAnimationConfig();
  const { navigateWithTransition, prefetchRoute } = usePageTransition();

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeMobileIdx, setActiveMobileIdx] = useState<number>(0);
  const [cursorVisible, setCursorVisible] = useState(false);

  const cursorElRef = useRef<HTMLDivElement>(null);
  const parallaxRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });
  const cursorRafRef = useRef<number>(0);

  const { codeProjects, shortFilms } = useMemo(() => {
    const code: ProjectItem[] = [];
    const films: ProjectItem[] = [];
    projects.forEach((p) => {
      if (isShortFilmProject(p)) films.push(p);
      else code.push(p);
    });
    code.sort((a, b) => Number(b.featured) - Number(a.featured));
    return { codeProjects: code, shortFilms: films };
  }, [projects]);

  const exhibitionProjects = useMemo(
    () => codeProjects.slice(0, 6),
    [codeProjects]
  );

  const photoCover = galleryImages[0] ?? null;
  const filmCover = shortFilms[0] ?? null;

  // Smooth 60fps pointer lerp for circular VIEW PROJECT indicator (desktop only, zero React re-renders)
  useEffect(() => {
    if (!cursorVisible || reducedMotion) {
      if (cursorRafRef.current) {
        window.cancelAnimationFrame(cursorRafRef.current);
        cursorRafRef.current = 0;
      }
      return;
    }

    const tick = () => {
      const target = pointerTargetRef.current;
      const cur = pointerCurrentRef.current;
      cur.x += (target.x - cur.x) * 0.18;
      cur.y += (target.y - cur.y) * 0.18;

      if (cursorElRef.current) {
        cursorElRef.current.style.transform = `translate3d(${cur.x - 46}px, ${cur.y - 46}px, 0)`;
      }
      cursorRafRef.current = window.requestAnimationFrame(tick);
    };

    cursorRafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (cursorRafRef.current) {
        window.cancelAnimationFrame(cursorRafRef.current);
        cursorRafRef.current = 0;
      }
    };
  }, [cursorVisible, reducedMotion]);

  const handleGalleryPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse" || reducedMotion) return;
      pointerTargetRef.current = { x: e.clientX, y: e.clientY };
      if (!cursorVisible) {
        pointerCurrentRef.current = { x: e.clientX, y: e.clientY };
        if (cursorElRef.current) {
          cursorElRef.current.style.transform = `translate3d(${e.clientX - 46}px, ${e.clientY - 46}px, 0)`;
        }
        setCursorVisible(true);
      }
    },
    [cursorVisible, reducedMotion]
  );

  const handlePanelPointerMove = useCallback(
    (idx: number, e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse" || reducedMotion) return;
      const mediaEl = parallaxRefs.current[idx];
      if (!mediaEl) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      mediaEl.style.transform = `translate3d(${(-nx * 14).toFixed(2)}px, ${(-ny * 10).toFixed(2)}px, 0) scale(1.045)`;
    },
    [reducedMotion]
  );

  const resetPanelParallax = useCallback((idx: number) => {
    const mediaEl = parallaxRefs.current[idx];
    if (mediaEl) {
      mediaEl.style.transform = "";
    }
  }, []);

  const openProjectDetail = useCallback(
    (project: ProjectItem, rect?: DOMRect) => {
      setCursorVisible(false);
      navigateWithTransition(
        `/projects/${project.slug}`,
        project.title.toUpperCase(),
        rect
      );
    },
    [navigateWithTransition]
  );

  const panelCount = exhibitionProjects.length;
  const activeFlexGrow =
    panelCount <= 2 ? 2.1 : panelCount === 3 ? 2.6 : 3.4;
  const inactiveFlexGrow = panelCount <= 2 ? 0.85 : 0.72;

  return (
    <section id="works" className="section-pad overflow-x-clip bg-transparent">
      <div className="page-container">
        <SectionHeader
          number="03"
          eyebrow={c.eyebrow || "SELECTED WORKS"}
          title={c.title || "Selected Works."}
          aside={
            <div className="flex flex-col lg:items-end gap-2">
              {c.subtitle && <p>{c.subtitle}</p>}
              {codeProjects.length > 0 && (
                <Link
                  href="/works/projects"
                  onMouseEnter={() => prefetchRoute("/works/projects")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition(
                      "/works/projects",
                      "PROJECTS",
                      e.currentTarget.getBoundingClientRect()
                    );
                  }}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink hover:text-accent transition-colors"
                >
                  <span>All Projects ({codeProjects.length})</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          }
        />

        {/* 1. INTERACTIVE CINEMATIC HORIZONTAL EXPANDING GALLERY */}
        {panelCount === 0 ? (
          <div className="py-14 border-y border-ink/12 text-sm text-muted">
            {c.emptyMessage}
          </div>
        ) : (
          <>
            {/* DESKTOP & TABLET CONTINUOUS HORIZONTAL EXHIBITION */}
            <div
              onPointerMove={handleGalleryPointerMove}
              onPointerLeave={() => {
                setHoveredIdx(null);
                setCursorVisible(false);
              }}
              className="hidden md:flex relative w-full h-[500px] lg:h-[590px] xl:h-[640px] rounded-[3px] overflow-hidden border border-ink/15 bg-paper divide-x divide-ink/15 select-none"
            >
              {exhibitionProjects.map((project, idx) => {
                const isActive = hoveredIdx === idx;
                const isInactive = hoveredIdx !== null && hoveredIdx !== idx;
                const indexStr = String(idx + 1).padStart(2, "0");

                return (
                  <article
                    key={project.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open ${project.title} case study`}
                    onMouseEnter={() => {
                      setHoveredIdx(idx);
                      prefetchRoute(`/projects/${project.slug}`);
                    }}
                    onMouseLeave={() => resetPanelParallax(idx)}
                    onFocus={() => {
                      setHoveredIdx(idx);
                      prefetchRoute(`/projects/${project.slug}`);
                    }}
                    onBlur={() => {
                      resetPanelParallax(idx);
                      setHoveredIdx((prev) => (prev === idx ? null : prev));
                    }}
                    onPointerMove={(e) => handlePanelPointerMove(idx, e)}
                    onClick={(e) =>
                      openProjectDetail(
                        project,
                        e.currentTarget.getBoundingClientRect()
                      )
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openProjectDetail(
                          project,
                          e.currentTarget.getBoundingClientRect()
                        );
                      }
                    }}
                    style={{
                      flexGrow: isActive
                        ? activeFlexGrow
                        : isInactive
                          ? inactiveFlexGrow
                          : 1,
                      flexBasis: "0%",
                    }}
                    className={cn(
                      "group relative h-full min-w-0 overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
                      !reducedMotion &&
                        "transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    )}
                  >
                    {/* Visual Surface (Image or Muted Hover Video + Pointer Parallax) */}
                    <GalleryMediaSurface
                      project={project}
                      isActive={isActive}
                      isInactive={isInactive}
                      reducedMotion={reducedMotion}
                      parallaxRef={(el) => {
                        parallaxRefs.current[idx] = el;
                      }}
                    />

                    {/* Subtle Cinematic Readability Scrim */}
                    <div
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-0 transition-opacity duration-500",
                        isActive
                          ? "bg-gradient-to-t from-[#0A0A0A]/90 via-[#0A0A0A]/30 to-[#0A0A0A]/25 opacity-100"
                          : isInactive
                            ? "bg-[#0A0A0A]/55 opacity-100"
                            : "bg-gradient-to-t from-[#0A0A0A]/78 via-[#0A0A0A]/20 to-[#0A0A0A]/25 opacity-95"
                      )}
                    />

                    {/* Top Index & Category Strip */}
                    <div className="relative z-10 p-5 lg:p-6 flex items-center justify-between gap-3">
                      <span
                        className={cn(
                          "font-mono text-xs tracking-[0.22em] tabular-nums transition-colors duration-300",
                          isActive ? "text-[#A58B69]" : "text-[#F1F0EC]/75"
                        )}
                      >
                        {indexStr}
                      </span>

                      <span
                        className={cn(
                          "font-mono text-[10px] uppercase tracking-[0.2em] text-[#F1F0EC]/75 truncate transition-all duration-500",
                          isActive
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 -translate-y-1 pointer-events-none"
                        )}
                      >
                        {project.category}
                        {project.completionDate
                          ? ` · ${project.completionDate}`
                          : ""}
                      </span>
                    </div>

                    {/* Resting / Inactive Minimal Vertical Label */}
                    <div
                      aria-hidden={isActive}
                      className={cn(
                        "pointer-events-none absolute inset-x-5 bottom-6 z-10 transition-all duration-400",
                        isActive
                          ? "opacity-0 translate-y-3"
                          : isInactive
                            ? "opacity-65 translate-y-0"
                            : "opacity-100 translate-y-0"
                      )}
                    >
                      {isInactive ? (
                        <p
                          style={{ writingMode: "vertical-rl" }}
                          className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F1F0EC]/80 max-h-48 truncate rotate-180"
                        >
                          {project.title}
                        </p>
                      ) : (
                        <div className="space-y-1">
                          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A58B69] truncate">
                            {project.category}
                          </p>
                          <p className="font-display font-bold text-lg lg:text-xl tracking-[-0.02em] text-[#F1F0EC] truncate">
                            {project.title}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Active Expanded Editorial Metadata & Masked Title Reveal */}
                    <div
                      className={cn(
                        "absolute inset-x-0 bottom-0 z-20 p-6 lg:p-8 flex flex-col justify-end transition-all duration-500",
                        isActive
                          ? "opacity-100 translate-y-0"
                          : "opacity-0 translate-y-5 pointer-events-none"
                      )}
                    >
                      <div className="overflow-hidden">
                        <h3
                          className={cn(
                            "font-display font-bold tracking-[-0.035em] leading-[0.96] text-[clamp(1.75rem,3.1vw,3rem)] text-[#F1F0EC] text-balance transition-transform duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]",
                            isActive ? "translate-y-0" : "translate-y-full"
                          )}
                        >
                          {project.title}
                        </h3>
                      </div>

                      {project.shortDescription && (
                        <p className="mt-3 text-sm text-[#F1F0EC]/80 leading-relaxed max-w-lg line-clamp-2">
                          {project.shortDescription}
                        </p>
                      )}

                      <div className="mt-5 pt-4 border-t border-[#F1F0EC]/15 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F1F0EC]/75">
                          {project.technologiesList.slice(0, 4).map((tech) => (
                            <span key={tech}>{tech}</span>
                          ))}
                        </div>

                        <div
                          onMouseEnter={() => setCursorVisible(false)}
                          onMouseLeave={() => setCursorVisible(true)}
                          className="flex items-center gap-2 shrink-0"
                        >
                          {project.projectUrl && (
                            <a
                              href={project.projectUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[2px] border border-[#F1F0EC]/25 bg-black/45 text-[#F1F0EC] hover:border-[#A58B69] hover:text-[#A58B69] font-mono text-[10px] uppercase tracking-[0.18em] transition-colors"
                            >
                              <span>Live</span>
                              <ArrowUpRight
                                className="w-3 h-3"
                                aria-hidden="true"
                              />
                            </a>
                          )}
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`Source repository for ${project.title}`}
                              className="inline-flex items-center justify-center w-9 h-9 rounded-[2px] border border-[#F1F0EC]/25 bg-black/45 text-[#F1F0EC] hover:border-[#A58B69] hover:text-[#A58B69] transition-colors"
                            >
                              <SocialPlatformIcon
                                presetKey="github"
                                className="w-3.5 h-3.5"
                              />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Custom Smooth Circular VIEW PROJECT Pointer Indicator (Desktop Only) */}
            {!reducedMotion && (
              <div
                ref={cursorElRef}
                aria-hidden="true"
                className={cn(
                  "pointer-events-none hidden lg:flex fixed top-0 left-0 z-[70] w-[92px] h-[92px] rounded-full items-center justify-center text-center bg-[#F1F0EC] text-[#0A0A0A] border border-black/15 shadow-[0_18px_42px_-12px_rgba(0,0,0,0.55)] will-change-transform transition-[opacity,scale] duration-250 ease-out",
                  cursorVisible
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-50"
                )}
              >
                <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] leading-tight px-2">
                  View
                  <br />
                  Project
                </span>
              </div>
            )}

            {/* MOBILE TOUCH-FRIENDLY EXPANDING EXHIBITION (< 768px, zero hover dependency) */}
            <div className="md:hidden space-y-3">
              {exhibitionProjects.map((project, idx) => {
                const isExpanded = activeMobileIdx === idx;
                const indexStr = String(idx + 1).padStart(2, "0");

                return (
                  <article
                    key={`mob-${project.id}`}
                    className={cn(
                      "rounded-[3px] border overflow-hidden transition-colors",
                      isExpanded
                        ? "border-accent bg-paper"
                        : "border-ink/12 bg-paper/70"
                    )}
                  >
                    {isExpanded ? (
                      <div>
                        <button
                          type="button"
                          onClick={(e) =>
                            openProjectDetail(
                              project,
                              e.currentTarget.getBoundingClientRect()
                            )
                          }
                          aria-label={`Open ${project.title} case study`}
                          className="relative block w-full aspect-[16/10] overflow-hidden bg-black text-left"
                        >
                          <GalleryMediaSurface
                            project={project}
                            isActive
                            isInactive={false}
                            reducedMotion={reducedMotion}
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                          />
                          <span className="absolute top-3 left-3 px-2 py-0.5 rounded-[2px] bg-black/70 text-[#A58B69] font-mono text-[10px] tracking-[0.2em]">
                            {indexStr} · {project.category}
                          </span>
                        </button>

                        <div className="p-5 space-y-3.5">
                          <div className="flex items-baseline justify-between gap-3">
                            <h3 className="font-display font-bold text-xl tracking-[-0.025em] text-ink">
                              {project.title}
                            </h3>
                            {project.completionDate && (
                              <span className="font-mono text-[10px] text-muted shrink-0">
                                {project.completionDate}
                              </span>
                            )}
                          </div>

                          <p className="text-sm text-muted leading-relaxed">
                            {project.shortDescription}
                          </p>

                          {project.technologiesList.length > 0 && (
                            <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/75">
                              {project.technologiesList
                                .slice(0, 5)
                                .map((tech) => (
                                  <span key={tech}>{tech}</span>
                                ))}
                            </div>
                          )}

                          <div className="pt-2 flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={(e) =>
                                openProjectDetail(
                                  project,
                                  e.currentTarget.getBoundingClientRect()
                                )
                              }
                              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-[3px] bg-ink text-canvas font-mono text-[11px] uppercase tracking-[0.16em] font-semibold active:scale-95 transition-transform"
                            >
                              <span>View Project</span>
                              <ArrowUpRight
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                            </button>

                            {project.projectUrl && (
                              <a
                                href={project.projectUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-[3px] border border-ink/20 text-ink font-mono text-[11px] uppercase tracking-[0.16em]"
                              >
                                <span>Live</span>
                                <ArrowUpRight
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                              </a>
                            )}

                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`GitHub repository for ${project.title}`}
                                className="inline-flex items-center justify-center w-11 h-11 rounded-[3px] border border-ink/20 text-muted"
                              >
                                <SocialPlatformIcon
                                  presetKey="github"
                                  className="w-4 h-4"
                                />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveMobileIdx(idx)}
                        aria-expanded={false}
                        className="w-full min-h-[68px] px-4 py-3 flex items-center justify-between gap-3 text-left active:bg-ink/[0.04] transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="font-mono text-xs text-accent tabular-nums shrink-0">
                            {indexStr}
                          </span>
                          <div className="min-w-0">
                            <p className="font-display font-semibold text-base text-ink truncate">
                              {project.title}
                            </p>
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted truncate">
                              {project.category}
                              {project.completionDate
                                ? ` · ${project.completionDate}`
                                : ""}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted shrink-0">
                          Expand
                        </span>
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        )}

        {/* 2. VISUAL DISCIPLINES DOORS: PHOTOGRAPHY & SHORT FILMS */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <Link
            href="/works/photography"
            onMouseEnter={() => prefetchRoute("/works/photography")}
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition(
                "/works/photography",
                (pc.folderLabel || "Photography").toUpperCase(),
                e.currentTarget.getBoundingClientRect()
              );
            }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[3px] border border-ink/12 bg-paper hover:border-accent/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-2">
              {photoCover ? (
                <Image
                  src={photoCover.url}
                  alt={pc.folderLabel || "Photography"}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 94vw, 46vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted">
                  <Camera className="w-6 h-6" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="p-5 sm:p-6 flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                  {String(galleryImages.length).padStart(2, "0")} Frames
                </p>
                <h3 className="mt-1 font-display font-bold text-xl sm:text-2xl text-ink group-hover:text-accent transition-colors">
                  {pc.folderLabel || "Photography"}
                </h3>
                {pc.folderTagline && (
                  <p className="mt-1 text-xs sm:text-sm text-muted truncate">
                    {pc.folderTagline}
                  </p>
                )}
              </div>
              <ArrowUpRight
                className="w-5 h-5 text-muted group-hover:text-accent transition-colors shrink-0"
                aria-hidden="true"
              />
            </div>
          </Link>

          <Link
            href="/works/films"
            onMouseEnter={() => prefetchRoute("/works/films")}
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition(
                "/works/films",
                (fc.folderLabel || "Short Films").toUpperCase(),
                e.currentTarget.getBoundingClientRect()
              );
            }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[3px] border border-ink/12 bg-paper hover:border-accent/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-2">
              {filmCover?.thumbnail ? (
                <Image
                  src={filmCover.thumbnail}
                  alt={fc.folderLabel || "Short Films"}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 94vw, 46vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted">
                  <Film className="w-6 h-6" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="p-5 sm:p-6 flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                  {String(shortFilms.length).padStart(2, "0")} Reels
                </p>
                <h3 className="mt-1 font-display font-bold text-xl sm:text-2xl text-ink group-hover:text-accent transition-colors">
                  {fc.folderLabel || "Short Films"}
                </h3>
                {fc.folderTagline && (
                  <p className="mt-1 text-xs sm:text-sm text-muted truncate">
                    {fc.folderTagline}
                  </p>
                )}
              </div>
              <ArrowUpRight
                className="w-5 h-5 text-muted group-hover:text-accent transition-colors shrink-0"
                aria-hidden="true"
              />
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
