"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, Camera } from "lucide-react";
import { PhotoLightbox } from "../ui/PhotoLightbox";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import {
  MAX_PINNED_SCATTERED_ITEMS,
  getDesktopMemorySlot,
  getMobileMemorySlot,
  resolveCompanionMemoryIndex,
  resolveFeaturedMemoryIndex,
} from "@/lib/memory-archive-layout";
import { useMemoryArchiveScroll } from "./useMemoryArchiveScroll";
import { cn } from "@/lib/utils";

export interface ArchivePhotoItem {
  id: string;
  url: string;
  title: string;
  description: string | null;
  category: string;
  isCover?: boolean;
}

export interface GallerySectionProps {
  id?: string;
  images: ArchivePhotoItem[];
  title?: string;
  description?: string;
  emptyTitle?: string;
  emptyBody?: string;
  hasBackdrop?: boolean;
}

function getPhotoTitle(photo: ArchivePhotoItem, index: number): string {
  const clean = (photo.title || "").trim();
  if (clean && clean.toLowerCase() !== "untitled") return clean;
  return `Memory ${String(index + 1).padStart(2, "0")}`;
}

/**
 * Reusable Cinematic Memory Archive (v3.0: Experimental Cinematic)
 * - 6-Scene coordinated GSAP ScrollTrigger sequence (0-100%, 100% reversible)
 * - Analog film atmosphere: Deep Black #090909, Charcoal #171717, Warm White #E8E5DF,
 *   Muted Gray #85827C, Soft Amber #A58B69 (with matched Light Mode editorial hierarchy)
 * - Subtle film grain, soft vignette, clip-path reveals, selective cross-dissolve,
 *   immersive featured focus, and contact-sheet closing return
 * - Independent Portal PhotoLightbox + prefers-reduced-motion + mobile flow
 */
