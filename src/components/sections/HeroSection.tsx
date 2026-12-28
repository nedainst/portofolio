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

// Deterministic two-tier starfield (distant dust + brighter alpine stars)
const STARS = [
  { x: 5.5, y: 10, r: 1.5, o: 0.85, flare: false },
  { x: 11.2, y: 19, r: 0.95, o: 0.48, flare: false },
  { x: 17.8, y: 7.5, r: 1.9, o: 0.95, flare: true },
  { x: 24.5, y: 16.5, r: 1.05, o: 0.55, flare: false },
  { x: 31.4, y: 6.2, r: 1.35, o: 0.72, flare: false },
  { x: 37.8, y: 13.8, r: 0.9, o: 0.44, flare: false },
  { x: 43.2, y: 22.4, r: 0.95, o: 0.42, flare: false },
  { x: 56.4, y: 8.6, r: 1.5, o: 0.82, flare: false },
  { x: 63.1, y: 18.9, r: 1.0, o: 0.5, flare: false },
  { x: 69.5, y: 10.4, r: 1.4, o: 0.76, flare: false },
  { x: 76.2, y: 17.6, r: 1.15, o: 0.62, flare: false },
  { x: 83.4, y: 8.2, r: 1.95, o: 0.95, flare: true },
  { x: 91.2, y: 20.5, r: 1.1, o: 0.56, flare: false },
  { x: 8.6, y: 31.2, r: 0.95, o: 0.42, flare: false },
  { x: 21.5, y: 29.4, r: 1.15, o: 0.5, flare: false },
  { x: 72.8, y: 30.8, r: 1.1, o: 0.46, flare: false },
  { x: 87.6, y: 34.2, r: 1.35, o: 0.54, flare: false },
  { x: 60.5, y: 26.8, r: 0.95, o: 0.4, flare: false },
  { x: 34.8, y: 24.6, r: 0.85, o: 0.36, flare: false },
  { x: 80.2, y: 27.9, r: 1.0, o: 0.44, flare: false },
  { x: 14.6, y: 39.5, r: 0.85, o: 0.34, flare: false },
  { x: 94.1, y: 12.6, r: 1.25, o: 0.68, flare: false },
  { x: 28.2, y: 11.8, r: 0.85, o: 0.4, flare: false },
  { x: 65.8, y: 5.8, r: 1.2, o: 0.65, flare: false },
];

