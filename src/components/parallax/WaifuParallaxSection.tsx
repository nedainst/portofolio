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

// Deterministic celestial starfield with subtle 4-point anime sparkles
const WAIFU_STARS = [
  { x: 7, y: 12, r: 1.4, o: 0.78, spark: false },
  { x: 15, y: 24, r: 1.0, o: 0.48, spark: false },
  { x: 22, y: 9, r: 1.8, o: 0.9, spark: true },
  { x: 31, y: 18, r: 1.1, o: 0.55, spark: false },
  { x: 39, y: 11, r: 1.2, o: 0.62, spark: false },
  { x: 54, y: 8, r: 1.5, o: 0.78, spark: false },
  { x: 64, y: 15, r: 1.0, o: 0.5, spark: false },
  { x: 74, y: 11, r: 1.9, o: 0.92, spark: true },
  { x: 83, y: 19, r: 1.2, o: 0.64, spark: false },
  { x: 91, y: 13, r: 1.4, o: 0.74, spark: false },
  { x: 10, y: 46, r: 1.0, o: 0.42, spark: false },
  { x: 89, y: 44, r: 1.1, o: 0.46, spark: false },
  { x: 13, y: 74, r: 1.3, o: 0.52, spark: true },
  { x: 86, y: 76, r: 1.4, o: 0.58, spark: true },
  { x: 27, y: 82, r: 1.0, o: 0.4, spark: false },
  { x: 73, y: 84, r: 1.0, o: 0.42, spark: false },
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
  // 0: Upper-Left (distant wing — fits 16:9 / 4:3 well)
  {
    positionClass: "left-[2.5%] lg:left-[5%] xl:left-[7%] top-[13%] lg:top-[14%]",
    sizeClass: "w-[22vw] max-w-[290px] min-w-[175px] aspect-[16/11]",
    zIndexClass: "z-[10]",
    initialRotate: -5.5,
    scrollFrom: { xPercent: 18, yPercent: 24, scale: 0.88, opacity: 0.72 },
    scrollTo: { xPercent: -24, yPercent: -24, scale: 1.08, rotate: -10, opacity: 1 },
    pointerDepth: { dx: -16, dy: -10 },
  },
  // 1: Upper-Right (distant wing)
  {
    positionClass: "right-[2.5%] lg:right-[5%] xl:right-[7%] top-[14%] lg:top-[15%]",
    sizeClass: "w-[21vw] max-w-[270px] min-w-[165px] aspect-square",
    zIndexClass: "z-[10]",
    initialRotate: 5,
    scrollFrom: { xPercent: -18, yPercent: 22, scale: 0.88, opacity: 0.72 },
    scrollTo: { xPercent: 24, yPercent: -20, scale: 1.08, rotate: 9.5, opacity: 1 },
    pointerDepth: { dx: -15, dy: -9 },
  },
  // 2: Lower-Left (closer foreground wing — faster parallax)
  {
    positionClass: "left-[3.5%] lg:left-[6.5%] xl:left-[9%] bottom-[10%] lg:bottom-[11%]",
    sizeClass: "w-[20vw] max-w-[258px] min-w-[160px] aspect-square",
    zIndexClass: "z-[15]",
    initialRotate: 4,
    scrollFrom: { xPercent: 14, yPercent: -16, scale: 0.9, opacity: 0.78 },
    scrollTo: { xPercent: -36, yPercent: 22, scale: 1.15, rotate: 8.5, opacity: 1 },
    pointerDepth: { dx: 22, dy: 12 },
  },
  // 3: Lower-Right (closer foreground wing — faster parallax)
  {
    positionClass: "right-[3.5%] lg:right-[6.5%] xl:right-[9%] bottom-[10%] lg:bottom-[11%]",
    sizeClass: "w-[20vw] max-w-[258px] min-w-[160px] aspect-square",
    zIndexClass: "z-[15]",
    initialRotate: -4.5,
    scrollFrom: { xPercent: -14, yPercent: -14, scale: 0.9, opacity: 0.78 },
    scrollTo: { xPercent: 36, yPercent: 24, scale: 1.15, rotate: -9, opacity: 1 },
    pointerDepth: { dx: 22, dy: 12 },
  },
];

