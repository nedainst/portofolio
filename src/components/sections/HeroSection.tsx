"use client";

import React, { useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type LanyardSettingsConfig } from "../3d/SceneLoader";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { useWelcomeIntroState } from "../layout/WelcomeIntro";
import { type SectionCopyConfig } from "@/lib/section-copy";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface HeroSectionProps {
  hero: {
    greeting: string;
    heading: string;
    subheading: string;
    description: string;
    primaryCtaLabel: string;
    primaryCtaUrl: string;
    secondaryCtaLabel: string;
    secondaryCtaUrl: string;
    availabilityStatus: string;
    profileImage?: string | null;
  };
  lanyard: LanyardSettingsConfig;
  portraitImage?: string | null;
  ownerName: string;
  mainRole: string;
  socialLinks: Array<{
    id: string;
    label: string;
    url: string;
    icon: string;
  }>;
  galleryImages?: Array<{
    id: string;
    url: string;
    title: string;
  }>;
  doodlesVisible: boolean;
  lightAccent: string;
  darkAccent: string;
  copy?: SectionCopyConfig["hero"];
  aboutCopy?: SectionCopyConfig["about"];
}

// Deterministic starry field coordinates (zero hydration mismatch)
const STARS = [
  { x: 7, y: 11, r: 1.4, o: 0.75 },
  { x: 14, y: 22, r: 1.0, o: 0.5 },
  { x: 21, y: 9, r: 1.6, o: 0.85 },
  { x: 29, y: 18, r: 1.1, o: 0.55 },
  { x: 35, y: 7, r: 1.3, o: 0.7 },
  { x: 42, y: 15, r: 0.9, o: 0.45 },
  { x: 56, y: 10, r: 1.5, o: 0.8 },
  { x: 63, y: 21, r: 1.0, o: 0.5 },
  { x: 71, y: 12, r: 1.4, o: 0.72 },
  { x: 79, y: 19, r: 1.2, o: 0.6 },
  { x: 86, y: 9, r: 1.7, o: 0.9 },
  { x: 92, y: 24, r: 1.1, o: 0.55 },
  { x: 11, y: 34, r: 1.0, o: 0.4 },
  { x: 26, y: 31, r: 1.2, o: 0.48 },
  { x: 74, y: 33, r: 1.1, o: 0.45 },
  { x: 89, y: 37, r: 1.3, o: 0.5 },
  { x: 48, y: 24, r: 0.9, o: 0.42 },
  { x: 60, y: 29, r: 1.0, o: 0.38 },
];

/**
 * Layered Night Sky, Full Moon, Snow Mountain & Forest Silhouette Parallax Hero:
 * - Native CSS sticky stage inside a smooth scroll runway (no GSAP pin DOM mutation)
 * - Scrolling parts the outer forest canopy while giant "WELCOME TO MY PORTOFOLIO"
 *   rises cleanly between the snow-capped mountain and THIEYY's foreground cutout portrait
 */
