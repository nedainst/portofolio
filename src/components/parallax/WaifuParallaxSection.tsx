"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ImageIcon, Maximize2 } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { PhotoLightbox, type LightboxPhotoItem } from "../ui/PhotoLightbox";
import type { ParallaxPhotoAsset } from "./ParallaxVisuals";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { cn } from "@/lib/utils";

interface WaifuParallaxSectionProps {
  enabled?: boolean;
  images: ParallaxPhotoAsset[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["waifu"];
  hasLandscapeBackdrop?: boolean;
}

function getRealTitle(title?: string | null): string | null {
  const clean = (title || "").trim();
  if (!clean || clean.toLowerCase() === "untitled") return null;
  return clean;
}

function isGifUrl(url: string): boolean {
  return /\.gif(\?|$)/i.test(url);
}

/**
 * Compute shortest circular signed offset from activeIdx -> idx
 * e.g. for 5 items with activeIdx = 0:
 *   idx 0 =>  0 (front active)
 *   idx 1 =>  1 (peeking right)
 *   idx 4 => -1 (peeking left)
 *   idx 2 =>  2 (deep back right)
 *   idx 3 => -2 (deep back left)
 */
function getRelativeOffset(idx: number, activeIdx: number, count: number): number {
  let diff = idx - activeIdx;
  if (diff > count / 2) diff -= count;
  if (diff < -count / 2) diff += count;
  return diff;
}

/**
 * Interactive Tactile Photo Deck & Uncropped Shrine Stage (#waifu):
 * - Designed for mixed-aspect-ratio fanart, widescreen artwork, and animated GIFs
 * - Active print renders 100% uncropped (object-contain) with zero text overlaid on artwork
 * - Supports pointer drag (desktop) & horizontal touch swipe (mobile) with pan-y scroll safety
 * - Peeking fanned stack cards behind the active print can be clicked to jump directly
 * - Works cleanly for any number of uploaded items (zero orphan grid voids)
 */
export function WaifuParallaxSection({
  enabled = true,
  images,
  doodlesVisible,
  copy,
  hasLandscapeBackdrop = false,
}: WaifuParallaxSectionProps) {
  void doodlesVisible;
  void hasLandscapeBackdrop;

  const c = copy ?? DEFAULT_SECTION_COPY.waifu;
  const { reducedMotion } = useAnimationConfig();

  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    lockedAxis: "x" | "y" | null;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    lockedAxis: null,
  });

  const count = images.length;
  const safeActiveIdx = count > 0 ? ((activeIdx % count) + count) % count : 0;
  const activePhoto = images[safeActiveIdx] ?? null;

  const sectionTitle = (c.title || "Favorite Characters").trim();
  const sharedNote = (c.spotlightBody || "").trim();
  const sectionSubtitle = (c.subtitle || "").trim();

  const lightboxImages: LightboxPhotoItem[] = useMemo(
    () =>
      images.map((photo, idx) => {
        const customTitle = getRealTitle(photo.title);
        const serial = `${String(idx + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
        return {
          id: photo.id,
          url: photo.url,
          title: customTitle || `${sectionTitle} (${serial})`,
          description: (photo.description || sharedNote || "").trim() || null,
          category: photo.category,
        };
      }),
    [images, count, sectionTitle, sharedNote]
  );

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIdx((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIdx((prev) => (prev + 1) % count);
  }, [count]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (count <= 1) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lockedAxis: null,
      };
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore capture failures
      }
    },
    [count]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const state = dragRef.current;
      if (state.pointerId !== e.pointerId) return;

      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;

      if (!state.lockedAxis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        state.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      }

      if (state.lockedAxis === "y") return;
      setDragX(Math.max(-220, Math.min(220, dx)));
    },
    []
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const state = dragRef.current;
      if (state.pointerId !== e.pointerId) return;

      const dx = e.clientX - state.startX;
      const wasHorizontal = state.lockedAxis === "x";

      dragRef.current = {
        pointerId: null,
        startX: 0,
        startY: 0,
        lockedAxis: null,
      };
      setIsDragging(false);
      setDragX(0);

      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }

      if (wasHorizontal && Math.abs(dx) > 54) {
        if (dx < 0) goNext();
        else goPrev();
      }
    },
    [goNext, goPrev]
  );

  const handleSectionKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (lightboxIdx !== null || count <= 1) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    },
    [lightboxIdx, count, goNext, goPrev]
  );

  if (!enabled || !c.enabled) return null;

  const activeCustomTitle = activePhoto ? getRealTitle(activePhoto.title) : null;
  const activeNote =
    (activePhoto?.description || "").trim() || sharedNote || "";
  const showDistinctSubtitle =
    Boolean(sectionSubtitle) &&
    sectionSubtitle.toLowerCase() !== activeNote.toLowerCase();
  const serialText = `${String(safeActiveIdx + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
  const progressPct = count > 0 ? ((safeActiveIdx + 1) / count) * 100 : 0;

  return (
    <section
      id="waifu"
      aria-label={sectionTitle}
      tabIndex={-1}
      onKeyDown={handleSectionKeyDown}
      className="relative z-10 py-16 sm:py-24 overflow-x-clip outline-none"
    >
      {/* Ambient Color Aura Matched to Active Print */}
      {activePhoto && (
        <div
          aria-hidden="true"
          style={{ contain: "paint" }}
          className="pointer-events-none absolute inset-0 overflow-hidden z-0"
        >
          <Image
            key={`aura-${activePhoto.id}`}
            src={activePhoto.url}
            alt=""
            fill
            sizes="50vw"
            unoptimized={isGifUrl(activePhoto.url)}
            className="object-cover scale-115 blur-3xl opacity-[0.22] saturate-150 transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#030712] via-[#030712]/65 to-[#030712]" />
        </div>
      )}

      <div className="page-container relative z-10">
        {count === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.03] p-10 sm:p-14 text-center max-w-xl mx-auto space-y-3">
            <ImageIcon
              className="w-8 h-8 mx-auto text-zinc-400"
              aria-hidden="true"
            />
            <h2 className="font-display font-bold text-2xl text-white">
              {sectionTitle}
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Upload koleksi foto favoritmu lewat{" "}
              <strong className="text-white">/studio -&gt; Waifu Showcase</strong>.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* ===============================================================
                LEFT COLUMN: SHRINE HEADER, NOTE & INTERACTIVE THUMBNAIL RAIL
               =============================================================== */}
            <div className="lg:col-span-5 flex flex-col gap-6 order-2 lg:order-1">
              {/* Index Counter & Thin Progress Hairline */}
              <div className="flex items-center gap-3.5 max-w-xs">
                <span className="font-mono text-xs tracking-[0.18em] text-[#60a5fa] tabular-nums shrink-0">
                  {serialText}
                </span>
                <div className="h-[2px] flex-1 rounded-full bg-white/10 overflow-hidden">
                  <div
                    style={{ width: `${progressPct}%` }}
                    className="h-full bg-[#2c67ed] rounded-full transition-[width] duration-500 ease-out"
                  />
                </div>
              </div>

              {/* Clean Display Heading + Single Authentic Note */}
              <div className="space-y-3">
                <h2 className="font-display font-bold tracking-[-0.035em] leading-[1.03] text-[clamp(2.2rem,5vw,3.8rem)] text-white">
                  {sectionTitle}
                </h2>

                {activeCustomTitle && (
                  <p className="text-sm font-semibold text-zinc-200 tracking-wide">
                    {activeCustomTitle}
                  </p>
                )}

                {activeNote && (
                  <p className="font-editorial italic text-2xl sm:text-[1.7rem] leading-snug text-zinc-300">
                    &ldquo;{activeNote}&rdquo;
                  </p>
                )}

                {showDistinctSubtitle && (
                  <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
                    {sectionSubtitle}
                  </p>
                )}
              </div>

              {/* Interactive Thumbnail Selector (Works for Any Item Count) */}
              {count > 1 && (
                <div
                  role="tablist"
                  aria-label="Select gallery print"
                  className="flex flex-wrap items-center gap-2.5 pt-1"
                >
                  {images.map((photo, idx) => {
                    const isCurrent = idx === safeActiveIdx;
                    const label =
                      getRealTitle(photo.title) ||
                      `Photo ${String(idx + 1).padStart(2, "0")}`;
                    return (
                      <button
                        key={`thumb-${photo.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        aria-label={`View ${label}`}
                        onClick={() => setActiveIdx(idx)}
                        className={cn(
                          "relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                          isCurrent
                            ? "ring-2 ring-[#2c67ed] ring-offset-2 ring-offset-[#030712] scale-[1.05] opacity-100 shadow-[0_10px_28px_-6px_rgba(44,103,237,0.65)]"
                            : "border border-white/12 opacity-55 hover:opacity-95 hover:border-white/30"
                        )}
                      >
                        <Image
                          src={photo.url}
                          alt={label}
                          fill
                          sizes="64px"
                          unoptimized={isGifUrl(photo.url)}
                          className="object-cover object-top bg-[#090e1a]"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Navigation & Fullscreen Controls (Zero Nested Buttons) */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {count > 1 && (
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous photo"
                      className="w-11 h-11 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/12 text-white inline-flex items-center justify-center active:scale-95 transition-all"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next photo"
                      className="w-11 h-11 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/12 text-white inline-flex items-center justify-center active:scale-95 transition-all"
                    >
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setLightboxIdx(safeActiveIdx)}
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-semibold brand-blue-glow active:scale-[0.98] transition-all"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Inspect Fullscreen</span>
                </button>
              </div>

              {count > 1 && (
                <p className="text-xs text-zinc-500">
                  <span className="hidden sm:inline">
                    Drag the active frame, click stacked cards, or use arrow keys
                  </span>
                  <span className="sm:hidden">
                    Swipe frame left or right, or tap thumbnails above
                  </span>
                </p>
              )}
            </div>

            {/* ===============================================================
                RIGHT COLUMN: INTERACTIVE 3D TACTILE PHOTO DECK (100% UNCROPPED)
               =============================================================== */}
            <div className="lg:col-span-7 order-1 lg:order-2">
              <div
                style={{ perspective: "1300px" }}
                className="relative w-full h-[380px] sm:h-[470px] lg:h-[530px] flex items-center justify-center select-none"
              >
                {images.map((photo, idx) => {
                  const offset = getRelativeOffset(idx, safeActiveIdx, count);
                  const isFront = offset === 0;
                  const isRightPeek = offset === 1;
                  const isLeftPeek = offset === -1;
                  const isDeepRight = offset === 2;
                  const isDeepLeft = offset === -2;
                  const isVisible =
                    isFront || isRightPeek || isLeftPeek || isDeepRight || isDeepLeft;

                  if (!isVisible) return null;

                  // Deterministic fanned deck positioning (zero random jitter)
                  let transform = "translate3d(0px, 0px, 0px) scale(1) rotateZ(0deg)";
                  let zIndex = 10;
                  let opacity = 1;

                  if (isFront) {
                    const rot = reducedMotion ? 0 : dragX * 0.04;
                    transform = `translate3d(${dragX}px, ${Math.abs(dragX) * 0.04}px, 0px) scale(1) rotateZ(${rot.toFixed(2)}deg)`;
                    zIndex = 30;
                    opacity = 1;
                  } else if (isRightPeek) {
                    transform =
                      "translate3d(12%, 10px, -60px) scale(0.9) rotateZ(5.5deg)";
                    zIndex = 20;
                    opacity = 0.72;
                  } else if (isLeftPeek) {
                    transform =
                      "translate3d(-12%, 12px, -60px) scale(0.89) rotateZ(-5.5deg)";
                    zIndex = 18;
                    opacity = 0.65;
                  } else if (isDeepRight) {
                    transform =
                      "translate3d(20%, 22px, -120px) scale(0.82) rotateZ(10deg)";
                    zIndex = 12;
                    opacity = 0.32;
                  } else if (isDeepLeft) {
                    transform =
                      "translate3d(-20%, 22px, -120px) scale(0.82) rotateZ(-10deg)";
                    zIndex = 10;
                    opacity = 0.32;
                  }

                  const cardLabel =
                    getRealTitle(photo.title) ||
                    `${sectionTitle} ${String(idx + 1).padStart(2, "0")}`;

                  return (
                    <div
                      key={`deck-${photo.id}`}
                      onPointerDown={isFront ? handlePointerDown : undefined}
                      onPointerMove={isFront ? handlePointerMove : undefined}
                      onPointerUp={isFront ? finishDrag : undefined}
                      onPointerCancel={isFront ? finishDrag : undefined}
                      onClick={!isFront ? () => setActiveIdx(idx) : undefined}
                      onDoubleClick={
                        isFront ? () => setLightboxIdx(idx) : undefined
                      }
                      role={!isFront ? "button" : undefined}
                      tabIndex={!isFront ? 0 : undefined}
                      aria-label={!isFront ? `Bring ${cardLabel} to front` : undefined}
                      onKeyDown={
                        !isFront
                          ? (e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setActiveIdx(idx);
                              }
                            }
                          : undefined
                      }
                      style={{
                        transform,
                        zIndex,
                        opacity,
                        touchAction: isFront ? "pan-y" : "auto",
                        transition:
                          isFront && isDragging
                            ? "none"
                            : reducedMotion
                              ? "opacity 180ms ease"
                              : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease",
                      }}
                      className={cn(
                        "absolute w-[84%] sm:w-[78%] lg:w-[82%] max-w-[540px] h-[340px] sm:h-[430px] lg:h-[480px] rounded-[26px] p-2.5 sm:p-3.5 will-change-transform",
                        isFront
                          ? "bg-[#0c1222]/95 border border-white/18 shadow-[0_36px_90px_-24px_rgba(0,0,0,0.95)] cursor-grab active:cursor-grabbing"
                          : "bg-[#090e1c]/90 border border-white/10 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] cursor-pointer hover:border-white/25"
                      )}
                    >
                      {/* Clean Gallery Mat: Uncropped Artwork with Zero Text Collision */}
                      <div className="relative w-full h-full rounded-[18px] overflow-hidden bg-[#060912]">
                        {/* Subtle Ambient Fill Behind Uncropped Portrait/Landscape Prints */}
                        <Image
                          src={photo.url}
                          alt=""
                          aria-hidden="true"
                          fill
                          sizes="(max-width: 640px) 84vw, 540px"
                          unoptimized={isGifUrl(photo.url)}
                          className="pointer-events-none object-cover scale-110 blur-2xl opacity-30 saturate-125"
                        />

                        {/* Primary Crisp 100% Uncropped Image / Animated GIF */}
                        <Image
                          src={photo.url}
                          alt={cardLabel}
                          fill
                          loading={idx < 3 ? "eager" : "lazy"}
                          sizes="(max-width: 640px) 84vw, 540px"
                          unoptimized={isGifUrl(photo.url)}
                          draggable={false}
                          className="relative z-10 object-contain p-1.5 sm:p-2.5 drop-shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      <PhotoLightbox
        images={lightboxImages}
        index={lightboxIdx}
        onIndexChange={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
      />
    </section>
  );
}
