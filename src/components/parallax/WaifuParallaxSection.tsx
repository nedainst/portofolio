"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ImageIcon, Maximize2 } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { PhotoLightbox, type LightboxPhotoItem } from "../ui/PhotoLightbox";
import type { ParallaxPhotoAsset } from "./ParallaxVisuals";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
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

function getRealTitle(title?: string | null): string | null {
  const clean = (title || "").trim();
  if (!clean || clean.toLowerCase() === "untitled") return null;
  return clean;
}

function isGifUrl(url: string): boolean {
  return /\.gif(\?|$)/i.test(url);
}

// Deterministic starry accent dots matching Hero night atmosphere
const WAIFU_STARS = [
  { x: 9, y: 14, r: 1.3, o: 0.7 },
  { x: 18, y: 27, r: 1.0, o: 0.45 },
  { x: 28, y: 11, r: 1.5, o: 0.75 },
  { x: 42, y: 16, r: 1.0, o: 0.45 },
  { x: 58, y: 12, r: 1.4, o: 0.7 },
  { x: 72, y: 19, r: 1.1, o: 0.55 },
  { x: 84, y: 10, r: 1.6, o: 0.8 },
  { x: 91, y: 28, r: 1.0, o: 0.48 },
  { x: 14, y: 76, r: 1.1, o: 0.42 },
  { x: 86, y: 78, r: 1.2, o: 0.46 },
];

// Deterministic wing positions for up to 4 flanking side photos around the centerpiece
interface WingSlotConfig {
  positionClass: string;
  sizeClass: string;
  zIndexClass: string;
  initialRotate: number;
  scrollFrom: { xPercent: number; yPercent: number; scale: number; opacity: number };
  scrollTo: { xPercent: number; yPercent: number; scale: number; rotate: number; opacity: number };
  pointerDepth: { dx: number; dy: number };
}

const WING_SLOTS: WingSlotConfig[] = [
  // 0: Upper-Left (distant wing)
  {
    positionClass: "left-[2.5%] lg:left-[5%] xl:left-[7%] top-[13%] lg:top-[14%]",
    sizeClass: "w-[22vw] max-w-[285px] min-w-[170px] aspect-[4/3]",
    zIndexClass: "z-[10]",
    initialRotate: -5.5,
    scrollFrom: { xPercent: 18, yPercent: 24, scale: 0.88, opacity: 0.72 },
    scrollTo: { xPercent: -24, yPercent: -24, scale: 1.07, rotate: -10, opacity: 1 },
    pointerDepth: { dx: -16, dy: -10 },
  },
  // 1: Upper-Right (distant wing)
  {
    positionClass: "right-[2.5%] lg:right-[5%] xl:right-[7%] top-[14%] lg:top-[15%]",
    sizeClass: "w-[21vw] max-w-[270px] min-w-[165px] aspect-square",
    zIndexClass: "z-[10]",
    initialRotate: 5,
    scrollFrom: { xPercent: -18, yPercent: 22, scale: 0.88, opacity: 0.72 },
    scrollTo: { xPercent: 24, yPercent: -20, scale: 1.07, rotate: 9.5, opacity: 1 },
    pointerDepth: { dx: -15, dy: -9 },
  },
  // 2: Lower-Left (closer foreground wing — faster parallax)
  {
    positionClass: "left-[3.5%] lg:left-[6.5%] xl:left-[9%] bottom-[10%] lg:bottom-[11%]",
    sizeClass: "w-[20vw] max-w-[255px] min-w-[160px] aspect-square",
    zIndexClass: "z-[15]",
    initialRotate: 4,
    scrollFrom: { xPercent: 14, yPercent: -16, scale: 0.9, opacity: 0.78 },
    scrollTo: { xPercent: -36, yPercent: 22, scale: 1.14, rotate: 8.5, opacity: 1 },
    pointerDepth: { dx: 22, dy: 12 },
  },
  // 3: Lower-Right (closer foreground wing — faster parallax)
  {
    positionClass: "right-[3.5%] lg:right-[6.5%] xl:right-[9%] bottom-[10%] lg:bottom-[11%]",
    sizeClass: "w-[20vw] max-w-[255px] min-w-[160px] aspect-square",
    zIndexClass: "z-[15]",
    initialRotate: -4.5,
    scrollFrom: { xPercent: -14, yPercent: -14, scale: 0.9, opacity: 0.78 },
    scrollTo: { xPercent: 36, yPercent: 24, scale: 1.14, rotate: -9, opacity: 1 },
    pointerDepth: { dx: 22, dy: 12 },
  },
];

