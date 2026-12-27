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
 * Reusable Experimental Editorial Memory Archive (v2.0)
 * - Deterministic scattered composition with overlapping depth & subtle rotation
 * - Scrubbed, reversible GSAP ScrollTrigger sequence (0-100% across 5 phases)
 * - Independent portal PhotoLightbox (click, Next/Prev, Escape)
 * - Clean Desktop, Tablet, Mobile, Light/Dark, and prefers-reduced-motion support
 */
export function GallerySection({
  id = "archive",
  images,
  title,
  description,
  emptyTitle = "Archive Ready",
  emptyBody = "Upload your personal photographs in /studio -> Gallery Manager to populate this memory archive.",
  hasBackdrop = false,
}: GallerySectionProps) {
  const { gsapEnabled, reducedMotion, intensity } = useAnimationConfig();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const rootRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const featuredRef = useRef<HTMLDivElement>(null);
  const endingRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const phaseLabelRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mobileCardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const count = images.length;

  // Deterministic featured memory index (CMS isCover -> fallback to first photo)
  const featuredGlobalIndex = useMemo(
    () => resolveFeaturedMemoryIndex(images),
    [images]
  );

  // Select up to MAX_PINNED_SCATTERED_ITEMS for the pinned sequence while guaranteeing the featured memory is included
  const { pinnedEntries, overflowEntries, featuredLocalIndex } = useMemo(() => {
    const allEntries = images.map((photo, globalIndex) => ({
      photo,
      globalIndex,
    }));

    if (allEntries.length <= MAX_PINNED_SCATTERED_ITEMS) {
      return {
        pinnedEntries: allEntries,
        overflowEntries: [] as typeof allEntries,
        featuredLocalIndex: featuredGlobalIndex,
      };
    }

    const base = allEntries.slice(0, MAX_PINNED_SCATTERED_ITEMS);
    let localFeatured = base.findIndex(
      (entry) => entry.globalIndex === featuredGlobalIndex
    );

    if (localFeatured === -1 && featuredGlobalIndex >= 0) {
      const featuredEntry = allEntries[featuredGlobalIndex];
      const displaced = base[base.length - 1];
      base[base.length - 1] = featuredEntry;
      localFeatured = base.length - 1;
      const rest = [
        displaced,
        ...allEntries
          .slice(MAX_PINNED_SCATTERED_ITEMS)
          .filter((entry) => entry.globalIndex !== featuredGlobalIndex),
      ];
      return {
        pinnedEntries: base,
        overflowEntries: rest,
        featuredLocalIndex: localFeatured,
      };
    }

    return {
      pinnedEntries: base,
      overflowEntries: allEntries.slice(MAX_PINNED_SCATTERED_ITEMS),
      featuredLocalIndex: localFeatured,
    };
  }, [images, featuredGlobalIndex]);

  const scrollRefs = useMemo(
    () => ({
      rootRef,
      pinStageRef,
      introRef,
      featuredRef,
      endingRef,
      progressFillRef,
      phaseLabelRef,
      cardRefs,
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

  // Honor custom CMS titles while adopting the v2.0 suggested heading for blank/legacy defaults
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
      return "Quiet fragments, personal frames, and places worth returning to.";
    }
    return clean;
  }, [description]);

  const featuredEntry =
    featuredGlobalIndex >= 0 ? images[featuredGlobalIndex] : null;
  const featuredTitle = featuredEntry
    ? getPhotoTitle(featuredEntry, featuredGlobalIndex)
    : "";

  const counterLabel = `${String(count).padStart(2, "0")} ${
    count === 1 ? "MEMORY" : "MEMORIES"
  }`;

  // Empty State
  if (count === 0) {
    return (
      <section
        id={id}
        ref={rootRef}
        aria-label="Memory Archive"
        className="section-pad overflow-x-clip bg-transparent"
      >
        <div className="page-container py-12 sm:py-20">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
              00 MEMORIES
            </p>
            <h2 className="mt-4 font-display font-bold tracking-[-0.04em] leading-[0.92] text-[clamp(2.5rem,7vw,5.75rem)] text-ink text-balance">
              {resolvedTitle}
            </h2>
            <p className="mt-5 text-base sm:text-lg text-muted max-w-xl leading-relaxed">
              {resolvedDescription}
            </p>
          </div>

          <div className="mt-14 max-w-xl border border-dashed border-ink/20 rounded-[4px] p-10 text-left bg-paper/70">
            <Camera className="w-6 h-6 text-muted mb-4" aria-hidden="true" />
            <p className="font-display font-semibold text-xl text-ink">
              {emptyTitle}
            </p>
            <p className="mt-2 text-sm text-muted leading-relaxed">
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
      className="relative overflow-x-clip bg-transparent"
    >
      {/* =====================================================================
          DESKTOP & TABLET PINNED EXPERIMENTAL EDITORIAL STAGE (animated mode)
         ===================================================================== */}
      {animateScroll ? (
        <div
          ref={pinStageRef}
          className="hidden md:block relative h-[100svh] w-full overflow-hidden"
        >
          {/* Minimalist Progress Telemetry Hairline (non-intrusive, zero toolbar clutter) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-20 z-40 px-6 lg:px-12"
          >
            <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-6">
              <span
                ref={phaseLabelRef}
                className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted"
              >
                01 / INTRODUCTION
              </span>
              <div className="flex items-center gap-4">
                <div className="w-24 lg:w-36 h-[1.5px] bg-ink/15 overflow-hidden">
                  <div
                    ref={progressFillRef}
                    style={{ transform: "scaleX(0)" }}
                    className="h-full w-full origin-left bg-accent will-change-transform"
                  />
                </div>
                <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted tabular-nums">
                  {counterLabel}
                </span>
              </div>
            </div>
          </div>

          {/* PHASE 1 (0-15%): Archive Introduction */}
          <div
            ref={introRef}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 lg:px-12 text-center will-change-transform"
          >
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted">
              MEMORY ARCHIVE · {counterLabel}
            </p>
            <h2 className="mt-5 font-display font-bold tracking-[-0.045em] leading-[0.9] text-[clamp(3.1rem,7.8vw,6.85rem)] text-ink max-w-5xl text-balance">
              {resolvedTitle}
            </h2>
            <p className="mt-6 text-base lg:text-lg text-muted max-w-lg leading-relaxed">
              {resolvedDescription}
            </p>
            <div className="mt-10 flex flex-col items-center gap-2.5 text-muted">
              <span className="font-mono text-[10px] tracking-[0.26em] uppercase">
                Scroll to drift through
              </span>
              <ArrowDown className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            </div>
          </div>

          {/* PHASE 2 & 3 (15-60%): Scattered Overlapping Photographs & Scroll-Driven Zoom */}
          <div className="absolute inset-0 z-30">
            {pinnedEntries.map(({ photo, globalIndex }, localIdx) => {
              const slot = getDesktopMemorySlot(localIdx);
              const label = getPhotoTitle(photo, globalIndex);
              const num = String(globalIndex + 1).padStart(2, "0");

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
                    aria-label={`Open ${label} in fullscreen lightbox`}
                    className="group block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                  >
                    <div
                      className={cn(
                        "relative w-full overflow-hidden rounded-[2px] ring-1 ring-ink/12 bg-paper shadow-[0_24px_54px_-24px_rgba(0,0,0,0.52)]",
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

                    {/* Minimal editorial hover/focus caption */}
                    <div className="mt-2 flex items-baseline justify-between gap-2 px-0.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-300">
                      <span className="font-mono text-[10px] tracking-[0.18em] text-accent shrink-0">
                        {num}
                      </span>
                      <span className="font-display text-xs font-medium text-ink truncate">
                        {label}
                      </span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* PHASE 4 (60-80%): Immersive Featured Memory Focus */}
          {featuredEntry && (
            <div
              ref={featuredRef}
              className="absolute inset-0 z-[35] flex items-center justify-center px-8 lg:px-16 pt-12 pb-8 will-change-transform"
            >
              <div className="w-full max-w-[1040px] grid grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="col-span-8">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(featuredGlobalIndex)}
                    aria-label={`Inspect featured memory ${featuredTitle}`}
                    className="group relative block w-full aspect-[16/10] max-h-[66vh] overflow-hidden rounded-[2px] ring-1 ring-ink/15 bg-paper shadow-[0_32px_80px_-28px_rgba(0,0,0,0.55)] cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Image
                      src={featuredEntry.url}
                      alt={featuredTitle}
                      fill
                      sizes="(max-width: 1280px) 62vw, 720px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </button>
                </div>

                <div
                  className={cn(
                    "col-span-4 space-y-4 text-left",
                    hasBackdrop && "bg-paper/85 p-5 rounded-[4px] border border-ink/10"
                  )}
                >
                  <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-accent tabular-nums">
                    NO. {String(featuredGlobalIndex + 1).padStart(2, "0")} /{" "}
                    {String(count).padStart(2, "0")}
                  </p>
                  <h3 className="font-display font-bold tracking-[-0.03em] leading-[1.02] text-[clamp(1.6rem,3vw,2.65rem)] text-ink break-words">
                    {featuredTitle}
                  </h3>
                  {featuredEntry.description && (
                    <p className="text-sm lg:text-base text-muted leading-relaxed">
                      {featuredEntry.description}
                    </p>
                  )}
                  {featuredEntry.category &&
                    featuredEntry.category.toLowerCase() !== "archive" && (
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                        {featuredEntry.category}
                      </p>
                    )}
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(featuredGlobalIndex)}
                    className="inline-flex items-center gap-2 pt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[2px]"
                  >
                    <span>Open Fullscreen</span>
                    <span aria-hidden="true">-&gt;</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PHASE 5 (80-100%): Collection Ending */}
          <div
            ref={endingRef}
            className="absolute inset-0 z-[35] flex flex-col items-center justify-center px-6 lg:px-12 text-center will-change-transform"
          >
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted tabular-nums">
              {String(count).padStart(2, "0")} PHOTOGRAPHS ARCHIVED
            </p>
            <p className="mt-5 font-display font-bold tracking-[-0.04em] leading-[0.95] text-[clamp(2.25rem,5.4vw,4.75rem)] text-ink max-w-3xl text-balance">
              Every frame stays where you left it.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                className="min-h-[44px] px-5 py-2.5 rounded-[3px] border border-ink/25 bg-paper/90 text-ink hover:bg-ink hover:text-canvas font-mono text-[11px] uppercase tracking-[0.18em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Inspect All {String(count).padStart(2, "0")} Frames
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* =====================================================================
           REDUCED-MOTION / STATIC EDITORIAL FALLBACK (Desktop & Tablet)
           ===================================================================== */
        <div className="hidden md:block section-pad">
          <div className="page-container space-y-20">
            {/* Static Intro */}
            <div className="max-w-4xl">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-muted">
                MEMORY ARCHIVE · {counterLabel}
              </p>
              <h2 className="mt-4 font-display font-bold tracking-[-0.045em] leading-[0.92] text-[clamp(2.8rem,6.5vw,5.75rem)] text-ink text-balance">
                {resolvedTitle}
              </h2>
              <p className="mt-5 text-base lg:text-lg text-muted max-w-xl leading-relaxed">
                {resolvedDescription}
              </p>
            </div>

            {/* Static Asymmetric Scattered Canvas */}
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
                      aria-label={`Open ${label} in fullscreen lightbox`}
                      className="group block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <div
                        className={cn(
                          "relative w-full overflow-hidden rounded-[2px] ring-1 ring-ink/12 bg-paper shadow-[0_20px_44px_-22px_rgba(0,0,0,0.45)]",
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
                      <p className="mt-1.5 font-mono text-[10px] tracking-[0.16em] text-muted truncate">
                        {String(globalIndex + 1).padStart(2, "0")} · {label}
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Static Featured Memory */}
            {featuredEntry && (
              <div className="grid grid-cols-12 gap-10 items-center pt-10">
                <div className="col-span-8">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(featuredGlobalIndex)}
                    className="relative block w-full aspect-[16/10] overflow-hidden rounded-[2px] ring-1 ring-ink/15 bg-paper cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Image
                      src={featuredEntry.url}
                      alt={featuredTitle}
                      fill
                      loading="lazy"
                      sizes="60vw"
                      className="object-cover"
                    />
                  </button>
                </div>
                <div className="col-span-4 space-y-3">
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-accent">
                    NO. {String(featuredGlobalIndex + 1).padStart(2, "0")} /{" "}
                    {String(count).padStart(2, "0")}
                  </p>
                  <h3 className="font-display font-bold text-3xl text-ink">
                    {featuredTitle}
                  </h3>
                  {featuredEntry.description && (
                    <p className="text-sm text-muted leading-relaxed">
                      {featuredEntry.description}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Static Ending */}
            <div className="pt-8 text-center">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-muted">
                {String(count).padStart(2, "0")} PHOTOGRAPHS ARCHIVED
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          EXTENDED ARCHIVE CONTINUATION (Desktop/Tablet only when > 10 photos)
         ===================================================================== */}
      {overflowEntries.length > 0 && (
        <div className="hidden md:block pb-20 lg:pb-28">
          <div className="page-container">
            <p className="mb-10 font-mono text-[11px] tracking-[0.22em] uppercase text-muted">
              CONTINUED ARCHIVE · +{overflowEntries.length} FRAMES
            </p>
            <div className="grid grid-cols-12 gap-y-14 gap-x-8 items-start">
              {overflowEntries.map(({ photo, globalIndex }, idx) => {
                const label = getPhotoTitle(photo, globalIndex);
                const colSpans = [
                  "col-span-5 col-start-1",
                  "col-span-6 col-start-7 mt-12",
                  "col-span-6 col-start-3",
                  "col-span-5 col-start-8 -mt-8",
                ];
                const aspects = [
                  "aspect-[4/5]",
                  "aspect-[4/3]",
                  "aspect-[16/10]",
                  "aspect-[3/4]",
                ];
                const rotations = [-2.2, 1.8, -1.2, 2.4];

                return (
                  <div
                    key={`ext-${photo.id}`}
                    style={{
                      transform: reducedMotion
                        ? undefined
                        : `rotate(${rotations[idx % rotations.length]}deg)`,
                    }}
                    className={colSpans[idx % colSpans.length]}
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(globalIndex)}
                      aria-label={`Open ${label} in fullscreen lightbox`}
                      className="group block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <div
                        className={cn(
                          "relative w-full overflow-hidden rounded-[2px] ring-1 ring-ink/12 bg-paper shadow-[0_20px_48px_-24px_rgba(0,0,0,0.45)]",
                          aspects[idx % aspects.length]
                        )}
                      >
                        <Image
                          src={photo.url}
                          alt={label}
                          fill
                          loading="lazy"
                          sizes="44vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="mt-2.5 flex items-baseline justify-between gap-3">
                        <span className="font-display text-sm font-medium text-ink truncate">
                          {label}
                        </span>
                        <span className="font-mono text-[10px] tracking-[0.18em] text-muted shrink-0">
                          {String(globalIndex + 1).padStart(2, "0")}
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MOBILE RESPONSIVE EDITORIAL FLOW (< 768px)
          Fewer simultaneous items, reduced rotation/zoom, zero overflow
         ===================================================================== */}
      <div className="md:hidden section-pad">
        <div className="page-container">
          {/* A. Mobile Archive Introduction */}
          <div className="mb-14">
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted">
              MEMORY ARCHIVE · {counterLabel}
            </p>
            <h2 className="mt-3.5 font-display font-bold tracking-[-0.04em] leading-[0.94] text-[clamp(2.35rem,11vw,3.5rem)] text-ink text-balance">
              {resolvedTitle}
            </h2>
            <p className="mt-4 text-sm text-muted leading-relaxed max-w-sm">
              {resolvedDescription}
            </p>
          </div>

          {/* B & C. Mobile Asymmetric Scattered Flow with Subtle Scroll Zoom */}
          {count > 1 && (
            <div className="space-y-8">
              {images
                .map((photo, globalIdx) => ({ photo, globalIdx }))
                .filter(({ globalIdx }) => globalIdx !== featuredGlobalIndex)
                .map(({ photo, globalIdx }, mobileIdx) => {
                  const slot = getMobileMemorySlot(mobileIdx);
                  const label = getPhotoTitle(photo, globalIdx);
                  const num = String(globalIdx + 1).padStart(2, "0");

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
                          aria-label={`Open ${label} in fullscreen lightbox`}
                          className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[2px]"
                        >
                          <div
                            className={cn(
                              "relative w-full overflow-hidden rounded-[2px] ring-1 ring-ink/12 bg-paper shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)]",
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
                            <span className="font-mono text-[10px] tracking-[0.16em] text-accent shrink-0">
                              {num}
                            </span>
                            <span className="font-display text-xs font-medium text-ink truncate">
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

          {/* D. Mobile Immersive Featured Memory */}
          {featuredEntry && (
            <div className="mt-16 pt-12 border-t border-ink/10">
              <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-accent tabular-nums">
                FEATURED · NO. {String(featuredGlobalIndex + 1).padStart(2, "0")}{" "}
                / {String(count).padStart(2, "0")}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIdx(featuredGlobalIndex)}
                aria-label={`Inspect featured memory ${featuredTitle}`}
                className="mt-4 relative block w-full aspect-[4/3] overflow-hidden rounded-[2px] ring-1 ring-ink/15 bg-paper shadow-[0_22px_50px_-22px_rgba(0,0,0,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Image
                  src={featuredEntry.url}
                  alt={featuredTitle}
                  fill
                  loading="lazy"
                  sizes="94vw"
                  className="object-cover"
                />
              </button>
              <div className="mt-4 space-y-1.5">
                <h3 className="font-display font-bold text-2xl tracking-[-0.025em] text-ink">
                  {featuredTitle}
                </h3>
                {featuredEntry.description && (
                  <p className="text-sm text-muted leading-relaxed">
                    {featuredEntry.description}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* E. Mobile Collection Ending */}
          <div className="mt-14 pt-10 border-t border-ink/10 text-center">
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted tabular-nums">
              {String(count).padStart(2, "0")} PHOTOGRAPHS ARCHIVED
            </p>
            <button
              type="button"
              onClick={() => setLightboxIdx(0)}
              className="mt-5 min-h-[44px] px-5 py-2.5 rounded-[3px] border border-ink/25 bg-paper/90 text-ink font-mono text-[11px] uppercase tracking-[0.18em] active:scale-95 transition-transform"
            >
              Inspect Collection
            </button>
          </div>
        </div>
      </div>

      {/* Independent Portal Lightbox (Esc, ArrowLeft/Right, Swipe, Scroll Lock) */}
      <PhotoLightbox
        images={images}
        index={lightboxIdx}
        onIndexChange={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
      />
    </section>
  );
}
