"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Camera } from "lucide-react";
import { PhotoLightbox } from "../ui/PhotoLightbox";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { MAX_TUNNEL_ITEMS, getTunnelSlot } from "@/lib/memory-archive-layout";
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
  return `Moment ${String(index + 1).padStart(2, "0")}`;
}

/**
 * 3D Z-Axis Fly-Through Photo Gallery (Light Zone #fafafa):
 * - Desktop & Tablet: Pinned sticky 3D perspective tunnel where photographs emerge from
 *   the distant center and fly smoothly forward & outward toward the viewer on scroll
 * - Clean white-framed rounded-2xl gallery index below so every photo is 1-click inspectable
 * - Mobile: Crisp 2-column white-framed rounded-2xl photo mosaic with full PhotoLightbox
 */
export function GallerySection({
  id = "archive",
  images,
  title,
  description,
  emptyTitle = "Gallery Ready",
  emptyBody = "Upload your photographs in /studio -> Gallery Manager to populate the 3D photo gallery.",
  hasBackdrop = false,
}: GallerySectionProps) {
  void hasBackdrop;
  const { gsapEnabled, reducedMotion } = useAnimationConfig();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const runwayRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const count = images.length;
  const tunnelEntries = useMemo(
    () =>
      images
        .slice(0, MAX_TUNNEL_ITEMS)
        .map((photo, globalIndex) => ({ photo, globalIndex })),
    [images]
  );

  const scrollRefs = useMemo(
    () => ({
      runwayRef,
      cardRefs,
      progressFillRef,
    }),
    []
  );

  const animateTunnel = gsapEnabled && !reducedMotion && count > 0;

  useMemoryArchiveScroll({
    enabled: animateTunnel,
    itemCount: tunnelEntries.length,
    gsapEnabled,
    reducedMotion,
    refs: scrollRefs,
  });

  const resolvedTitle = useMemo(() => {
    const clean = (title || "").trim();
    if (!clean || clean === "Contact Sheet & Frames.") {
      return "Memory Archive";
    }
    return clean;
  }, [title]);

  const resolvedDescription = useMemo(() => {
    const clean = (description || "").trim();
    if (!clean || clean === "swipe or pick frame") {
      return "Moments, places, and frames captured along the journey.";
    }
    return clean;
  }, [description]);

  if (count === 0) {
    return (
      <section id={id} aria-label="Memory Archive" className="relative z-10 py-16">
        <div className="page-container text-center">
          <h2 className="font-display font-black tracking-[-0.03em] text-4xl sm:text-5xl text-zinc-950">
            {resolvedTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-500 max-w-lg mx-auto">
            {resolvedDescription}
          </p>
          <div className="mt-10 max-w-md mx-auto rounded-2xl light-elevated-card p-8 text-center">
            <Camera className="w-6 h-6 text-[#2c67ed] mx-auto mb-3" aria-hidden="true" />
            <p className="font-display font-bold text-lg text-zinc-950">{emptyTitle}</p>
            <p className="mt-1.5 text-sm text-zinc-500">{emptyBody}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id={id} aria-label="Memory Archive" className="relative z-10">
      {/* Section Header */}
      <div className="page-container pt-14 sm:pt-20 pb-8 text-center">
        <h2 className="font-display font-black tracking-[-0.03em] text-4xl sm:text-5xl text-zinc-950">
          {resolvedTitle}
        </h2>
        <p className="mt-3 text-sm sm:text-base text-zinc-500 max-w-xl mx-auto">
          {resolvedDescription}
        </p>
        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setLightboxIdx(0)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-sm font-semibold brand-blue-glow transition-all"
          >
            <span>Open Gallery ({count})</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* DESKTOP & TABLET 3D Z-AXIS FLY-THROUGH PHOTO TUNNEL */}
      {animateTunnel && (
        <div
          ref={runwayRef}
          className="hidden md:block relative h-[230svh] lg:h-[260svh] w-full"
        >
          <div
            style={{ perspective: "1200px" }}
            className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center"
          >
            {/* Subtle Center Tunnel Anchor Text */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none text-center px-6 z-0"
            >
              <p className="font-display font-black uppercase tracking-[-0.04em] text-[clamp(3rem,8vw,7rem)] text-zinc-950/[0.06] leading-none">
                ARCHIVE
              </p>
            </div>

            {/* Flying 3D White-Framed Photographs */}
            <div className="absolute inset-0 z-10">
              {tunnelEntries.map(({ photo, globalIndex }, idx) => {
                const slot = getTunnelSlot(idx);
                const label = getPhotoTitle(photo, globalIndex);

                return (
                  <div
                    key={photo.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    style={{
                      left: "50%",
                      top: "50%",
                      width: slot.width,
                      zIndex: 10 + idx,
                    }}
                    className="absolute will-change-transform"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(globalIndex)}
                      aria-label={`Inspect ${label}`}
                      className="group block w-full rounded-2xl bg-white p-2 border border-zinc-200/80 shadow-[0_24px_54px_-18px_rgba(9,9,11,0.22)] cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]"
                    >
                      <div
                        className={cn(
                          "relative w-full rounded-xl overflow-hidden bg-zinc-100",
                          slot.aspectClass
                        )}
                      >
                        <Image
                          src={photo.url}
                          alt={label}
                          fill
                          loading={idx < 4 ? "eager" : "lazy"}
                          sizes="(max-width: 1024px) 28vw, 24vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Quiet Bottom Tunnel Progress Bar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-7 z-20 flex flex-col items-center gap-2"
            >
              <span className="text-xs font-medium text-zinc-400">
                Scroll to fly through frames
              </span>
              <div className="w-36 h-1 rounded-full bg-zinc-200 overflow-hidden">
                <div
                  ref={progressFillRef}
                  style={{ transform: "scaleX(0)" }}
                  className="h-full w-full bg-[#2c67ed] origin-left will-change-transform"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CLEAN WHITE-FRAMED MOSAIC (Always accessible on Mobile + Quick Index on Desktop) */}
      <div className="page-container pt-6 pb-16 sm:pb-24">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {images.map((photo, idx) => {
            const label = getPhotoTitle(photo, idx);
            return (
              <button
                key={`tile-${photo.id}`}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                aria-label={`Inspect ${label}`}
                className="group block rounded-2xl light-elevated-card p-2 text-left transition-transform duration-300 hover:-translate-y-1 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]"
              >
                <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-zinc-100">
                  <Image
                    src={photo.url}
                    alt={label}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 46vw, 24vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <PhotoLightbox
        images={images}
        index={lightboxIdx}
        onIndexChange={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
      />
    </section>
  );
}
