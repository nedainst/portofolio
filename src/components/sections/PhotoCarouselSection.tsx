"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Expand,
  Film,
  LayoutGrid,
  Layers,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { DepthCarousel } from "../DepthCarousel";
import { ScrollExpand } from "../ScrollExpand";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { PhotoLightbox } from "../ui/PhotoLightbox";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { cn } from "@/lib/utils";

export interface CarouselPhoto {
  id: string;
  url: string;
  title: string;
  description: string | null;
  category: string;
  isCover?: boolean;
}

type ArchiveViewMode = "stage" | "sheet" | "deck";

/**
 * Editorial Light-Table & Contact Sheet Archive (#archive)
 * - Light-Table (default): widescreen gallery viewer with Fit/Fill framing,
 *   anti-back/forward swipe & wheel lock, and synced archival filmstrip
 * - Contact Sheet: clean darkroom print grid with metadata printed below each frame
 * - 3D Stack: interactive perspective carousel for tactile browsing
 * - Preserves optional Landscape 2 ScrollExpand backdrop configured in /studio
 */
export function PhotoCarouselSection({
  enabled,
  images,
  doodlesVisible,
  copy,
  enableFiltersAndLightbox = true,
}: {
  enabled: boolean;
  images: CarouselPhoto[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["archive"];
  showArchiveLink?: boolean;
  enableFiltersAndLightbox?: boolean;
}) {
  void doodlesVisible;
  const c = copy ?? DEFAULT_SECTION_COPY.archive;
  const { reducedMotion } = useAnimationConfig();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [viewMode, setViewMode] = useState<ArchiveViewMode>("stage");
  const [fitMode, setFitMode] = useState<"contain" | "cover">("contain");

  const stageRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const wheelLockRef = useRef(0);
  const swipeRef = useRef<{
    x: number;
    y: number;
    axis: "x" | "y" | null;
    moved: boolean;
  } | null>(null);
  const suppressStageClickRef = useRef(false);

  const categories = useMemo(() => {
    const set = new Set<string>();
    images.forEach((img) => {
      const cat = (img.category || "").trim();
      if (cat) set.add(cat);
    });
    return Array.from(set);
  }, [images]);

  const visibleImages = useMemo(() => {
    if (!selectedCategory) return images;
    return images.filter((img) => (img.category || "").trim() === selectedCategory);
  }, [images, selectedCategory]);

  const count = visibleImages.length;

  useEffect(() => {
    if (activeIdx >= count && count > 0) {
      setActiveIdx(0);
    }
  }, [activeIdx, count]);

  const selectFrame = useCallback(
    (nextIndex: number) => {
      if (count === 0) return;
      const wrapped = ((nextIndex % count) + count) % count;
      setDirection(wrapped >= activeIdx ? 1 : -1);
      setActiveIdx(wrapped);
    },
    [activeIdx, count]
  );

  const stepFrame = useCallback(
    (dir: 1 | -1) => {
      if (count <= 1) return;
      setDirection(dir);
      setActiveIdx((prev) => (prev + dir + count) % count);
    },
    [count]
  );

  // Smoothly center the active thumbnail inside the horizontal filmstrip without affecting vertical page scroll
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || viewMode !== "stage") return;
    const activeBtn = strip.querySelector<HTMLElement>(
      `[data-film-idx='${activeIdx}']`
    );
    if (!activeBtn) return;
    const targetLeft =
      activeBtn.offsetLeft - (strip.clientWidth - activeBtn.clientWidth) / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [activeIdx, viewMode, reducedMotion]);

  // Prevent browser Back/Forward page navigation when swiping horizontally on the Light-Table stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || viewMode !== "stage" || count <= 1) return;

    const handleNativeWheel = (e: WheelEvent) => {
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const isShiftWheel = e.shiftKey && Math.abs(e.deltaY) > 0;
      if (!isHorizontal && !isShiftWheel) return;

      e.preventDefault();
      e.stopPropagation();

      const delta = isHorizontal ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 16) return;

      const now = performance.now();
      if (now - wheelLockRef.current < 340) return;
      wheelLockRef.current = now;
      stepFrame(delta > 0 ? 1 : -1);
    };

    let startX = 0;
    let startY = 0;
    let lockedAxis: "x" | "y" | null = null;

    const handleTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      startX = t.clientX;
      startY = t.clientY;
      lockedAxis = null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;

      if (!lockedAxis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
        lockedAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      }

      if (lockedAxis === "x") {
        e.preventDefault();
      }
    };

    stage.addEventListener("wheel", handleNativeWheel, { passive: false });
    stage.addEventListener("touchstart", handleTouchStart, { passive: true });
    stage.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      stage.removeEventListener("wheel", handleNativeWheel);
      stage.removeEventListener("touchstart", handleTouchStart);
      stage.removeEventListener("touchmove", handleTouchMove);
    };
  }, [count, stepFrame, viewMode]);

  const depthItems = useMemo(
    () =>
      visibleImages.map((img, idx) => ({
        id: img.id,
        src: img.url,
        alt: img.title && img.title !== "Untitled" ? img.title : `Frame ${idx + 1}`,
        title: img.title && img.title !== "Untitled" ? img.title : "",
        subtitle: img.description || "",
      })),
    [visibleImages]
  );

  if (!enabled || c.enabled === false) return null;

  const backdropUrl = c.backdropImage?.trim() || "";
  const hasBackdrop = Boolean(backdropUrl);
  const activePhoto = visibleImages[activeIdx] ?? visibleImages[0] ?? null;
  const activeTitle =
    activePhoto?.title && activePhoto.title !== "Untitled"
      ? activePhoto.title
      : `Frame ${String(activeIdx + 1).padStart(2, "0")}`;
  const activeCat = (activePhoto?.category || "").trim();

  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    swipeRef.current = { x: e.clientX, y: e.clientY, axis: null, moved: false };
  };

  const onStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = swipeRef.current;
    if (!st) return;
    const dx = e.clientX - st.x;
    const dy = e.clientY - st.y;
    if (!st.axis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
      st.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
    }
    if (st.axis === "x" && Math.abs(dx) > 14) {
      st.moved = true;
    }
  };

  const onStagePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = swipeRef.current;
    swipeRef.current = null;
    if (!st || st.axis !== "x") return;

    const dx = e.clientX - st.x;
    if (st.moved) {
      suppressStageClickRef.current = true;
      window.setTimeout(() => {
        suppressStageClickRef.current = false;
      }, 150);
    }

    if (dx <= -42) stepFrame(1);
    else if (dx >= 42) stepFrame(-1);
  };

  const onStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepFrame(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepFrame(-1);
    }
  };

  const effectiveMode: ArchiveViewMode =
    reducedMotion && viewMode === "deck" ? "stage" : viewMode;

  const archiveSection = (
    <section
      id="archive"
      aria-label="Visual Archive"
      className="section-pad overflow-x-clip bg-transparent"
    >
      <div className="page-container">
        {/* Masthead & Mode Switcher */}
        <div className="mb-8 sm:mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="min-w-0 max-w-3xl">
            <h2 className="font-display font-bold tracking-[-0.03em] leading-[0.96] text-[clamp(2.1rem,5.2vw,4.35rem)] text-balance break-words">
              <MaskedTextReveal text={c.title} trigger="scroll" />
            </h2>
            {c.annotation && (
              <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
                {c.annotation}
              </p>
            )}
          </div>

          {count > 0 && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <span className="font-mono text-xs tracking-[0.16em] uppercase text-muted tabular-nums">
                {String(count).padStart(2, "0")} Frames
              </span>

              <div
                role="group"
                aria-label="Mode tampilan arsip"
                className="inline-flex items-center p-1 rounded-[5px] border border-ink/15 bg-paper"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("stage")}
                  aria-pressed={effectiveMode === "stage"}
                  className={cn(
                    "inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[3px] font-mono text-[11px] uppercase tracking-[0.12em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    effectiveMode === "stage"
                      ? "bg-ink text-canvas font-semibold"
                      : "text-muted hover:text-ink"
                  )}
                >
                  <Film className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light-Table</span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("sheet")}
                  aria-pressed={effectiveMode === "sheet"}
                  className={cn(
                    "inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[3px] font-mono text-[11px] uppercase tracking-[0.12em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    effectiveMode === "sheet"
                      ? "bg-ink text-canvas font-semibold"
                      : "text-muted hover:text-ink"
                  )}
                >
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sheet</span>
                </button>

                {!reducedMotion && (
                  <button
                    type="button"
                    onClick={() => setViewMode("deck")}
                    aria-pressed={effectiveMode === "deck"}
                    className={cn(
                      "inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[3px] font-mono text-[11px] uppercase tracking-[0.12em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                      effectiveMode === "deck"
                        ? "bg-ink text-canvas font-semibold"
                        : "text-muted hover:text-ink"
                    )}
                  >
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>3D Stack</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Category Filter Strip (automatically active when multiple categories exist) */}
        {enableFiltersAndLightbox && categories.length > 1 && (
          <div
            data-lenis-prevent
            className="mb-7 flex items-center gap-2 overflow-x-auto overscroll-x-contain pb-1 no-scrollbar"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedCategory(null);
                setActiveIdx(0);
              }}
              aria-pressed={selectedCategory === null}
              className={cn(
                "shrink-0 min-h-[40px] px-3.5 text-xs font-mono uppercase tracking-[0.14em] border rounded-[4px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                selectedCategory === null
                  ? "bg-ink text-canvas border-ink font-semibold"
                  : "bg-paper text-ink border-ink/15 hover:border-ink/40"
              )}
            >
              All ({images.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory((prev) => (prev === cat ? null : cat));
                  setActiveIdx(0);
                }}
                aria-pressed={selectedCategory === cat}
                className={cn(
                  "shrink-0 min-h-[40px] px-3.5 text-xs font-mono uppercase tracking-[0.14em] border rounded-[4px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  selectedCategory === cat
                    ? "bg-ink text-canvas border-ink font-semibold"
                    : "bg-paper text-ink border-ink/15 hover:border-ink/40"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Empty State */}
        {count === 0 ? (
          <div className="rounded-[6px] border border-dashed border-ink/20 bg-paper/90 p-10 sm:p-14 text-center max-w-2xl mx-auto">
            <Camera
              className="w-7 h-7 mx-auto text-muted mb-3"
              aria-hidden="true"
            />
            <p className="font-display font-semibold text-xl text-ink">
              {c.emptyTitle}
            </p>
            <p className="mt-2 text-sm text-muted leading-relaxed max-w-md mx-auto">
              {c.emptyBody}
            </p>
          </div>
        ) : effectiveMode === "sheet" ? (
          /* VIEW 2: ARCHIVAL CONTACT SHEET GRID */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {visibleImages.map((photo, idx) => {
              const label =
                photo.title && photo.title !== "Untitled"
                  ? photo.title
                  : `Frame ${String(idx + 1).padStart(2, "0")}`;
              const isCurrent = idx === activeIdx;
              return (
                <article
                  key={photo.id}
                  className={cn(
                    "group rounded-[5px] border bg-paper overflow-hidden transition-colors",
                    isCurrent
                      ? "border-accent"
                      : "border-ink/15 hover:border-ink/35"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx);
                      setLightboxIdx(idx);
                    }}
                    className="block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-canvas/60">
                      <Image
                        src={photo.url}
                        alt={label}
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 32vw, 24vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-[2px] bg-black/70 text-white font-mono text-[10px] tracking-[0.14em] tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-[3px] bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div className="p-3.5 border-t border-ink/10">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-display font-semibold text-sm text-ink truncate group-hover:text-accent transition-colors">
                          {label}
                        </p>
                        {photo.category &&
                          photo.category.toLowerCase() !== "archive" && (
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted shrink-0">
                              {photo.category}
                            </span>
                          )}
                      </div>
                      {photo.description && (
                        <p className="mt-1 text-xs text-muted line-clamp-2 leading-relaxed">
                          {photo.description}
                        </p>
                      )}
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        ) : effectiveMode === "deck" ? (
          /* VIEW 3: UPGRADED 3D STACK */
          <div className="space-y-6">
            <DepthCarousel
              items={depthItems}
              activeIndex={activeIdx}
              onActiveChange={(next) => {
                setDirection(next >= activeIdx ? 1 : -1);
                setActiveIdx(next);
              }}
              reducedMotion={reducedMotion}
              onCenterClick={(idx) => setLightboxIdx(idx)}
            />
          </div>
        ) : (
          /* VIEW 1 (DEFAULT): CINEMATIC LIGHT-TABLE + CONTACT-SHEET FILMSTRIP */
          <div className="space-y-5">
            <div
              className={cn(
                "rounded-[6px] border border-ink/15 overflow-hidden",
                hasBackdrop
                  ? "bg-paper/92 shadow-[0_24px_64px_-28px_rgba(0,0,0,0.45)]"
                  : "bg-paper"
              )}
            >
              {/* Top Instrument Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-ink/12 bg-canvas/45">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs tracking-[0.16em] text-ink font-semibold tabular-nums">
                    EXP {String(activeIdx + 1).padStart(2, "0")} /{" "}
                    {String(count).padStart(2, "0")}
                  </span>
                  {activeCat && activeCat.toLowerCase() !== "archive" && (
                    <span className="px-2 py-0.5 rounded-[3px] border border-ink/15 bg-paper font-mono text-[10px] uppercase tracking-[0.14em] text-muted truncate">
                      {activeCat}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setFitMode((m) => (m === "contain" ? "cover" : "contain"))
                    }
                    aria-label={
                      fitMode === "contain"
                        ? "Ubah ke tampilan Fill penuh"
                        : "Ubah ke tampilan Fit utuh"
                    }
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-[4px] border border-ink/15 bg-paper text-ink hover:border-ink/40 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {fitMode === "contain" ? (
                      <>
                        <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Fill</span>
                      </>
                    ) : (
                      <>
                        <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Fit</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setLightboxIdx(activeIdx)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-[4px] bg-ink text-canvas hover:bg-accent font-mono text-[11px] uppercase tracking-[0.12em] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Fullscreen</span>
                  </button>
                </div>
              </div>

              {/* Main Interactive Light-Table Viewport */}
              {activePhoto && (
                <div
                  ref={stageRef}
                  tabIndex={0}
                  role="region"
                  aria-roledescription="carousel"
                  aria-label="Light-Table Viewer"
                  onKeyDown={onStageKeyDown}
                  onPointerDown={onStagePointerDown}
                  onPointerMove={onStagePointerMove}
                  onPointerUp={onStagePointerEnd}
                  onPointerCancel={onStagePointerEnd}
                  style={{
                    touchAction: "pan-y",
                    overscrollBehaviorX: "contain",
                  }}
                  className="relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-[16/9] max-h-[68vh] bg-[#0b0a09] overflow-hidden select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activePhoto.id}
                      initial={
                        reducedMotion
                          ? false
                          : { opacity: 0, x: direction * 26 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: direction * -22 }
                      }
                      transition={{
                        duration: reducedMotion ? 0 : 0.3,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="relative w-full h-full"
                    >
                      {/* Ambient blurred mat behind Fit-mode photos so vertical shots stay gallery-mounted */}
                      {fitMode === "contain" && (
                        <Image
                          src={activePhoto.url}
                          alt=""
                          aria-hidden="true"
                          fill
                          sizes="60vw"
                          className="object-cover scale-110 blur-2xl opacity-30 pointer-events-none"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (suppressStageClickRef.current) return;
                          setLightboxIdx(activeIdx);
                        }}
                        aria-label={`Inspect ${activeTitle} fullscreen`}
                        className="relative z-10 block w-full h-full cursor-zoom-in focus:outline-none"
                      >
                        <Image
                          src={activePhoto.url}
                          alt={activeTitle}
                          fill
                          draggable={false}
                          sizes="(max-width: 640px) 96vw, (max-width: 1280px) 88vw, 1180px"
                          className={cn(
                            "pointer-events-none transition-all duration-300",
                            fitMode === "contain"
                              ? "object-contain p-3 sm:p-6"
                              : "object-cover"
                          )}
                        />
                      </button>
                    </motion.div>
                  </AnimatePresence>

                  {/* Desktop Floating Side Steppers */}
                  {count > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          stepFrame(-1);
                        }}
                        aria-label="Foto sebelumnya"
                        className="hidden sm:inline-flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-[4px] border border-white/20 bg-black/55 hover:bg-white hover:text-black text-white items-center justify-center active:scale-95 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          stepFrame(1);
                        }}
                        aria-label="Foto berikutnya"
                        className="hidden sm:inline-flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-[4px] border border-white/20 bg-black/55 hover:bg-white hover:text-black text-white items-center justify-center active:scale-95 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Bottom Caption & Tactile Controls Bar */}
              <div className="px-4 sm:px-6 py-4 border-t border-ink/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-display font-semibold text-base sm:text-lg text-ink truncate">
                    {activeTitle}
                  </p>
                  {activePhoto?.description ? (
                    <p className="mt-0.5 text-xs sm:text-sm text-muted leading-relaxed line-clamp-2">
                      {activePhoto.description}
                    </p>
                  ) : (
                    <p className="mt-0.5 font-mono text-[11px] text-muted">
                      Geser foto atau klik frame di bawah untuk berpindah
                    </p>
                  )}
                </div>

                {count > 1 && (
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => stepFrame(-1)}
                      aria-label="Foto sebelumnya"
                      className="w-11 h-11 inline-flex items-center justify-center rounded-[4px] border border-ink/20 bg-canvas/50 text-ink hover:bg-ink hover:text-canvas active:scale-95 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepFrame(1)}
                      aria-label="Foto berikutnya"
                      className="w-11 h-11 inline-flex items-center justify-center rounded-[4px] border border-ink/20 bg-canvas/50 text-ink hover:bg-ink hover:text-canvas active:scale-95 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Synced Archival Filmstrip Rail */}
            {count > 1 && (
              <div className="rounded-[5px] border border-ink/12 bg-paper/85 px-3 py-2.5">
                <div
                  ref={stripRef}
                  data-lenis-prevent
                  style={{ overscrollBehaviorX: "contain" }}
                  className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-0.5"
                >
                  {visibleImages.map((photo, idx) => {
                    const isCurrent = idx === activeIdx;
                    const label =
                      photo.title && photo.title !== "Untitled"
                        ? photo.title
                        : `Frame ${String(idx + 1).padStart(2, "0")}`;
                    return (
                      <button
                        key={`strip-${photo.id}`}
                        type="button"
                        data-film-idx={idx}
                        onClick={() => selectFrame(idx)}
                        aria-label={`Pilih ${label}`}
                        aria-pressed={isCurrent}
                        className={cn(
                          "group relative shrink-0 w-24 sm:w-28 rounded-[3px] overflow-hidden border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                          isCurrent
                            ? "border-accent opacity-100"
                            : "border-ink/15 opacity-55 hover:opacity-95"
                        )}
                      >
                        <div className="relative aspect-[4/3] w-full bg-canvas">
                          <Image
                            src={photo.url}
                            alt={label}
                            fill
                            sizes="120px"
                            className="object-cover"
                          />
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-[2px] bg-black/75 text-white font-mono text-[9px] leading-none tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>
                        {/* Bottom active accent bar */}
                        <span
                          aria-hidden="true"
                          className={cn(
                            "block h-[3px] w-full transition-colors",
                            isCurrent ? "bg-accent" : "bg-transparent"
                          )}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <PhotoLightbox
        images={visibleImages}
        index={lightboxIdx}
        onIndexChange={(next) => {
          setLightboxIdx(next);
          setActiveIdx(next);
        }}
        onClose={() => setLightboxIdx(null)}
      />
    </section>
  );

  if (!hasBackdrop) {
    return archiveSection;
  }

  return (
    <div id="documentation-landscape" className="overflow-x-clip">
      <ScrollExpand
        initialRadius={24}
        belowContent={archiveSection}
        overlay={
          c.backdropTitle || c.backdropSubtitle ? (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-black/75 via-black/25 to-transparent"
              />
              <div className="page-container relative z-10 py-10 sm:py-14 lg:py-16 text-white">
                <div className="max-w-3xl space-y-3">
                  {c.backdropTitle && (
                    <h2 className="font-display font-bold tracking-[-0.03em] leading-[0.96] text-[clamp(1.85rem,6.5vw,4.25rem)] text-balance">
                      <MaskedTextReveal
                        text={c.backdropTitle}
                        trigger="scroll"
                        stagger={0.05}
                      />
                    </h2>
                  )}
                  {c.backdropSubtitle && (
                    <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
                      {c.backdropSubtitle}
                    </p>
                  )}
                </div>
              </div>
            </>
          ) : undefined
        }
      >
        <Image
          src={backdropUrl}
          alt={c.backdropTitle || c.title || "Documentation landscape"}
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
      </ScrollExpand>
    </div>
  );
}
