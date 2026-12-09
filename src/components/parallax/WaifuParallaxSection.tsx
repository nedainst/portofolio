"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, Sparkles, X } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { ScribbleUnderline, SketchFrame } from "../ui/HandDrawnPrimitives";
import type { ParallaxPhotoAsset } from "./ParallaxVisuals";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { getWaifuPlacement } from "@/lib/works";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface WaifuParallaxSectionProps {
  enabled?: boolean;
  images: ParallaxPhotoAsset[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["waifu"];
  hasLandscapeBackdrop?: boolean;
}

/**
 * DEDICATED WAIFU ANIME PARALLAX SHOWCASE (#waifu)
 * Engineered specifically for portrait & square anime character art (`object-top` framing so faces are never cropped):
 * - 3-lane counter-speed portrait parallax gallery
 * - Editorial spotlight band with counter-moving character frames
 * - Full-screen lightbox inspection
 */
export function WaifuParallaxSection({
  enabled = true,
  images,
  doodlesVisible,
  copy,
  hasLandscapeBackdrop = false,
}: WaifuParallaxSectionProps) {
  const c = copy ?? DEFAULT_SECTION_COPY.waifu;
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

    const bindWaifuParallax = (laneTravel: number, spotTravel: number) => {
      if (!root.isConnected) return;

      const lane1 = root.querySelector<HTMLElement>("[data-waifu-lane='1']");
      const lane2 = root.querySelector<HTMLElement>("[data-waifu-lane='2']");
      const lane3 = root.querySelector<HTMLElement>("[data-waifu-lane='3']");
      const galleryTrigger =
        root.querySelector<HTMLElement>("[data-waifu-gallery]") || root;

      if (lane1) {
        gsap.fromTo(
          lane1,
          { y: laneTravel * 0.5 * mult },
          {
            y: -laneTravel * 0.6 * mult,
            ease: "none",
            scrollTrigger: {
              trigger: galleryTrigger,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (lane2) {
        gsap.fromTo(
          lane2,
          { y: -laneTravel * 0.7 * mult },
          {
            y: laneTravel * 0.85 * mult,
            ease: "none",
            scrollTrigger: {
              trigger: galleryTrigger,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (lane3) {
        gsap.fromTo(
          lane3,
          { y: laneTravel * 0.9 * mult },
          {
            y: -laneTravel * 0.9 * mult,
            ease: "none",
            scrollTrigger: {
              trigger: galleryTrigger,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.55,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const spotLeft = root.querySelector<HTMLElement>("[data-waifu-spot-left]");
      const spotRight = root.querySelector<HTMLElement>(
        "[data-waifu-spot-right]"
      );
      const spotTrigger =
        root.querySelector<HTMLElement>("[data-waifu-spotlight]") || root;

      if (spotLeft) {
        gsap.fromTo(
          spotLeft,
          { y: spotTravel * mult, rotate: -1.2 },
          {
            y: -spotTravel * mult,
            rotate: 0.8,
            ease: "none",
            scrollTrigger: {
              trigger: spotTrigger,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (spotRight) {
        gsap.fromTo(
          spotRight,
          { y: -spotTravel * 0.8 * mult, rotate: 1.2 },
          {
            y: spotTravel * 1.1 * mult,
            rotate: -0.8,
            ease: "none",
            scrollTrigger: {
              trigger: spotTrigger,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.55,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    };

    mm.add("(min-width: 1024px)", () => bindWaifuParallax(52, 46));
    mm.add("(min-width: 768px) and (max-width: 1023px)", () =>
      bindWaifuParallax(32, 28)
    );
    mm.add("(max-width: 767px)", () => bindWaifuParallax(26, 22));

    return () => mm.revert();
  }, [enabled, c.enabled, reducedMotion, gsapEnabled, parallaxEnabled, intensity, images.length]);

  if (!enabled || !c.enabled) return null;

  // Distribute waifu images across the 3 parallax lanes + spotlight slots respecting Studio placement
  const lanes: Array<Array<{ photo: ParallaxPhotoAsset; index: number }>> = [
    [],
    [],
    [],
  ];
  const autoItems: Array<{ photo: ParallaxPhotoAsset; index: number }> = [];
  let explicitSpotLeft: { photo: ParallaxPhotoAsset; index: number } | null = null;
  let explicitSpotRight: { photo: ParallaxPhotoAsset; index: number } | null = null;

  images.forEach((photo, index) => {
    const placement = getWaifuPlacement(photo.category);
    if (placement === "spot-left") {
      if (!explicitSpotLeft) explicitSpotLeft = { photo, index };
      else autoItems.push({ photo, index });
    } else if (placement === "spot-right") {
      if (!explicitSpotRight) explicitSpotRight = { photo, index };
      else autoItems.push({ photo, index });
    } else if (placement === "left") {
      lanes[0].push({ photo, index });
    } else if (placement === "center") {
      lanes[1].push({ photo, index });
    } else if (placement === "right") {
      lanes[2].push({ photo, index });
    } else {
      autoItems.push({ photo, index });
    }
  });

  // Balance "auto" photos across whichever lane currently has the fewest items
  autoItems.forEach((entry) => {
    let shortest = 0;
    if (lanes[1].length < lanes[shortest].length) shortest = 1;
    if (lanes[2].length < lanes[shortest].length) shortest = 2;
    lanes[shortest].push(entry);
  });

  const spotlightLeftEntry: { photo: ParallaxPhotoAsset; index: number } | null =
    explicitSpotLeft ?? (images[0] ? { photo: images[0], index: 0 } : null);
  const spotlightRightEntry: { photo: ParallaxPhotoAsset; index: number } | null =
    explicitSpotRight ??
    (images[1]
      ? { photo: images[1], index: 1 }
      : images[0]
        ? { photo: images[0], index: 0 }
        : null);
  const spotlightLeft = spotlightLeftEntry?.photo ?? null;
  const spotlightRight = spotlightRightEntry?.photo ?? null;

  return (
    <section
      id="waifu"
      ref={rootRef}
      aria-label="Anime Waifu Showcase"
      className={
        hasLandscapeBackdrop
          ? "section-pad overflow-x-clip bg-transparent"
          : "section-pad border-t border-ink/15 bg-canvas overflow-x-clip"
      }
    >
      <div className="page-container">
        {/* Editorial Masthead */}
        <div className="pb-8 sm:pb-12 border-b border-ink/15 mb-12 sm:mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-end">
            <div className="lg:col-span-8 min-w-0">
              <h2 className="font-display font-extrabold tracking-tight leading-[0.95] text-[clamp(1.85rem,5.5vw,4.25rem)] text-balance break-words">
                <MaskedTextReveal text={c.title} trigger="scroll" />
              </h2>
              {doodlesVisible && (
                <ScribbleUnderline className="mt-3 w-28 sm:w-36 text-orange/80" />
              )}
            </div>

            {(c.annotation || c.subtitle) && (
              <div className="lg:col-span-4 lg:text-right">
                {c.annotation && (
                  <p className="font-hand text-xl sm:text-2xl text-accent leading-snug">
                    {c.annotation}
                  </p>
                )}
                {c.subtitle && (
                  <p className="mt-2 text-sm text-muted leading-relaxed">
                    {c.subtitle}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 1. Multi-Speed 3-Lane Portrait Parallax Gallery */}
        {images.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="aspect-[3/4] rounded-[4px] border border-dashed border-ink/25 bg-ink/[0.03] flex flex-col items-center justify-center gap-3 p-6 text-center"
              >
                <Sparkles className="w-6 h-6 text-muted/70" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink">
                  WAIFU SLOT 0{slot}
                </span>
                <p className="text-xs text-muted leading-relaxed max-w-[200px]">
                  Upload foto anime di <strong>/studio → Waifu Showcase</strong> untuk memajang karakter favoritmu.
                </p>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Mobile Horizontal Swipeable Editorial Reel (<640px) */}
            <div className="sm:hidden mb-12">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                Geser untuk melihat galeri -&gt;
              </p>
              <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory overscroll-x-contain no-scrollbar -mx-5 px-5 pb-3">
                {images.map((photo, index) => (
                  <article
                    key={`mobile-${photo.id}`}
                    className="w-[74vw] max-w-[276px] shrink-0 snap-center"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(index)}
                      className="group relative block w-full aspect-[3/4] overflow-hidden rounded-2xl border border-ink/20 bg-paper shadow-[0_18px_40px_-16px_rgba(0,0,0,0.45)] active:scale-[0.98] transition-transform text-left"
                    >
                      <Image
                        src={photo.url}
                        alt={photo.title || `Waifu ${index + 1}`}
                        fill
                        sizes="76vw"
                        className="object-cover object-top"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-sm text-white font-mono text-[10px] tracking-[0.16em]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {(photo.title || photo.description) && (
                        <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 text-white">
                          {photo.title && (
                            <p className="font-display font-bold text-base truncate">
                              {photo.title}
                            </p>
                          )}
                          {photo.description && (
                            <p className="text-[11px] text-white/80 truncate mt-0.5">
                              {photo.description}
                            </p>
                          )}
                        </div>
                      )}
                    </button>
                  </article>
                ))}
              </div>
            </div>

            {/* Tablet & Desktop 2/3-Lane Multi-Speed Parallax Grid */}
            <div
              data-waifu-gallery
              className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-8 items-start mb-14 sm:mb-20 lg:mb-28"
            >
              {lanes.map((laneItems, laneIdx) => (
                <div
                  key={laneIdx}
                  data-waifu-lane={String(laneIdx + 1)}
                  className={`space-y-8 will-change-transform ${
                    laneIdx === 1 ? "lg:mt-14" : laneIdx === 2 ? "lg:mt-6" : ""
                  }`}
                >
                  {laneItems.map(({ photo, index }) => (
                    <article key={photo.id} className="group">
                      <SketchFrame
                        showFrame={doodlesVisible}
                        className="p-2 bg-ink/[0.03]"
                      >
                        <button
                          type="button"
                          onClick={() => setLightboxIdx(index)}
                          className="relative block w-full aspect-[3/4] overflow-hidden rounded-[2px] cursor-zoom-in bg-paper"
                        >
                          <Image
                            src={photo.url}
                            alt={photo.title || `Waifu ${index + 1}`}
                            fill
                            sizes="(max-width: 1024px) 46vw, 30vw"
                            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04] group-active:scale-[0.98]"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                          />
                          {photo.title && (
                            <div className="pointer-events-none absolute inset-x-3.5 bottom-3 text-left">
                              <p className="font-display font-bold text-base text-white truncate">
                                {photo.title}
                              </p>
                            </div>
                          )}
                        </button>
                      </SketchFrame>
                      {photo.description && (
                        <p className="mt-2.5 text-xs text-muted leading-relaxed px-1">
                          {photo.description}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}

        {/* 2. Counter-Moving Spotlight Band */}
        {images.length > 0 && (
          <div
            data-waifu-spotlight
            className="pt-14 sm:pt-20 border-t border-ink/15"
          >
            <div className="grid grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-10 items-center">
              <div
                data-waifu-spot-left
                className="col-span-1 lg:col-span-3 order-2 lg:order-1 will-change-transform"
              >
                {spotlightLeft && (
                  <SketchFrame
                    showFrame={doodlesVisible}
                    className="p-2 bg-ink/[0.03]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx(spotlightLeftEntry?.index ?? 0)
                      }
                      className="relative block w-full aspect-[4/5] overflow-hidden rounded-[2px] cursor-zoom-in"
                    >
                      <Image
                        src={spotlightLeft.url}
                        alt={spotlightLeft.title || "Waifu spotlight A"}
                        fill
                        sizes="(max-width: 1024px) 85vw, 24vw"
                        className="object-cover object-top"
                      />
                    </button>
                  </SketchFrame>
                )}
              </div>

              <div className="col-span-2 lg:col-span-6 order-1 lg:order-2 lg:px-4 space-y-4 sm:space-y-5 text-left lg:text-center min-w-0">
                <h3 className="font-display font-extrabold tracking-tight leading-[1.02] text-[clamp(1.65rem,3.8vw,3rem)] text-balance">
                  {c.spotlightTitle}
                </h3>
                {doodlesVisible && (
                  <div className="lg:flex lg:justify-center">
                    <ScribbleUnderline
                      className="w-32 sm:w-40 text-orange/80"
                      animated={false}
                    />
                  </div>
                )}
                <p className="text-base sm:text-lg text-ink/80 leading-relaxed max-w-lg lg:mx-auto">
                  {c.spotlightBody}
                </p>
              </div>

              <div
                data-waifu-spot-right
                className="col-span-1 lg:col-span-3 order-3 will-change-transform"
              >
                {spotlightRight && (
                  <SketchFrame
                    showFrame={doodlesVisible}
                    className="p-2 bg-ink/[0.03]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx(
                          spotlightRightEntry?.index ??
                            (images.length > 1 ? 1 : 0)
                        )
                      }
                      className="relative block w-full aspect-[3/4] overflow-hidden rounded-[2px] cursor-zoom-in"
                    >
                      <Image
                        src={spotlightRight.url}
                        alt={spotlightRight.title || "Waifu spotlight B"}
                        fill
                        sizes="(max-width: 1024px) 60vw, 24vw"
                        className="object-cover object-top"
                      />
                    </button>
                  </SketchFrame>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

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
            className="relative max-w-4xl w-full flex flex-col items-center gap-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="self-end w-11 h-11 inline-flex items-center justify-center border border-ink/30 rounded-[2px] hover:bg-ink hover:text-canvas transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] max-h-[76vh] border border-ink/20 bg-paper">
              <Image
                src={images[lightboxIdx].url}
                alt={images[lightboxIdx].title || "Waifu"}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>
            <div className="w-full flex items-center justify-between gap-4">
              <div>
                <p className="font-display font-bold text-lg">
                  {images[lightboxIdx].title || `Waifu #${lightboxIdx + 1}`}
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
