"use client";

import React, { useCallback, useRef, useState } from "react";
import Image from "next/image";
import {
  ImageIcon,
  Maximize2,
  RotateCw,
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

function getRarityTag(index: number): { label: string; glow: string } {
  if (index === 0) return { label: "SP", glow: "from-amber-200 via-yellow-300 to-amber-500" };
  if (index < 3) return { label: "SSR", glow: "from-sky-300 via-indigo-300 to-purple-400" };
  return { label: "SR", glow: "from-zinc-200 via-slate-300 to-zinc-400" };
}

/**
 * Single Interactive 3D Holographic Trading Card (Authentic 5:7 TCG ratio)
 * - Smooth 60fps pointer-driven 3D tilt + prismatic holographic foil & glare (0 React re-renders on move)
 * - Click / Enter to flip 180deg in 3D and read collector notes on card back
 * - Dedicated Fullscreen inspect button opening PhotoLightbox
 */
function HoloCharacterCard({
  photo,
  index,
  total,
  fallbackNote,
  reducedMotion,
  onHover,
  onInspect,
}: {
  photo: ParallaxPhotoAsset;
  index: number;
  total: number;
  fallbackNote?: string;
  reducedMotion: boolean;
  onHover: (idx: number) => void;
  onInspect: (idx: number) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [hovering, setHovering] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const foilRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  const name = getCharacterName(photo, index);
  const serial = `${String(index + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`;
  const rarity = getRarityTag(index);
  const note = (photo.description || fallbackNote || "").trim();

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || e.pointerType !== "mouse") return;
      const el = stageRef.current;
      const tiltEl = tiltRef.current;
      if (!el || !tiltEl) return;

      const rect = el.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

      const rotY = (px - 0.5) * 20;
      const rotX = (0.5 - py) * 18;
      const bgX = Math.round(px * 100);
      const bgY = Math.round(py * 100);

      tiltEl.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`;

      if (foilRef.current) {
        foilRef.current.style.backgroundPosition = `${bgX}% ${bgY}%`;
        foilRef.current.style.opacity = "0.55";
      }
      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(circle at ${bgX}% ${bgY}%, rgba(255,255,255,0.44) 0%, rgba(147,197,253,0.16) 28%, transparent 62%)`;
        glareRef.current.style.opacity = "1";
      }
    },
    [reducedMotion]
  );

  const resetTilt = useCallback(() => {
    setHovering(false);
    if (tiltRef.current) {
      tiltRef.current.style.transform =
        "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    }
    if (foilRef.current) {
      foilRef.current.style.opacity = "0";
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
  }, []);

  return (
    <div
      ref={stageRef}
      onPointerEnter={() => {
        setHovering(true);
        onHover(index);
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      style={{ perspective: "1100px" }}
      className="snap-center shrink-0 w-[78vw] max-w-[310px] sm:w-full sm:max-w-[340px] mx-auto select-none"
    >
      {/* 3D Mouse Tilt Wrapper */}
      <div
        ref={tiltRef}
        style={{
          transformStyle: "preserve-3d",
          transition: hovering
            ? "transform 90ms ease-out"
            : "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="relative w-full aspect-[5/7] will-change-transform"
      >
        {/* 180deg Flip Card Container */}
        <div
          role="button"
          tabIndex={0}
          aria-label={`${name} collectible card. Press to flip card.`}
          aria-pressed={flipped}
          onClick={() => setFlipped((prev) => !prev)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setFlipped((prev) => !prev);
            }
          }}
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            transition: reducedMotion
              ? "none"
              : "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="relative w-full h-full cursor-pointer rounded-[22px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]"
        >
          {/* =================================================================
              FRONT FACE: HOLOGRAPHIC FOIL COLLECTOR CARD
             ================================================================= */}
          <div
            style={{ backfaceVisibility: "hidden" }}
            className="absolute inset-0 rounded-[22px] p-[6px] bg-gradient-to-br from-white/30 via-white/10 to-[#2c67ed]/35 shadow-[0_28px_64px_-22px_rgba(0,0,0,0.92)]"
          >
            <div className="relative w-full h-full rounded-[17px] overflow-hidden bg-[#090d16]">
              {/* Full-Bleed Portrait Artwork (object-top protects faces) */}
              <Image
                src={photo.url}
                alt={name}
                fill
                loading={index < 3 ? "eager" : "lazy"}
                sizes="(max-width: 640px) 78vw, 340px"
                className="object-cover object-top"
              />

              {/* Prismatic Holographic Foil Layer (follows tilt angle) */}
              <div
                ref={foilRef}
                aria-hidden="true"
                style={{
                  opacity: 0,
                  backgroundImage:
                    "linear-gradient(115deg, transparent 15%, rgba(96,165,250,0.55) 32%, rgba(244,114,182,0.48) 48%, rgba(250,204,21,0.45) 62%, rgba(52,211,153,0.48) 76%, transparent 90%)",
                  backgroundSize: "240% 240%",
                  mixBlendMode: "color-dodge",
                  transition: "opacity 280ms ease",
                }}
                className="pointer-events-none absolute inset-0 z-10"
              />

              {/* Specular Glare Hotspot */}
              <div
                ref={glareRef}
                aria-hidden="true"
                style={{
                  opacity: 0,
                  mixBlendMode: "overlay",
                  transition: "opacity 280ms ease",
                }}
                className="pointer-events-none absolute inset-0 z-10"
              />

              {/* Fine Inner Foil Hairline Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-[12px] border border-white/20 z-20"
              />

              {/* Top Collector Strip: Rarity Foil Stamp + Serial & Inspect */}
              <div className="absolute top-4 inset-x-4 z-30 flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "px-2.5 py-0.5 rounded-md bg-gradient-to-r text-[#030712] font-mono text-[11px] font-black tracking-[0.14em] shadow-lg",
                    rarity.glow
                  )}
                >
                  {rarity.label}
                </span>

                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-md border border-white/15 font-mono text-[10px] text-white/90 tabular-nums">
                    #{serial}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspect(index);
                    }}
                    aria-label={`Inspect ${name} fullscreen`}
                    className="w-7 h-7 rounded-md bg-black/55 hover:bg-white text-white hover:text-black backdrop-blur-md border border-white/15 inline-flex items-center justify-center transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Bottom Nameplate Gradient & Collector Footer */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 pt-20 pb-5 px-5 bg-gradient-to-t from-[#030712]/95 via-[#030712]/65 to-transparent">
                <div className="flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.02em] text-white leading-tight truncate drop-shadow">
                      {name}
                    </h3>
                    {note && (
                      <p className="mt-1 text-xs text-zinc-300 line-clamp-1">
                        {note}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-300/85 shrink-0">
                    <RotateCw className="w-3 h-3" aria-hidden="true" />
                    <span>Flip</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================================
              BACK FACE: COLLECTOR LORE & FULLSCREEN ACTION
             ================================================================= */}
          <div
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            className="absolute inset-0 rounded-[22px] p-[6px] bg-gradient-to-br from-[#2c67ed]/55 via-white/15 to-white/25 shadow-[0_28px_64px_-22px_rgba(0,0,0,0.92)]"
          >
            <div className="relative w-full h-full rounded-[17px] overflow-hidden bg-[#0a0f1c] p-6 flex flex-col justify-between text-left border border-white/10">
              {/* Subtle blurred artwork texture on card back */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                <Image
                  src={photo.url}
                  alt=""
                  fill
                  sizes="340px"
                  className="object-cover scale-125 blur-2xl opacity-20"
                />
                <div className="absolute inset-0 bg-[#070b15]/80" />
              </div>

              <div className="relative z-10 flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                <span
                  className={cn(
                    "px-2.5 py-0.5 rounded-md bg-gradient-to-r text-[#030712] font-mono text-[11px] font-black tracking-[0.14em]",
                    rarity.glow
                  )}
                >
                  {rarity.label} EDITION
                </span>
                <span className="font-mono text-xs text-zinc-400 tabular-nums">
                  NO. {serial}
                </span>
              </div>

              <div className="relative z-10 my-auto py-4 space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-white/20 shrink-0">
                    <Image
                      src={photo.url}
                      alt={name}
                      fill
                      sizes="56px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#60a5fa]">
                      Character Card
                    </p>
                    <h4 className="font-display font-bold text-xl text-white truncate">
                      {name}
                    </h4>
                  </div>
                </div>

                <p className="text-sm text-zinc-300 leading-relaxed">
                  {note ||
                    "Favorite character card preserved in personal collection."}
                </p>
              </div>

              <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onInspect(index);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-xs font-semibold brand-blue-glow transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Full Artwork</span>
                </button>
                <span className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-[11px] text-zinc-300">
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Front</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 3D Holographic Trading Cards Showcase (#waifu):
 * - Interactive 5:7 collectible anime cards with real-time 3D tilt, prismatic foil & specular glare
 * - Click any card to flip 180deg for collector lore, or click Fullscreen for PhotoLightbox
 * - Ambient cover-matched glow behind the deck inside the dark Personal Zone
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
  const [ambientIdx, setAmbientIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  if (!enabled || !c.enabled) return null;

  const count = images.length;
  const safeAmbientIdx = count > 0 ? Math.min(ambientIdx, count - 1) : 0;
  const ambientPhoto = images[safeAmbientIdx] ?? null;

  return (
    <section
      id="waifu"
      aria-label="Holographic Character Card Collection"
      className="relative z-10 py-16 sm:py-24 overflow-x-clip"
    >
      {/* Subtle Ambient Aura Matched to Hovered Card */}
      {ambientPhoto && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden z-0"
        >
          <Image
            src={ambientPhoto.url}
            alt=""
            fill
            sizes="100vw"
            className="object-cover scale-125 blur-[120px] opacity-20 saturate-150 transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#030712] via-[#030712]/70 to-[#030712]" />
        </div>
      )}

      <div className="page-container relative z-10">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-semibold text-[#60a5fa] mb-4">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Holographic Card Collection</span>
          </div>
          <h2 className="font-display font-bold tracking-[-0.03em] leading-[1.06] text-[clamp(2.1rem,5vw,3.6rem)] text-white">
            {c.title || "Favorite Characters"}
          </h2>
          {c.subtitle && (
            <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
              {c.subtitle}
            </p>
          )}
          {count > 0 && (
            <p className="mt-3 text-xs text-zinc-500">
              Hover to tilt holo foil · Click any card to flip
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
        ) : (
          <>
            {/* Mobile Horizontal Snap Booster-Pack Carousel */}
            <div className="sm:hidden flex gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar px-4 -mx-5 pb-4">
              {images.map((photo, idx) => (
                <HoloCharacterCard
                  key={`mob-card-${photo.id}`}
                  photo={photo}
                  index={idx}
                  total={count}
                  fallbackNote={c.spotlightBody}
                  reducedMotion={reducedMotion}
                  onHover={setAmbientIdx}
                  onInspect={setLightboxIdx}
                />
              ))}
            </div>

            {/* Tablet & Desktop Centered Collector Grid (1-3 per row) */}
            <div
              className={cn(
                "hidden sm:grid gap-7 lg:gap-9 justify-items-center",
                count === 1
                  ? "grid-cols-1 max-w-sm mx-auto"
                  : count === 2
                    ? "grid-cols-2 max-w-3xl mx-auto"
                    : "sm:grid-cols-2 lg:grid-cols-3"
              )}
            >
              {images.map((photo, idx) => (
                <HoloCharacterCard
                  key={`desk-card-${photo.id}`}
                  photo={photo}
                  index={idx}
                  total={count}
                  fallbackNote={c.spotlightBody}
                  reducedMotion={reducedMotion}
                  onHover={setAmbientIdx}
                  onInspect={setLightboxIdx}
                />
              ))}
            </div>
          </>
        )}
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