/**
 * Cinematic Multi-Depth Alpine Night Parallax Hero:
 * - 9 Z-depth layers with physically differentiated scroll velocities & scale:
 *   1. Deep indigo zenith sky + subtle lunar light rays
 *   2. Twinkling two-tier starfield + subtle star flares
 *   3. Sculpted luminous full moon (lunar maria shading + atmospheric corona)
 *   4. Distant jagged alpine horizon peaks
 *   5. Drifting cold-blue valley mist layer
 *   6. Multi-faceted snow-capped hero mountain peak with lit ridges
 *   7. Giant moonlit sandwiched typography ("WELCOME TO MY PORTOFOLIO")
 *   8. Atmospheric portrait rim backlight + THIEYY cutout portrait & rocky ridge
 *   9. Multi-tree evergreen pine treeline + parting close foreground pine boughs
 * - Dedicated intro targets isolated from ScrollTrigger & Studio transform nodes
 * - 60fps desktop pointer-depth parallax + minimal fading scroll indicator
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
  const raysScrollRef = useRef<HTMLDivElement>(null);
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
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const exitShadeRef = useRef<HTMLDivElement>(null);

  // Opening intro + subtle desktop mouse-depth targets (isolated from ScrollTrigger & Studio nodes)
  const skyIntroRef = useRef<HTMLDivElement>(null);
  const raysIntroRef = useRef<HTMLDivElement>(null);
  const starsIntroRef = useRef<SVGSVGElement>(null);
  const moonIntroRef = useRef<HTMLDivElement>(null);
  const moonHaloIntroRef = useRef<HTMLDivElement>(null);
  const farMountainIntroRef = useRef<HTMLDivElement>(null);
  const mistIntroRef = useRef<HTMLDivElement>(null);
  const mainMountainIntroRef = useRef<HTMLDivElement>(null);
  const backlightIntroRef = useRef<HTMLDivElement>(null);
  const portraitIntroRef = useRef<HTMLDivElement>(null);
  const pinesLeftIntroRef = useRef<SVGSVGElement>(null);
  const pinesRightIntroRef = useRef<SVGSVGElement>(null);
  const canopyLeftIntroRef = useRef<SVGSVGElement>(null);
  const canopyRightIntroRef = useRef<SVGSVGElement>(null);
  const canopyTopIntroRef = useRef<SVGSVGElement>(null);
  const scrollCueIntroRef = useRef<HTMLDivElement>(null);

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
      // If user loads already scrolled past the Hero top, display immediately
      if (introRevealed && window.scrollY > 140) {
        introFinishedRef.current = true;
        gsap.set(
          [
            skyIntroRef.current,
            raysIntroRef.current,
            starsIntroRef.current,
            moonIntroRef.current,
            moonHaloIntroRef.current,
            farMountainIntroRef.current,
            mistIntroRef.current,
            mainMountainIntroRef.current,
            backlightIntroRef.current,
            portraitIntroRef.current,
            pinesLeftIntroRef.current,
            pinesRightIntroRef.current,
            canopyLeftIntroRef.current,
            canopyRightIntroRef.current,
            canopyTopIntroRef.current,
            scrollCueIntroRef.current,
          ].filter(Boolean),
          { clearProps: "transform,opacity" }
        );
        if (words.length > 0) {
          gsap.set(words, { clearProps: "transform,opacity" });
        }
        return;
      }

      // Hold layers cleanly poised behind the Welcome Intro curtain until reveal starts
      if (!introRevealed) {
        introFinishedRef.current = false;
        if (skyIntroRef.current) {
          gsap.set(skyIntroRef.current, { opacity: 0, scale: 1.08, force3D: true });
        }
        if (raysIntroRef.current) {
          gsap.set(raysIntroRef.current, { opacity: 0, scale: 0.9, force3D: true });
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
        if (backlightIntroRef.current) {
          gsap.set(backlightIntroRef.current, { opacity: 0, scale: 0.8, force3D: true });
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
        if (scrollCueIntroRef.current) {
          gsap.set(scrollCueIntroRef.current, { opacity: 0, y: 12, force3D: true });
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
                  opacity: Math.max(0.18, baseOpacity * 0.3),
                  duration: 2.2 + (index % 5) * 0.5,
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

      if (mistIntroRef.current) {
        introTl.fromTo(
          mistIntroRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 1.15, ease: "power2.out" },
          0.14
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

      if (raysIntroRef.current) {
        introTl.fromTo(
          raysIntroRef.current,
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 1.25, ease: "power2.out" },
          0.2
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

      if (backlightIntroRef.current) {
        introTl.fromTo(
          backlightIntroRef.current,
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, duration: 1.05, ease: "power2.out" },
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
          0.34
        );
      }

      if (scrollCueIntroRef.current) {
        introTl.fromTo(
          scrollCueIntroRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
          0.78
        );
      }
    }, runway);

    return () => {
      disposed = true;
      ctx.revert();
    };
  }, [shouldAnimateIntro, introRevealed]);

  // 2. Deep Multi-Plane ScrollTrigger Parallax (Lenis-synced scrub across 9 Z-depth layers)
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
          scrub: 0.15,
          invalidateOnRefresh: true,
        },
      });

      // Scroll cue fades out immediately once user starts exploring
      if (scrollCueRef.current) {
        tl.to(
          scrollCueRef.current,
          { opacity: 0, y: 18, duration: 0.16, ease: "power1.out" },
          0
        );
      }

      // Plane 1: Starfield gently drifts upward & expands
      if (starsScrollRef.current) {
        tl.to(starsScrollRef.current, { yPercent: -8, scale: 1.07 }, 0);
      }

      // Plane 2a: Volumetric moonbeams fan subtly wider as camera rises
      if (raysScrollRef.current) {
        tl.to(
          raysScrollRef.current,
          { yPercent: -14, scale: 1.18, opacity: 0.85 },
          0
        );
      }

      // Plane 2b: Full moon rises higher & swells atmospherically
      if (moonScrollRef.current) {
        tl.to(moonScrollRef.current, { yPercent: -30, scale: 1.24 }, 0);
      }

      // Plane 3: Distant flanking peaks settle softly backward
      if (farMountainScrollRef.current) {
        tl.to(farMountainScrollRef.current, { yPercent: 14, scale: 1.08 }, 0);
      }

      // Plane 4: Cold alpine mist glides horizontally & brightens
      if (mistScrollRef.current) {
        tl.fromTo(
          mistScrollRef.current,
          { xPercent: -5, yPercent: 0, opacity: 0.55 },
          { xPercent: 6, yPercent: 18, opacity: 0.92 },
          0
        );
      }

      // Plane 5: Main sculpted alpine peak separates strongly from distant ridges
      if (mainMountainScrollRef.current) {
        tl.to(
          mainMountainScrollRef.current,
          { yPercent: 28, scale: 1.19 },
          0
        );
      }

      // Plane 6: Giant moonlit sandwiched typography commands presence from load -> scroll zenith
      if (titleScrollRef.current) {
        tl.fromTo(
          titleScrollRef.current,
          { yPercent: 26, opacity: 0.72, scale: 0.92 },
          { yPercent: -18, opacity: 1, scale: 1.06 },
          0
        );
      }

      // Plane 7: Foreground THIEYY silhouette + ridge pushes smoothly toward camera
      if (subjectScrollRef.current) {
        tl.to(
          subjectScrollRef.current,
          {
            yPercent: 4,
            scale: 1.14,
            transformOrigin: "bottom center",
          },
          0
        );
      }

      // Plane 8: Mid-foreground multi-tree pine ridges part wide to left & right
      if (pinesLeftScrollRef.current) {
        tl.to(
          pinesLeftScrollRef.current,
          { xPercent: -48, yPercent: 16, scale: 1.25, opacity: 0.14 },
          0
        );
      }
      if (pinesRightScrollRef.current) {
        tl.to(
          pinesRightScrollRef.current,
          { xPercent: 48, yPercent: 16, scale: 1.25, opacity: 0.14 },
          0
        );
      }

      // Plane 9: Closest framing evergreen branches sweep dramatically past the lens
      if (canopyLeftScrollRef.current) {
        tl.to(
          canopyLeftScrollRef.current,
          { xPercent: -84, yPercent: 12, scale: 1.4, opacity: 0 },
          0
        );
      }
      if (canopyRightScrollRef.current) {
        tl.to(
          canopyRightScrollRef.current,
          { xPercent: 84, yPercent: 12, scale: 1.4, opacity: 0 },
          0
        );
      }
      if (canopyTopScrollRef.current) {
        tl.to(
          canopyTopScrollRef.current,
          { yPercent: -88, scale: 1.28, opacity: 0 },
          0
        );
      }

      // Smooth cinematic dark melt during final 28% of scroll runway into #about
      if (exitShadeRef.current) {
        tl.fromTo(
          exitShadeRef.current,
          { opacity: 0 },
          { opacity: 0.74, duration: 0.32, ease: "power1.in" },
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
      { q: makeQuick(starsIntroRef.current, 1.15), dx: -7, dy: -4 },
      { q: makeQuick(raysIntroRef.current, 1.1), dx: -11, dy: -6 },
      { q: makeQuick(moonIntroRef.current, 1.0), dx: -15, dy: -8 },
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
          {/* LAYER 1: DEEP ALPINE NIGHT SKY & SUBTLE ZENITH GLOW */}
          <div
            ref={skyIntroRef}
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 90% 68% at 50% 22%, #173c6b 0%, #0b1e3b 42%, #050c1a 74%, #030712 100%)",
            }}
            className="pointer-events-none absolute inset-0 z-0 will-change-transform"
          />

          {/* LAYER 1B: SOFT VOLUMETRIC MOONLIGHT RAYS */}
          <div
            ref={raysScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] will-change-transform"
          >
            <div
              ref={raysIntroRef}
              style={{
                background:
                  "conic-gradient(from 180deg at 50% 18%, transparent 0deg, rgba(147,197,253,0.06) 14deg, transparent 28deg, rgba(191,219,254,0.09) 46deg, transparent 62deg, transparent 298deg, rgba(191,219,254,0.08) 316deg, transparent 334deg, rgba(147,197,253,0.06) 348deg, transparent 360deg)",
              }}
              className="w-full h-full will-change-transform"
            />
          </div>

          {/* LAYER 1C: TWO-TIER TWINKLING STARFIELD + STAR FLARES */}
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
                <g key={idx}>
                  <circle
                    data-hero-star
                    data-base-opacity={star.o}
                    cx={star.x}
                    cy={star.y}
                    r={star.r * 0.13}
                    fill="#E5F1FF"
                    opacity={star.o}
                  />
                  {star.flare && (
                    <path
                      d={`M${star.x - 0.85} ${star.y} L${star.x + 0.85} ${star.y} M${star.x} ${star.y - 1.1} L${star.x} ${star.y + 1.1}`}
                      stroke="#DBEAFE"
                      strokeWidth="0.09"
                      opacity="0.55"
                    />
                  )}
                </g>
              ))}
            </svg>
          </div>

          {/* LAYER 2: SCULPTED LUMINOUS FULL MOON (Lunar Maria + Atmospheric Corona) */}
          <div
            ref={moonScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-[13%] sm:top-[12%] left-1/2 -translate-x-1/2 z-[2] will-change-transform"
          >
            <div
              ref={moonIntroRef}
              className="relative w-28 h-28 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-full will-change-transform"
            >
              {/* Outer atmospheric bloom */}
              <div
                ref={moonHaloIntroRef}
                style={{
                  background:
                    "radial-gradient(circle, rgba(219,234,254,0.42) 0%, rgba(96,165,250,0.18) 38%, rgba(44,103,237,0.08) 58%, transparent 74%)",
                }}
                className="absolute -inset-24 sm:-inset-32 rounded-full will-change-transform"
              />
              {/* Crisp luminous lunar disc with subtle lunar maria shading */}
              <div
                style={{
                  background:
                    "radial-gradient(circle at 36% 32%, #ffffff 0%, #eff6ff 42%, #bfdbfe 78%, #93c5fd 100%)",
                  boxShadow:
                    "0 0 55px rgba(219, 234, 254, 0.58), 0 0 130px rgba(44, 103, 237, 0.34), inset -12px -10px 26px rgba(30, 58, 138, 0.22)",
                }}
                className="relative w-full h-full rounded-full overflow-hidden"
              >
                <svg
                  viewBox="0 0 120 120"
                  fill="none"
                  className="w-full h-full opacity-25"
                >
                  <circle cx="44" cy="40" r="14" fill="#60a5fa" opacity="0.45" />
                  <circle cx="72" cy="54" r="19" fill="#3b82f6" opacity="0.35" />
                  <circle cx="52" cy="76" r="11" fill="#60a5fa" opacity="0.38" />
                  <circle cx="84" cy="34" r="8" fill="#93c5fd" opacity="0.4" />
                </svg>
              </div>
            </div>
          </div>

          {/* LAYER 3: DISTANT ALPINE HORIZON RANGE (Independent Z-Plane) */}
          <div
            ref={farMountainScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[13%] sm:bottom-[11%] z-[3] will-change-transform"
          >
            <div
              ref={farMountainIntroRef}
              className="w-full will-change-transform"
            >
              <svg
                viewBox="0 0 1440 460"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMax slice"
                className="w-full h-[48vh] sm:h-[56vh] md:h-[62vh]"
              >
                <defs>
                  <linearGradient
                    id="heroFarRange"
                    x1="720"
                    y1="40"
                    x2="720"
                    y2="460"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#264b78" />
                    <stop offset="52%" stopColor="#0f213d" />
                    <stop offset="100%" stopColor="#030712" />
                  </linearGradient>
                  <linearGradient
                    id="heroFarRim"
                    x1="720"
                    y1="65"
                    x2="720"
                    y2="220"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#bfdbfe" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Distant multi-peak alpine silhouette */}
                <path
                  d="M-80 460 L90 215 L175 155 L260 220 L350 278 L465 162 L555 112 L645 182 L735 235 L855 148 L965 210 L1085 98 L1195 165 L1295 142 L1390 210 L1520 460 Z"
                  fill="url(#heroFarRange)"
                  opacity="0.92"
                />
                {/* Faint moonlit left-slope highlights on distant peaks */}
                <path
                  d="M555 112 L465 162 L515 205 L562 156 Z M1085 98 L1015 168 L1068 188 L1098 140 Z M175 155 L110 218 L158 228 L184 185 Z"
                  fill="url(#heroFarRim)"
                />
              </svg>
            </div>
          </div>

          {/* LAYER 4: DRIFTING GLACIAL VALLEY MIST (Atmospheric Depth Separator) */}
          <div
            ref={mistScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[-12%] bottom-[14%] sm:bottom-[16%] h-[38vh] z-[4] will-change-transform"
          >
            <div
              ref={mistIntroRef}
              style={{
                background:
                  "radial-gradient(ellipse 68% 54% at 50% 62%, rgba(186,214,255,0.22) 0%, rgba(96,165,250,0.1) 42%, transparent 74%)",
              }}
              className="w-full h-full will-change-transform"
            />
          </div>

          {/* LAYER 5: SCULPTED MULTI-FACETED SNOW-CAPPED HERO PEAK */}
          <div
            ref={mainMountainScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[7%] sm:bottom-[5%] z-[5] will-change-transform"
          >
            <div
              ref={mainMountainIntroRef}
              className="w-full will-change-transform"
            >
              <svg
                viewBox="0 0 1440 540"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMax slice"
                className="w-full h-[56vh] sm:h-[64vh] md:h-[70vh]"
              >
                <defs>
                  <linearGradient
                    id="heroMainPeak"
                    x1="720"
                    y1="28"
                    x2="720"
                    y2="540"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#3f6ea0" />
                    <stop offset="32%" stopColor="#193458" />
                    <stop offset="82%" stopColor="#07101f" />
                    <stop offset="100%" stopColor="#030712" />
                  </linearGradient>
                  <linearGradient
                    id="heroLitSlope"
                    x1="560"
                    y1="44"
                    x2="650"
                    y2="340"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.62" />
                    <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#1e3a5f" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient
                    id="heroSnowCap"
                    x1="720"
                    y1="32"
                    x2="720"
                    y2="235"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#f8fbff" stopOpacity="0.96" />
                    <stop offset="48%" stopColor="#bfdbfe" stopOpacity="0.54" />
                    <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Sculpted multi-spur alpine peak body */}
                <path
                  d="M20 540 L265 360 L410 295 L535 215 L635 128 L720 38 L815 138 L920 228 L1065 298 L1215 375 L1420 540 Z"
                  fill="url(#heroMainPeak)"
                />
                {/* Moonlit left ridge plane */}
                <path
                  d="M720 38 L635 128 L535 215 L410 295 L555 340 L655 240 L708 165 Z"
                  fill="url(#heroLitSlope)"
                />
                {/* Detailed snow-cap & glacial crags */}
                <path
                  d="M720 38 L635 128 L668 124 L648 166 L692 146 L714 198 L754 152 L792 182 L815 138 Z"
                  fill="url(#heroSnowCap)"
                />
                {/* Deep slate shadowed right facets */}
                <path
                  d="M720 38 L746 162 L818 278 L920 228 L1065 298 L1215 375 L1420 540 L705 540 L728 320 Z"
                  fill="#030712"
                  opacity="0.52"
                />
                {/* Secondary left-flank shadow crease for crisp faceted depth */}
                <path
                  d="M410 295 L525 368 L610 540 L20 540 L265 360 Z"
                  fill="#040a16"
                  opacity="0.5"
                />
              </svg>
            </div>
          </div>

          {/* LAYER 6: GIANT MOONLIT SANDWICHED TYPOGRAPHY (Between mountain & portrait) */}
          <div className="pointer-events-none absolute inset-x-0 top-[20%] sm:top-[18%] md:top-[16%] z-[8] flex justify-center px-4 text-center">
            <h1
              ref={titleScrollRef}
              aria-label={heroTitle}
              className="font-display font-black uppercase tracking-[-0.03em] leading-[0.95] text-[clamp(2.4rem,8.4vw,8.25rem)] max-w-[14ch] drop-shadow-[0_16px_42px_rgba(3,7,18,0.92)] will-change-transform select-none flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-[0.04em]"
            >
              {heroTitleWords.map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  className="inline-block overflow-hidden py-[0.06em] -my-[0.06em]"
                >
                  <span
                    data-hero-word
                    className="inline-block bg-gradient-to-b from-white via-[#f2f7ff] to-[#a9c8f5] bg-clip-text text-transparent will-change-transform"
                  >
                    {word}
                  </span>
                </span>
              ))}
            </h1>
          </div>

          {/* LAYER 7A: ATMOSPHERIC RIM BACKLIGHT BEHIND PORTRAIT SILHOUETTE */}
          <div
            ref={backlightIntroRef}
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 38% 48% at 50% 62%, rgba(96,165,250,0.2) 0%, rgba(44,103,237,0.09) 42%, transparent 72%)",
            }}
            className="pointer-events-none absolute inset-0 z-[10] will-change-transform"
          />

          {/* LAYER 7B: FOREGROUND THIEYY CUTOUT PORTRAIT + DARK ROCKY RIDGE */}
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
                    className="object-contain object-bottom drop-shadow-[0_24px_48px_rgba(3,7,18,0.92)]"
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
                d="M0 92 Q240 28 490 78 T980 68 T1440 86 L1440 200 L0 200 Z"
                fill="#030712"
              />
            </svg>
          </div>

          {/* LAYER 8: RICH MULTI-TREE ALPINE PINE TREELINE (Mid-Foreground) */}
          <div
            ref={pinesLeftScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 bottom-0 h-[62vh] w-[46vw] max-w-[520px] z-[14] will-change-transform"
          >
            <svg
              ref={pinesLeftIntroRef}
              viewBox="0 0 480 540"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMinYMax slice"
              className="w-full h-full will-change-transform"
            >
              {/* Back-row slender pines */}
              <path
                d="M0 540 V120 L24 176 L10 176 L40 242 L22 242 L58 316 L36 316 L76 392 L98 228 L124 292 L108 292 L142 362 L122 362 L162 438 L184 318 L210 378 L194 378 L228 446 L210 446 L252 512 L276 410 L304 468 L290 468 L334 540 Z"
                fill="#060e1f"
                opacity="0.92"
              />
              {/* Closer dark pines */}
              <path
                d="M0 540 V215 L32 280 L14 280 L54 352 L30 352 L78 432 L52 432 L104 510 L134 368 L166 438 L146 438 L198 540 Z"
                fill="#030712"
              />
            </svg>
          </div>

          <div
            ref={pinesRightScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-[62vh] w-[46vw] max-w-[520px] z-[14] will-change-transform"
          >
            <svg
              ref={pinesRightIntroRef}
              viewBox="0 0 480 540"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMaxYMax slice"
              className="w-full h-full will-change-transform"
            >
              <path
                d="M480 540 V126 L456 182 L470 182 L440 248 L458 248 L422 322 L444 322 L404 398 L382 234 L356 298 L372 298 L338 368 L358 368 L318 442 L296 324 L270 384 L286 384 L252 452 L270 452 L228 516 L204 416 L176 472 L190 472 L146 540 Z"
                fill="#060e1f"
                opacity="0.92"
              />
              <path
                d="M480 540 V220 L448 285 L466 285 L426 358 L450 358 L402 438 L428 438 L376 514 L346 374 L314 442 L334 442 L282 540 Z"
                fill="#030712"
              />
            </svg>
          </div>

          {/* LAYER 9: CLOSEST FOREGROUND EVERGREEN CANOPY (Parts wide past lens) */}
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
                d="M0 0 H155 L112 62 L138 70 L88 144 L124 156 L72 238 L114 252 L62 346 L108 368 L56 472 L114 500 L68 618 L142 664 L205 800 H0 Z"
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
                d="M320 0 H165 L208 62 L182 70 L232 144 L196 156 L248 238 L206 252 L258 346 L212 368 L264 472 L206 500 L252 618 L178 664 L115 800 H320 Z"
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

          {/* Minimalist Scroll Cue (fades out cleanly in first 16% of scroll) */}
          {shouldParallax && (
            <div
              ref={scrollCueRef}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-[20]"
            >
              <div
                ref={scrollCueIntroRef}
                className="flex flex-col items-center gap-2"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-blue-100/75">
                  Scroll
                </span>
                <span className="relative block w-px h-8 bg-white/20 overflow-hidden">
                  <span className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-transparent via-blue-200 to-white animate-pulse" />
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
