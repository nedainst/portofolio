"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, Camera, X } from "lucide-react";
import { DepthCarousel } from "../DepthCarousel";
import { ScrollExpand } from "../ScrollExpand";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { SectionHeader } from "../ui/SectionHeader";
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
  void doodlesVisible;
  const c = copy ?? DEFAULT_SECTION_COPY.archive;
  const { reducedMotion, gsapEnabled, parallaxEnabled, intensity } =
    useAnimationConfig();
  const sectionRef = useRef<HTMLElement>(null);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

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
        <SectionHeader title={c.title} />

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
              <div className="border border-ink/15 bg-paper p-10 sm:p-14 text-center max-w-2xl mx-auto">
                <Camera className="w-7 h-7 mx-auto text-muted mb-3" />
                <p className="font-display font-bold text-lg mb-1">
                  {c.emptyTitle}
                </p>
                <p className="text-sm text-muted">{c.emptyBody}</p>
              </div>
            </ScrollReveal>
          ) : reducedMotion ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleImages.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="relative aspect-[4/5] w-full overflow-hidden rounded-[4px] border border-ink/15 bg-paper cursor-zoom-in"
                >
                  <Image
                    src={photo.url}
                    alt={photo.title || `Photo ${idx + 1}`}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : (
            <DepthCarousel
              items={depthItems}
              reducedMotion={reducedMotion}
              onCenterClick={(idx) => setLightboxIdx(idx)}
            />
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
