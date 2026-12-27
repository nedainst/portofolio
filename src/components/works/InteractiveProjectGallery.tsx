"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SocialPlatformIcon } from "../ui/SocialBrandBadge";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface GalleryProjectItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  thumbnail: string | null;
  previewVideoUrl?: string | null;
  category: string;
  technologiesList: string[];
  projectUrl: string | null;
  githubUrl: string | null;
  completionDate: string | null;
  featured: boolean;
  accentColor: string | null;
}

export interface InteractiveProjectGalleryProps {
  projects: GalleryProjectItem[];
  onOpenProject: (project: GalleryProjectItem, originRect?: DOMRect) => void;
  onPrefetchProject?: (project: GalleryProjectItem) => void;
  emptyMessage?: string;
  className?: string;
}

function isDirectVideoUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(url.trim());
}

/**
 * Resilient Project Media Surface:
 * - Plays muted loop video on hover/active when a valid video URL exists
 * - Automatically falls back to static cover image or typographic plate on video error
 * - Smooth grayscale-to-color transition + subtle GPU pointer parallax
 */
function ProjectMediaSurface({
  project,
  isActive,
  isInactive,
  reducedMotion,
  parallaxRef,
}: {
  project: GalleryProjectItem;
  isActive: boolean;
  isInactive: boolean;
  reducedMotion: boolean;
  parallaxRef?: (el: HTMLDivElement | null) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);

  const explicitVideo = isDirectVideoUrl(project.previewVideoUrl)
    ? project.previewVideoUrl
    : isDirectVideoUrl(project.thumbnail)
      ? project.thumbnail
      : null;

  const staticPoster =
    project.thumbnail && !isDirectVideoUrl(project.thumbnail)
      ? project.thumbnail
      : null;

  const showVideo = Boolean(explicitVideo && !videoFailed);
  const accent = project.accentColor || "var(--accent-primary)";

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !showVideo) return;
    if (isActive && !reducedMotion) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isActive, showVideo, reducedMotion]);

  return (
    <div
      ref={parallaxRef}
      className={cn(
        "absolute inset-[-4%] will-change-transform transition-[transform,filter,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
        isActive
          ? "scale-[1.03] grayscale-0 brightness-100 opacity-100"
          : isInactive
            ? "scale-100 grayscale brightness-[0.46] opacity-85"
            : "scale-100 grayscale-[38%] brightness-[0.82] opacity-95"
      )}
    >
      {showVideo && explicitVideo ? (
        <video
          ref={videoRef}
          src={explicitVideo}
          poster={staticPoster || undefined}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onError={() => setVideoFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : staticPoster ? (
        <Image
          src={staticPoster}
          alt={project.title}
          fill
          sizes="(max-width: 768px) 94vw, (max-width: 1280px) 52vw, 48vw"
          className="object-cover"
        />
      ) : (
        <div
          style={{
            background: `radial-gradient(circle at 25% 25%, color-mix(in srgb, ${accent} 24%, #151515), #0a0a0a 78%)`,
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
 * Reusable Interactive Cinematic Horizontal Expanding Project Gallery
 * - Desktop & Tablet: continuous horizontal panels with smooth flex-grow expansion,
 *   grayscale-to-color focus contrast, masked title/metadata reveal, subtle pointer parallax,
 *   muted video hover preview with fallback, and smooth circular VIEW PROJECT cursor
 * - Keyboard isolation: separate hoveredIdx & focusedIdx + ArrowLeft/ArrowRight navigation
 * - Mobile: touch-friendly tap-to-expand exhibition + swipe left/right on active frame
 * - Coordinated GSAP ScrollTrigger entrance with full cleanup & prefers-reduced-motion support
 */
export function InteractiveProjectGallery({
  projects,
  onOpenProject,
  onPrefetchProject,
  emptyMessage = "No published projects yet. Add projects in /studio.",
  className,
}: InteractiveProjectGalleryProps) {
  const { gsapEnabled, reducedMotion } = useAnimationConfig();

  // Separate hover and keyboard focus so mouse leave never collapses keyboard focus
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [activeMobileIdx, setActiveMobileIdx] = useState<number>(0);
  const [cursorVisible, setCursorVisible] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const cursorElRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Array<HTMLElement | null>>([]);
  const parallaxRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });
  const cursorRafRef = useRef<number>(0);

  const mobileSwipeRef = useRef<{
    x: number;
    y: number;
    axis: "x" | "y" | null;
    moved: boolean;
  } | null>(null);
  const suppressMobileClickRef = useRef(false);

  const panelCount = projects.length;
  const activeIdx = focusedIdx ?? hoveredIdx;
  const safeMobileIdx =
    panelCount > 0 ? Math.min(activeMobileIdx, panelCount - 1) : 0;

  // Coordinated GSAP ScrollTrigger entrance for desktop/tablet exhibition stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !gsapEnabled || reducedMotion || panelCount === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage,
        { opacity: 0.72, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: stage,
            start: "top 86%",
            once: true,
          },
        }
      );
    }, stage);

    return () => ctx.revert();
  }, [gsapEnabled, reducedMotion, panelCount]);

  // Smooth 60fps lerp for circular VIEW PROJECT pointer indicator (zero React re-renders on move)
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

    const hideOnScrollOrBlur = () => setCursorVisible(false);
    window.addEventListener("scroll", hideOnScrollOrBlur, { passive: true });
    window.addEventListener("blur", hideOnScrollOrBlur);

    cursorRafRef.current = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("scroll", hideOnScrollOrBlur);
      window.removeEventListener("blur", hideOnScrollOrBlur);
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

  const handleOpen = useCallback(
    (project: GalleryProjectItem, rect?: DOMRect) => {
      setCursorVisible(false);
      onOpenProject(project, rect);
    },
    [onOpenProject]
  );

  const stepMobile = useCallback(
    (dir: 1 | -1) => {
      if (panelCount <= 1) return;
      setActiveMobileIdx((prev) => (prev + dir + panelCount) % panelCount);
    },
    [panelCount]
  );

  if (panelCount === 0) {
    return (
      <div className="py-14 border-y border-ink/12 text-sm text-muted">
        {emptyMessage}
      </div>
    );
  }

  const activeFlexGrow =
    panelCount <= 2 ? 2.1 : panelCount === 3 ? 2.6 : 3.4;
  const inactiveFlexGrow = panelCount <= 2 ? 0.85 : 0.72;

  return (
    <div className={cn("relative w-full", className)}>
      {/* =====================================================================
          DESKTOP & TABLET HORIZONTAL EXPANDING EXHIBITION
         ===================================================================== */}
      <div
        ref={stageRef}
        role="region"
        aria-label="Interactive Project Exhibition"
        onPointerMove={handleGalleryPointerMove}
        onPointerLeave={() => {
          setHoveredIdx(null);
          setCursorVisible(false);
        }}
        className="hidden md:flex relative w-full h-[500px] lg:h-[590px] xl:h-[640px] rounded-[3px] overflow-hidden border border-ink/15 bg-paper divide-x divide-ink/15 select-none"
      >
        {projects.map((project, idx) => {
          const isActive = activeIdx === idx;
          const isInactive = activeIdx !== null && activeIdx !== idx;
          const indexStr = String(idx + 1).padStart(2, "0");

          return (
            <article
              key={project.id}
              ref={(el) => {
                panelRefs.current[idx] = el;
              }}
              role="button"
              tabIndex={0}
              aria-label={`View project ${project.title}, ${project.category}${project.completionDate ? `, ${project.completionDate}` : ""}`}
              aria-expanded={isActive}
              onMouseEnter={() => {
                setHoveredIdx(idx);
                onPrefetchProject?.(project);
              }}
              onMouseLeave={() => resetPanelParallax(idx)}
              onFocus={() => {
                setFocusedIdx(idx);
                onPrefetchProject?.(project);
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  resetPanelParallax(idx);
                  setFocusedIdx((prev) => (prev === idx ? null : prev));
                }
              }}
              onPointerMove={(e) => handlePanelPointerMove(idx, e)}
              onClick={(e) =>
                handleOpen(project, e.currentTarget.getBoundingClientRect())
              }
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  const next = (idx + 1) % panelCount;
                  panelRefs.current[next]?.focus();
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  const prev = (idx - 1 + panelCount) % panelCount;
                  panelRefs.current[prev]?.focus();
                } else if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpen(project, e.currentTarget.getBoundingClientRect());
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
              <ProjectMediaSurface
                project={project}
                isActive={isActive}
                isInactive={isInactive}
                reducedMotion={reducedMotion}
                parallaxRef={(el) => {
                  parallaxRefs.current[idx] = el;
                }}
              />

              {/* Subtle cinematic readability scrim */}
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 transition-opacity duration-500",
                  isActive
                    ? "bg-gradient-to-t from-[#0A0A0A]/90 via-[#0A0A0A]/30 to-[#0A0A0A]/25 opacity-100"
                    : isInactive
                      ? "bg-[#0A0A0A]/58 opacity-100"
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
                    "font-mono text-[10px] uppercase tracking-[0.2em] text-[#F1F0EC]/80 truncate transition-all duration-500",
                    isActive
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 -translate-y-1 pointer-events-none"
                  )}
                >
                  {project.category}
                  {project.completionDate ? ` · ${project.completionDate}` : ""}
                </span>
              </div>

              {/* Resting / Inactive Minimal Label */}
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

              {/* Active Expanded Masked Title & Editorial Metadata */}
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
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[2px] border border-[#F1F0EC]/25 bg-black/50 text-[#F1F0EC] hover:border-[#A58B69] hover:text-[#A58B69] font-mono text-[10px] uppercase tracking-[0.18em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A58B69]"
                      >
                        <span>Live</span>
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Source repository for ${project.title}`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-[2px] border border-[#F1F0EC]/25 bg-black/50 text-[#F1F0EC] hover:border-[#A58B69] hover:text-[#A58B69] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A58B69]"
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

      {/* Custom Smooth Circular VIEW PROJECT Indicator (Desktop Mouse Only) */}
      {!reducedMotion && (
        <div
          ref={cursorElRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none hidden lg:flex fixed top-0 left-0 z-[70] w-[92px] h-[92px] rounded-full items-center justify-center text-center bg-[#F1F0EC] text-[#0A0A0A] border border-black/15 shadow-[0_18px_42px_-12px_rgba(0,0,0,0.55)] will-change-transform transition-[opacity,scale] duration-250 ease-out",
            cursorVisible ? "opacity-100 scale-100" : "opacity-0 scale-50"
          )}
        >
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] leading-tight px-2">
            View
            <br />
            Project
          </span>
        </div>
      )}

      {/* =====================================================================
          MOBILE TOUCH-FRIENDLY EXPANDING EXHIBITION (Tap + Swipe, Zero Overflow)
         ===================================================================== */}
      <div className="md:hidden space-y-3">
        {projects.map((project, idx) => {
          const isExpanded = safeMobileIdx === idx;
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
                  <div
                    onPointerDown={(e) => {
                      if (panelCount <= 1) return;
                      mobileSwipeRef.current = {
                        x: e.clientX,
                        y: e.clientY,
                        axis: null,
                        moved: false,
                      };
                    }}
                    onPointerMove={(e) => {
                      const st = mobileSwipeRef.current;
                      if (!st) return;
                      const dx = e.clientX - st.x;
                      const dy = e.clientY - st.y;
                      if (!st.axis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
                        st.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
                      }
                      if (st.axis === "x" && Math.abs(dx) > 16) {
                        st.moved = true;
                      }
                    }}
                    onPointerUp={(e) => {
                      const st = mobileSwipeRef.current;
                      mobileSwipeRef.current = null;
                      if (!st || st.axis !== "x") return;
                      const dx = e.clientX - st.x;
                      if (st.moved) {
                        suppressMobileClickRef.current = true;
                        window.setTimeout(() => {
                          suppressMobileClickRef.current = false;
                        }, 160);
                      }
                      if (dx <= -42) stepMobile(1);
                      else if (dx >= 42) stepMobile(-1);
                    }}
                    style={{
                      touchAction: "pan-y",
                      overscrollBehaviorX: "contain",
                    }}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        if (suppressMobileClickRef.current) return;
                        handleOpen(
                          project,
                          e.currentTarget.getBoundingClientRect()
                        );
                      }}
                      aria-label={`Open ${project.title} case study`}
                      className="relative block w-full aspect-[16/10] overflow-hidden bg-black text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                    >
                      <ProjectMediaSurface
                        project={project}
                        isActive
                        isInactive={false}
                        reducedMotion={reducedMotion}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                      />
                      <span className="absolute top-3 left-3 px-2 py-0.5 rounded-[2px] bg-black/70 text-[#A58B69] font-mono text-[10px] tracking-[0.2em]">
                        {indexStr} · {project.category}
                      </span>
                    </button>
                  </div>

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
                        {project.technologiesList.slice(0, 5).map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={(e) =>
                            handleOpen(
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

                      {panelCount > 1 && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => stepMobile(-1)}
                            aria-label="Previous project"
                            className="w-10 h-10 inline-flex items-center justify-center rounded-[3px] border border-ink/15 text-ink active:scale-95"
                          >
                            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => stepMobile(1)}
                            aria-label="Next project"
                            className="w-10 h-10 inline-flex items-center justify-center rounded-[3px] border border-ink/15 text-ink active:scale-95"
                          >
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveMobileIdx(idx)}
                  aria-expanded={false}
                  className="w-full min-h-[68px] px-4 py-3 flex items-center justify-between gap-3 text-left active:bg-ink/[0.04] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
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
    </div>
  );
}