/**
 * Anime-PV Style Multi-Depth Waifu Parallax Stage (#waifu):
 * - Rotating celestial astrolabe halo + champagne-gold & electric-blue spotlight behind centerpiece
 * - Dual-layer sandwiched typography (pearlescent title + subtle counter-drifting outline echo)
 * - Large borderless centerpiece portrait with illuminated stage floor glow (no transparent-PNG box artifact)
 * - 4 flanking side memory plates with subtle hover lift (no preview lightbox) + Studio slot & scale controls
 * - Lenis-synced ScrollTrigger parallax (scrub: 0.15) + 60fps desktop mouse depth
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
  const starsScrollRef = useRef<HTMLDivElement>(null);
  const haloRingScrollRef = useRef<HTMLDivElement>(null);
  const ghostEchoScrollRef = useRef<HTMLDivElement>(null);
  const titleScrollRef = useRef<HTMLHeadingElement>(null);
  const centerScrollRef = useRef<HTMLDivElement>(null);
  const captionScrollRef = useRef<HTMLDivElement>(null);

  // Isolated desktop pointer-depth refs (never collide with ScrollTrigger or Studio transforms)
  const haloPointerRef = useRef<HTMLDivElement>(null);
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

  // 1. Desktop Anime-PV Sticky ScrollTrigger Parallax + Mobile Staggered Parallax
  useEffect(() => {
    if (!shouldParallax || count === 0) return;

    const mm = gsap.matchMedia();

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
          { yPercent: 6, scale: 0.92, opacity: 0.78 },
          { yPercent: -10, scale: 1.14, opacity: 1 },
          0
        );
      }

      if (starsScrollRef.current) {
        tl.fromTo(
          starsScrollRef.current,
          { yPercent: 6, scale: 0.98 },
          { yPercent: -12, scale: 1.06 },
          0
        );
      }

      if (haloRingScrollRef.current) {
        tl.fromTo(
          haloRingScrollRef.current,
          { rotation: -20, scale: 0.86, opacity: 0.6 },
          { rotation: 28, scale: 1.14, opacity: 1 },
          0
        );
      }

      if (ghostEchoScrollRef.current) {
        tl.fromTo(
          ghostEchoScrollRef.current,
          { xPercent: -7, opacity: 0.45 },
          { xPercent: 7, opacity: 0.9 },
          0
        );
      }

      if (titleScrollRef.current) {
        tl.fromTo(
          titleScrollRef.current,
          { yPercent: 24, scale: 0.92, opacity: 0.74 },
          { yPercent: -16, scale: 1.06, opacity: 1 },
          0
        );
      }

      if (centerScrollRef.current) {
        tl.fromTo(
          centerScrollRef.current,
          { yPercent: 6, scale: 0.94 },
          { yPercent: -3, scale: 1.07, transformOrigin: "center bottom" },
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

      // Gentle ambient twinkle on selected sparkles
      const sparkNodes = runway.querySelectorAll<SVGElement>("[data-waifu-spark]");
      sparkNodes.forEach((node, idx) => {
        gsap.to(node, {
          opacity: 0.25,
          duration: 1.9 + (idx % 4) * 0.5,
          delay: idx * 0.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    });

    mm.add("(max-width: 767px)", () => {
      const mobileRoot = mobileRootRef.current;
      if (!mobileRoot) return;

      const centerEl = mobileRoot.querySelector<HTMLElement>("[data-mob-center]");
      if (centerEl) {
        gsap.fromTo(
          centerEl,
          { y: 18, scale: 0.96 },
          {
            y: -14,
            scale: 1.03,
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
          { y: 22 },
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
      { q: makeQuick(haloPointerRef.current, 1.1), dx: -18, dy: -10 },
      { q: makeQuick(titlePointerRef.current, 1.0), dx: -13, dy: -7 },
      { q: makeQuick(centerPointerRef.current, 0.85), dx: 7, dy: 3 },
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
              DESKTOP & TABLET (md+): ANIME-PV CELESTIAL MULTI-DEPTH PARALLAX STAGE
              Rotating halo + sandwiched dual typography + large borderless centerpiece
              + 4 flanking memory plates
             =================================================================== */}
          <div
            ref={runwayRef}
            className={cn(
              "hidden md:block relative w-full",
              shouldParallax ? "h-[210svh]" : "h-[100svh]"
            )}
          >
            <div
              ref={stageRef}
              className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-end justify-center bg-[#030712]"
            >
              {/* LAYER 1: CELESTIAL CHAMPAGNE-GOLD & SAPPHIRE SPOTLIGHT AURA */}
              <div
                ref={auraScrollRef}
                aria-hidden="true"
                style={{ contain: "paint" }}
                className="pointer-events-none absolute inset-0 z-0 will-change-transform"
              >
                <div
                  style={{
                    background:
                      "radial-gradient(ellipse 56% 52% at 50% 48%, rgba(253,224,71,0.14) 0%, rgba(44,103,237,0.22) 34%, rgba(15,34,68,0.28) 58%, #030712 100%)",
                  }}
                  className="absolute inset-0"
                />
                {/* Soft illuminated stage floor glow beneath centerpiece */}
                <div
                  style={{
                    background:
                      "radial-gradient(ellipse 44% 12% at 50% 95%, rgba(96,165,250,0.22) 0%, rgba(253,224,71,0.08) 45%, transparent 74%)",
                  }}
                  className="absolute inset-0"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#030712] via-transparent to-[#030712]" />
              </div>

              {/* LAYER 1B: TWINKLING CELESTIAL STARFIELD & 4-POINT SPARKLES */}
              {showStars && (
                <div
                  ref={starsScrollRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[1] will-change-transform"
                >
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="w-full h-full"
                  >
                    {WAIFU_STARS.map((star, idx) => (
                      <g
                        key={idx}
                        data-waifu-spark={star.spark ? "1" : undefined}
                        opacity={star.o}
                      >
                        <circle
                          cx={star.x}
                          cy={star.y}
                          r={star.r * 0.13}
                          fill={star.spark ? "#FEF3C7" : "#E0EEFF"}
                        />
                        {star.spark && (
                          <path
                            d={`M${star.x - 0.9} ${star.y} L${star.x + 0.9} ${star.y} M${star.x} ${star.y - 1.2} L${star.x} ${star.y + 1.2}`}
                            stroke="#FDE68A"
                            strokeWidth="0.1"
                            opacity="0.72"
                          />
                        )}
                      </g>
                    ))}
                  </svg>
                </div>
              )}

              {/* LAYER 2: ROTATING CELESTIAL ASTROLABE HALO BEHIND CENTER CHARACTER */}
              <div
                ref={haloPointerRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center will-change-transform"
              >
                <div
                  ref={haloRingScrollRef}
                  className="w-[54vh] h-[54vh] lg:w-[68vh] lg:h-[68vh] max-w-[660px] max-h-[660px] will-change-transform"
                >
                  <svg viewBox="0 0 400 400" fill="none" className="w-full h-full">
                    <defs>
                      <linearGradient id="waifuHaloGrad" x1="0" y1="0" x2="400" y2="400" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.42" />
                        <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#2c67ed" stopOpacity="0.18" />
                      </linearGradient>
                    </defs>
                    {/* Outer fine orbital circle */}
                    <circle
                      cx="200"
                      cy="200"
                      r="186"
                      stroke="url(#waifuHaloGrad)"
                      strokeWidth="1"
                    />
                    {/* Dashed celestial ring */}
                    <circle
                      cx="200"
                      cy="200"
                      r="164"
                      stroke="#93c5fd"
                      strokeOpacity="0.22"
                      strokeWidth="1"
                      strokeDasharray="4 9"
                    />
                    {/* Inner delicate arc ring */}
                    <circle
                      cx="200"
                      cy="200"
                      r="134"
                      stroke="#fde68a"
                      strokeOpacity="0.16"
                      strokeWidth="0.85"
                    />
                    {/* 4-point celestial compass diamonds */}
                    <path
                      d="M200 6 L204 14 L200 22 L196 14 Z M200 378 L204 386 L200 394 L196 386 Z M6 200 L14 196 L22 200 L14 204 Z M378 200 L386 196 L394 200 L386 204 Z"
                      fill="#fde68a"
                      fillOpacity="0.55"
                    />
                  </svg>
                </div>
              </div>

              {/* LAYER 2B: SUBTLE COUNTER-DRIFTING OUTLINE TYPOGRAPHY ECHO */}
              <div
                ref={ghostEchoScrollRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[36%] z-[4] flex justify-center overflow-hidden whitespace-nowrap select-none will-change-transform"
              >
                <span
                  style={{
                    WebkitTextStroke: "1px rgba(255,255,255,0.09)",
                    color: "transparent",
                  }}
                  className="font-display font-black uppercase tracking-[0.06em] text-[clamp(5.5rem,14vw,13rem)] leading-none"
                >
                  {sectionTitle}
                </span>
              </div>

              {/* LAYER 3: GIANT SANDWICHED PEARLESCENT TITLE (Rises cleanly behind center photo) */}
              <div
                ref={titlePointerRef}
                className="pointer-events-none absolute inset-x-0 top-[10%] lg:top-[9%] z-[6] flex justify-center px-6 text-center will-change-transform"
              >
                <h2
                  ref={titleScrollRef}
                  className="font-display font-black uppercase tracking-[-0.035em] leading-[0.92] text-[clamp(3.2rem,8.2vw,7.75rem)] max-w-[14ch] bg-gradient-to-b from-white via-[#f8fafc] to-[#bfdbfe] bg-clip-text text-transparent drop-shadow-[0_18px_48px_rgba(3,7,18,0.92)] will-change-transform select-none"
                >
                  {sectionTitle}
                </h2>
              </div>

              {/* LAYER 4: FLANKING SIDE MEMORY PLATES (Subtle hover lift, no preview modal) */}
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
                      "absolute will-change-transform hover:z-[22] transition-[z-index]",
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
                        className="group relative w-full h-full rounded-[22px] p-1.5 bg-gradient-to-br from-white/18 via-white/5 to-[#2c67ed]/25 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.94)] hover:scale-[1.05] hover:from-amber-200/45 hover:to-[#2c67ed]/55 transition-all duration-300"
                      >
                        <div className="relative w-full h-full rounded-[17px] overflow-hidden bg-[#070b15]">
                          <Image
                            src={photo.url}
                            alt={label}
                            fill
                            sizes="(max-width: 1280px) 22vw, 290px"
                            unoptimized={isGifUrl(photo.url)}
                            className="object-contain p-0.5 transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* LAYER 5: CENTERPIECE FEATURED PHOTO (Large, borderless, zero PNG box artifact) */}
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
                        className="object-contain object-bottom"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* LAYER 6: EDITORIAL KEY-VISUAL TAGLINE (No preview buttons) */}
              {(sharedNote || showDistinctSubtitle) && (
                <div
                  ref={captionScrollRef}
                  className="pointer-events-none absolute inset-x-0 bottom-8 lg:bottom-10 z-[20] flex flex-col items-center justify-center gap-2 px-6 text-center will-change-transform"
                >
                  {sharedNote && (
                    <div className="inline-flex items-center gap-3.5">
                      <span
                        aria-hidden="true"
                        className="w-8 sm:w-12 h-px bg-gradient-to-r from-transparent to-amber-200/60"
                      />
                      <p className="font-editorial italic text-xl lg:text-2xl text-zinc-100 drop-shadow-[0_4px_18px_rgba(3,7,18,0.95)]">
                        &ldquo;{sharedNote}&rdquo;
                      </p>
                      <span
                        aria-hidden="true"
                        className="w-8 sm:w-12 h-px bg-gradient-to-l from-transparent to-amber-200/60"
                      />
                    </div>
                  )}
                  {showDistinctSubtitle && (
                    <p className="text-xs sm:text-sm text-zinc-400 max-w-md">
                      {sectionSubtitle}
                    </p>
                  )}
                </div>
              )}

              {/* Seamless Top & Bottom Blend into Dark Zone (#030712) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#030712] to-transparent z-[18]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#030712] via-[#030712]/75 to-transparent z-[18]"
              />
            </div>
          </div>

          {/* ===================================================================
              MOBILE (< md): CELESTIAL CENTERPIECE + STAGGERED SIDE PARALLAX GRID
             =================================================================== */}
          <div
            ref={mobileRootRef}
            className="md:hidden relative py-14 px-5 overflow-x-clip"
          >
            {/* Subtle mobile celestial spotlight */}
            <div
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(ellipse 80% 42% at 50% 28%, rgba(253,224,71,0.12) 0%, rgba(44,103,237,0.18) 38%, transparent 72%)",
              }}
              className="pointer-events-none absolute inset-0"
            />

            <div className="relative z-10 max-w-md mx-auto flex flex-col items-center gap-7">
              {/* Header */}
              <div className="text-center space-y-2">
                <h2 className="font-display font-black uppercase tracking-[-0.03em] leading-[0.98] text-[clamp(2.1rem,10vw,3rem)] bg-gradient-to-b from-white via-[#f8fafc] to-[#bfdbfe] bg-clip-text text-transparent">
                  {sectionTitle}
                </h2>
                {sharedNote && (
                  <div className="inline-flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-6 h-px bg-gradient-to-r from-transparent to-amber-200/55"
                    />
                    <p className="font-editorial italic text-xl text-zinc-200">
                      &ldquo;{sharedNote}&rdquo;
                    </p>
                    <span
                      aria-hidden="true"
                      className="w-6 h-px bg-gradient-to-l from-transparent to-amber-200/55"
                    />
                  </div>
                )}
                {showDistinctSubtitle && (
                  <p className="text-xs text-zinc-400">{sectionSubtitle}</p>
                )}
              </div>

              {/* Centerpiece Photo (Large & borderless, clean transparent PNG support) */}
              {centerPhoto && (
                <div data-mob-center className="relative w-full will-change-transform">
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
                      className="object-contain object-bottom"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#030712] to-transparent"
                  />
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
                        <div className="w-full aspect-square rounded-[20px] p-1.5 bg-gradient-to-br from-white/16 via-white/5 to-[#2c67ed]/22 shadow-[0_18px_45px_-16px_rgba(0,0,0,0.9)]">
                          <div className="relative w-full h-full rounded-[15px] overflow-hidden bg-[#070b15]">
                            <Image
                              src={photo.url}
                              alt={label}
                              fill
                              sizes="44vw"
                              unoptimized={isGifUrl(photo.url)}
                              className="object-contain p-0.5"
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