/**
 * Hero-Style Multi-Depth Waifu Parallax Stage (#waifu):
 * - Mirrors HeroSection's signature sticky parallax architecture:
 *   glowing moonlit night aura -> giant sandwiched typography -> centerpiece portrait
 *   flanked by multi-depth floating side photos on the left & right edges
 * - All artwork (portrait fanart, 16:9 art, animated GIFs) renders 100% uncropped inside
 *   crisp dark gallery frames with zero text colliding over images
 * - Smooth Lenis-synced ScrollTrigger parallax (scrub: 0.15) + 60fps desktop mouse depth
 * - Dedicated clean staggered mobile layout with zero overlap or horizontal overflow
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
  const { gsapEnabled, parallaxEnabled, reducedMotion } = useAnimationConfig();
  const shouldParallax = gsapEnabled && parallaxEnabled && !reducedMotion;

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Desktop sticky parallax ScrollTrigger refs
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const auraScrollRef = useRef<HTMLDivElement>(null);
  const titleScrollRef = useRef<HTMLHeadingElement>(null);
  const centerScrollRef = useRef<HTMLDivElement>(null);
  const captionScrollRef = useRef<HTMLDivElement>(null);

  // Isolated desktop pointer-depth refs (never collide with ScrollTrigger)
  const titlePointerRef = useRef<HTMLDivElement>(null);
  const centerPointerRef = useRef<HTMLDivElement>(null);

  // Mobile subtle parallax container ref
  const mobileRootRef = useRef<HTMLDivElement>(null);

  const count = images.length;
  const centerPhoto = images[0] ?? null;
  const wingPhotos = images.slice(1, 5);
  const extraPhotos = images.slice(5);

  const sectionTitle = (c.title || "Favorite Characters").trim();
  const sharedNote = (c.spotlightBody || "").trim();
  const sectionSubtitle = (c.subtitle || "").trim();
  const showDistinctSubtitle =
    Boolean(sectionSubtitle) &&
    sectionSubtitle.toLowerCase() !== sharedNote.toLowerCase();

  const lightboxImages: LightboxPhotoItem[] = useMemo(
    () =>
      images.map((photo, idx) => {
        const customTitle = getRealTitle(photo.title);
        const serial = `${String(idx + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
        return {
          id: photo.id,
          url: photo.url,
          title: customTitle || `${sectionTitle} (${serial})`,
          description: (photo.description || sharedNote || "").trim() || null,
          category: photo.category,
        };
      }),
    [images, count, sectionTitle, sharedNote]
  );

  // 1. Desktop Hero-Style Sticky ScrollTrigger Parallax + Mobile Staggered Parallax
  useEffect(() => {
    if (!shouldParallax || count === 0) return;

    const mm = gsap.matchMedia();

    // Desktop & Tablet (>= 768px): Full Hero-style sticky multi-depth parallax
    mm.add("(min-width: 768px)", () => {
      const runway = runwayRef.current;
      if (!runway) return;

      const tl = gsap.timeline({
        defaults: { ease: "none", force3D: true },
        scrollTrigger: {
          trigger: runway,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.15,
          invalidateOnRefresh: true,
        },
      });

      if (auraScrollRef.current) {
        tl.fromTo(
          auraScrollRef.current,
          { yPercent: 8, scale: 0.94, opacity: 0.75 },
          { yPercent: -12, scale: 1.12, opacity: 1 },
          0
        );
      }

      if (titleScrollRef.current) {
        tl.fromTo(
          titleScrollRef.current,
          { yPercent: 34, scale: 0.9, opacity: 0.35 },
          { yPercent: -16, scale: 1.06, opacity: 0.98 },
          0
        );
      }

      if (centerScrollRef.current) {
        tl.fromTo(
          centerScrollRef.current,
          { yPercent: 7, scale: 0.94 },
          { yPercent: -4, scale: 1.07, transformOrigin: "center bottom" },
          0
        );
      }

      if (captionScrollRef.current) {
        tl.fromTo(
          captionScrollRef.current,
          { yPercent: 18, opacity: 0.72 },
          { yPercent: -6, opacity: 1 },
          0
        );
      }

      // Flanking side wing photos part outward at differentiated speeds & angles
      const wingEls = runway.querySelectorAll<HTMLElement>("[data-waifu-wing]");
      wingEls.forEach((el) => {
        const slotIndex = Number(el.dataset.waifuWing);
        const cfg = WING_SLOTS[slotIndex];
        if (!cfg) return;

        tl.fromTo(
          el,
          {
            xPercent: cfg.scrollFrom.xPercent,
            yPercent: cfg.scrollFrom.yPercent,
            scale: cfg.scrollFrom.scale,
            rotation: cfg.initialRotate,
            opacity: cfg.scrollFrom.opacity,
          },
          {
            xPercent: cfg.scrollTo.xPercent,
            yPercent: cfg.scrollTo.yPercent,
            scale: cfg.scrollTo.scale,
            rotation: cfg.scrollTo.rotate,
            opacity: cfg.scrollTo.opacity,
          },
          0
        );
      });
    });

    // Mobile (< 768px): Smooth counter-moving parallax without sticky cramping
    mm.add("(max-width: 767px)", () => {
      const mobileRoot = mobileRootRef.current;
      if (!mobileRoot) return;

      const centerEl = mobileRoot.querySelector<HTMLElement>("[data-mob-center]");
      if (centerEl) {
        gsap.fromTo(
          centerEl,
          { y: 20, scale: 0.96 },
          {
            y: -14,
            scale: 1.02,
            ease: "none",
            scrollTrigger: {
              trigger: centerEl,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.15,
            },
          }
        );
      }

      const leftCards = mobileRoot.querySelectorAll<HTMLElement>("[data-mob-col='left']");
      leftCards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 24 },
          {
            y: -16,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.15,
            },
          }
        );
      });

      const rightCards = mobileRoot.querySelectorAll<HTMLElement>("[data-mob-col='right']");
      rightCards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: -12 },
          {
            y: 22,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.15,
            },
          }
        );
      });
    });

    return () => mm.revert();
  }, [shouldParallax, count]);

  // 2. Subtle 60fps Desktop Mouse-Depth Parallax (isolated on inner pointer wrappers)
  useEffect(() => {
    const stage = stageRef.current;
    if (!shouldParallax || !stage || count === 0) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const makeQuick = (el: Element | null, dur = 0.85) =>
      el
        ? {
            x: gsap.quickTo(el, "x", { duration: dur, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: dur, ease: "power3.out" }),
          }
        : null;

    const layers: Array<{
      q: { x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null;
      dx: number;
      dy: number;
    }> = [
      { q: makeQuick(titlePointerRef.current, 1.0), dx: -14, dy: -8 },
      { q: makeQuick(centerPointerRef.current, 0.85), dx: 7, dy: 4 },
    ];

    const wingInnerEls = stage.querySelectorAll<HTMLElement>(
      "[data-waifu-wing-pointer]"
    );
    wingInnerEls.forEach((el) => {
      const slotIndex = Number(el.dataset.waifuWingPointer);
      const cfg = WING_SLOTS[slotIndex];
      if (!cfg) return;
      layers.push({
        q: makeQuick(el, 0.8),
        dx: cfg.pointerDepth.dx,
        dy: cfg.pointerDepth.dy,
      });
    });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      for (const layer of layers) {
        if (!layer.q) continue;
        layer.q.x(nx * layer.dx);
        layer.q.y(ny * layer.dy);
      }
    };

    const onPointerLeave = () => {
      for (const layer of layers) {
        if (!layer.q) continue;
        layer.q.x(0);
        layer.q.y(0);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [shouldParallax, count]);

  if (!enabled || !c.enabled) return null;

  return (
    <section
      id="waifu"
      aria-label={sectionTitle}
      className="relative z-10 w-full bg-[#030712]"
    >
      {count === 0 ? (
        <div className="py-20 page-container">
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.03] p-10 sm:p-14 text-center max-w-xl mx-auto space-y-3">
            <ImageIcon
              className="w-8 h-8 mx-auto text-zinc-400"
              aria-hidden="true"
            />
            <h2 className="font-display font-bold text-2xl text-white">
              {sectionTitle}
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Upload koleksi foto favoritmu lewat{" "}
              <strong className="text-white">/studio -&gt; Waifu Showcase</strong>.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* ===================================================================
              DESKTOP & TABLET (md+): HERO-STYLE STICKY MULTI-DEPTH PARALLAX STAGE
              Centerpiece photo + giant sandwiched title + flanking side photos
             =================================================================== */}
          <div
            ref={runwayRef}
            className={cn(
              "hidden md:block relative w-full",
              shouldParallax ? "h-[205svh]" : "h-[100svh]"
            )}
          >
            <div
              ref={stageRef}
              className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center bg-[#030712]"
            >
              {/* LAYER 1: NIGHT ATMOSPHERE + AMBIENT COLOR AURA + STARS */}
              <div
                ref={auraScrollRef}
                aria-hidden="true"
                style={{ contain: "paint" }}
                className="pointer-events-none absolute inset-0 z-0 will-change-transform"
              >
                <div
                  style={{
                    background:
                      "radial-gradient(ellipse 72% 58% at 50% 42%, rgba(44,103,237,0.22) 0%, rgba(16,42,76,0.28) 42%, #030712 100%)",
                  }}
                  className="absolute inset-0"
                />
                {centerPhoto && (
                  <Image
                    src={centerPhoto.url}
                    alt=""
                    fill
                    sizes="50vw"
                    unoptimized={isGifUrl(centerPhoto.url)}
                    className="object-cover scale-115 blur-3xl opacity-[0.18] saturate-150"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-[#030712] via-transparent to-[#030712]" />
              </div>

              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 w-full h-full z-[1]"
              >
                {WAIFU_STARS.map((star, idx) => (
                  <circle
                    key={idx}
                    cx={star.x}
                    cy={star.y}
                    r={star.r * 0.13}
                    fill="#E0EEFF"
                    opacity={star.o}
                  />
                ))}
              </svg>

              {/* LAYER 2: GIANT SANDWICHED TITLE (Rises cleanly behind center photo) */}
              <div
                ref={titlePointerRef}
                className="pointer-events-none absolute inset-x-0 top-[10%] lg:top-[9%] z-[6] flex justify-center px-6 text-center will-change-transform"
              >
                <h2
                  ref={titleScrollRef}
                  className="font-display font-black uppercase text-white/95 tracking-[-0.035em] leading-[0.92] text-[clamp(3.2rem,8.2vw,7.75rem)] max-w-[14ch] drop-shadow-[0_18px_48px_rgba(3,7,18,0.92)] will-change-transform select-none"
                >
                  {sectionTitle}
                </h2>
              </div>

              {/* LAYER 3: FLANKING SIDE PHOTOS (Left & Right Parallax Wings) */}
              {wingPhotos.map((photo, slotIdx) => {
                const slot = WING_SLOTS[slotIdx];
                if (!slot) return null;
                const realIdx = slotIdx + 1;
                const label =
                  getRealTitle(photo.title) ||
                  `${sectionTitle} ${String(realIdx + 1).padStart(2, "0")}`;

                return (
                  <div
                    key={`wing-${photo.id}`}
                    data-waifu-wing={slotIdx}
                    style={{
                      transform: shouldParallax
                        ? undefined
                        : `rotate(${slot.initialRotate}deg)`,
                    }}
                    className={cn(
                      "absolute will-change-transform",
                      slot.positionClass,
                      slot.sizeClass,
                      slot.zIndexClass
                    )}
                  >
                    <div
                      data-waifu-wing-pointer={slotIdx}
                      className="w-full h-full will-change-transform"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxIdx(realIdx)}
                        aria-label={`Inspect ${label}`}
                        className="group relative block w-full h-full rounded-[22px] p-2 bg-[#0b1120]/90 border border-white/14 hover:border-[#2c67ed]/75 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.92)] hover:scale-[1.04] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]"
                      >
                        <div className="relative w-full h-full rounded-[15px] overflow-hidden bg-[#060912]">
                          {/* Subtle matte backdrop behind uncropped side print */}
                          <Image
                            src={photo.url}
                            alt=""
                            aria-hidden="true"
                            fill
                            sizes="280px"
                            unoptimized={isGifUrl(photo.url)}
                            className="pointer-events-none object-cover scale-115 blur-xl opacity-25"
                          />
                          <Image
                            src={photo.url}
                            alt={label}
                            fill
                            sizes="(max-width: 1280px) 22vw, 285px"
                            unoptimized={isGifUrl(photo.url)}
                            className="relative z-10 object-contain p-1 transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </div>
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* LAYER 4: CENTERPIECE FEATURED PHOTO (Hero Subject Focal Point) */}
              {centerPhoto && (
                <div
                  ref={centerScrollRef}
                  className="relative z-[12] flex flex-col items-center justify-center will-change-transform"
                >
                  <div
                    ref={centerPointerRef}
                    className="will-change-transform"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(0)}
                      aria-label={`Inspect ${getRealTitle(centerPhoto.title) || sectionTitle}`}
                      className="group relative block w-[34vw] max-w-[430px] min-w-[280px] h-[58vh] max-h-[560px] min-h-[380px] rounded-[28px] p-3 bg-[#0c1222]/95 border border-white/20 hover:border-[#2c67ed]/80 shadow-[0_40px_110px_-24px_rgba(0,0,0,0.96),0_0_80px_-30px_rgba(44,103,237,0.4)] hover:scale-[1.02] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]"
                    >
                      <div className="relative w-full h-full rounded-[20px] overflow-hidden bg-[#070b15]">
                        <Image
                          src={centerPhoto.url}
                          alt=""
                          aria-hidden="true"
                          fill
                          sizes="430px"
                          unoptimized={isGifUrl(centerPhoto.url)}
                          className="pointer-events-none object-cover scale-115 blur-2xl opacity-25"
                        />
                        <Image
                          src={centerPhoto.url}
                          alt={getRealTitle(centerPhoto.title) || sectionTitle}
                          fill
                          priority
                          sizes="(max-width: 1280px) 36vw, 430px"
                          unoptimized={isGifUrl(centerPhoto.url)}
                          className="relative z-10 object-contain p-1.5 drop-shadow-[0_18px_36px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-[1.025]"
                        />
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* LAYER 5: CLEAN BOTTOM CAPTION & FULLSCREEN TRIGGER (Never collides with photos) */}
              <div
                ref={captionScrollRef}
                className="absolute inset-x-0 bottom-7 lg:bottom-9 z-[20] flex flex-col items-center justify-center gap-3 px-6 text-center pointer-events-none will-change-transform"
              >
                {sharedNote && (
                  <p className="font-editorial italic text-xl lg:text-2xl text-zinc-200 drop-shadow-[0_4px_18px_rgba(3,7,18,0.95)]">
                    &ldquo;{sharedNote}&rdquo;
                  </p>
                )}
                {showDistinctSubtitle && (
                  <p className="text-xs sm:text-sm text-zinc-400 max-w-md">
                    {sectionSubtitle}
                  </p>
                )}

                <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(0)}
                    className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-white/[0.08] hover:bg-[#2c67ed] backdrop-blur-md border border-white/15 hover:border-[#2c67ed] text-white text-xs font-semibold transition-all"
                  >
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Inspect Gallery ({count})</span>
                  </button>

                  {extraPhotos.length > 0 &&
                    extraPhotos.map((extra, extraIdx) => {
                      const fullIndex = extraIdx + 5;
                      return (
                        <button
                          key={`extra-${extra.id}`}
                          type="button"
                          onClick={() => setLightboxIdx(fullIndex)}
                          aria-label={`Inspect photo ${fullIndex + 1}`}
                          className="relative w-10 h-10 rounded-full overflow-hidden border border-white/25 hover:border-[#2c67ed] hover:scale-110 transition-all"
                        >
                          <Image
                            src={extra.url}
                            alt=""
                            fill
                            sizes="40px"
                            unoptimized={isGifUrl(extra.url)}
                            className="object-cover object-top"
                          />
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Seamless Top & Bottom Blend into Personal Dark Zone */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#030712] to-transparent z-[18]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#030712] to-transparent z-[18]"
              />
            </div>
          </div>

          {/* ===================================================================
              MOBILE (< md): DEDICATED CENTERPIECE + STAGGERED SIDE PARALLAX GRID
             =================================================================== */}
          <div
            ref={mobileRootRef}
            className="md:hidden relative py-14 px-5 overflow-x-clip"
          >
            <div className="max-w-md mx-auto flex flex-col items-center gap-7">
              {/* Header */}
              <div className="text-center space-y-2">
                <h2 className="font-display font-black uppercase tracking-[-0.03em] leading-[0.98] text-[clamp(2.1rem,10vw,3rem)] text-white">
                  {sectionTitle}
                </h2>
                {sharedNote && (
                  <p className="font-editorial italic text-xl text-zinc-300">
                    &ldquo;{sharedNote}&rdquo;
                  </p>
                )}
                {showDistinctSubtitle && (
                  <p className="text-xs text-zinc-400">{sectionSubtitle}</p>
                )}
              </div>

              {/* Centerpiece Photo */}
              {centerPhoto && (
                <div data-mob-center className="w-full will-change-transform">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(0)}
                    aria-label={`Inspect ${getRealTitle(centerPhoto.title) || sectionTitle}`}
                    className="block w-full aspect-[4/5] rounded-[24px] p-2.5 bg-[#0c1222]/95 border border-white/18 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.92)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]"
                  >
                    <div className="relative w-full h-full rounded-[16px] overflow-hidden bg-[#070b15]">
                      <Image
                        src={centerPhoto.url}
                        alt=""
                        aria-hidden="true"
                        fill
                        sizes="90vw"
                        unoptimized={isGifUrl(centerPhoto.url)}
                        className="pointer-events-none object-cover scale-115 blur-xl opacity-25"
                      />
                      <Image
                        src={centerPhoto.url}
                        alt={getRealTitle(centerPhoto.title) || sectionTitle}
                        fill
                        sizes="90vw"
                        unoptimized={isGifUrl(centerPhoto.url)}
                        className="relative z-10 object-contain p-1.5"
                      />
                    </div>
                  </button>
                </div>
              )}

              {/* Flanking Side Photos in Staggered 2-Column Counter-Parallax */}
              {images.length > 1 && (
                <div className="w-full grid grid-cols-2 gap-3.5 items-start">
                  {images.slice(1).map((photo, idx) => {
                    const realIdx = idx + 1;
                    const col = idx % 2 === 0 ? "left" : "right";
                    const label =
                      getRealTitle(photo.title) ||
                      `${sectionTitle} ${String(realIdx + 1).padStart(2, "0")}`;

                    return (
                      <div
                        key={`mob-side-${photo.id}`}
                        data-mob-col={col}
                        className={cn(
                          "will-change-transform",
                          col === "right" && "mt-6"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => setLightboxIdx(realIdx)}
                          aria-label={`Inspect ${label}`}
                          className="block w-full aspect-square rounded-[20px] p-2 bg-[#0b1120]/90 border border-white/14 shadow-[0_18px_45px_-16px_rgba(0,0,0,0.88)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]"
                        >
                          <div className="relative w-full h-full rounded-[13px] overflow-hidden bg-[#060912]">
                            <Image
                              src={photo.url}
                              alt=""
                              aria-hidden="true"
                              fill
                              sizes="44vw"
                              unoptimized={isGifUrl(photo.url)}
                              className="pointer-events-none object-cover scale-115 blur-lg opacity-25"
                            />
                            <Image
                              src={photo.url}
                              alt={label}
                              fill
                              sizes="44vw"
                              unoptimized={isGifUrl(photo.url)}
                              className="relative z-10 object-contain p-1"
                            />
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-xs font-semibold brand-blue-glow transition-all"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Inspect Full Gallery ({count})</span>
              </button>
            </div>
          </div>
        </>
      )}

      <PhotoLightbox
        images={lightboxImages}
        index={lightboxIdx}
        onIndexChange={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
      />
    </section>
  );
}
