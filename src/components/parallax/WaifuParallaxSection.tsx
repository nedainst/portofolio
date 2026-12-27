"use client";

import React, { useCallback, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Maximize2,
  Sparkles,
} from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { PhotoLightbox } from "../ui/PhotoLightbox";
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

function getCharacterName(photo: ParallaxPhotoAsset, idx: number): string {
  const clean = (photo.title || "").trim();
  if (clean && clean.toLowerCase() !== "untitled") return clean;
  return `Character ${String(idx + 1).padStart(2, "0")}`;
}

/**
 * Cinematic Character Select Showcase (#waifu):
 * - Ambient cover-tinted dark glass atmosphere matching the Personal Lounge
 * - Desktop & Tablet: Fluid expanding vertical character panels (hover/click to expand)
 *   with strict `object-top` portrait framing so character faces are never cropped
 * - Mobile: Dedicated tall rounded-3xl hero spotlight + touch avatar selector dock
 * - Fullscreen PhotoLightbox inspection + full keyboard navigation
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

  const count = images.length;
  const safeIdx = count > 0 ? Math.min(activeIdx, count - 1) : 0;

  // Keep desktop expanding deck crisp (up to 6 simultaneous panels; window follows activeIdx if >6)
  const visiblePanels = useMemo(() => {
    const all = images.map((photo, globalIndex) => ({ photo, globalIndex }));
    if (all.length <= 6) return all;

    const half = 2;
    let start = Math.max(0, safeIdx - half);
    if (start + 6 > all.length) {
      start = Math.max(0, all.length - 6);
    }
    return all.slice(start, start + 6);
  }, [images, safeIdx]);

  const stepCharacter = useCallback(
    (dir: -1 | 1) => {
      if (count <= 1) return;
      setActiveIdx((prev) => (prev + dir + count) % count);
    },
    [count]
  );

  if (!enabled || !c.enabled) return null;

  const activePhoto = images[safeIdx] ?? null;
  const activeName = activePhoto ? getCharacterName(activePhoto, safeIdx) : "";

  return (
    <section
      id="waifu"
      aria-label="Anime Character Showcase"
      className="relative z-10 py-16 sm:py-24"
    >
      <div className="page-container">
        {/* Centered Clean Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-semibold text-[#60a5fa] mb-4">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Character Showcase</span>
          </div>
          <h2 className="font-display font-bold tracking-[-0.03em] leading-[1.06] text-[clamp(2.1rem,5vw,3.6rem)] text-white">
            {c.title || "Favorite Characters"}
          </h2>
          {c.subtitle && (
            <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
              {c.subtitle}
            </p>
          )}
        </div>

        {/* Empty State */}
        {count === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.03] p-10 sm:p-14 text-center max-w-xl mx-auto space-y-3">
            <ImageIcon
              className="w-8 h-8 mx-auto text-zinc-400"
              aria-hidden="true"
            />
            <p className="font-display font-bold text-xl text-white">
              Belum ada karakter yang ditampilkan
            </p>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Upload foto karakter favoritmu lewat{" "}
              <strong className="text-white">/studio -&gt; Waifu Showcase</strong>.
            </p>
          </div>
        ) : activePhoto ? (
          <div className="relative rounded-[28px] border border-white/12 bg-[#0d111a]/92 p-4 sm:p-6 overflow-hidden shadow-[0_32px_90px_-28px_rgba(0,0,0,0.9)]">
            {/* Ambient Blurred Character Artwork Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <Image
                src={activePhoto.url}
                alt=""
                fill
                sizes="100vw"
                className="object-cover scale-125 blur-[95px] opacity-25 saturate-150 transition-opacity duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#090d16]/70 via-[#090d16]/65 to-[#050810]/92" />
            </div>

            <div className="relative z-10 space-y-5">
              {/* ===============================================================
                  DESKTOP & TABLET: EXPANDING CHARACTER SELECT PANELS
                 =============================================================== */}
              <div
                role="region"
                aria-label="Interactive Character Panels"
                className="hidden md:flex h-[500px] lg:h-[580px] gap-3 select-none"
              >
                {visiblePanels.map(({ photo, globalIndex }) => {
                  const isActive = globalIndex === safeIdx;
                  const name = getCharacterName(photo, globalIndex);
                  const indexStr = String(globalIndex + 1).padStart(2, "0");

                  return (
                    <article
                      key={photo.id}
                      role="button"
                      tabIndex={0}
                      aria-expanded={isActive}
                      aria-label={`${name} (${indexStr})`}
                      onMouseEnter={() => setActiveIdx(globalIndex)}
                      onFocus={() => setActiveIdx(globalIndex)}
                      onClick={() => {
                        if (isActive) {
                          setLightboxIdx(globalIndex);
                        } else {
                          setActiveIdx(globalIndex);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowRight") {
                          e.preventDefault();
                          stepCharacter(1);
                        } else if (e.key === "ArrowLeft") {
                          e.preventDefault();
                          stepCharacter(-1);
                        } else if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          if (isActive) setLightboxIdx(globalIndex);
                          else setActiveIdx(globalIndex);
                        }
                      }}
                      style={{
                        flexGrow: isActive
                          ? count <= 2
                            ? 2.2
                            : 3.4
                          : 0.72,
                        flexBasis: "0%",
                      }}
                      className={cn(
                        "group relative h-full min-w-0 rounded-2xl overflow-hidden cursor-pointer border transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                        isActive
                          ? "border-white/25 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]"
                          : "border-white/10 hover:border-white/20"
                      )}
                    >
                      <Image
                        src={photo.url}
                        alt={name}
                        fill
                        sizes={isActive ? "52vw" : "18vw"}
                        className={cn(
                          "object-cover object-top transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                          isActive
                            ? "scale-[1.02] brightness-100 saturate-105"
                            : "scale-100 brightness-[0.55] saturate-[0.72] group-hover:brightness-[0.72]"
                        )}
                      />

                      {/* Readability gradient */}
                      <div
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute inset-0 transition-opacity duration-500",
                          isActive
                            ? "bg-gradient-to-t from-[#030712]/92 via-[#030712]/25 to-transparent opacity-100"
                            : "bg-gradient-to-t from-[#030712]/85 via-transparent to-[#030712]/35 opacity-100"
                        )}
                      />

                      {/* Top Number Pill */}
                      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold tabular-nums backdrop-blur-md border transition-colors",
                            isActive
                              ? "bg-[#2c67ed] border-[#2c67ed] text-white"
                              : "bg-black/45 border-white/15 text-white/80"
                          )}
                        >
                          {indexStr}
                        </span>

                        {isActive && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLightboxIdx(globalIndex);
                            }}
                            aria-label={`Inspect ${name} fullscreen`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white text-white hover:text-black backdrop-blur-md border border-white/20 text-xs font-semibold transition-colors"
                          >
                            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Inspect</span>
                          </button>
                        )}
                      </div>

                      {/* Inactive Vertical Name Label */}
                      {!isActive && (
                        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-center">
                          <span
                            style={{ writingMode: "vertical-rl" }}
                            className="font-display font-bold text-sm tracking-wide text-white/85 rotate-180 max-h-48 truncate"
                          >
                            {name}
                          </span>
                        </div>
                      )}

                      {/* Active Expanded Character Info */}
                      <div
                        className={cn(
                          "absolute inset-x-0 bottom-0 z-10 p-6 lg:p-8 transition-all duration-500",
                          isActive
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 translate-y-4 pointer-events-none"
                        )}
                      >
                        <h3 className="font-display font-bold tracking-[-0.03em] leading-[1.02] text-2xl lg:text-4xl text-white">
                          {name}
                        </h3>
                        {(photo.description || c.spotlightBody) && (
                          <p className="mt-2.5 text-sm lg:text-base text-zinc-200/90 leading-relaxed max-w-lg line-clamp-2">
                            {photo.description || c.spotlightBody}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* ===============================================================
                  MOBILE (< 768px): HERO CHARACTER SPOTLIGHT + AVATAR DOCK
                 =============================================================== */}
              <div className="md:hidden space-y-4">
                <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-zinc-900 border border-white/15">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.button
                      key={activePhoto.id}
                      type="button"
                      onClick={() => setLightboxIdx(safeIdx)}
                      aria-label={`Inspect ${activeName}`}
                      initial={reducedMotion ? false : { opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="relative block w-full h-full text-left"
                    >
                      <Image
                        src={activePhoto.url}
                        alt={activeName}
                        fill
                        sizes="92vw"
                        className="object-cover object-top"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030712]/92 via-[#030712]/20 to-transparent"
                      />
                      <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-[#2c67ed] text-white font-mono text-[11px] font-semibold">
                        {String(safeIdx + 1).padStart(2, "0")} /{" "}
                        {String(count).padStart(2, "0")}
                      </span>
                      <span className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white flex items-center justify-center">
                        <Maximize2 className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <h3 className="font-display font-bold text-2xl text-white">
                          {activeName}
                        </h3>
                        {(activePhoto.description || c.spotlightBody) && (
                          <p className="mt-1.5 text-xs text-zinc-200/90 leading-relaxed line-clamp-2">
                            {activePhoto.description || c.spotlightBody}
                          </p>
                        )}
                      </div>
                    </motion.button>
                  </AnimatePresence>
                </div>
              </div>

              {/* ===============================================================
                  BOTTOM CHARACTER ROSTER DOCK & PREV/NEXT CONTROLS
                 =============================================================== */}
              {count > 1 && (
                <div className="flex items-center justify-between gap-4 pt-1">
                  <div
                    data-lenis-prevent
                    className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
                  >
                    {images.map((photo, idx) => {
                      const isSelected = idx === safeIdx;
                      const label = getCharacterName(photo, idx);
                      return (
                        <button
                          key={`dock-${photo.id}`}
                          type="button"
                          onClick={() => setActiveIdx(idx)}
                          aria-label={`Select ${label}`}
                          aria-pressed={isSelected}
                          className={cn(
                            "relative shrink-0 w-12 h-14 sm:w-14 sm:h-16 rounded-xl overflow-hidden border-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                            isSelected
                              ? "border-[#2c67ed] scale-105 opacity-100 shadow-[0_0_18px_rgba(44,103,237,0.5)]"
                              : "border-white/15 opacity-55 hover:opacity-100"
                          )}
                        >
                          <Image
                            src={photo.url}
                            alt={label}
                            fill
                            sizes="56px"
                            className="object-cover object-top"
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => stepCharacter(-1)}
                      aria-label="Previous character"
                      className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.06] hover:bg-[#2c67ed] hover:border-[#2c67ed] text-white inline-flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepCharacter(1)}
                      aria-label="Next character"
                      className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.06] hover:bg-[#2c67ed] hover:border-[#2c67ed] text-white inline-flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}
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
