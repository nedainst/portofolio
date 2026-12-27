"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Camera } from "lucide-react";
import { PhotoLightbox } from "../ui/PhotoLightbox";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import {
  MAX_STAGE_SATELLITES,
  getDesktopSatelliteSlot,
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
  return `Frame ${String(index + 1).padStart(2, "0")}`;
}

/**
 * Clean Editorial Memory Archive:
 * - Natural, unclipped editorial header above the stage
 * - Desktop & Tablet: native CSS sticky camera push-in stage (scroll down = zoom in,
 *   scroll up = zoom out, zero GSAP pin jitter, zero duplicate ghost fades, zero fake HUD)
 * - Clean unboxed editorial gallery grid below so every single CMS photograph is
 *   directly browsable and inspectable in the independent PhotoLightbox
 * - Dedicated mobile editorial layout without crooked clipping or duplicate grids
 */
export function GallerySection({
  id = "archive",
  images,
  title,
  description,
  emptyTitle = "Archive Ready",
  emptyBody = "Upload your photographs in /studio -> Gallery Manager to populate the Memory Archive.",
  hasBackdrop = false,
}: GallerySectionProps) {
  void hasBackdrop;
  const { gsapEnabled, reducedMotion, intensity } = useAnimationConfig();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const runwayRef = useRef<HTMLDivElement>(null);
  const featuredWrapRef = useRef<HTMLDivElement>(null);
  const featuredCaptionRef = useRef<HTMLDivElement>(null);
  const satelliteRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const stageHintRef = useRef<HTMLSpanElement>(null);

  const count = images.length;

  const featuredGlobalIndex = useMemo(
    () => resolveFeaturedMemoryIndex(images),
    [images]
  );

  // Orbiting satellite photos around the center Featured Memory (never duplicates featured)
  const satelliteEntries = useMemo(() => {
    return images
      .map((photo, globalIndex) => ({ photo, globalIndex }))
      .filter(({ globalIndex }) => globalIndex !== featuredGlobalIndex)
      .slice(0, MAX_STAGE_SATELLITES);
  }, [images, featuredGlobalIndex]);

  const scrollRefs = useMemo(
    () => ({
      runwayRef,
      featuredWrapRef,
      featuredCaptionRef,
      satelliteRefs,
      progressFillRef,
      stageHintRef,
    }),
    []
  );

  const animateScroll = gsapEnabled && !reducedMotion && count > 0;

  useMemoryArchiveScroll({
    enabled: animateScroll,
    satelliteCount: satelliteEntries.length,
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
      return "Personal frames, quiet light, and moments collected along the way.";
    }
    return clean;
  }, [description]);

  const featuredPhoto =
    featuredGlobalIndex >= 0 ? images[featuredGlobalIndex] : null;
  const featuredTitle = featuredPhoto
    ? getPhotoTitle(featuredPhoto, featuredGlobalIndex)
    : "";

  // Empty State
  if (count === 0) {
    return (
      <section
        id={id}
        aria-label="Memory Archive"
        className="cinema-archive relative section-pad"
      >
        <div className="page-container">
          <div className="max-w-2xl space-y-4">
            <h2 className="font-display font-bold tracking-[-0.035em] leading-[0.98] text-[clamp(2.25rem,5.5vw,4.5rem)] text-balance">
              {resolvedTitle}
            </h2>
            <p
              style={{ color: "var(--cinema-muted)" }}
              className="text-sm sm:text-base leading-relaxed"
            >
              {resolvedDescription}
            </p>
          </div>

          <div
            style={{
              backgroundColor: "var(--cinema-surface)",
              borderColor: "var(--cinema-border)",
            }}
            className="mt-12 max-w-lg border border-dashed p-8"
          >
            <Camera
              style={{ color: "var(--cinema-muted)" }}
              className="w-5 h-5 mb-3"
              aria-hidden="true"
            />
            <p className="font-display font-semibold text-lg">{emptyTitle}</p>
            <p
              style={{ color: "var(--cinema-muted)" }}
              className="mt-1.5 text-sm leading-relaxed"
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
      aria-label="Memory Archive"
      className="cinema-archive relative"
    >
      {/* =====================================================================
          1. CLEAN EDITORIAL INTRO (Always crisp and readable in normal flow)
         ===================================================================== */}
      <div className="page-container pt-16 sm:pt-24 pb-10 sm:pb-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[var(--cinema-border)]">
          <div className="max-w-3xl">
            <h2 className="font-display font-bold tracking-[-0.035em] leading-[0.98] text-[clamp(2.25rem,5.5vw,4.5rem)] text-balance">
              {resolvedTitle}
            </h2>
            <p
              style={{ color: "var(--cinema-muted)" }}
              className="mt-3 text-sm sm:text-base max-w-xl leading-relaxed"
            >
              {resolvedDescription}
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0 text-sm">
            <span
              style={{ color: "var(--cinema-muted)" }}
              className="tabular-nums"
            >
              {count} {count === 1 ? "frame" : "frames"}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIdx(0)}
              className="inline-flex items-center gap-1.5 underline underline-offset-4 decoration-[var(--cinema-border)] hover:decoration-current transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
            >
              <span>Open viewer</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. DESKTOP & TABLET STICKY CAMERA ZOOM STAGE (No GSAP `pin: true`!)
         ===================================================================== */}
      {animateScroll && featuredPhoto ? (
        <div
          ref={runwayRef}
          className="hidden md:block relative h-[215svh] lg:h-[245svh] w-full"
        >
          <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
            {/* Very subtle film grain & edge vignette */}
            <div
              aria-hidden="true"
              className="cinema-grain pointer-events-none absolute inset-0 z-30"
            />
            <div
              aria-hidden="true"
              className="cinema-vignette pointer-events-none absolute inset-0 z-25"
            />

            {/* Orbiting Perimeter Constellation (glides outward smoothly on scroll) */}
            <div className="absolute inset-0 z-10">
              {satelliteEntries.map(({ photo, globalIndex }, satIdx) => {
                const slot = getDesktopSatelliteSlot(satIdx);
                const label = getPhotoTitle(photo, globalIndex);

                return (
                  <div
                    key={photo.id}
                    ref={(el) => {
                      satelliteRefs.current[satIdx] = el;
                    }}
                    style={{
                      left: `${slot.cx}%`,
                      top: `${slot.cy}%`,
                      width: slot.width,
                      zIndex: slot.zIndex,
                      transform: `translate(-50%, -50%) rotate(${slot.rotation}deg)`,
                    }}
                    className="absolute will-change-transform"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(globalIndex)}
                      aria-label={`Inspect ${label}`}
                      className="group block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
                    >
                      <div
                        style={{
                          backgroundColor: "var(--cinema-surface)",
                          borderColor: "var(--cinema-border)",
                        }}
                        className={cn(
                          "relative w-full overflow-hidden border shadow-[0_24px_56px_-28px_rgba(0,0,0,0.62)]",
                          slot.aspectClass
                        )}
                      >
                        <Image
                          src={photo.url}
                          alt={label}
                          fill
                          loading={satIdx < 4 ? "eager" : "lazy"}
                          sizes="(max-width: 1024px) 22vw, 18vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                      <p
                        style={{ color: "var(--cinema-muted)" }}
                        className="mt-1.5 text-[11px] truncate opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
                      >
                        {label}
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Single True Centerpiece Featured Memory (zooms cleanly without duplicate fade) */}
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-8 lg:px-16 pointer-events-none">
              <div
                ref={featuredWrapRef}
                className="pointer-events-auto w-[min(74vw,760px)] will-change-transform"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(featuredGlobalIndex)}
                  aria-label={`Inspect featured frame ${featuredTitle}`}
                  className="group block w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
                >
                  <div
                    style={{
                      backgroundColor: "var(--cinema-surface)",
                      borderColor: "var(--cinema-border)",
                    }}
                    className="relative w-full aspect-[16/10] max-h-[60vh] overflow-hidden border shadow-[0_36px_84px_-32px_rgba(0,0,0,0.72)]"
                  >
                    <Image
                      src={featuredPhoto.url}
                      alt={featuredTitle}
                      fill
                      priority={false}
                      sizes="(max-width: 1280px) 74vw, 760px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                    />
                  </div>
                </button>
              </div>

              {/* Quiet Editorial Caption Rising Beneath the Featured Memory */}
              <div
                ref={featuredCaptionRef}
                className="w-[min(74vw,760px)] mt-4 flex items-baseline justify-between gap-6 will-change-transform"
              >
                <div className="min-w-0">
                  <h3 className="font-display font-semibold text-lg lg:text-xl tracking-[-0.02em] truncate">
                    {featuredTitle}
                  </h3>
                  {featuredPhoto.description && (
                    <p
                      style={{ color: "var(--cinema-muted)" }}
                      className="mt-0.5 text-xs lg:text-sm line-clamp-1"
                    >
                      {featuredPhoto.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxIdx(featuredGlobalIndex)}
                  className="inline-flex items-center gap-1 text-xs shrink-0 underline underline-offset-4 decoration-[var(--cinema-border)] hover:decoration-current transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
                >
                  <span>Inspect</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Subtle Bottom Progress Hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-6 z-35 px-8 lg:px-14"
            >
              <div className="max-w-[72rem] mx-auto flex items-center justify-between gap-6">
                <span
                  ref={stageHintRef}
                  style={{ color: "var(--cinema-muted)" }}
                  className="text-xs"
                >
                  Scroll to zoom in
                </span>
                <div
                  style={{ backgroundColor: "var(--cinema-border)" }}
                  className="w-28 lg:w-40 h-px overflow-hidden"
                >
                  <div
                    ref={progressFillRef}
                    style={{
                      transform: "scaleX(0)",
                      backgroundColor: "var(--cinema-fg)",
                    }}
                    className="h-full w-full origin-left will-change-transform"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Reduced-motion Desktop Featured Frame */
        featuredPhoto && (
          <div className="hidden md:block page-container pb-12">
            <button
              type="button"
              onClick={() => setLightboxIdx(featuredGlobalIndex)}
              className="group block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
            >
              <div
                style={{
                  backgroundColor: "var(--cinema-surface)",
                  borderColor: "var(--cinema-border)",
                }}
                className="relative w-full aspect-[16/9] max-h-[68vh] overflow-hidden border"
              >
                <Image
                  src={featuredPhoto.url}
                  alt={featuredTitle}
                  fill
                  sizes="(max-width: 1280px) 92vw, 1152px"
                  className="object-cover"
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-4">
                <h3 className="font-display font-semibold text-xl">
                  {featuredTitle}
                </h3>
                {featuredPhoto.description && (
                  <p
                    style={{ color: "var(--cinema-muted)" }}
                    className="text-sm truncate max-w-md"
                  >
                    {featuredPhoto.description}
                  </p>
                )}
              </div>
            </button>
          </div>
        )
      )}

      {/* =====================================================================
          3. ALL FRAMES EDITORIAL INDEX (Desktop & Tablet, Unboxed, Every Photo Accessible)
         ===================================================================== */}
      {count > 1 && (
        <div className="hidden md:block page-container pt-10 pb-20 lg:pb-28">
          <div className="flex items-baseline justify-between gap-4 mb-8">
            <h3 className="font-display font-semibold text-lg tracking-[-0.02em]">
              All frames
            </h3>
            <span
              style={{ color: "var(--cinema-muted)" }}
              className="text-xs tabular-nums"
            >
              Click any photo to view fullscreen
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8 lg:gap-x-6 lg:gap-y-10">
            {images.map((photo, idx) => {
              const label = getPhotoTitle(photo, idx);
              const aspect =
                idx % 5 === 0
                  ? "aspect-[4/5]"
                  : idx % 5 === 2
                    ? "aspect-[1/1]"
                    : "aspect-[4/3]";

              return (
                <button
                  key={`idx-${photo.id}`}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`Inspect ${label}`}
                  className="group block text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
                >
                  <div
                    style={{
                      backgroundColor: "var(--cinema-surface)",
                      borderColor: "var(--cinema-border)",
                    }}
                    className={cn(
                      "relative w-full overflow-hidden border",
                      aspect
                    )}
                  >
                    <Image
                      src={photo.url}
                      alt={label}
                      fill
                      loading="lazy"
                      sizes="(max-width: 1024px) 30vw, 23vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium truncate">
                      {label}
                    </span>
                    <span
                      style={{ color: "var(--cinema-muted)" }}
                      className="font-mono text-[11px] tabular-nums shrink-0"
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          4. MOBILE EDITORIAL FLOW (< 768px: Crisp, Zero Crooked Clipping, No Duplicates)
         ===================================================================== */}
      <div className="md:hidden page-container pb-16 space-y-10">
        {featuredPhoto && (
          <button
            type="button"
            onClick={() => setLightboxIdx(featuredGlobalIndex)}
            aria-label={`Inspect ${featuredTitle}`}
            className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
          >
            <div
              style={{
                backgroundColor: "var(--cinema-surface)",
                borderColor: "var(--cinema-border)",
              }}
              className="relative w-full aspect-[4/3] overflow-hidden border"
            >
              <Image
                src={featuredPhoto.url}
                alt={featuredTitle}
                fill
                sizes="94vw"
                className="object-cover"
              />
            </div>
            <div className="mt-3 space-y-1">
              <h3 className="font-display font-semibold text-lg tracking-[-0.02em]">
                {featuredTitle}
              </h3>
              {featuredPhoto.description && (
                <p
                  style={{ color: "var(--cinema-muted)" }}
                  className="text-xs leading-relaxed"
                >
                  {featuredPhoto.description}
                </p>
              )}
            </div>
          </button>
        )}

        {count > 1 && (
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-6">
            {images
              .map((photo, globalIdx) => ({ photo, globalIdx }))
              .filter(({ globalIdx }) => globalIdx !== featuredGlobalIndex)
              .map(({ photo, globalIdx }, mobileIdx) => {
                const label = getPhotoTitle(photo, globalIdx);
                const isWide = mobileIdx % 5 === 2;

                return (
                  <button
                    key={`mob-${photo.id}`}
                    type="button"
                    onClick={() => setLightboxIdx(globalIdx)}
                    aria-label={`Inspect ${label}`}
                    className={cn(
                      "block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-current",
                      isWide && "col-span-2"
                    )}
                  >
                    <div
                      style={{
                        backgroundColor: "var(--cinema-surface)",
                        borderColor: "var(--cinema-border)",
                      }}
                      className={cn(
                        "relative w-full overflow-hidden border",
                        isWide ? "aspect-[16/10]" : "aspect-[4/5]"
                      )}
                    >
                      <Image
                        src={photo.url}
                        alt={label}
                        fill
                        loading={mobileIdx < 4 ? "eager" : "lazy"}
                        sizes={isWide ? "94vw" : "46vw"}
                        className="object-cover"
                      />
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                      <span className="text-xs font-medium truncate">
                        {label}
                      </span>
                      <span
                        style={{ color: "var(--cinema-muted)" }}
                        className="font-mono text-[10px] tabular-nums shrink-0"
                      >
                        {String(globalIdx + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </button>
                );
              })}
          </div>
        )}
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
