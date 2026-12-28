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
  { x: 6, y: 10, r: 1.5, o: 0.8 },
  { x: 13, y: 21, r: 1.0, o: 0.5 },
  { x: 19, y: 8, r: 1.7, o: 0.9 },
  { x: 26, y: 17, r: 1.1, o: 0.55 },
  { x: 33, y: 6, r: 1.3, o: 0.72 },
  { x: 40, y: 14, r: 0.9, o: 0.45 },
  { x: 47, y: 23, r: 1.0, o: 0.45 },
  { x: 55, y: 9, r: 1.5, o: 0.82 },
  { x: 62, y: 20, r: 1.0, o: 0.5 },
  { x: 69, y: 11, r: 1.4, o: 0.75 },
  { x: 77, y: 18, r: 1.2, o: 0.62 },
  { x: 85, y: 8, r: 1.7, o: 0.92 },
  { x: 92, y: 22, r: 1.1, o: 0.55 },
  { x: 10, y: 33, r: 1.0, o: 0.42 },
  { x: 24, y: 30, r: 1.2, o: 0.48 },
  { x: 73, y: 32, r: 1.1, o: 0.46 },
  { x: 88, y: 36, r: 1.3, o: 0.52 },
  { x: 59, y: 28, r: 1.0, o: 0.4 },
  { x: 36, y: 26, r: 0.9, o: 0.38 },
  { x: 81, y: 29, r: 1.0, o: 0.44 },
];

