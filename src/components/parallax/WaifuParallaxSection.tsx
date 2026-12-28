"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ImageIcon } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import type { ParallaxPhotoAsset } from "./ParallaxVisuals";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { resolveWaifuStageLayout } from "@/lib/works";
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

// Deterministic wing positions for flanking side photos around the centerpiece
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
 * Pure Hero-Style Multi-Depth Waifu Parallax Stage (#waifu):
 * - Mirrors HeroSection's sticky parallax architecture with centerpiece portrait
 *   and flanking side photos on the left & right edges
 * - Pure visual showcase (no photo preview lightbox or gallery buttons)
 * - Smooth Lenis-synced ScrollTrigger parallax (scrub: 0.15) + 60fps desktop mouse depth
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
  const { centerPhoto, wingPhotos } = resolveWaifuStageLayout(images);
  const mobileSidePhotos = wingPhotos.filter(
    (p): p is ParallaxPhotoAsset => Boolean(p)
  );

  const sectionTitle = (c.title || "Favorite Characters").trim();
  const sharedNote = (c.spotlightBody || "").trim();
  const sectionSubtitle = (c.subtitle || "").trim();
  const showDistinctSubtitle =
    Boolean(sectionSubtitle) &&
    sectionSubtitle.toLowerCase() !== sharedNote.toLowerCase();

  const centerPhotoScale = Math.max(
    65,
    Math.min(200, Number(c.centerPhotoScale) || 100)
  );
  const centerPhotoOffsetY = Math.max(
    -100,
    Math.min(100, Number(c.centerPhotoOffsetY) || 0)
  );
  const sidePhotoScale = Math.max(
    65,
    Math.min(140, Number(c.sidePhotoScale) || 100)
  );
  const showStars = c.showStars !== false;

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
              className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-end justify-center bg-[#030712]"
            >
              {/* LAYER 1: NIGHT ATMOSPHERE + STARS */}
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
                <div className="absolute inset-0 bg-gradient-to-b from-[#030712] via-transparent to-[#030712]" />
              </div>

              {showStars && (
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
              )}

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
                if (!slot || !photo) return null;
                const label =
                  getRealTitle(photo.title) ||
                  `${sectionTitle} ${String(slotIdx + 2).padStart(2, "0")}`;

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
                      "pointer-events-none absolute will-change-transform",
                      slot.positionClass,
                      slot.sizeClass,
                      slot.zIndexClass
                    )}
                  >
                    <div
                      data-waifu-wing-pointer={slotIdx}
                      className="w-full h-full will-change-transform"
                    >
                      <div
                        style={{
                          transform: `scale(${sidePhotoScale / 100})`,
                        }}
                        className="relative w-full h-full rounded-[22px] p-2 bg-[#0b1120]/90 border border-white/14 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.92)]"
                      >
                        <div className="relative w-full h-full rounded-[15px] overflow-hidden bg-[#060912]">
                          <Image
                            src={photo.url}
                            alt={label}
                            fill
                            sizes="(max-width: 1280px) 22vw, 285px"
                            unoptimized={isGifUrl(photo.url)}
                            className="object-contain p-1"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* LAYER 4: CENTERPIECE FEATURED PHOTO (Large, borderless Hero-style subject) */}
              {centerPhoto && (
                <div
                  ref={centerScrollRef}
                  className="pointer-events-none relative z-[12] w-full flex flex-col items-center justify-end will-change-transform"
                >
                  <div
                    ref={centerPointerRef}
                    className="w-full flex justify-center will-change-transform"
                  >
                    <div
                      style={{
                        transform: `translateY(${centerPhotoOffsetY}px) scale(${centerPhotoScale / 100})`,
                        transformOrigin: "bottom center",
                      }}
                      className="relative w-[68vw] max-w-[780px] h-[78vh] lg:h-[86vh] -mb-2"
                    >
                      <Image
                        src={centerPhoto.url}
                        alt={getRealTitle(centerPhoto.title) || sectionTitle}
                        fill
                        priority
                        sizes="(max-width: 1024px) 68vw, 780px"
                        unoptimized={isGifUrl(centerPhoto.url)}
                        style={{
                          WebkitMaskImage:
                            "linear-gradient(to bottom, black 82%, transparent 100%)",
                          maskImage:
                            "linear-gradient(to bottom, black 82%, transparent 100%)",
                        }}
                        className="object-contain object-bottom drop-shadow-[0_24px_54px_rgba(3,7,18,0.88)]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* LAYER 5: CLEAN BOTTOM CAPTION (No preview buttons) */}
              {(sharedNote || showDistinctSubtitle) && (
                <div
                  ref={captionScrollRef}
                  className="pointer-events-none absolute inset-x-0 bottom-8 lg:bottom-10 z-[20] flex flex-col items-center justify-center gap-2 px-6 text-center will-change-transform"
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
                </div>
              )}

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

              {/* Centerpiece Photo (Large & borderless) */}
              {centerPhoto && (
                <div data-mob-center className="w-full will-change-transform">
                  <div
                    style={{
                      transform: `translateY(${centerPhotoOffsetY}px) scale(${centerPhotoScale / 100})`,
                      transformOrigin: "bottom center",
                    }}
                    className="relative w-full h-[64vh] min-h-[380px] max-h-[560px]"
                  >
                    <Image
                      src={centerPhoto.url}
                      alt={getRealTitle(centerPhoto.title) || sectionTitle}
                      fill
                      sizes="94vw"
                      unoptimized={isGifUrl(centerPhoto.url)}
                      style={{
                        WebkitMaskImage:
                          "linear-gradient(to bottom, black 82%, transparent 100%)",
                        maskImage:
                          "linear-gradient(to bottom, black 82%, transparent 100%)",
                      }}
                      className="object-contain object-bottom drop-shadow-[0_20px_44px_rgba(3,7,18,0.85)]"
                    />
                  </div>
                </div>
              )}

              {/* Flanking Side Photos in Staggered 2-Column Counter-Parallax */}
              {mobileSidePhotos.length > 0 && (
                <div className="w-full grid grid-cols-2 gap-3.5 items-start">
                  {mobileSidePhotos.map((photo, idx) => {
                    const col = idx % 2 === 0 ? "left" : "right";
                    const label =
                      getRealTitle(photo.title) ||
                      `${sectionTitle} ${String(idx + 2).padStart(2, "0")}`;

                    return (
                      <div
                        key={`mob-side-${photo.id}`}
                        data-mob-col={col}
                        className={cn(
                          "will-change-transform",
                          col === "right" && "mt-6"
                        )}
                      >
                        <div className="w-full aspect-square rounded-[20px] p-2 bg-[#0b1120]/90 border border-white/14 shadow-[0_18px_45px_-16px_rgba(0,0,0,0.88)]">
                          <div className="relative w-full h-full rounded-[13px] overflow-hidden bg-[#060912]">
                            <Image
                              src={photo.url}
                              alt={label}
                              fill
                              sizes="44vw"
                              unoptimized={isGifUrl(photo.url)}
                              className="object-contain p-1"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