export function HeroSection({
  hero,
  lanyard,
  portraitImage,
  ownerName,
  mainRole,
  socialLinks,
  galleryImages = [],
  doodlesVisible,
  lightAccent,
  darkAccent,
  copy,
  aboutCopy,
}: HeroSectionProps) {
  void lanyard;
  void socialLinks;
  void galleryImages;
  void doodlesVisible;
  void lightAccent;
  void darkAccent;
  void aboutCopy;

  // ScrollTrigger parallax targets (dedicated strictly to scrubbed scroll motion)
  const runwayRef = useRef<HTMLDivElement>(null);
  const moonRef = useRef<HTMLDivElement>(null);
  const mountainRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subjectRef = useRef<HTMLDivElement>(null);
  const canopyLeftRef = useRef<HTMLDivElement>(null);
  const canopyRightRef = useRef<HTMLDivElement>(null);
  const canopyTopRef = useRef<HTMLDivElement>(null);

  // Opening intro targets (isolated from ScrollTrigger & Studio transform nodes)
  const skyIntroRef = useRef<HTMLDivElement>(null);
  const starsIntroRef = useRef<SVGSVGElement>(null);
  const moonIntroRef = useRef<HTMLDivElement>(null);
  const moonHaloIntroRef = useRef<HTMLDivElement>(null);
  const mountainIntroRef = useRef<HTMLDivElement>(null);
  const portraitIntroRef = useRef<HTMLDivElement>(null);
  const canopyLeftIntroRef = useRef<SVGSVGElement>(null);
  const canopyRightIntroRef = useRef<SVGSVGElement>(null);
  const canopyTopIntroRef = useRef<SVGSVGElement>(null);

  const { gsapEnabled, parallaxEnabled, reducedMotion } = useAnimationConfig();
  const { introRevealed } = useWelcomeIntroState();
  const shouldParallax = gsapEnabled && parallaxEnabled && !reducedMotion;
  const shouldAnimateIntro = gsapEnabled && !reducedMotion;

  // One-shot layered Hero opening entrance synchronized with Welcome Intro curtain lift
  useIsomorphicLayoutEffect(() => {
    const runway = runwayRef.current;
    if (!runway || !shouldAnimateIntro) return;

    const words = runway.querySelectorAll<HTMLElement>("[data-hero-word]");
    const starNodes = runway.querySelectorAll<SVGCircleElement>("[data-hero-star]");

    let disposed = false;

    const ctx = gsap.context((self) => {
      // If the user is already scrolled past the Hero top (e.g. anchor link or restored scroll),
      // keep everything immediately visible without replaying the opening sequence.
      if (introRevealed && window.scrollY > 140) {
        gsap.set(
          [
            skyIntroRef.current,
            starsIntroRef.current,
            moonIntroRef.current,
            moonHaloIntroRef.current,
            mountainIntroRef.current,
            portraitIntroRef.current,
            canopyLeftIntroRef.current,
            canopyRightIntroRef.current,
            canopyTopIntroRef.current,
          ].filter(Boolean),
          { clearProps: "transform,opacity" }
        );
        if (words.length > 0) {
          gsap.set(words, { clearProps: "transform,opacity" });
        }
        return;
      }

      // Hold layers cleanly poised behind the Welcome Intro curtain until it starts lifting
      if (!introRevealed) {
        if (skyIntroRef.current) {
          gsap.set(skyIntroRef.current, { opacity: 0, scale: 1.08, force3D: true });
        }
        if (starsIntroRef.current) {
          gsap.set(starsIntroRef.current, { opacity: 0, y: -12, force3D: true });
        }
        if (moonIntroRef.current) {
          gsap.set(moonIntroRef.current, {
            opacity: 0,
            y: 72,
            scale: 0.78,
            force3D: true,
          });
        }
        if (moonHaloIntroRef.current) {
          gsap.set(moonHaloIntroRef.current, {
            opacity: 0,
            scale: 0.62,
            force3D: true,
          });
        }
        if (mountainIntroRef.current) {
          gsap.set(mountainIntroRef.current, {
            opacity: 0,
            y: 88,
            scale: 1.06,
            force3D: true,
          });
        }
        if (portraitIntroRef.current) {
          gsap.set(portraitIntroRef.current, {
            opacity: 0,
            y: 74,
            scale: 0.96,
            force3D: true,
          });
        }
        if (canopyLeftIntroRef.current) {
          gsap.set(canopyLeftIntroRef.current, {
            opacity: 0,
            xPercent: -34,
            scale: 1.08,
            force3D: true,
          });
        }
        if (canopyRightIntroRef.current) {
          gsap.set(canopyRightIntroRef.current, {
            opacity: 0,
            xPercent: 34,
            scale: 1.08,
            force3D: true,
          });
        }
        if (canopyTopIntroRef.current) {
          gsap.set(canopyTopIntroRef.current, {
            opacity: 0,
            yPercent: -55,
            force3D: true,
          });
        }
        if (words.length > 0) {
          gsap.set(words, { yPercent: 118, opacity: 0, force3D: true });
        }
        return;
      }

      // Choreographed cinematic rise as the curved Welcome curtain sweeps away
      const introTl = gsap.timeline({
        delay: 0.06,
        defaults: { force3D: true },
        onComplete: () => {
          if (disposed) return;
          // Register ambient loops inside the GSAP context so revert() cleans them up
          self.add(() => {
            if (moonHaloIntroRef.current) {
              gsap.to(moonHaloIntroRef.current, {
                scale: 1.07,
                opacity: 0.82,
                duration: 3.8,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              });
            }
            if (starNodes.length > 0) {
              starNodes.forEach((star, index) => {
                if (index % 3 !== 0) return;
                const baseOpacity = Number(
                  star.getAttribute("data-base-opacity") || 0.6
                );
                gsap.to(star, {
                  opacity: Math.max(0.18, baseOpacity * 0.35),
                  duration: 2.2 + (index % 5) * 0.55,
                  delay: (index % 4) * 0.4,
                  repeat: -1,
                  yoyo: true,
                  ease: "sine.inOut",
                });
              });
            }
          });
        },
      });

      if (skyIntroRef.current) {
        introTl.fromTo(
          skyIntroRef.current,
          { opacity: 0, scale: 1.08 },
          { opacity: 1, scale: 1, duration: 0.95, ease: "power2.out" },
          0
        );
      }

      if (starsIntroRef.current) {
        introTl.fromTo(
          starsIntroRef.current,
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.85, ease: "power2.out" },
          0.04
        );
      }

      if (mountainIntroRef.current) {
        introTl.fromTo(
          mountainIntroRef.current,
          { opacity: 0, y: 88, scale: 1.06 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.05,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.06
        );
      }

      if (moonIntroRef.current) {
        introTl.fromTo(
          moonIntroRef.current,
          { opacity: 0, y: 72, scale: 0.78 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.15,
            ease: "expo.out",
            clearProps: "transform",
          },
          0.14
        );
      }

      if (moonHaloIntroRef.current) {
        introTl.fromTo(
          moonHaloIntroRef.current,
          { opacity: 0, scale: 0.62 },
          { opacity: 1, scale: 1, duration: 1.2, ease: "power2.out" },
          0.22
        );
      }

      if (portraitIntroRef.current) {
        introTl.fromTo(
          portraitIntroRef.current,
          { opacity: 0, y: 74, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.05,
            ease: "power4.out",
            clearProps: "transform",
          },
          0.2
        );
      }

      if (canopyLeftIntroRef.current) {
        introTl.fromTo(
          canopyLeftIntroRef.current,
          { opacity: 0, xPercent: -34, scale: 1.08 },
          {
            opacity: 1,
            xPercent: 0,
            scale: 1,
            duration: 0.95,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.28
        );
      }

      if (canopyRightIntroRef.current) {
        introTl.fromTo(
          canopyRightIntroRef.current,
          { opacity: 0, xPercent: 34, scale: 1.08 },
          {
            opacity: 1,
            xPercent: 0,
            scale: 1,
            duration: 0.95,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.28
        );
      }

      if (canopyTopIntroRef.current) {
        introTl.fromTo(
          canopyTopIntroRef.current,
          { opacity: 0, yPercent: -55 },
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.3
        );
      }

      if (words.length > 0) {
        introTl.fromTo(
          words,
          { yPercent: 118, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.82,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.36
        );
      }
    }, runway);

    return () => {
      disposed = true;
      ctx.revert();
    };
  }, [shouldAnimateIntro, introRevealed]);

  useEffect(() => {
    const runway = runwayRef.current;
    if (!shouldParallax || !runway) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: runway,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      if (moonRef.current) {
        tl.to(moonRef.current, { yPercent: -12, scale: 1.08 }, 0);
      }
      if (mountainRef.current) {
        tl.to(mountainRef.current, { yPercent: 8, scale: 1.04 }, 0);
      }
      if (titleRef.current) {
        tl.fromTo(
          titleRef.current,
          { yPercent: 42, opacity: 0.45, scale: 0.94 },
          { yPercent: -8, opacity: 1, scale: 1 },
          0
        );
      }
      if (subjectRef.current) {
        tl.to(subjectRef.current, { yPercent: -3, scale: 1.04 }, 0);
      }
      if (canopyLeftRef.current) {
        tl.to(
          canopyLeftRef.current,
          { xPercent: -26, yPercent: 6, scale: 1.14, opacity: 0.25 },
          0
        );
      }
      if (canopyRightRef.current) {
        tl.to(
          canopyRightRef.current,
          { xPercent: 26, yPercent: 6, scale: 1.14, opacity: 0.25 },
          0
        );
      }
      if (canopyTopRef.current) {
        tl.to(
          canopyTopRef.current,
          { yPercent: -38, scale: 1.12, opacity: 0.2 },
          0
        );
      }
    }, runway);

    return () => ctx.revert();
  }, [shouldParallax]);

  const portraitSrc = portraitImage || hero.profileImage || "";
  const heroTitle =
    copy?.heroOutlineText?.trim() || "WELCOME TO MY PORTOFOLIO";
  const heroTitleWords = heroTitle.split(/\s+/).filter(Boolean);
  const photoScale = Math.max(
    60,
    Math.min(220, Number(copy?.heroPhotoScale) || 100)
  );
  const photoOffsetY = Math.max(
    -120,
    Math.min(120, Number(copy?.heroPhotoOffsetY) || 0)
  );

  return (
    <section
      id="home"
      aria-label={`${ownerName} - ${mainRole}`}
      className="relative w-full bg-[#030712]"
    >
      <div
        ref={runwayRef}
        className={
          shouldParallax
            ? "relative h-[155svh] md:h-[175svh] w-full"
            : "relative h-[100svh] w-full"
        }
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-end justify-center bg-[#030712]">
          {/* LAYER 1: NIGHT SKY GRADIENT & TWINKLING STARS */}
          <div
            ref={skyIntroRef}
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 80% 60% at 50% 24%, #102a4c 0%, #07152a 48%, #030712 100%)",
            }}
            className="pointer-events-none absolute inset-0 z-0 will-change-transform"
          />

          <svg
            ref={starsIntroRef}
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-[1] will-change-transform"
          >
            {STARS.map((star, idx) => (
              <circle
                key={idx}
                data-hero-star
                data-base-opacity={star.o}
                cx={star.x}
                cy={star.y}
                r={star.r * 0.14}
                fill="#E0EEFF"
                opacity={star.o}
              />
            ))}
          </svg>

          {/* GLOWING FULL MOON */}
          <div
            ref={moonRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-[14%] sm:top-[13%] left-1/2 -translate-x-1/2 z-[2] will-change-transform"
          >
            <div
              ref={moonIntroRef}
              className="relative w-28 h-28 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-full will-change-transform"
            >
              <div
                ref={moonHaloIntroRef}
                style={{
                  background:
                    "radial-gradient(circle, rgba(191,219,254,0.34) 0%, rgba(44,103,237,0.14) 45%, transparent 72%)",
                }}
                className="absolute -inset-16 sm:-inset-24 rounded-full will-change-transform"
              />
              <div
                style={{
                  background:
                    "radial-gradient(circle at 38% 35%, #ffffff 0%, #dbeafe 55%, #93c5fd 100%)",
                  boxShadow:
                    "0 0 60px rgba(191, 219, 254, 0.45), 0 0 130px rgba(44, 103, 237, 0.25)",
                }}
                className="relative w-full h-full rounded-full opacity-95"
              />
            </div>
          </div>

          {/* LAYER 2: SNOW-CAPPED MOUNTAIN SILHOUETTE */}
          <div
            ref={mountainRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[10%] sm:bottom-[8%] z-[4] will-change-transform"
          >
            <div ref={mountainIntroRef} className="w-full will-change-transform">
              <svg
                viewBox="0 0 1440 520"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMax slice"
                className="w-full h-[54vh] sm:h-[62vh] md:h-[68vh]"
              >
                <defs>
                  <linearGradient id="farPeak" x1="720" y1="70" x2="720" y2="520" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#1e3a5f" />
                    <stop offset="65%" stopColor="#0b182d" />
                    <stop offset="100%" stopColor="#030712" />
                  </linearGradient>
                  <linearGradient id="mainPeak" x1="720" y1="30" x2="720" y2="520" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#335c88" />
                    <stop offset="35%" stopColor="#152b48" />
                    <stop offset="85%" stopColor="#07101e" />
                    <stop offset="100%" stopColor="#030712" />
                  </linearGradient>
                  <linearGradient id="snowCap" x1="720" y1="36" x2="720" y2="210" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#eef6ff" stopOpacity="0.92" />
                    <stop offset="55%" stopColor="#bfdbfe" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Distant flanking ridges */}
                <path
                  d="M-60 520 L210 210 L420 340 L630 175 L880 320 L1140 160 L1500 520 Z"
                  fill="url(#farPeak)"
                  opacity="0.88"
                />
                {/* Main central mountain peak */}
                <path
                  d="M80 520 L480 260 L720 46 L975 268 L1360 520 Z"
                  fill="url(#mainPeak)"
                />
                {/* Snow-capped ridge highlight */}
                <path
                  d="M720 46 L635 162 L680 144 L708 188 L754 148 L792 174 L824 148 Z"
                  fill="url(#snowCap)"
                />
                {/* Dark shadow facet on right slope */}
                <path
                  d="M720 46 L748 168 L818 286 L975 268 L1360 520 L720 520 Z"
                  fill="#030712"
                  opacity="0.46"
                />
              </svg>
            </div>
          </div>

          {/* LAYER 3: GIANT SANDWICHED HERO TYPOGRAPHY (Rises between mountain & portrait) */}
          <div className="pointer-events-none absolute inset-x-0 top-[20%] sm:top-[18%] md:top-[16%] z-[8] flex justify-center px-4 text-center">
            <h1
              ref={titleRef}
              aria-label={heroTitle}
              className="font-display font-black uppercase text-white tracking-[-0.03em] leading-[0.96] text-[clamp(2.4rem,8.4vw,8.25rem)] max-w-[14ch] drop-shadow-[0_14px_40px_rgba(3,7,18,0.88)] will-change-transform select-none flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-[0.04em]"
            >
              {heroTitleWords.map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  className="inline-block overflow-hidden py-[0.05em] -my-[0.05em]"
                >
                  <span
                    data-hero-word
                    className="inline-block will-change-transform"
                  >
                    {word}
                  </span>
                </span>
              ))}
            </h1>
          </div>

          {/* LAYER 4: FOREGROUND THIEYY CUTOUT PORTRAIT + DARK ROCKY RIDGE */}
          <div
            ref={subjectRef}
            className="relative z-[12] w-full flex flex-col items-center justify-end will-change-transform pointer-events-none"
          >
            {portraitSrc && (
              <div
                ref={portraitIntroRef}
                className="w-full flex justify-center will-change-transform"
              >
                <div
                  style={{
                    transform: `translateY(${photoOffsetY}px) scale(${photoScale / 100})`,
                    transformOrigin: "bottom center",
                  }}
                  className="relative w-[94vw] max-w-[540px] sm:max-w-[680px] md:max-w-[780px] lg:max-w-[860px] h-[74vh] sm:h-[80vh] md:h-[84vh] lg:h-[88vh] -mb-4"
                >
                  <Image
                    src={portraitSrc}
                    alt={ownerName}
                    fill
                    priority
                    sizes="(max-width: 640px) 94vw, (max-width: 1024px) 780px, 860px"
                    style={{
                      WebkitMaskImage:
                        "linear-gradient(to bottom, black 78%, transparent 100%)",
                      maskImage:
                        "linear-gradient(to bottom, black 78%, transparent 100%)",
                    }}
                    className="object-contain object-bottom drop-shadow-[0_24px_48px_rgba(3,7,18,0.9)]"
                  />
                </div>
              </div>
            )}

            {/* Dark foreground ridge melting cleanly into #030712 */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              className="w-full h-24 sm:h-32 md:h-36 -mt-8 relative z-10"
            >
              <path
                d="M0 90 Q240 28 490 76 T980 68 T1440 84 L1440 200 L0 200 Z"
                fill="#030712"
              />
            </svg>
          </div>

          {/* LAYER 5: FRAMING FOREST CANOPY SILHOUETTES (Part outward on scroll) */}
          <div
            ref={canopyLeftRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 inset-y-0 h-full w-[32vw] max-w-[340px] z-[16] will-change-transform"
          >
            <svg
              ref={canopyLeftIntroRef}
              viewBox="0 0 360 800"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMinYMid slice"
              className="w-full h-full will-change-transform"
            >
              <path
                d="M0 0 H150 C115 65 180 120 125 190 C165 245 90 310 132 390 C172 470 95 555 150 650 C190 720 220 770 250 800 H0 Z"
                fill="#02050e"
              />
              <path
                d="M0 120 C70 155 110 205 160 220 C110 250 75 290 0 315 Z"
                fill="#030712"
                opacity="0.92"
              />
              <path
                d="M0 440 C85 460 135 515 195 545 C130 570 80 615 0 655 Z"
                fill="#02050e"
              />
            </svg>
          </div>

          <div
            ref={canopyRightRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 inset-y-0 h-full w-[32vw] max-w-[340px] z-[16] will-change-transform"
          >
            <svg
              ref={canopyRightIntroRef}
              viewBox="0 0 360 800"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMaxYMid slice"
              className="w-full h-full will-change-transform"
            >
              <path
                d="M360 0 H210 C245 65 180 125 235 195 C195 255 270 320 228 400 C188 475 265 560 210 650 C170 720 140 770 110 800 H360 Z"
                fill="#02050e"
              />
              <path
                d="M360 135 C290 165 245 215 195 235 C250 265 285 305 360 330 Z"
                fill="#030712"
                opacity="0.92"
              />
              <path
                d="M360 455 C275 475 225 530 165 560 C230 585 280 630 360 665 Z"
                fill="#02050e"
              />
            </svg>
          </div>

          <div
            ref={canopyTopRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 w-full h-24 sm:h-32 z-[16] will-change-transform"
          >
            <svg
              ref={canopyTopIntroRef}
              viewBox="0 0 1440 160"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              className="w-full h-full will-change-transform"
            >
              <path
                d="M0 0 H1440 V78 C1340 42 1230 85 1100 48 C960 12 850 54 720 28 C590 54 470 12 340 48 C210 85 100 42 0 78 Z"
                fill="#02050e"
              />
            </svg>
          </div>

          {/* Seamless Bottom Blend into Dark Zone (#030712) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#030712] via-[#030712]/70 to-transparent z-[18]"
          />
        </div>
      </div>
    </section>
  );
}