/**
 * Multi-Depth Alpine Night Parallax Hero:
 * - 8 distinct Z-depth planes with physically differentiated scroll speeds & scale:
 *   1. Deep night sky & starfield
 *   2. Glowing full moon + lunar bloom
 *   3. Distant flanking mountain range
 *   4. Drifting alpine cold-blue mist layer
 *   5. Main snow-capped mountain peak
 *   6. Giant sandwiched "WELCOME TO MY PORTOFOLIO" typography
 *   7. Foreground THIEYY cutout portrait + rocky ridge (anchored bottom-center)
 *   8. Flanking evergreen pine silhouettes + parting foreground forest frame
 * - Dedicated intro targets separated from ScrollTrigger targets (zero transform conflicts)
 * - Subtle 60fps desktop pointer-depth parallax via gsap.quickTo after intro settles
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
  const stageRef = useRef<HTMLDivElement>(null);
  const starsScrollRef = useRef<HTMLDivElement>(null);
  const moonScrollRef = useRef<HTMLDivElement>(null);
  const farMountainScrollRef = useRef<HTMLDivElement>(null);
  const mistScrollRef = useRef<HTMLDivElement>(null);
  const mainMountainScrollRef = useRef<HTMLDivElement>(null);
  const titleScrollRef = useRef<HTMLHeadingElement>(null);
  const subjectScrollRef = useRef<HTMLDivElement>(null);
  const pinesLeftScrollRef = useRef<HTMLDivElement>(null);
  const pinesRightScrollRef = useRef<HTMLDivElement>(null);
  const canopyLeftScrollRef = useRef<HTMLDivElement>(null);
  const canopyRightScrollRef = useRef<HTMLDivElement>(null);
  const canopyTopScrollRef = useRef<HTMLDivElement>(null);
  const exitShadeRef = useRef<HTMLDivElement>(null);

  // Opening intro + subtle desktop mouse-depth targets (isolated from ScrollTrigger & Studio nodes)
  const skyIntroRef = useRef<HTMLDivElement>(null);
  const starsIntroRef = useRef<SVGSVGElement>(null);
  const moonIntroRef = useRef<HTMLDivElement>(null);
  const moonHaloIntroRef = useRef<HTMLDivElement>(null);
  const farMountainIntroRef = useRef<HTMLDivElement>(null);
  const mistIntroRef = useRef<HTMLDivElement>(null);
  const mainMountainIntroRef = useRef<HTMLDivElement>(null);
  const portraitIntroRef = useRef<HTMLDivElement>(null);
  const pinesLeftIntroRef = useRef<SVGSVGElement>(null);
  const pinesRightIntroRef = useRef<SVGSVGElement>(null);
  const canopyLeftIntroRef = useRef<SVGSVGElement>(null);
  const canopyRightIntroRef = useRef<SVGSVGElement>(null);
  const canopyTopIntroRef = useRef<SVGSVGElement>(null);

  const introFinishedRef = useRef(false);

  const { gsapEnabled, parallaxEnabled, reducedMotion } = useAnimationConfig();
  const { introRevealed } = useWelcomeIntroState();
  const shouldParallax = gsapEnabled && parallaxEnabled && !reducedMotion;
  const shouldAnimateIntro = gsapEnabled && !reducedMotion;

  // 1. One-shot choreographed Hero opening entrance synchronized with Welcome Intro curtain lift
  useIsomorphicLayoutEffect(() => {
    const runway = runwayRef.current;
    if (!runway || !shouldAnimateIntro) {
      introFinishedRef.current = true;
      return;
    }

    const words = runway.querySelectorAll<HTMLElement>("[data-hero-word]");
    const starNodes = runway.querySelectorAll<SVGCircleElement>("[data-hero-star]");
    let disposed = false;

    const ctx = gsap.context((self) => {
      // If user loads already scrolled past the top of Hero, display immediately
      if (introRevealed && window.scrollY > 140) {
        introFinishedRef.current = true;
        gsap.set(
          [
            skyIntroRef.current,
            starsIntroRef.current,
            moonIntroRef.current,
            moonHaloIntroRef.current,
            farMountainIntroRef.current,
            mistIntroRef.current,
            mainMountainIntroRef.current,
            portraitIntroRef.current,
            pinesLeftIntroRef.current,
            pinesRightIntroRef.current,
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

      // Hold layers poised behind the Welcome Intro curtain until reveal begins
      if (!introRevealed) {
        introFinishedRef.current = false;
        if (skyIntroRef.current) {
          gsap.set(skyIntroRef.current, { opacity: 0, scale: 1.08, force3D: true });
        }
        if (starsIntroRef.current) {
          gsap.set(starsIntroRef.current, { opacity: 0, y: -14, force3D: true });
        }
        if (moonIntroRef.current) {
          gsap.set(moonIntroRef.current, {
            opacity: 0,
            y: 78,
            scale: 0.76,
            force3D: true,
          });
        }
        if (moonHaloIntroRef.current) {
          gsap.set(moonHaloIntroRef.current, {
            opacity: 0,
            scale: 0.6,
            force3D: true,
          });
        }
        if (farMountainIntroRef.current) {
          gsap.set(farMountainIntroRef.current, {
            opacity: 0,
            y: 70,
            scale: 1.05,
            force3D: true,
          });
        }
        if (mistIntroRef.current) {
          gsap.set(mistIntroRef.current, { opacity: 0, y: 24, force3D: true });
        }
        if (mainMountainIntroRef.current) {
          gsap.set(mainMountainIntroRef.current, {
            opacity: 0,
            y: 96,
            scale: 1.07,
            force3D: true,
          });
        }
        if (portraitIntroRef.current) {
          gsap.set(portraitIntroRef.current, {
            opacity: 0,
            y: 78,
            scale: 0.96,
            force3D: true,
          });
        }
        if (pinesLeftIntroRef.current) {
          gsap.set(pinesLeftIntroRef.current, {
            opacity: 0,
            xPercent: -24,
            y: 40,
            force3D: true,
          });
        }
        if (pinesRightIntroRef.current) {
          gsap.set(pinesRightIntroRef.current, {
            opacity: 0,
            xPercent: 24,
            y: 40,
            force3D: true,
          });
        }
        if (canopyLeftIntroRef.current) {
          gsap.set(canopyLeftIntroRef.current, {
            opacity: 0,
            xPercent: -36,
            scale: 1.08,
            force3D: true,
          });
        }
        if (canopyRightIntroRef.current) {
          gsap.set(canopyRightIntroRef.current, {
            opacity: 0,
            xPercent: 36,
            scale: 1.08,
            force3D: true,
          });
        }
        if (canopyTopIntroRef.current) {
          gsap.set(canopyTopIntroRef.current, {
            opacity: 0,
            yPercent: -60,
            force3D: true,
          });
        }
        if (words.length > 0) {
          gsap.set(words, { yPercent: 118, opacity: 0, force3D: true });
        }
        return;
      }

      // Choreographed cinematic rise as the curved Welcome curtain sweeps upward
      introFinishedRef.current = false;
      const introTl = gsap.timeline({
        delay: 0.05,
        defaults: { force3D: true },
        onComplete: () => {
          if (disposed) return;
          introFinishedRef.current = true;
          self.add(() => {
            if (moonHaloIntroRef.current) {
              gsap.to(moonHaloIntroRef.current, {
                scale: 1.08,
                opacity: 0.84,
                duration: 4.0,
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
                  opacity: Math.max(0.18, baseOpacity * 0.32),
                  duration: 2.3 + (index % 5) * 0.5,
                  delay: (index % 4) * 0.35,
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
          { opacity: 0, y: -14 },
          { opacity: 1, y: 0, duration: 0.85, ease: "power2.out" },
          0.04
        );
      }

      if (farMountainIntroRef.current) {
        introTl.fromTo(
          farMountainIntroRef.current,
          { opacity: 0, y: 70, scale: 1.05 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.0,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.06
        );
      }

      if (mistIntroRef.current) {
        introTl.fromTo(
          mistIntroRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 1.1, ease: "power2.out" },
          0.14
        );
      }

      if (mainMountainIntroRef.current) {
        introTl.fromTo(
          mainMountainIntroRef.current,
          { opacity: 0, y: 96, scale: 1.07 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.05,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.1
        );
      }

      if (moonIntroRef.current) {
        introTl.fromTo(
          moonIntroRef.current,
          { opacity: 0, y: 78, scale: 0.76 },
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
          { opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1, duration: 1.2, ease: "power2.out" },
          0.22
        );
      }

      if (portraitIntroRef.current) {
        introTl.fromTo(
          portraitIntroRef.current,
          { opacity: 0, y: 78, scale: 0.96 },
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

      if (pinesLeftIntroRef.current) {
        introTl.fromTo(
          pinesLeftIntroRef.current,
          { opacity: 0, xPercent: -24, y: 40 },
          {
            opacity: 1,
            xPercent: 0,
            y: 0,
            duration: 0.95,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.24
        );
      }

      if (pinesRightIntroRef.current) {
        introTl.fromTo(
          pinesRightIntroRef.current,
          { opacity: 0, xPercent: 24, y: 40 },
          {
            opacity: 1,
            xPercent: 0,
            y: 0,
            duration: 0.95,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.24
        );
      }

      if (canopyLeftIntroRef.current) {
        introTl.fromTo(
          canopyLeftIntroRef.current,
          { opacity: 0, xPercent: -36, scale: 1.08 },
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
          { opacity: 0, xPercent: 36, scale: 1.08 },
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
          { opacity: 0, yPercent: -60 },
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

  // 2. Deep Multi-Plane ScrollTrigger Parallax (Silky inertial scrub across 8 Z-depth layers)
  useEffect(() => {
    const runway = runwayRef.current;
    if (!shouldParallax || !runway) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none", force3D: true },
        scrollTrigger: {
          trigger: runway,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.85,
          invalidateOnRefresh: true,
        },
      });

      // Plane 1: Starfield gently drifts upward & expands
      if (starsScrollRef.current) {
        tl.to(starsScrollRef.current, { yPercent: -8, scale: 1.07 }, 0);
      }

      // Plane 2: Full moon rises higher & swells atmospherically
      if (moonScrollRef.current) {
        tl.to(moonScrollRef.current, { yPercent: -30, scale: 1.22 }, 0);
      }

      // Plane 3: Distant flanking peaks settle softly backward
      if (farMountainScrollRef.current) {
        tl.to(farMountainScrollRef.current, { yPercent: 14, scale: 1.07 }, 0);
      }

      // Plane 4: Cold alpine mist glides horizontally & brightens slightly
      if (mistScrollRef.current) {
        tl.fromTo(
          mistScrollRef.current,
          { xPercent: -4, yPercent: 0, opacity: 0.55 },
          { xPercent: 5, yPercent: 16, opacity: 0.9 },
          0
        );
      }

      // Plane 5: Main snow-capped peak separates strongly from distant ridges
      if (mainMountainScrollRef.current) {
        tl.to(
          mainMountainScrollRef.current,
          { yPercent: 28, scale: 1.18 },
          0
        );
      }

      // Plane 6: Giant sandwiched typography rises heroically between peak & THIEYY
      if (titleScrollRef.current) {
        tl.fromTo(
          titleScrollRef.current,
          { yPercent: 48, opacity: 0.35, scale: 0.88 },
          { yPercent: -18, opacity: 1, scale: 1.06 },
          0
        );
      }

      // Plane 7: Foreground THIEYY silhouette + ridge pushes smoothly toward camera
      // (transformOrigin: bottom center keeps ridge anchored cleanly to floor)
      if (subjectScrollRef.current) {
        tl.to(
          subjectScrollRef.current,
          {
            yPercent: 4,
            scale: 1.13,
            transformOrigin: "bottom center",
          },
          0
        );
      }

      // Plane 8a: Mid-foreground alpine pine ridges part wide to left & right
      if (pinesLeftScrollRef.current) {
        tl.to(
          pinesLeftScrollRef.current,
          { xPercent: -46, yPercent: 16, scale: 1.24, opacity: 0.15 },
          0
        );
      }
      if (pinesRightScrollRef.current) {
        tl.to(
          pinesRightScrollRef.current,
          { xPercent: 46, yPercent: 16, scale: 1.24, opacity: 0.15 },
          0
        );
      }

      // Plane 8b: Closest framing branches sweep dramatically past the viewport lens
      if (canopyLeftScrollRef.current) {
        tl.to(
          canopyLeftScrollRef.current,
          { xPercent: -82, yPercent: 12, scale: 1.38, opacity: 0 },
          0
        );
      }
      if (canopyRightScrollRef.current) {
        tl.to(
          canopyRightScrollRef.current,
          { xPercent: 82, yPercent: 12, scale: 1.38, opacity: 0 },
          0
        );
      }
      if (canopyTopScrollRef.current) {
        tl.to(
          canopyTopScrollRef.current,
          { yPercent: -85, scale: 1.28, opacity: 0 },
          0
        );
      }

      // Smooth cinematic dark melt during final 28% of scroll runway into #about
      if (exitShadeRef.current) {
        tl.fromTo(
          exitShadeRef.current,
          { opacity: 0 },
          { opacity: 0.72, duration: 0.32, ease: "power1.in" },
          0.68
        );
      }
    }, runway);

    return () => ctx.revert();
  }, [shouldParallax]);

  // 3. Subtle 60fps Desktop Mouse-Depth Parallax (pointer-fine only, isolated on inner refs)
  useEffect(() => {
    const stage = stageRef.current;
    if (!shouldParallax || !stage) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const makeQuick = (el: Element | null, dur = 0.9) =>
      el
        ? {
            x: gsap.quickTo(el, "x", { duration: dur, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: dur, ease: "power3.out" }),
          }
        : null;

    const layers = [
      { q: makeQuick(starsIntroRef.current, 1.1), dx: -8, dy: -5 },
      { q: makeQuick(moonIntroRef.current, 1.0), dx: -14, dy: -8 },
      { q: makeQuick(farMountainIntroRef.current, 0.95), dx: -10, dy: -4 },
      { q: makeQuick(mainMountainIntroRef.current, 0.9), dx: -16, dy: -5 },
      { q: makeQuick(portraitIntroRef.current, 0.85), dx: 6, dy: 2 },
      { q: makeQuick(pinesLeftIntroRef.current, 0.8), dx: 18, dy: 6 },
      { q: makeQuick(pinesRightIntroRef.current, 0.8), dx: 18, dy: 6 },
      { q: makeQuick(canopyLeftIntroRef.current, 0.75), dx: 26, dy: 8 },
      { q: makeQuick(canopyRightIntroRef.current, 0.75), dx: 26, dy: 8 },
    ];

    const onPointerMove = (e: PointerEvent) => {
      if (!introFinishedRef.current || e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      for (const layer of layers) {
        if (!layer.q) continue;
        layer.q.x(nx * layer.dx);
        layer.q.y(ny * layer.dy);
      }
    };

    const onPointerLeave = () => {
      if (!introFinishedRef.current) return;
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
            ? "relative h-[185svh] md:h-[230svh] w-full"
            : "relative h-[100svh] w-full"
        }
      >
        <div
          ref={stageRef}
          className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-end justify-center bg-[#030712]"
        >
          {/* LAYER 1: NIGHT SKY GRADIENT & TWINKLING STARFIELD */}
          <div
            ref={skyIntroRef}
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 85% 65% at 50% 24%, #123158 0%, #07162c 48%, #030712 100%)",
            }}
            className="pointer-events-none absolute inset-0 z-0 will-change-transform"
          />

          <div
            ref={starsScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] will-change-transform"
          >
            <svg
              ref={starsIntroRef}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="w-full h-full will-change-transform"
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
          </div>

          {/* LAYER 2: GLOWING FULL MOON + LUNAR BLOOM */}
          <div
            ref={moonScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-[15%] sm:top-[14%] left-1/2 -translate-x-1/2 z-[2] will-change-transform"
          >
            <div
              ref={moonIntroRef}
              className="relative w-28 h-28 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-full will-change-transform"
            >
              <div
                ref={moonHaloIntroRef}
                style={{
                  background:
                    "radial-gradient(circle, rgba(191,219,254,0.38) 0%, rgba(44,103,237,0.16) 46%, transparent 72%)",
                }}
                className="absolute -inset-20 sm:-inset-28 rounded-full will-change-transform"
              />
              <div
                style={{
                  background:
                    "radial-gradient(circle at 38% 35%, #ffffff 0%, #dbeafe 55%, #93c5fd 100%)",
                  boxShadow:
                    "0 0 65px rgba(191, 219, 254, 0.5), 0 0 140px rgba(44, 103, 237, 0.28)",
                }}
                className="relative w-full h-full rounded-full opacity-95"
              />
            </div>
          </div>

          {/* LAYER 3: DISTANT FLANKING MOUNTAIN RANGE (Independent Z-Plane) */}
          <div
            ref={farMountainScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[14%] sm:bottom-[12%] z-[3] will-change-transform"
          >
            <div
              ref={farMountainIntroRef}
              className="w-full will-change-transform"
            >
              <svg
                viewBox="0 0 1440 440"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMax slice"
                className="w-full h-[46vh] sm:h-[54vh] md:h-[60vh]"
              >
                <defs>
                  <linearGradient
                    id="heroFarRange"
                    x1="720"
                    y1="40"
                    x2="720"
                    y2="440"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#1f3e66" />
                    <stop offset="55%" stopColor="#0c1b33" />
                    <stop offset="100%" stopColor="#030712" />
                  </linearGradient>
                </defs>
                <path
                  d="M-80 440 L170 145 L370 265 L575 110 L820 250 L1085 95 L1315 235 L1520 440 Z"
                  fill="url(#heroFarRange)"
                  opacity="0.9"
                />
              </svg>
            </div>
          </div>

          {/* LAYER 4: DRIFTING ALPINE MIST BAND (Depth Separator) */}
          <div
            ref={mistScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[-10%] bottom-[16%] sm:bottom-[18%] h-[34vh] z-[4] will-change-transform"
          >
            <div
              ref={mistIntroRef}
              style={{
                background:
                  "radial-gradient(ellipse 65% 55% at 50% 60%, rgba(147,197,253,0.18) 0%, rgba(44,103,237,0.08) 45%, transparent 75%)",
              }}
              className="w-full h-full will-change-transform"
            />
          </div>

          {/* LAYER 5: MAIN SNOW-CAPPED MOUNTAIN PEAK (Faster Z-Plane) */}
          <div
            ref={mainMountainScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[8%] sm:bottom-[6%] z-[5] will-change-transform"
          >
            <div
              ref={mainMountainIntroRef}
              className="w-full will-change-transform"
            >
              <svg
                viewBox="0 0 1440 520"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMax slice"
                className="w-full h-[54vh] sm:h-[62vh] md:h-[68vh]"
              >
                <defs>
                  <linearGradient
                    id="heroMainPeak"
                    x1="720"
                    y1="30"
                    x2="720"
                    y2="520"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#386492" />
                    <stop offset="34%" stopColor="#162e4d" />
                    <stop offset="84%" stopColor="#07101f" />
                    <stop offset="100%" stopColor="#030712" />
                  </linearGradient>
                  <linearGradient
                    id="heroSnowCap"
                    x1="720"
                    y1="36"
                    x2="720"
                    y2="215"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#f0f7ff" stopOpacity="0.94" />
                    <stop offset="55%" stopColor="#bfdbfe" stopOpacity="0.46" />
                    <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Main central snow peak */}
                <path
                  d="M50 520 L465 255 L720 42 L985 264 L1390 520 Z"
                  fill="url(#heroMainPeak)"
                />
                {/* Snow-capped ridge highlight */}
                <path
                  d="M720 42 L632 162 L678 143 L708 190 L756 146 L794 176 L828 148 Z"
                  fill="url(#heroSnowCap)"
                />
                {/* Shadow facet on right slope */}
                <path
                  d="M720 42 L748 168 L820 288 L985 264 L1390 520 L720 520 Z"
                  fill="#030712"
                  opacity="0.48"
                />
              </svg>
            </div>
          </div>

          {/* LAYER 6: GIANT SANDWICHED HERO TYPOGRAPHY (Rises between peak & portrait) */}
          <div className="pointer-events-none absolute inset-x-0 top-[20%] sm:top-[18%] md:top-[16%] z-[8] flex justify-center px-4 text-center">
            <h1
              ref={titleScrollRef}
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

          {/* LAYER 7: FOREGROUND THIEYY CUTOUT PORTRAIT + DARK ROCKY RIDGE */}
          <div
            ref={subjectScrollRef}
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
                d="M0 92 Q240 30 490 78 T980 70 T1440 86 L1440 200 L0 200 Z"
                fill="#030712"
              />
            </svg>
          </div>

          {/* LAYER 8A: MID-FOREGROUND ALPINE PINE SILHOUETTES (Part outward) */}
          <div
            ref={pinesLeftScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 bottom-0 h-[58vh] w-[42vw] max-w-[460px] z-[14] will-change-transform"
          >
            <svg
              ref={pinesLeftIntroRef}
              viewBox="0 0 420 500"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMinYMax slice"
              className="w-full h-full will-change-transform"
            >
              {/* Crisp jagged evergreen treeline */}
              <path
                d="M0 500 V135 L28 195 L14 195 L48 265 L28 265 L72 345 L44 345 L95 435 L118 290 L146 355 L130 355 L168 425 L148 425 L190 485 L224 375 L252 435 L238 435 L284 500 Z"
                fill="#050b18"
                opacity="0.92"
              />
              <path
                d="M0 500 V240 L34 300 L18 300 L60 375 L36 375 L88 455 L132 500 Z"
                fill="#030712"
              />
            </svg>
          </div>

          <div
            ref={pinesRightScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-[58vh] w-[42vw] max-w-[460px] z-[14] will-change-transform"
          >
            <svg
              ref={pinesRightIntroRef}
              viewBox="0 0 420 500"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMaxYMax slice"
              className="w-full h-full will-change-transform"
            >
              <path
                d="M420 500 V140 L392 200 L406 200 L372 270 L392 270 L348 350 L376 350 L325 438 L300 295 L272 360 L288 360 L250 430 L270 430 L228 488 L194 380 L166 438 L180 438 L136 500 Z"
                fill="#050b18"
                opacity="0.92"
              />
              <path
                d="M420 500 V245 L386 305 L402 305 L360 380 L384 380 L332 458 L288 500 Z"
                fill="#030712"
              />
            </svg>
          </div>

          {/* LAYER 8B: CLOSEST FOREGROUND EVERGREEN FRAME (Sweeps past lens on scroll) */}
          <div
            ref={canopyLeftScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 inset-y-0 h-full w-[30vw] max-w-[320px] z-[16] will-change-transform"
          >
            <svg
              ref={canopyLeftIntroRef}
              viewBox="0 0 320 800"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMinYMid slice"
              className="w-full h-full will-change-transform"
            >
              <path
                d="M0 0 H145 L105 68 L132 76 L84 152 L118 164 L66 250 L108 265 L58 365 L104 388 L52 495 L112 522 L68 638 L140 676 L195 800 H0 Z"
                fill="#02050d"
              />
            </svg>
          </div>

          <div
            ref={canopyRightScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 inset-y-0 h-full w-[30vw] max-w-[320px] z-[16] will-change-transform"
          >
            <svg
              ref={canopyRightIntroRef}
              viewBox="0 0 320 800"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMaxYMid slice"
              className="w-full h-full will-change-transform"
            >
              <path
                d="M320 0 H175 L215 68 L188 76 L236 152 L202 164 L254 250 L212 265 L262 365 L216 388 L268 495 L208 522 L252 638 L180 676 L125 800 H320 Z"
                fill="#02050d"
              />
            </svg>
          </div>

          <div
            ref={canopyTopScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 w-full h-24 sm:h-32 z-[16] will-change-transform"
          >
            <svg
              ref={canopyTopIntroRef}
              viewBox="0 0 1440 150"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              className="w-full h-full will-change-transform"
            >
              <path
                d="M0 0 H1440 V74 L1350 42 L1275 68 L1160 28 L1065 56 L945 20 L845 48 L720 18 L595 48 L495 20 L375 56 L280 28 L165 68 L90 42 L0 74 Z"
                fill="#02050d"
              />
            </svg>
          </div>

          {/* Seamless Bottom Blend into Dark Zone (#030712) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#030712] via-[#030712]/75 to-transparent z-[18]"
          />

          {/* Cinematic Dark Exit Shade (smoothly bridges end of Hero scroll into #about) */}
          <div
            ref={exitShadeRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030712]/75 via-[#030712]/55 to-[#030712] z-[19]"
          />
        </div>
      </div>
    </section>
  );
}
