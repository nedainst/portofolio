"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ImageIcon, Maximize2 } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { PhotoLightbox } from "../ui/PhotoLightbox";
import type { ParallaxPhotoAsset } from "./ParallaxVisuals";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { getWaifuPlacement } from "@/lib/works";
import { cn } from "@/lib/utils";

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

const LANE_RATIOS: ReadonlyArray<ReadonlyArray<string>> = [
  ["aspect-[3/4]", "aspect-[4/5]", "aspect-[10/13]"],
  ["aspect-[4/5]", "aspect-[3/4]", "aspect-[4/5]"],
  ["aspect-[10/13]", "aspect-[4/5]", "aspect-[3/4]"],
];

/**
 * Editorial Character Dossier & Asymmetric Parallax Exhibition (#waifu)
 * - Interactive Featured Character Dossier (portrait stage + live roster switcher)
 * - Counter-speed 3-lane exhibition wall respecting Studio lane placement
 * - Strict `object-top` framing so character faces are never cropped
 * - Full-screen portal lightbox inspection
 */
export function WaifuParallaxSection({
  enabled = true,
  images,
  doodlesVisible,
  copy,
  hasLandscapeBackdrop = false,
}: WaifuParallaxSectionProps) {
  void doodlesVisible;
  const c = copy ?? DEFAULT_SECTION_COPY.waifu;
  const rootRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const { parallaxEnabled, gsapEnabled, intensity, reducedMotion } =
    useAnimationConfig();

  const count = images.length;

  useEffect(() => {
    if (activeIdx >= count && count > 0) {
      setActiveIdx(0);
    }
  }, [activeIdx, count]);

  const selectCharacter = useCallback(
    (nextIndex: number) => {
      if (count === 0) return;
      const wrapped = ((nextIndex % count) + count) % count;
      setDirection(wrapped >= activeIdx ? 1 : -1);
      setActiveIdx(wrapped);
    },
    [activeIdx, count]
  );

  const stepCharacter = useCallback(
    (dir: 1 | -1) => {
      if (count <= 1) return;
      setDirection(dir);
      setActiveIdx((prev) => (prev + dir + count) % count);
    },
    [count]
  );

  // Respect Studio lane placement while keeping every photo in the Exhibition Wall
  const lanes = useMemo(() => {
    const cols: Array<Array<{ photo: ParallaxPhotoAsset; index: number }>> = [
      [],
      [],
      [],
    ];
    const autoItems: Array<{ photo: ParallaxPhotoAsset; index: number }> = [];

    images.forEach((photo, index) => {
      const placement = getWaifuPlacement(photo.category);
      if (placement === "left" || placement === "spot-left") {
        cols[0].push({ photo, index });
      } else if (placement === "center") {
        cols[1].push({ photo, index });
      } else if (placement === "right" || placement === "spot-right") {
        cols[2].push({ photo, index });
      } else {
        autoItems.push({ photo, index });
      }
    });

    autoItems.forEach((entry) => {
      let shortest = 0;
      if (cols[1].length < cols[shortest].length) shortest = 1;
      if (cols[2].length < cols[shortest].length) shortest = 2;
      cols[shortest].push(entry);
    });

    return cols;
  }, [images]);

  // Smooth counter-speed GSAP ScrollTrigger parallax on desktop/tablet exhibition lanes
  useEffect(() => {
    const root = rootRef.current;
    if (
      !enabled ||
      !c.enabled ||
      !root ||
      reducedMotion ||
      !gsapEnabled ||
      !parallaxEnabled ||
      count <= 1
    ) {
      return;
    }

    const mult =
      intensity === "subtle" ? 0.6 : intensity === "expressive" ? 1.15 : 0.9;
    const mm = gsap.matchMedia();

    const bindLanes = (travel: number) => {
      if (!root.isConnected) return;
      const wall = root.querySelector<HTMLElement>("[data-waifu-wall]");
      if (!wall) return;

      const lane1 = wall.querySelector<HTMLElement>("[data-waifu-lane='1']");
      const lane2 = wall.querySelector<HTMLElement>("[data-waifu-lane='2']");
      const lane3 = wall.querySelector<HTMLElement>("[data-waifu-lane='3']");

      if (lane1) {
        gsap.fromTo(
          lane1,
          { y: travel * 0.45 * mult },
          {
            y: -travel * 0.55 * mult,
            ease: "none",
            scrollTrigger: {
              trigger: wall,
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
          { y: -travel * 0.65 * mult },
          {
            y: travel * 0.75 * mult,
            ease: "none",
            scrollTrigger: {
              trigger: wall,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (lane3) {
        gsap.fromTo(
          lane3,
          { y: travel * 0.75 * mult },
          {
            y: -travel * 0.75 * mult,
            ease: "none",
            scrollTrigger: {
              trigger: wall,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    };

    mm.add("(min-width: 1024px)", () => bindLanes(44));
    mm.add("(min-width: 768px) and (max-width: 1023px)", () => bindLanes(24));

    return () => mm.revert();
  }, [
    enabled,
    c.enabled,
    reducedMotion,
    gsapEnabled,
    parallaxEnabled,
    intensity,
    count,
  ]);

  if (!enabled || !c.enabled) return null;

  const activePhoto = images[activeIdx] ?? images[0] ?? null;
  const activeName =
    activePhoto?.title && activePhoto.title !== "Untitled"
      ? activePhoto.title
      : `Character ${String(activeIdx + 1).padStart(2, "0")}`;

  return (
    <section
      id="waifu"
      ref={rootRef}
      aria-label="Anime Character Showcase"
      className="section-pad overflow-x-clip bg-transparent"
    >
      <div className="page-container">
        {/* Masthead */}
        <div className="mb-10 sm:mb-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="min-w-0 max-w-3xl">
            <h2 className="font-display font-bold tracking-[-0.03em] leading-[0.96] text-[clamp(2.1rem,5.2vw,4.35rem)] text-balance break-words">
              <MaskedTextReveal text={c.title} trigger="scroll" />
            </h2>
            {c.subtitle && (
              <p className="mt-3.5 text-sm sm:text-base text-muted leading-relaxed max-w-xl">
                {c.subtitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:flex-col lg:items-end lg:gap-1.5 shrink-0">
            {count > 0 && (
              <span className="font-mono text-xs tracking-[0.16em] uppercase text-ink/75">
                {String(count).padStart(2, "0")} Portraits
              </span>
            )}
            {c.annotation && (
              <p className="text-sm text-muted lg:text-right">{c.annotation}</p>
            )}
          </div>
        </div>

        {/* Empty State */}
        {count === 0 ? (
          <div className="rounded-[6px] border border-dashed border-ink/20 bg-paper/90 p-10 sm:p-14 text-center max-w-2xl mx-auto">
            <ImageIcon
              className="w-7 h-7 mx-auto text-muted mb-3"
              aria-hidden="true"
            />
            <p className="font-display font-semibold text-xl text-ink">
              Belum ada karakter yang ditampilkan
            </p>
            <p className="mt-2 text-sm text-muted leading-relaxed max-w-md mx-auto">
              Tambahkan foto karakter favoritmu lewat{" "}
              <span className="font-mono text-ink">/studio</span> pada tab Waifu
              Showcase agar tampil di galeri ini.
            </p>
          </div>
        ) : (
          <div className="space-y-16 sm:space-y-24">
            {/* 1. FEATURED CHARACTER DOSSIER STAGE */}
            {activePhoto && (
              <div
                className={cn(
                  "rounded-[6px] border border-ink/15 overflow-hidden",
                  hasLandscapeBackdrop
                    ? "bg-paper/92 shadow-[0_24px_64px_-28px_rgba(0,0,0,0.45)]"
                    : "bg-paper"
                )}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Left: Hero Character Portrait Frame */}
                  <div className="lg:col-span-6 relative bg-canvas/60 border-b lg:border-b-0 lg:border-r border-ink/12">
                    <div className="relative aspect-[4/5] sm:aspect-[5/6] lg:aspect-auto lg:h-full lg:min-h-[560px] w-full overflow-hidden">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.button
                          key={activePhoto.id}
                          type="button"
                          onClick={() => setLightboxIdx(activeIdx)}
                          aria-label={`Inspect ${activeName} fullscreen`}
                          initial={
                            reducedMotion
                              ? false
                              : { opacity: 0, x: direction * 20, scale: 1.02 }
                          }
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={
                            reducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, x: direction * -16, scale: 0.99 }
                          }
                          transition={{
                            duration: reducedMotion ? 0 : 0.34,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="group relative block w-full h-full cursor-zoom-in text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                        >
                          <Image
                            src={activePhoto.url}
                            alt={activeName}
                            fill
                            sizes="(max-width: 1024px) 94vw, 48vw"
                            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          />

                          {/* Subtle bottom edge gradient strictly for corner controls legibility */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
                          />

                          {/* Top-left exposure index */}
                          <span className="pointer-events-none absolute top-4 left-4 px-2.5 py-1 rounded-[3px] bg-black/65 text-white font-mono text-[11px] tracking-[0.16em]">
                            {String(activeIdx + 1).padStart(2, "0")} /{" "}
                            {String(count).padStart(2, "0")}
                          </span>

                          {/* Bottom-right inspect cue */}
                          <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-2 px-3 py-2 bg-black/75 text-white font-mono text-[11px] uppercase tracking-[0.14em] transition-colors group-hover:bg-white group-hover:text-black">
                            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Inspect</span>
                          </span>
                        </motion.button>
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Right: Dossier Info & Interactive Roster Switcher */}
                  <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7 min-w-0">
                    {/* Top: Active Character Details */}
                    <div className="space-y-5">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-xs tracking-[0.18em] uppercase text-muted">
                          Selected Plate {String(activeIdx + 1).padStart(2, "0")}
                        </span>

                        {count > 1 && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => stepCharacter(-1)}
                              aria-label="Karakter sebelumnya"
                              className="w-11 h-11 inline-flex items-center justify-center rounded-[4px] border border-ink/20 bg-canvas/50 text-ink hover:bg-ink hover:text-canvas active:scale-95 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                            >
                              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => stepCharacter(1)}
                              aria-label="Karakter berikutnya"
                              className="w-11 h-11 inline-flex items-center justify-center rounded-[4px] border border-ink/20 bg-canvas/50 text-ink hover:bg-ink hover:text-canvas active:scale-95 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                            >
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>

                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={`meta-${activePhoto.id}`}
                          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                          transition={{ duration: reducedMotion ? 0 : 0.24 }}
                          className="space-y-3"
                        >
                          <h3 className="font-display font-bold tracking-[-0.025em] leading-[1.02] text-[clamp(1.75rem,3.4vw,2.85rem)] text-ink break-words">
                            {activeName}
                          </h3>

                          {(activePhoto.description || c.spotlightBody) && (
                            <p className="text-sm sm:text-base text-muted leading-relaxed max-w-lg">
                              {activePhoto.description || c.spotlightBody}
                            </p>
                          )}
                        </motion.div>
                      </AnimatePresence>

                      {/* Editorial Spotlight Note from Studio (only if distinct from photo description) */}
                      {c.spotlightTitle && (
                        <div className="pt-4 border-t border-ink/10">
                          <p className="font-display font-medium text-sm sm:text-base text-ink/85 leading-snug">
                            {c.spotlightTitle}
                          </p>
                          {activePhoto.description && c.spotlightBody && (
                            <p className="mt-1 text-xs sm:text-sm text-muted leading-relaxed">
                              {c.spotlightBody}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Bottom: Character Roster Switcher */}
                    {count > 1 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-mono text-muted">
                          <span>ROSTER</span>
                          <span>
                            {String(activeIdx + 1).padStart(2, "0")} /{" "}
                            {String(count).padStart(2, "0")}
                          </span>
                        </div>

                        {/* Mobile/Tablet Horizontal Portrait Strip */}
                        <div
                          data-lenis-prevent
                          className="flex lg:hidden gap-2.5 overflow-x-auto overscroll-x-contain pb-1 no-scrollbar"
                        >
                          {images.map((photo, idx) => {
                            const isSelected = idx === activeIdx;
                            const label =
                              photo.title && photo.title !== "Untitled"
                                ? photo.title
                                : `Character ${idx + 1}`;
                            return (
                              <button
                                key={`mob-roster-${photo.id}`}
                                type="button"
                                onClick={() => selectCharacter(idx)}
                                aria-label={`Pilih ${label}`}
                                aria-pressed={isSelected}
                                className={cn(
                                  "relative shrink-0 w-16 h-20 rounded-[4px] overflow-hidden border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                                  isSelected
                                    ? "border-accent ring-1 ring-accent opacity-100"
                                    : "border-ink/15 opacity-60 hover:opacity-100"
                                )}
                              >
                                <Image
                                  src={photo.url}
                                  alt={label}
                                  fill
                                  sizes="64px"
                                  className="object-cover object-top"
                                />
                                <span className="absolute bottom-1 left-1 px-1 py-0.5 rounded-[2px] bg-black/70 text-white font-mono text-[9px] leading-none">
                                  {String(idx + 1).padStart(2, "0")}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Desktop Tactile Vertical Roster */}
                        <div
                          data-lenis-prevent
                          className="hidden lg:flex flex-col divide-y divide-ink/10 border border-ink/12 rounded-[4px] max-h-[256px] overflow-y-auto overscroll-y-contain bg-canvas/35"
                        >
                          {images.map((photo, idx) => {
                            const isSelected = idx === activeIdx;
                            const label =
                              photo.title && photo.title !== "Untitled"
                                ? photo.title
                                : `Character ${String(idx + 1).padStart(2, "0")}`;
                            return (
                              <button
                                key={`desk-roster-${photo.id}`}
                                type="button"
                                onClick={() => selectCharacter(idx)}
                                aria-pressed={isSelected}
                                className={cn(
                                  "group relative w-full flex items-center gap-3.5 px-3.5 py-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
                                  isSelected
                                    ? "bg-ink text-canvas"
                                    : "hover:bg-ink/[0.05] text-ink"
                                )}
                              >
                                {/* Active state edge marker */}
                                {isSelected && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute left-0 top-0 bottom-0 w-[3px] bg-accent"
                                  />
                                )}
                                <span
                                  className={cn(
                                    "font-mono text-[11px] w-6 shrink-0",
                                    isSelected ? "text-canvas/70" : "text-muted"
                                  )}
                                >
                                  {String(idx + 1).padStart(2, "0")}
                                </span>
                                <span className="relative w-9 h-11 rounded-[2px] overflow-hidden shrink-0 border border-current/15 bg-paper">
                                  <Image
                                    src={photo.url}
                                    alt=""
                                    fill
                                    sizes="40px"
                                    className="object-cover object-top"
                                  />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block font-display font-semibold text-sm truncate">
                                    {label}
                                  </span>
                                  {photo.description && (
                                    <span
                                      className={cn(
                                        "block text-xs truncate mt-0.5",
                                        isSelected
                                          ? "text-canvas/75"
                                          : "text-muted"
                                      )}
                                    >
                                      {photo.description}
                                    </span>
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 2. ASYMMETRIC EXHIBITION PARALLAX WALL (When 2+ portraits exist) */}
            {count > 1 && (
              <div>
                {/* Mobile Staggered 2-Column Editorial Spread */}
                <div className="grid grid-cols-2 gap-3.5 sm:hidden">
                  {images.map((photo, index) => {
                    const label =
                      photo.title && photo.title !== "Untitled"
                        ? photo.title
                        : `Plate ${String(index + 1).padStart(2, "0")}`;
                    return (
                      <article
                        key={`mob-wall-${photo.id}`}
                        className={cn(index % 2 === 1 && "mt-7")}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            selectCharacter(index);
                            setLightboxIdx(index);
                          }}
                          className="group block w-full text-left rounded-[5px] border border-ink/15 bg-paper/92 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          <div className="relative aspect-[3/4] w-full overflow-hidden bg-canvas/60">
                            <Image
                              src={photo.url}
                              alt={label}
                              fill
                              sizes="46vw"
                              className="object-cover object-top transition-transform duration-500 group-active:scale-[0.98]"
                            />
                            <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-[2px] bg-black/70 text-white font-mono text-[10px] leading-none">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                          </div>
                          <div className="px-2.5 py-2 border-t border-ink/10">
                            <p className="font-display font-semibold text-sm text-ink truncate">
                              {label}
                            </p>
                            {photo.description && (
                              <p className="text-[11px] text-muted truncate mt-0.5">
                                {photo.description}
                              </p>
                            )}
                          </div>
                        </button>
                      </article>
                    );
                  })}
                </div>

                {/* Tablet & Desktop 3-Lane Counter-Speed Parallax Exhibition */}
                <div
                  data-waifu-wall
                  className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-start"
                >
                  {lanes.map((laneItems, laneIdx) => (
                    <div
                      key={laneIdx}
                      data-waifu-lane={String(laneIdx + 1)}
                      className={cn(
                        "space-y-8 will-change-transform",
                        laneIdx === 1 && "lg:mt-16",
                        laneIdx === 2 && "lg:mt-8"
                      )}
                    >
                      {laneItems.map(({ photo, index }, itemOrder) => {
                        const label =
                          photo.title && photo.title !== "Untitled"
                            ? photo.title
                            : `Plate ${String(index + 1).padStart(2, "0")}`;
                        const ratioClass =
                          LANE_RATIOS[laneIdx][itemOrder % LANE_RATIOS[laneIdx].length];
                        const isActive = index === activeIdx;

                        return (
                          <article key={photo.id} className="group">
                            <button
                              type="button"
                              onClick={() => {
                                selectCharacter(index);
                                setLightboxIdx(index);
                              }}
                              className={cn(
                                "block w-full text-left cursor-zoom-in rounded-[5px] border bg-paper/92 overflow-hidden transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                                isActive
                                  ? "border-accent"
                                  : "border-ink/15 hover:border-ink/35"
                              )}
                            >
                              <div
                                className={cn(
                                  "relative w-full overflow-hidden bg-canvas/60",
                                  ratioClass
                                )}
                              >
                                <Image
                                  src={photo.url}
                                  alt={label}
                                  fill
                                  sizes="(max-width: 1024px) 46vw, 30vw"
                                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                                />
                                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-[2px] bg-black/70 text-white font-mono text-[10px] tracking-[0.14em]">
                                  {String(index + 1).padStart(2, "0")}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="absolute top-3 right-3 w-8 h-8 rounded-[3px] bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Maximize2 className="w-3.5 h-3.5" />
                                </span>
                              </div>

                              <div className="px-3.5 py-3 border-t border-ink/10">
                                <div className="flex items-baseline justify-between gap-3">
                                  <p className="font-display font-semibold text-base text-ink truncate group-hover:text-accent transition-colors">
                                    {label}
                                  </p>
                                  <span className="font-mono text-[11px] text-muted shrink-0">
                                    #{String(index + 1).padStart(2, "0")}
                                  </span>
                                </div>
                                {photo.description && (
                                  <p className="mt-1 text-xs sm:text-sm text-muted leading-relaxed line-clamp-2">
                                    {photo.description}
                                  </p>
                                )}
                              </div>
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <PhotoLightbox
        images={images}
        index={lightboxIdx}
        onIndexChange={(next) => {
          setLightboxIdx(next);
          setActiveIdx(next);
        }}
        onClose={() => setLightboxIdx(null)}
      />
    </section>
  );
}
