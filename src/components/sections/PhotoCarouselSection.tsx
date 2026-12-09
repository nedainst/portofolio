"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  LayoutGrid,
  Layers,
  Maximize2,
  X,
} from "lucide-react";
import { DepthCarousel } from "../DepthCarousel";
import { ScrollExpand } from "../ScrollExpand";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { ScribbleUnderline } from "../ui/HandDrawnPrimitives";
import { ScrollReveal } from "../animations/AnimationWrappers";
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

export function PhotoCarouselSection({
  enabled,
  images,
  doodlesVisible,
  copy,
  enableFiltersAndLightbox = false,
}: {
  enabled: boolean;
  images: CarouselPhoto[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["archive"];
  showArchiveLink?: boolean;
  enableFiltersAndLightbox?: boolean;
}) {
  const c = copy ?? DEFAULT_SECTION_COPY.archive;
  const { reducedMotion, gsapEnabled, parallaxEnabled, intensity } =
    useAnimationConfig();
  const sectionRef = useRef<HTMLElement>(null);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [viewMode, setViewMode] = useState<"deck" | "grid">("deck");

  const categories = useMemo(() => {
    const set = new Set<string>();
    images.forEach((img) => {
      if (img.category) set.add(img.category);
    });
    return Array.from(set);
  }, [images]);

  const visibleImages = useMemo(() => {
    if (!selectedCategory) return images;
    return images.filter((img) => img.category === selectedCategory);
  }, [images, selectedCategory]);

  const count = visibleImages.length;

  const depthItems = useMemo(
    () =>
      visibleImages.map((img, idx) => ({
        id: img.id,
        src: img.url,
        alt: img.title && img.title !== "Untitled" ? img.title : `Photo ${idx + 1}`,
        title: img.title && img.title !== "Untitled" ? img.title : "",
        subtitle: img.description || "",
      })),
    [visibleImages]
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % visibleImages.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleImages.length) % visibleImages.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, visibleImages.length]);

  useEffect(() => {
    const root = sectionRef.current;
    if (
      !enabled ||
      c.enabled === false ||
      !root ||
      reducedMotion ||
      !gsapEnabled ||
      !parallaxEnabled
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mult =
      intensity === "subtle" ? 0.65 : intensity === "expressive" ? 1.2 : 1;
    const mm = gsap.matchMedia();

    const bind = (travel: number) => {
      if (!root.isConnected) return;
      const stage = root.querySelector<HTMLElement>("[data-archive-stage]");
      if (stage) {
        gsap.fromTo(
          stage,
          { y: travel * mult },
          {
            y: -travel * 0.55 * mult,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    };

    mm.add("(min-width: 1024px)", () => bind(32));
    mm.add("(min-width: 768px) and (max-width: 1023px)", () => bind(20));
    mm.add("(max-width: 767px)", () => bind(10));

    return () => mm.revert();
  }, [enabled, c.enabled, reducedMotion, gsapEnabled, parallaxEnabled, intensity]);

  if (!enabled || c.enabled === false) return null;

  const btn =
    "w-11 h-11 inline-flex items-center justify-center border border-ink/30 rounded-[2px] hover:bg-ink hover:text-canvas transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

  const backdropUrl = c.backdropImage?.trim() || "";
  const hasBackdrop = Boolean(backdropUrl);

  const activePhoto = visibleImages[activeIdx] ?? visibleImages[0] ?? null;

  const archiveSection = (
    <section
      id="archive"
      ref={sectionRef}
      aria-label="Visual Archive"
      className={cn(
        "section-pad overflow-x-clip",
        hasBackdrop ? "bg-transparent" : "border-t border-ink/15 bg-canvas"
      )}
    >
      <div className="page-container">
        {/* Editorial Masthead with View Mode Switcher */}
        <div className="pb-8 sm:pb-10 border-b border-ink/15 mb-8 sm:mb-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="min-w-0 max-w-3xl">
              <h2 className="font-display font-extrabold tracking-tight leading-[0.95] text-[clamp(1.85rem,5.5vw,4.25rem)] text-balance break-words">
                <MaskedTextReveal text={c.title} trigger="scroll" />
              </h2>
              {doodlesVisible && (
                <ScribbleUnderline className="mt-3 w-28 sm:w-36 text-orange/80" />
              )}
              {c.annotation && (
                <p className="font-hand text-xl sm:text-2xl text-muted mt-3">
                  {c.annotation}
                </p>
              )}
            </div>

            {count > 0 && (
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <span className="px-3 py-2 rounded-lg border border-ink/15 bg-paper/80 backdrop-blur-sm font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                  {String(count).padStart(2, "0")} FRAMES
                </span>

                {!reducedMotion && (
                  <div
                    role="group"
                    aria-label="Tampilan galeri"
                    className="inline-flex items-center p-1 rounded-xl border border-ink/15 bg-paper/85 backdrop-blur-sm"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode("deck")}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-mono text-[11px] uppercase tracking-[0.14em] transition-colors",
                        viewMode === "deck"
                          ? "bg-ink text-canvas font-semibold"
                          : "text-muted hover:text-ink"
                      )}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>3D Deck</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("grid")}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-mono text-[11px] uppercase tracking-[0.14em] transition-colors",
                        viewMode === "grid"
                          ? "bg-ink text-canvas font-semibold"
                          : "text-muted hover:text-ink"
                      )}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Grid</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div data-archive-stage className="will-change-transform">
          {enableFiltersAndLightbox && categories.length > 1 && (
            <div className="mb-8 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className={cn(
                  "min-h-[44px] px-3.5 text-xs font-mono uppercase tracking-wider border rounded-[2px] transition-colors",
                  !selectedCategory
                    ? "bg-ink text-canvas border-ink"
                    : "bg-paper text-ink border-ink/20 hover:border-ink"
                )}
              >
                All ({images.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    setSelectedCategory((prev) => (prev === cat ? null : cat))
                  }
                  className={cn(
                    "min-h-[44px] px-3.5 text-xs font-mono uppercase tracking-wider border rounded-[2px] transition-colors",
                    selectedCategory === cat
                      ? "bg-ink text-canvas border-ink"
                      : "bg-paper text-ink border-ink/20 hover:border-ink"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {count === 0 ? (
            <ScrollReveal variant="up">
              <div className="border border-ink/15 bg-paper/85 backdrop-blur-md rounded-2xl p-10 sm:p-14 text-center max-w-2xl mx-auto">
                <Camera className="w-7 h-7 mx-auto text-muted mb-3" />
                <p className="font-display font-bold text-lg mb-1">
                  {c.emptyTitle}
                </p>
                <p className="text-sm text-muted">{c.emptyBody}</p>
              </div>
            </ScrollReveal>
          ) : reducedMotion || viewMode === "grid" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {visibleImages.map((photo, idx) => {
                const label =
                  photo.title && photo.title !== "Untitled"
                    ? photo.title
                    : `Frame ${String(idx + 1).padStart(2, "0")}`;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-ink/15 bg-paper shadow-sm cursor-zoom-in text-left"
                  >
                    <Image
                      src={photo.url}
                      alt={label}
                      fill
                      sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 23vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm text-white font-mono text-[10px] tracking-[0.16em]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/55 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                    <div className="absolute inset-x-3 bottom-3 text-white">
                      <p className="font-display font-bold text-xs sm:text-sm truncate">
                        {label}
                      </p>
                      {photo.description && (
                        <p className="text-[11px] text-white/75 truncate">
                          {photo.description}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              className={cn(
                "rounded-2xl border border-ink/15 p-4 sm:p-7 lg:p-9 transition-colors",
                hasBackdrop
                  ? "bg-paper/75 backdrop-blur-md shadow-[0_28px_80px_-32px_rgba(0,0,0,0.55)]"
                  : "bg-paper/55 shadow-[0_20px_60px_-32px_rgba(0,0,0,0.22)]"
              )}
            >
              <DepthCarousel
                items={depthItems}
                activeIndex={activeIdx}
                onActiveChange={setActiveIdx}
                reducedMotion={reducedMotion}
                onCenterClick={(idx) => setLightboxIdx(idx)}
              />

              {/* Synced Interactive Thumbnail Filmstrip & Fullscreen Trigger */}
              {count > 1 && (
                <div className="mt-6 pt-5 border-t border-ink/15 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 overflow-x-auto overscroll-x-contain max-w-full pb-1">
                    {visibleImages.map((photo, idx) => {
                      const isCurrent = idx === activeIdx;
                      return (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setActiveIdx(idx)}
                          aria-label={`Select photo ${idx + 1}`}
                          className={cn(
                            "relative w-12 h-14 sm:w-14 sm:h-16 rounded-lg overflow-hidden shrink-0 border transition-all duration-300",
                            isCurrent
                              ? "border-accent ring-2 ring-accent/50 scale-105 opacity-100"
                              : "border-ink/20 opacity-50 hover:opacity-90"
                          )}
                        >
                          <Image
                            src={photo.url}
                            alt={photo.title || `Thumbnail ${idx + 1}`}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>

                  {activePhoto && (
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(activeIdx)}
                      className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-lg border border-ink/25 bg-canvas/85 text-ink font-mono text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-ink hover:text-canvas transition-colors shrink-0"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Fullscreen</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIdx !== null && visibleImages[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image Lightbox"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[80] bg-canvas/95 backdrop-blur-md flex flex-col justify-between p-5 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-4 border-b border-ink/15 pb-3"
          >
            <span className="font-display font-bold text-sm sm:text-base text-ink truncate">
              {visibleImages[lightboxIdx].title &&
              visibleImages[lightboxIdx].title !== "Untitled"
                ? visibleImages[lightboxIdx].title
                : `Photo ${lightboxIdx + 1}`}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className={btn}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex-1 my-6 max-w-4xl w-full mx-auto"
          >
            <Image
              src={visibleImages[lightboxIdx].url}
              alt={visibleImages[lightboxIdx].title || `Photo ${lightboxIdx + 1}`}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-4 border-t border-ink/15 pt-3"
          >
            <p className="text-sm text-muted truncate">
              {visibleImages[lightboxIdx].description || ""}
            </p>
            {count > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + count) % count)
                  }
                  aria-label="Previous image"
                  className={btn}
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % count)}
                  aria-label="Next image"
                  className={btn}
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );

  if (!hasBackdrop) {
    return archiveSection;
  }

  return (
    <div
      id="documentation-landscape"
      className="border-t border-ink/15 overflow-x-clip"
    >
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
                    <h2 className="font-display font-extrabold tracking-tight leading-[0.96] text-[clamp(1.85rem,6.5vw,4.25rem)] text-balance">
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