export function GallerySection({
  id = "archive",
  images,
  title,
  description,
  emptyTitle = "Archive Reel Ready",
  emptyBody = "Upload your photographs in /studio -> Gallery Manager to assemble the cinematic memory sequence.",
  hasBackdrop = false,
}: GallerySectionProps) {
  const { gsapEnabled, reducedMotion, intensity } = useAnimationConfig();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const rootRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const openingRef = useRef<HTMLDivElement>(null);
  const openingTitleRef = useRef<HTMLHeadingElement>(null);
  const openingTeaserRef = useRef<HTMLDivElement>(null);
  const focusDimRef = useRef<HTMLDivElement>(null);
  const featuredRef = useRef<HTMLDivElement>(null);
  const featuredFrameRef = useRef<HTMLDivElement>(null);
  const transitionRef = useRef<HTMLDivElement>(null);
  const transitionFrameRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const sceneLabelRef = useRef<HTMLSpanElement>(null);
  const timecodeRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cardFrameRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mobileCardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const count = images.length;

  const featuredGlobalIndex = useMemo(
    () => resolveFeaturedMemoryIndex(images),
    [images]
  );

  const companionGlobalIndex = useMemo(
    () => resolveCompanionMemoryIndex(count, featuredGlobalIndex),
    [count, featuredGlobalIndex]
  );

  // Select up to MAX_PINNED_SCATTERED_ITEMS for the pinned stage while ensuring the featured photo is always present
  const { pinnedEntries, featuredLocalIndex } = useMemo(() => {
    const allEntries = images.map((photo, globalIndex) => ({
      photo,
      globalIndex,
    }));

    if (allEntries.length <= MAX_PINNED_SCATTERED_ITEMS) {
      return {
        pinnedEntries: allEntries,
        featuredLocalIndex: featuredGlobalIndex,
      };
    }

    const base = allEntries.slice(0, MAX_PINNED_SCATTERED_ITEMS);
    let localFeatured = base.findIndex(
      (entry) => entry.globalIndex === featuredGlobalIndex
    );

    if (localFeatured === -1 && featuredGlobalIndex >= 0) {
      base[base.length - 1] = allEntries[featuredGlobalIndex];
      localFeatured = base.length - 1;
    }

    return {
      pinnedEntries: base,
      featuredLocalIndex: localFeatured,
    };
  }, [images, featuredGlobalIndex]);

  const scrollRefs = useMemo(
    () => ({
      rootRef,
      pinStageRef,
      openingRef,
      openingTitleRef,
      openingTeaserRef,
      focusDimRef,
      featuredRef,
      featuredFrameRef,
      transitionRef,
      transitionFrameRef,
      closingRef,
      progressFillRef,
      sceneLabelRef,
      timecodeRef,
      cardRefs,
      cardFrameRefs,
      mobileCardRefs,
    }),
    []
  );

  const animateScroll = gsapEnabled && !reducedMotion && count > 0;

  useMemoryArchiveScroll({
    enabled: count > 0,
    itemCount: pinnedEntries.length,
    featuredLocalIndex,
    gsapEnabled,
    reducedMotion,
    intensity,
    refs: scrollRefs,
  });

  const resolvedTitle = useMemo(() => {
    const clean = (title || "").trim();
    if (!clean || clean === "Contact Sheet & Frames.") {
      return "The moments I keep.";
    }
    return clean;
  }, [title]);

  const resolvedDescription = useMemo(() => {
    const clean = (description || "").trim();
    if (!clean || clean === "swipe or pick frame") {
      return "Personal frames, quiet light, and fragments assembled like a slow reel.";
    }
    return clean;
  }, [description]);

  const openingPhoto = images[0] ?? null;
  const featuredPhoto =
    featuredGlobalIndex >= 0 ? images[featuredGlobalIndex] : null;
  const companionPhoto =
    companionGlobalIndex >= 0 ? images[companionGlobalIndex] : null;

  const openingPhotoTitle = openingPhoto ? getPhotoTitle(openingPhoto, 0) : "";
  const featuredTitle = featuredPhoto
    ? getPhotoTitle(featuredPhoto, featuredGlobalIndex)
    : "";
  const companionTitle = companionPhoto
    ? getPhotoTitle(companionPhoto, companionGlobalIndex)
    : "";

  const frameCountLabel = `${String(count).padStart(2, "0")} ${
    count === 1 ? "FRAME" : "FRAMES"
  }`;

  const contactSheetPreview = images.slice(0, 12);

  // Empty State
  if (count === 0) {
    return (
      <section
        id={id}
        ref={rootRef}
        aria-label="Memory Archive"
        className={cn(
          "cinema-archive relative overflow-x-clip section-pad",
          hasBackdrop && "cinema-archive-backdrop"
        )}
      >
        <div
          aria-hidden="true"
          className="cinema-grain pointer-events-none absolute inset-0 z-10"
        />
        <div
          aria-hidden="true"
          className="cinema-vignette pointer-events-none absolute inset-0 z-10"
        />
        <div className="page-container relative z-20 py-14 sm:py-24">
          <p
            style={{ color: "var(--cinema-amber)" }}
            className="font-mono text-[11px] tracking-[0.26em] uppercase"
          >
            REEL 01 · 00 FRAMES
          </p>
          <h2 className="mt-4 font-display font-bold tracking-[-0.045em] leading-[0.92] text-[clamp(2.6rem,7vw,5.75rem)] text-balance max-w-4xl">
            {resolvedTitle}
          </h2>
          <p
            style={{ color: "var(--cinema-muted)" }}
            className="mt-5 text-base sm:text-lg max-w-xl leading-relaxed"
          >
            {resolvedDescription}
          </p>

          <div
            style={{
              backgroundColor: "var(--cinema-surface)",
              borderColor: "var(--cinema-border)",
            }}
            className="mt-14 max-w-xl border border-dashed rounded-[2px] p-10"
          >
            <Camera
              style={{ color: "var(--cinema-amber)" }}
              className="w-6 h-6 mb-4"
              aria-hidden="true"
            />
            <p className="font-display font-semibold text-xl">{emptyTitle}</p>
            <p
              style={{ color: "var(--cinema-muted)" }}
              className="mt-2 text-sm leading-relaxed"
            >
              {emptyBody}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={id}
      ref={rootRef}
      aria-label="Memory Archive"
      className={cn(
        "cinema-archive relative overflow-x-clip",
        hasBackdrop && "cinema-archive-backdrop"
      )}
    >
      {/* Top & bottom soft seam blend with neighboring portfolio sections */}
      <div
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(to bottom, var(--bg-canvas), transparent)",
        }}
        className="pointer-events-none absolute inset-x-0 top-0 h-16 z-40"
      />
      <div
        aria-hidden="true"
        style={{
          background: "linear-gradient(to top, var(--bg-canvas), transparent)",
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 z-40"
      />

      {/* =====================================================================
          DESKTOP & TABLET PINNED 6-SCENE CINEMATIC SEQUENCE
         ===================================================================== */}
      {animateScroll ? (
        <div
          ref={pinStageRef}
          className="hidden md:block relative h-[100svh] w-full overflow-hidden"
        >
          {/* Subtle Film Grain & Vignette Overlays */}
          <div
            aria-hidden="true"
            className="cinema-grain pointer-events-none absolute inset-0 z-[50]"
          />
          <div
            aria-hidden="true"
            className="cinema-vignette pointer-events-none absolute inset-0 z-[45]"
          />

          {/* Minimal Analog Film HUD (direct DOM refs = 0 React re-renders on scroll) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-20 z-[48] px-6 lg:px-12"
          >
            <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-6">
              <span
                ref={sceneLabelRef}
                style={{ color: "var(--cinema-muted)" }}
                className="font-mono text-[10px] tracking-[0.24em] uppercase"
              >
                SCENE 01 / THE OPENING
              </span>

              <div className="flex items-center gap-4">
                <div
                  style={{ backgroundColor: "var(--cinema-border)" }}
                  className="w-24 lg:w-36 h-[1.5px] overflow-hidden"
                >
                  <div
                    ref={progressFillRef}
                    style={{
                      transform: "scaleX(0)",
                      backgroundColor: "var(--cinema-amber)",
                    }}
                    className="h-full w-full origin-left will-change-transform"
                  />
                </div>
                <span
                  ref={timecodeRef}
                  style={{ color: "var(--cinema-amber)" }}
                  className="font-mono text-[10px] tracking-[0.22em] tabular-nums"
                >
                  000%
                </span>
                <span
                  style={{ color: "var(--cinema-muted)" }}
                  className="font-mono text-[10px] tracking-[0.22em] uppercase tabular-nums"
                >
                  {frameCountLabel}
                </span>
              </div>
            </div>
          </div>

          {/* -------------------------------------------------------------------
              SCENE 01 (0-15%): THE OPENING
              Oversized title reveal + metadata + first image partially visible
             ------------------------------------------------------------------- */}
          {openingPhoto && (
            <div
              ref={openingTeaserRef}
              className="absolute right-[-4vw] bottom-[-4vh] w-[42vw] max-w-[580px] aspect-[4/5] z-10 will-change-transform"
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                aria-label={`Inspect opening frame ${openingPhotoTitle}`}
                className="group relative block w-full h-full overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
              >
                <Image
                  src={openingPhoto.url}
                  alt={openingPhotoTitle}
                  fill
                  sizes="44vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                {/* Soft edge fade so first photograph feels partially emerged in shadow */}
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      "linear-gradient(125deg, var(--cinema-bg) 8%, transparent 58%)",
                  }}
                  className="pointer-events-none absolute inset-0"
                />
              </button>
            </div>
          )}

          <div
            ref={openingRef}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-center px-8 lg:px-16 will-change-transform"
          >
            <div className="max-w-[1440px] w-full mx-auto">
              <p
                style={{ color: "var(--cinema-amber)" }}
                className="font-mono text-[11px] tracking-[0.28em] uppercase"
              >
                MEMORY ARCHIVE · REEL 01 · {frameCountLabel}
              </p>
              <h2
                ref={openingTitleRef}
                className="mt-5 font-display font-bold tracking-[-0.045em] leading-[0.9] text-[clamp(3.25rem,8vw,7.25rem)] max-w-4xl text-balance will-change-transform"
              >
                {resolvedTitle}
              </h2>
              <p
                style={{ color: "var(--cinema-muted)" }}
                className="mt-6 text-base lg:text-lg max-w-md leading-relaxed"
              >
                {resolvedDescription}
              </p>
              <div
                style={{ color: "var(--cinema-muted)" }}
                className="mt-12 inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.26em] uppercase"
              >
                <ArrowDown
                  style={{ color: "var(--cinema-amber)" }}
                  className="w-3.5 h-3.5"
                  aria-hidden="true"
                />
                <span>Scroll to begin sequence</span>
              </div>
            </div>
          </div>

          {/* -------------------------------------------------------------------
              SCENE 02 & 03 (15-55%): MEMORIES FLOATING & CAMERA PUSH-IN
              Deterministic layered photographs with clip-path masked reveals
             ------------------------------------------------------------------- */}
          <div className="absolute inset-0 z-[25]">
            {pinnedEntries.map(({ photo, globalIndex }, localIdx) => {
              const slot = getDesktopMemorySlot(localIdx);
              const label = getPhotoTitle(photo, globalIndex);
              const code = `${String(globalIndex + 1).padStart(2, "0")}A`;

              return (
                <div
                  key={photo.id}
                  ref={(el) => {
                    cardRefs.current[localIdx] = el;
                  }}
                  style={{
                    left: `${slot.x}%`,
                    top: `${slot.y}%`,
                    width: slot.width,
                    zIndex: slot.zIndex,
                  }}
                  className="absolute will-change-transform"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(globalIndex)}
                    aria-label={`Inspect ${label} fullscreen`}
                    className="group block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                  >
                    <div
                      ref={(el) => {
                        cardFrameRefs.current[localIdx] = el;
                      }}
                      style={{
                        backgroundColor: "var(--cinema-surface)",
                        borderColor: "var(--cinema-border)",
                      }}
                      className={cn(
                        "relative w-full overflow-hidden rounded-[2px] border shadow-[0_28px_64px_-28px_rgba(0,0,0,0.68)] will-change-[clip-path]",
                        slot.aspectClass
                      )}
                    >
                      <Image
                        src={photo.url}
                        alt={label}
                        fill
                        loading={localIdx < 3 ? "eager" : "lazy"}
                        sizes="(max-width: 1024px) 32vw, 24vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                      />
                    </div>

                    <div className="mt-2 flex items-baseline justify-between gap-2 px-0.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-300">
                      <span
                        style={{ color: "var(--cinema-amber)" }}
                        className="font-mono text-[10px] tracking-[0.2em] shrink-0"
                      >
                        {code}
                      </span>
                      <span className="font-display text-xs font-medium truncate">
                        {label}
                      </span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Subtle Background Dimming Scrim for Scene 04 Memory in Focus */}
          <div
            ref={focusDimRef}
            aria-hidden="true"
            style={{ backgroundColor: "var(--cinema-dim)" }}
            className="pointer-events-none absolute inset-0 z-30 will-change-opacity"
          />

          {/* -------------------------------------------------------------------
              SCENE 04 (55-75%): MEMORY IN FOCUS
              Immersive featured viewport presentation with analog metadata
             ------------------------------------------------------------------- */}
          {featuredPhoto && (
            <div
              ref={featuredRef}
              className="absolute inset-0 z-[35] flex items-center justify-center px-8 lg:px-16 pt-14 pb-8 will-change-transform"
            >
              <div className="w-full max-w-[1120px] grid grid-cols-12 gap-8 lg:gap-12 items-end">
                <div className="col-span-8">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(featuredGlobalIndex)}
                    aria-label={`Inspect featured memory ${featuredTitle}`}
                    className="group block w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                  >
                    <div
                      ref={featuredFrameRef}
                      style={{
                        backgroundColor: "var(--cinema-surface)",
                        borderColor: "var(--cinema-border)",
                      }}
                      className="relative w-full aspect-[16/10] max-h-[68vh] overflow-hidden rounded-[2px] border shadow-[0_38px_90px_-30px_rgba(0,0,0,0.75)] will-change-[clip-path]"
                    >
                      <Image
                        src={featuredPhoto.url}
                        alt={featuredTitle}
                        fill
                        sizes="(max-width: 1280px) 64vw, 760px"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  </button>
                </div>

                <div className="col-span-4 pb-2 space-y-4 text-left">
                  <p
                    style={{ color: "var(--cinema-amber)" }}
                    className="font-mono text-[11px] tracking-[0.24em] uppercase tabular-nums"
                  >
                    FRAME {String(featuredGlobalIndex + 1).padStart(2, "0")}A /{" "}
                    {String(count).padStart(2, "0")}
                  </p>
                  <h3 className="font-display font-bold tracking-[-0.03em] leading-[1.02] text-[clamp(1.65rem,3vw,2.75rem)] break-words">
                    {featuredTitle}
                  </h3>
                  {featuredPhoto.description && (
                    <p
                      style={{ color: "var(--cinema-muted)" }}
                      className="text-sm lg:text-base leading-relaxed"
                    >
                      {featuredPhoto.description}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(featuredGlobalIndex)}
                    style={{ color: "var(--cinema-amber)" }}
                    className="inline-flex items-center gap-2 pt-2 font-mono text-[11px] uppercase tracking-[0.22em] hover:opacity-80 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                  >
                    <span>Inspect Full Frame</span>
                    <span aria-hidden="true">-&gt;</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* -------------------------------------------------------------------
              SCENE 05 (75-90%): SCENE TRANSITION
              Cross-dissolve companion memory with masked wipe & controlled scale
             ------------------------------------------------------------------- */}
          {companionPhoto && (
            <div
              ref={transitionRef}
              className="absolute inset-0 z-[36] flex items-center justify-center px-10 lg:px-20 pt-12 pb-8 will-change-transform"
            >
              <div className="w-full max-w-[980px]">
                <button
                  type="button"
                  onClick={() => setLightboxIdx(companionGlobalIndex)}
                  aria-label={`Inspect transition frame ${companionTitle}`}
                  className="group block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                >
                  <div
                    ref={transitionFrameRef}
                    style={{
                      backgroundColor: "var(--cinema-surface)",
                      borderColor: "var(--cinema-border)",
                    }}
                    className="relative w-full aspect-[21/10] max-h-[54vh] overflow-hidden rounded-[2px] border shadow-[0_34px_84px_-30px_rgba(0,0,0,0.72)] will-change-[clip-path]"
                  >
                    <Image
                      src={companionPhoto.url}
                      alt={companionTitle}
                      fill
                      loading="lazy"
                      sizes="(max-width: 1280px) 78vw, 960px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <span
                      style={{ color: "var(--cinema-amber)" }}
                      className="font-mono text-[10px] tracking-[0.24em] uppercase"
                    >
                      DISSOLVE · FRAME{" "}
                      {String(companionGlobalIndex + 1).padStart(2, "0")}A
                    </span>
                    <span
                      style={{ color: "var(--cinema-muted)" }}
                      className="font-display text-sm truncate"
                    >
                      {companionTitle}
                    </span>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* -------------------------------------------------------------------
              SCENE 06 (90-100%): CLOSING SEQUENCE
              Return to analog contact-sheet composition + final metadata
             ------------------------------------------------------------------- */}
          <div
            ref={closingRef}
            className="absolute inset-0 z-[38] flex flex-col justify-center px-8 lg:px-16 pt-16 pb-10 will-change-transform"
          >
            <div className="max-w-[1220px] w-full mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
                <div>
                  <p
                    style={{ color: "var(--cinema-amber)" }}
                    className="font-mono text-[10px] tracking-[0.26em] uppercase"
                  >
                    CONTACT SHEET · END OF REEL
                  </p>
                  <p className="mt-2 font-display font-bold tracking-[-0.035em] leading-[0.98] text-[clamp(1.75rem,3.6vw,3.1rem)]">
                    {String(count).padStart(2, "0")} frames preserved.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxIdx(0)}
                  style={{
                    borderColor: "var(--cinema-border)",
                    backgroundColor: "var(--cinema-surface)",
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-[2px] border font-mono text-[10px] uppercase tracking-[0.22em] hover:border-[var(--cinema-amber)] transition-colors self-start sm:self-end focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                >
                  Open Fullscreen Viewer
                </button>
              </div>

              {/* Analog Contact-Sheet Return Strip */}
              <div
                style={{
                  backgroundColor: "var(--cinema-surface)",
                  borderColor: "var(--cinema-border)",
                }}
                className="p-4 sm:p-5 rounded-[2px] border"
              >
                <div className="grid grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                  {contactSheetPreview.map((photo, idx) => {
                    const label = getPhotoTitle(photo, idx);
                    return (
                      <button
                        key={`sheet-${photo.id}`}
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        aria-label={`Inspect frame ${idx + 1}: ${label}`}
                        className="group block text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span
                            style={{ color: "var(--cinema-amber)" }}
                            className="font-mono text-[9px] tracking-[0.18em] tabular-nums"
                          >
                            {String(idx + 1).padStart(2, "0")}A
                          </span>
                          {idx === featuredGlobalIndex && (
                            <span
                              style={{ color: "var(--cinema-muted)" }}
                              className="font-mono text-[8px] uppercase tracking-[0.16em]"
                            >
                              KEY
                            </span>
                          )}
                        </div>
                        <div
                          style={{ borderColor: "var(--cinema-border)" }}
                          className="relative aspect-[4/3] w-full overflow-hidden rounded-[1px] border bg-black/20"
                        >
                          <Image
                            src={photo.url}
                            alt={label}
                            fill
                            loading="lazy"
                            sizes="(max-width: 1024px) 22vw, 15vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {count > contactSheetPreview.length && (
                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-[var(--cinema-border)]">
                    <span
                      style={{ color: "var(--cinema-muted)" }}
                      className="font-mono text-[10px] tracking-[0.2em] uppercase"
                    >
                      +{count - contactSheetPreview.length} additional frames in
                      reel
                    </span>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(contactSheetPreview.length)}
                      style={{ color: "var(--cinema-amber)" }}
                      className="font-mono text-[10px] tracking-[0.2em] uppercase hover:opacity-80"
                    >
                      Continue Viewing -&gt;
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* =====================================================================
           REDUCED-MOTION / STATIC CINEMATIC FALLBACK (Desktop & Tablet)
           ===================================================================== */
        <div className="hidden md:block relative section-pad">
          <div
            aria-hidden="true"
            className="cinema-grain pointer-events-none absolute inset-0 z-10"
          />
          <div
            aria-hidden="true"
            className="cinema-vignette pointer-events-none absolute inset-0 z-10"
          />

          <div className="page-container relative z-20 space-y-24">
            {/* Static Scene 01: Opening */}
            <div className="grid grid-cols-12 gap-10 items-center">
              <div className="col-span-7">
                <p
                  style={{ color: "var(--cinema-amber)" }}
                  className="font-mono text-[11px] tracking-[0.26em] uppercase"
                >
                  MEMORY ARCHIVE · REEL 01 · {frameCountLabel}
                </p>
                <h2 className="mt-4 font-display font-bold tracking-[-0.045em] leading-[0.92] text-[clamp(2.8rem,6.5vw,5.75rem)] text-balance">
                  {resolvedTitle}
                </h2>
                <p
                  style={{ color: "var(--cinema-muted)" }}
                  className="mt-5 text-base lg:text-lg max-w-lg leading-relaxed"
                >
                  {resolvedDescription}
                </p>
              </div>
              {openingPhoto && (
                <div className="col-span-5">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(0)}
                    className="relative block w-full aspect-[4/5] overflow-hidden rounded-[2px] border border-[var(--cinema-border)] cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                  >
                    <Image
                      src={openingPhoto.url}
                      alt={openingPhotoTitle}
                      fill
                      sizes="38vw"
                      className="object-cover"
                    />
                  </button>
                </div>
              )}
            </div>

            {/* Static Scene 02: Scattered Composition */}
            <div className="relative min-h-[760px] w-full">
              {pinnedEntries.map(({ photo, globalIndex }, localIdx) => {
                const slot = getDesktopMemorySlot(localIdx);
                const label = getPhotoTitle(photo, globalIndex);
                return (
                  <div
                    key={`static-${photo.id}`}
                    style={{
                      left: `${slot.x}%`,
                      top: `${slot.y}%`,
                      width: slot.width,
                      zIndex: slot.zIndex,
                      transform: `rotate(${slot.rotation}deg)`,
                    }}
                    className="absolute"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(globalIndex)}
                      className="block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                    >
                      <div
                        style={{ borderColor: "var(--cinema-border)" }}
                        className={cn(
                          "relative w-full overflow-hidden rounded-[2px] border shadow-[0_22px_50px_-24px_rgba(0,0,0,0.6)]",
                          slot.aspectClass
                        )}
                      >
                        <Image
                          src={photo.url}
                          alt={label}
                          fill
                          loading="lazy"
                          sizes="26vw"
                          className="object-cover"
                        />
                      </div>
                      <p
                        style={{ color: "var(--cinema-muted)" }}
                        className="mt-1.5 font-mono text-[10px] tracking-[0.16em] truncate"
                      >
                        {String(globalIndex + 1).padStart(2, "0")}A · {label}
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Static Scene 04: Memory in Focus */}
            {featuredPhoto && (
              <div className="grid grid-cols-12 gap-10 items-end pt-8">
                <div className="col-span-8">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(featuredGlobalIndex)}
                    style={{ borderColor: "var(--cinema-border)" }}
                    className="relative block w-full aspect-[16/10] overflow-hidden rounded-[2px] border cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                  >
                    <Image
                      src={featuredPhoto.url}
                      alt={featuredTitle}
                      fill
                      loading="lazy"
                      sizes="60vw"
                      className="object-cover"
                    />
                  </button>
                </div>
                <div className="col-span-4 space-y-3">
                  <p
                    style={{ color: "var(--cinema-amber)" }}
                    className="font-mono text-[11px] tracking-[0.22em] uppercase"
                  >
                    FRAME {String(featuredGlobalIndex + 1).padStart(2, "0")}A /{" "}
                    {String(count).padStart(2, "0")}
                  </p>
                  <h3 className="font-display font-bold text-3xl">
                    {featuredTitle}
                  </h3>
                  {featuredPhoto.description && (
                    <p
                      style={{ color: "var(--cinema-muted)" }}
                      className="text-sm leading-relaxed"
                    >
                      {featuredPhoto.description}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Static Scene 06: Contact-Sheet Closing */}
            <div
              style={{
                backgroundColor: "var(--cinema-surface)",
                borderColor: "var(--cinema-border)",
              }}
              className="p-5 rounded-[2px] border"
            >
              <p
                style={{ color: "var(--cinema-amber)" }}
                className="mb-4 font-mono text-[10px] tracking-[0.24em] uppercase"
              >
                CONTACT SHEET · {frameCountLabel}
              </p>
              <div className="grid grid-cols-4 lg:grid-cols-6 gap-3.5">
                {images.map((photo, idx) => (
                  <button
                    key={`static-sheet-${photo.id}`}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="block text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                  >
                    <div
                      style={{ borderColor: "var(--cinema-border)" }}
                      className="relative aspect-[4/3] w-full overflow-hidden rounded-[1px] border"
                    >
                      <Image
                        src={photo.url}
                        alt={getPhotoTitle(photo, idx)}
                        fill
                        loading="lazy"
                        sizes="16vw"
                        className="object-cover"
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MOBILE CINEMATIC FLOW (< 768px)
          No desktop pinning, simplified scene flow, zero horizontal overflow
         ===================================================================== */}
      <div className="md:hidden relative section-pad">
        <div
          aria-hidden="true"
          className="cinema-grain pointer-events-none absolute inset-0 z-10"
        />
        <div
          aria-hidden="true"
          className="cinema-vignette pointer-events-none absolute inset-0 z-10"
        />

        <div className="page-container relative z-20">
          {/* Scene 01: Mobile Opening with partial first frame */}
          <div className="mb-14">
            <p
              style={{ color: "var(--cinema-amber)" }}
              className="font-mono text-[10px] tracking-[0.24em] uppercase"
            >
              MEMORY ARCHIVE · REEL 01 · {frameCountLabel}
            </p>
            <h2 className="mt-3.5 font-display font-bold tracking-[-0.04em] leading-[0.94] text-[clamp(2.35rem,11vw,3.5rem)] text-balance">
              {resolvedTitle}
            </h2>
            <p
              style={{ color: "var(--cinema-muted)" }}
              className="mt-4 text-sm leading-relaxed max-w-sm"
            >
              {resolvedDescription}
            </p>
          </div>

          {/* Scene 02 & 03: Mobile Asymmetric Floating Stack with Clip-Path + Gentle Zoom */}
          {count > 1 && (
            <div className="space-y-8">
              {images
                .map((photo, globalIdx) => ({ photo, globalIdx }))
                .filter(({ globalIdx }) => globalIdx !== featuredGlobalIndex)
                .map(({ photo, globalIdx }, mobileIdx) => {
                  const slot = getMobileMemorySlot(mobileIdx);
                  const label = getPhotoTitle(photo, globalIdx);
                  const code = `${String(globalIdx + 1).padStart(2, "0")}A`;

                  return (
                    <div
                      key={`mob-${photo.id}`}
                      ref={(el) => {
                        mobileCardRefs.current[mobileIdx] = el;
                      }}
                      className={cn(
                        "flex will-change-transform",
                        slot.offsetClass,
                        slot.align === "right"
                          ? "justify-end"
                          : slot.align === "center"
                            ? "justify-center"
                            : "justify-start"
                      )}
                    >
                      <div
                        style={{
                          transform: reducedMotion
                            ? undefined
                            : `rotate(${slot.rotation}deg)`,
                        }}
                        className={slot.widthClass}
                      >
                        <button
                          type="button"
                          onClick={() => setLightboxIdx(globalIdx)}
                          aria-label={`Inspect ${label} fullscreen`}
                          className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                        >
                          <div
                            data-mobile-frame
                            style={{
                              backgroundColor: "var(--cinema-surface)",
                              borderColor: "var(--cinema-border)",
                            }}
                            className={cn(
                              "relative w-full overflow-hidden rounded-[2px] border shadow-[0_20px_44px_-22px_rgba(0,0,0,0.65)] will-change-[clip-path]",
                              slot.aspectClass
                            )}
                          >
                            <Image
                              src={photo.url}
                              alt={label}
                              fill
                              loading={mobileIdx < 2 ? "eager" : "lazy"}
                              sizes="88vw"
                              className="object-cover transition-transform duration-500 group-active:scale-[0.99]"
                            />
                          </div>
                          <div className="mt-2 flex items-baseline justify-between gap-2 px-0.5">
                            <span
                              style={{ color: "var(--cinema-amber)" }}
                              className="font-mono text-[10px] tracking-[0.18em] shrink-0"
                            >
                              {code}
                            </span>
                            <span className="font-display text-xs font-medium truncate">
                              {label}
                            </span>
                          </div>
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* Scene 04: Mobile Memory in Focus */}
          {featuredPhoto && (
            <div
              style={{ borderColor: "var(--cinema-border)" }}
              className="mt-16 pt-12 border-t"
            >
              <p
                style={{ color: "var(--cinema-amber)" }}
                className="font-mono text-[10px] tracking-[0.24em] uppercase tabular-nums"
              >
                IN FOCUS · FRAME{" "}
                {String(featuredGlobalIndex + 1).padStart(2, "0")}A /{" "}
                {String(count).padStart(2, "0")}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIdx(featuredGlobalIndex)}
                aria-label={`Inspect featured memory ${featuredTitle}`}
                style={{
                  backgroundColor: "var(--cinema-surface)",
                  borderColor: "var(--cinema-border)",
                }}
                className="mt-4 relative block w-full aspect-[4/3] overflow-hidden rounded-[2px] border shadow-[0_24px_54px_-22px_rgba(0,0,0,0.68)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
              >
                <Image
                  src={featuredPhoto.url}
                  alt={featuredTitle}
                  fill
                  loading="lazy"
                  sizes="94vw"
                  className="object-cover"
                />
              </button>
              <div className="mt-4 space-y-1.5">
                <h3 className="font-display font-bold text-2xl tracking-[-0.025em]">
                  {featuredTitle}
                </h3>
                {featuredPhoto.description && (
                  <p
                    style={{ color: "var(--cinema-muted)" }}
                    className="text-sm leading-relaxed"
                  >
                    {featuredPhoto.description}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Scene 06: Mobile Contact-Sheet Closing Sequence */}
          <div
            style={{ borderColor: "var(--cinema-border)" }}
            className="mt-14 pt-10 border-t"
          >
            <div className="flex items-baseline justify-between gap-3 mb-4">
              <p
                style={{ color: "var(--cinema-amber)" }}
                className="font-mono text-[10px] tracking-[0.22em] uppercase"
              >
                CONTACT SHEET · END OF REEL
              </p>
              <span
                style={{ color: "var(--cinema-muted)" }}
                className="font-mono text-[10px] tracking-[0.18em] tabular-nums"
              >
                {frameCountLabel}
              </span>
            </div>

            <div
              style={{
                backgroundColor: "var(--cinema-surface)",
                borderColor: "var(--cinema-border)",
              }}
              className="p-3 rounded-[2px] border"
            >
              <div className="grid grid-cols-3 gap-2.5">
                {contactSheetPreview.map((photo, idx) => (
                  <button
                    key={`mob-sheet-${photo.id}`}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`Inspect frame ${idx + 1}`}
                    className="block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
                  >
                    <span
                      style={{ color: "var(--cinema-amber)" }}
                      className="block font-mono text-[8px] tracking-[0.14em] mb-0.5 tabular-nums"
                    >
                      {String(idx + 1).padStart(2, "0")}A
                    </span>
                    <div
                      style={{ borderColor: "var(--cinema-border)" }}
                      className="relative aspect-[4/3] w-full overflow-hidden rounded-[1px] border"
                    >
                      <Image
                        src={photo.url}
                        alt={getPhotoTitle(photo, idx)}
                        fill
                        loading="lazy"
                        sizes="30vw"
                        className="object-cover"
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                style={{
                  borderColor: "var(--cinema-border)",
                  backgroundColor: "var(--cinema-surface)",
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-[2px] border font-mono text-[11px] uppercase tracking-[0.18em] active:scale-95 transition-transform"
              >
                Open Fullscreen Viewer
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Independent Portal Lightbox (Next / Previous / Escape / Scroll Lock) */}
      <PhotoLightbox
        images={images}
        index={lightboxIdx}
        onIndexChange={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
      />
    </section>
  );
}
