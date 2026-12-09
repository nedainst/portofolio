"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ImageIcon, Maximize2, X } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { ScribbleUnderline, SketchFrame } from "../ui/HandDrawnPrimitives";
import { HandDrawnAnnotation, type ParallaxPhotoAsset } from "./ParallaxVisuals";
import { ScrollExpand } from "../ScrollExpand";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface LandscapeParallaxSectionProps {
  enabled?: boolean;
  images: ParallaxPhotoAsset[];
  ownerName: string;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["landscape"];
  belowContent?: React.ReactNode;
}

/**
 * DEDICATED LANDSCAPE PARALLAX SECTION (#landscape)
 * Built exclusively for widescreen 16:9 / 16:10 / 21:9 photography & panoramic scenery.
 */
export function LandscapeParallaxSection({
  enabled = true,
  images,
  ownerName,
  doodlesVisible,
  copy,
  belowContent,
}: LandscapeParallaxSectionProps) {
  const c = copy ?? DEFAULT_SECTION_COPY.landscape;
  const rootRef = useRef<HTMLElement>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const { parallaxEnabled, gsapEnabled, intensity, reducedMotion } =
    useAnimationConfig();

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight") {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % images.length));
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + images.length) % images.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, images.length]);

  useEffect(() => {
    const root = rootRef.current;
    if (
      !enabled ||
      !c.enabled ||
      !root ||
      reducedMotion ||
      !gsapEnabled ||
      !parallaxEnabled
    ) {
      return;
    }

    const mult =
      intensity === "subtle" ? 0.65 : intensity === "expressive" ? 1.2 : 1;

    const mm = gsap.matchMedia();

    const bindParallax = (heroTravel: number, plateTravel: number) => {
      if (!root.isConnected) return;

      const heroBg = root.querySelector<HTMLElement>("[data-ls-hero-bg]");
      if (heroBg) {
        gsap.fromTo(
          heroBg,
          { y: -heroTravel * mult, scale: 1.09 },
          {
            y: heroTravel * mult,
            scale: 1.0,
            ease: "none",
            scrollTrigger: {
              trigger: heroBg.closest("[data-ls-scene]") || heroBg,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const leftPlate = root.querySelector<HTMLElement>("[data-ls-plate-left]");
      if (leftPlate) {
        gsap.fromTo(
          leftPlate,
          { y: plateTravel * mult },
          {
            y: -plateTravel * mult,
            ease: "none",
            scrollTrigger: {
              trigger: leftPlate.closest("[data-ls-scene]") || leftPlate,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const rightPlate = root.querySelector<HTMLElement>("[data-ls-plate-right]");
      if (rightPlate) {
        gsap.fromTo(
          rightPlate,
          { y: -plateTravel * 0.7 * mult },
          {
            y: plateTravel * 1.15 * mult,
            ease: "none",
            scrollTrigger: {
              trigger: rightPlate.closest("[data-ls-scene]") || rightPlate,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const finalePlate = root.querySelector<HTMLElement>("[data-ls-finale]");
      if (finalePlate) {
        gsap.fromTo(
          finalePlate,
          { y: plateTravel * 0.9 * mult, scale: 1.035 },
          {
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: finalePlate.closest("[data-ls-scene]") || finalePlate,
              start: "top bottom",
              end: "center center",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    };

    mm.add("(min-width: 1024px)", () => bindParallax(46, 42));
    mm.add("(min-width: 768px) and (max-width: 1023px)", () =>
      bindParallax(30, 26)
    );
    mm.add("(max-width: 767px)", () => bindParallax(18, 14));

    return () => mm.revert();
  }, [enabled, c.enabled, reducedMotion, gsapEnabled, parallaxEnabled, intensity, images.length]);

  if (!enabled || !c.enabled) {
    return belowContent ? <>{belowContent}</> : null;
  }

  const heroPhoto = images[0] ?? null;
  const secondaryLeft = images[1] ?? null;
  const secondaryRight = images[2] ?? null;
  const finalePhoto = images[3] ?? null;
  const extraPhotos = images.slice(4);

  return (
    <section
      id="landscape"
      ref={rootRef}
      aria-label="Landscape Gallery"
      className="border-t border-ink/15 overflow-x-clip"
    >
      {/* 1. Full-Bleed Widescreen ScrollExpand Opening (or clean compact card if empty) */}
      {!heroPhoto ? (
        <>
          <div className="section-pad bg-canvas">
            <div className="page-container space-y-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  {c.eyebrow && <span className="text-ink">{c.eyebrow}</span>}
                  {c.eyebrow && (
                    <span aria-hidden="true" className="w-6 h-px bg-ink/30" />
                  )}
                  <span>00 FRAMES // {ownerName}</span>
                </div>
                {c.title && (
                  <h2 className="font-display font-extrabold tracking-tight leading-[0.98] text-[clamp(1.75rem,7vw,4rem)] text-balance">
                    <MaskedTextReveal text={c.title} trigger="scroll" stagger={0.05} />
                  </h2>
                )}
                {c.subtitle && (
                  <p className="text-sm sm:text-base text-muted leading-relaxed">
                    {c.subtitle}
                  </p>
                )}
              </div>
              <div className="aspect-[16/9] sm:aspect-[21/9] rounded-[4px] border border-dashed border-ink/20 bg-ink/[0.03] flex flex-col items-center justify-center gap-2.5 px-6 text-center">
                <ImageIcon className="w-7 h-7 text-muted/60" />
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink">
                  LANDSCAPE BANNER SLOT (16:9)
                </p>
                <p className="text-xs sm:text-sm text-muted max-w-md">
                  Upload foto landscape di <strong>/studio → Landscape</strong> untuk menampilkan banner widescreen di sini.
                </p>
              </div>
            </div>
          </div>
          {belowContent}
        </>
      ) : (
        <ScrollExpand
          initialRadius={24}
          belowContent={!secondaryLeft && !secondaryRight && !finalePhoto ? belowContent : undefined}
          overlay={
            c.title || c.subtitle ? (
              <>
                {/* Bottom legibility scrim only when text exists */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                />

                <div className="page-container relative z-10 py-10 sm:py-14 lg:py-16 text-white">
                  <div className="max-w-3xl space-y-3">
                    {c.title && (
                      <h2 className="font-display font-extrabold tracking-tight leading-[0.96] text-[clamp(1.85rem,6.5vw,4.25rem)] text-balance">
                        <MaskedTextReveal
                          text={c.title}
                          trigger="scroll"
                          stagger={0.05}
                        />
                      </h2>
                    )}

                    {c.subtitle && (
                      <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
                        {c.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              </>
            ) : undefined
          }
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(0)}
            aria-label={`Inspect ${heroPhoto.title || "Landscape banner"}`}
            className="relative block w-full h-full cursor-zoom-in group"
          >
            <Image
              src={heroPhoto.url}
              alt={heroPhoto.title || "Landscape scenery"}
              fill
              sizes="100vw"
              priority
              className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
            />
          </button>
        </ScrollExpand>
      )}

      {/* 2. Counter-Moving Widescreen Plates (when 2+ photos exist) */}
      {(secondaryLeft || secondaryRight) && (
        <div data-ls-scene="spread" className="section-pad bg-canvas relative">
          <div className="page-container">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
              {secondaryLeft && (
                <div
                  data-ls-plate-left
                  className="md:col-span-7 will-change-transform"
                >
                  <SketchFrame
                    showFrame={doodlesVisible}
                    className="p-2 bg-paper/40"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(1)}
                      className="group relative block w-full aspect-[16/10] overflow-hidden rounded-[2px] cursor-zoom-in"
                    >
                      <Image
                        src={secondaryLeft.url}
                        alt={secondaryLeft.title || "Landscape plate 02"}
                        fill
                        sizes="(max-width: 768px) 92vw, 56vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/55 text-white flex items-center justify-center opacity-85 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  </SketchFrame>
                  {secondaryLeft.title && (
                    <p className="mt-3 text-sm font-medium text-ink truncate">
                      {secondaryLeft.title}
                    </p>
                  )}
                </div>
              )}

              {secondaryRight && (
                <div
                  data-ls-plate-right
                  className="md:col-span-5 md:mt-16 will-change-transform"
                >
                  <SketchFrame
                    showFrame={doodlesVisible}
                    className="p-2 bg-paper/40"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(2)}
                      className="group relative block w-full aspect-[16/10] overflow-hidden rounded-[2px] cursor-zoom-in"
                    >
                      <Image
                        src={secondaryRight.url}
                        alt={secondaryRight.title || "Landscape plate 03"}
                        fill
                        sizes="(max-width: 768px) 92vw, 40vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/55 text-white flex items-center justify-center opacity-85 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  </SketchFrame>
                  {secondaryRight.title && (
                    <p className="mt-3 text-sm font-medium text-ink truncate">
                      {secondaryRight.title}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. Panoramic 21:9 Finale Plate (when 4+ photos exist) */}
      {finalePhoto && (
        <div data-ls-scene="finale" className="pb-16 sm:pb-24 bg-canvas">
          <div className="page-container">
            <div data-ls-finale className="will-change-transform">
              <SketchFrame
                showFrame={doodlesVisible}
                className="p-2 bg-paper/40"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(3)}
                  className="group relative block w-full aspect-[16/9] sm:aspect-[21/9] overflow-hidden rounded-[2px] cursor-zoom-in"
                >
                  <Image
                    src={finalePhoto.url}
                    alt={finalePhoto.title || "Landscape panorama"}
                    fill
                    sizes="(max-width: 640px) 92vw, 90vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                  />
                </button>
              </SketchFrame>
              {finalePhoto.title && (
                <p className="mt-3 text-sm font-medium text-ink truncate">
                  {finalePhoto.title}
                </p>
              )}
            </div>

            {/* Extra Landscape Photos Grid */}
            {extraPhotos.length > 0 && (
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {extraPhotos.map((photo, idx) => (
                  <div key={photo.id}>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(idx + 4)}
                      className="group relative block w-full aspect-[16/9] overflow-hidden rounded-[2px] border border-ink/15 cursor-zoom-in"
                    >
                      <Image
                        src={photo.url}
                        alt={photo.title || "Landscape photo"}
                        fill
                        sizes="(max-width: 640px) 92vw, 45vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </button>
                    {photo.title && (
                      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                        {photo.title}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {doodlesVisible && (
              <ScribbleUnderline className="mt-8 w-28 text-orange/65" animated={false} />
            )}
          </div>
        </div>
      )}

      {/* Render belowContent after extra landscape plates if 2+ landscape photos exist */}
      {heroPhoto && (secondaryLeft || secondaryRight || finalePhoto) && belowContent}

      {/* Lightbox */}
      {lightboxIdx !== null && images[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[90] bg-canvas/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-6xl w-full flex flex-col items-center gap-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="self-end w-11 h-11 inline-flex items-center justify-center border border-ink/30 rounded-[2px] hover:bg-ink hover:text-canvas transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="relative w-full aspect-[16/9] max-h-[76vh] border border-ink/20 bg-paper">
              <Image
                src={images[lightboxIdx].url}
                alt={images[lightboxIdx].title || "Landscape"}
                fill
                sizes="92vw"
                className="object-contain"
              />
            </div>
            <div className="w-full flex items-center justify-between gap-4">
              <div>
                <p className="font-display font-bold text-lg">
                  {images[lightboxIdx].title || "Landscape Frame"}
                </p>
                {images[lightboxIdx].description && (
                  <p className="text-sm text-muted">
                    {images[lightboxIdx].description}
                  </p>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx(
                        (lightboxIdx - 1 + images.length) % images.length
                      )
                    }
                    aria-label="Previous"
                    className="w-11 h-11 inline-flex items-center justify-center border border-ink/30 rounded-[2px] hover:bg-ink hover:text-canvas transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx + 1) % images.length)
                    }
                    aria-label="Next"
                    className="w-11 h-11 inline-flex items-center justify-center border border-ink/30 rounded-[2px] hover:bg-ink hover:text-canvas transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
