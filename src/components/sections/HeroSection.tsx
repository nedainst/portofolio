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

/**
 * Vibrant Daylight Blue Sky, Rolling Green Hills, Trees & Foreground Foliage Parallax Hero:
 * - 9 Z-depth layers with physically differentiated scroll velocities & scale:
 *   1. Cerulean-to-sky-blue gradient sky + warm volumetric sunbeams
 *   2. Luminous golden-white sun & atmospheric glow
 *   3. Drifting sunlit cumulus clouds
 *   4. Distant blue-green horizon mountains
 *   5. Sunlit rolling emerald far hills + soft valley mist
 *   6. Lush green meadow foreground hills with sunlit ridge crests
 *   7. Giant sandwiched typography ("WELCOME TO MY PORTOFOLIO")
 *   8. Warm rim backlight + THIEYY foreground cutout portrait & grassy foreground slope
 *   9. Flanking leafy trees + closest overhanging branches & lush botanical leaves (parting wide on scroll)
 * - Dedicated intro targets isolated from ScrollTrigger & Studio transform nodes
 * - 60fps desktop mouse-depth parallax + seamless twilight melt into Dark Zone (#030712)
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
  const raysScrollRef = useRef<HTMLDivElement>(null);
  const sunScrollRef = useRef<HTMLDivElement>(null);
  const cloudsScrollRef = useRef<HTMLDivElement>(null);
  const farMountainScrollRef = useRef<HTMLDivElement>(null);
  const farHillsScrollRef = useRef<HTMLDivElement>(null);
  const mistScrollRef = useRef<HTMLDivElement>(null);
  const nearHillsScrollRef = useRef<HTMLDivElement>(null);
  const titleScrollRef = useRef<HTMLHeadingElement>(null);
  const subjectScrollRef = useRef<HTMLDivElement>(null);
  const treesLeftScrollRef = useRef<HTMLDivElement>(null);
  const treesRightScrollRef = useRef<HTMLDivElement>(null);
  const leavesLeftScrollRef = useRef<HTMLDivElement>(null);
  const leavesRightScrollRef = useRef<HTMLDivElement>(null);
  const leavesTopScrollRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const exitShadeRef = useRef<HTMLDivElement>(null);

  // Opening intro + subtle desktop mouse-depth targets (isolated from ScrollTrigger & Studio nodes)
  const skyIntroRef = useRef<HTMLDivElement>(null);
  const raysIntroRef = useRef<HTMLDivElement>(null);
  const sunIntroRef = useRef<HTMLDivElement>(null);
  const sunHaloIntroRef = useRef<HTMLDivElement>(null);
  const cloudsIntroRef = useRef<SVGSVGElement>(null);
  const farMountainIntroRef = useRef<HTMLDivElement>(null);
  const farHillsIntroRef = useRef<HTMLDivElement>(null);
  const mistIntroRef = useRef<HTMLDivElement>(null);
  const nearHillsIntroRef = useRef<HTMLDivElement>(null);
  const backlightIntroRef = useRef<HTMLDivElement>(null);
  const portraitIntroRef = useRef<HTMLDivElement>(null);
  const treesLeftIntroRef = useRef<SVGSVGElement>(null);
  const treesRightIntroRef = useRef<SVGSVGElement>(null);
  const leavesLeftIntroRef = useRef<SVGSVGElement>(null);
  const leavesRightIntroRef = useRef<SVGSVGElement>(null);
  const leavesTopIntroRef = useRef<SVGSVGElement>(null);
  const scrollCueIntroRef = useRef<HTMLDivElement>(null);

  const introFinishedRef = useRef(false);

  const { gsapEnabled, parallaxEnabled, reducedMotion } = useAnimationConfig();
  const { introRevealed } = useWelcomeIntroState();
  const shouldParallax = gsapEnabled && parallaxEnabled && !reducedMotion;
  const shouldAnimateIntro = gsapEnabled && !reducedMotion;

  // 1. Choreographed Hero opening entrance synchronized with Welcome Intro curtain lift
  useIsomorphicLayoutEffect(() => {
    const runway = runwayRef.current;
    if (!runway || !shouldAnimateIntro) {
      introFinishedRef.current = true;
      return;
    }

    const words = runway.querySelectorAll<HTMLElement>("[data-hero-word]");
    let disposed = false;

    const ctx = gsap.context((self) => {
      if (introRevealed && window.scrollY > 140) {
        introFinishedRef.current = true;
        gsap.set(
          [
            skyIntroRef.current,
            raysIntroRef.current,
            sunIntroRef.current,
            sunHaloIntroRef.current,
            cloudsIntroRef.current,
            farMountainIntroRef.current,
            farHillsIntroRef.current,
            mistIntroRef.current,
            nearHillsIntroRef.current,
            backlightIntroRef.current,
            portraitIntroRef.current,
            treesLeftIntroRef.current,
            treesRightIntroRef.current,
            leavesLeftIntroRef.current,
            leavesRightIntroRef.current,
            leavesTopIntroRef.current,
            scrollCueIntroRef.current,
          ].filter(Boolean),
          { clearProps: "transform,opacity" }
        );
        if (words.length > 0) {
          gsap.set(words, { clearProps: "transform,opacity" });
        }
        return;
      }

      // Hold layers cleanly poised behind the Welcome Intro curtain until reveal begins
      if (!introRevealed) {
        introFinishedRef.current = false;
        if (skyIntroRef.current) {
          gsap.set(skyIntroRef.current, { opacity: 0, scale: 1.06, force3D: true });
        }
        if (raysIntroRef.current) {
          gsap.set(raysIntroRef.current, { opacity: 0, scale: 0.9, force3D: true });
        }
        if (sunIntroRef.current) {
          gsap.set(sunIntroRef.current, {
            opacity: 0,
            y: 72,
            scale: 0.78,
            force3D: true,
          });
        }
        if (sunHaloIntroRef.current) {
          gsap.set(sunHaloIntroRef.current, {
            opacity: 0,
            scale: 0.6,
            force3D: true,
          });
        }
        if (cloudsIntroRef.current) {
          gsap.set(cloudsIntroRef.current, { opacity: 0, y: -18, force3D: true });
        }
        if (farMountainIntroRef.current) {
          gsap.set(farMountainIntroRef.current, {
            opacity: 0,
            y: 65,
            scale: 1.05,
            force3D: true,
          });
        }
        if (farHillsIntroRef.current) {
          gsap.set(farHillsIntroRef.current, {
            opacity: 0,
            y: 82,
            scale: 1.06,
            force3D: true,
          });
        }
        if (mistIntroRef.current) {
          gsap.set(mistIntroRef.current, { opacity: 0, y: 24, force3D: true });
        }
        if (nearHillsIntroRef.current) {
          gsap.set(nearHillsIntroRef.current, {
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
        if (treesLeftIntroRef.current) {
          gsap.set(treesLeftIntroRef.current, {
            opacity: 0,
            xPercent: -24,
            y: 42,
            force3D: true,
          });
        }
        if (treesRightIntroRef.current) {
          gsap.set(treesRightIntroRef.current, {
            opacity: 0,
            xPercent: 24,
            y: 42,
            force3D: true,
          });
        }
        if (leavesLeftIntroRef.current) {
          gsap.set(leavesLeftIntroRef.current, {
            opacity: 0,
            xPercent: -36,
            scale: 1.08,
            force3D: true,
          });
        }
        if (leavesRightIntroRef.current) {
          gsap.set(leavesRightIntroRef.current, {
            opacity: 0,
            xPercent: 36,
            scale: 1.08,
            force3D: true,
          });
        }
        if (leavesTopIntroRef.current) {
          gsap.set(leavesTopIntroRef.current, {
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

      // Choreographed sunlit meadow rise as the curved Welcome curtain lifts
      introFinishedRef.current = false;
      const introTl = gsap.timeline({
        delay: 0.05,
        defaults: { force3D: true },
        onComplete: () => {
          if (disposed) return;
          introFinishedRef.current = true;
          self.add(() => {
            if (sunHaloIntroRef.current) {
              gsap.to(sunHaloIntroRef.current, {
                scale: 1.08,
                opacity: 0.88,
                duration: 4.2,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              });
            }
          });
        },
      });

      if (skyIntroRef.current) {
        introTl.fromTo(
          skyIntroRef.current,
          { opacity: 0, scale: 1.06 },
          { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" },
          0
        );
      }

      if (cloudsIntroRef.current) {
        introTl.fromTo(
          cloudsIntroRef.current,
          { opacity: 0, y: -18 },
          { opacity: 1, y: 0, duration: 0.95, ease: "power2.out" },
          0.06
        );
      }

      if (farMountainIntroRef.current) {
        introTl.fromTo(
          farMountainIntroRef.current,
          { opacity: 0, y: 65, scale: 1.05 },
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

      if (farHillsIntroRef.current) {
        introTl.fromTo(
          farHillsIntroRef.current,
          { opacity: 0, y: 82, scale: 1.06 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.02,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.09
        );
      }

      if (nearHillsIntroRef.current) {
        introTl.fromTo(
          nearHillsIntroRef.current,
          { opacity: 0, y: 96, scale: 1.07 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.05,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.12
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

      if (sunIntroRef.current) {
        introTl.fromTo(
          sunIntroRef.current,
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

      if (raysIntroRef.current) {
        introTl.fromTo(
          raysIntroRef.current,
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 1.25, ease: "power2.out" },
          0.18
        );
      }

      if (sunHaloIntroRef.current) {
        introTl.fromTo(
          sunHaloIntroRef.current,
          { opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1, duration: 1.2, ease: "power2.out" },
          0.2
        );
      }

      if (backlightIntroRef.current) {
        introTl.fromTo(
          backlightIntroRef.current,
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, duration: 1.0, ease: "power2.out" },
          0.2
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

      if (treesLeftIntroRef.current) {
        introTl.fromTo(
          treesLeftIntroRef.current,
          { opacity: 0, xPercent: -24, y: 42 },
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

      if (treesRightIntroRef.current) {
        introTl.fromTo(
          treesRightIntroRef.current,
          { opacity: 0, xPercent: 24, y: 42 },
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

      if (leavesLeftIntroRef.current) {
        introTl.fromTo(
          leavesLeftIntroRef.current,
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

      if (leavesRightIntroRef.current) {
        introTl.fromTo(
          leavesRightIntroRef.current,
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

      if (leavesTopIntroRef.current) {
        introTl.fromTo(
          leavesTopIntroRef.current,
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
          0.76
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

      if (scrollCueRef.current) {
        tl.to(
          scrollCueRef.current,
          { opacity: 0, y: 18, duration: 0.15, ease: "power1.out" },
          0
        );
      }

      // Sun & warm volumetric rays ascend gently
      if (raysScrollRef.current) {
        tl.to(
          raysScrollRef.current,
          { yPercent: -12, scale: 1.18, opacity: 0.9 },
          0
        );
      }
      if (sunScrollRef.current) {
        tl.to(sunScrollRef.current, { yPercent: -26, scale: 1.2 }, 0);
      }

      // Fluffy clouds drift slowly upward & expand across the blue sky
      if (cloudsScrollRef.current) {
        tl.to(cloudsScrollRef.current, { yPercent: -14, xPercent: 4, scale: 1.09 }, 0);
      }

      // Distant blue-green horizon peaks shift softly
      if (farMountainScrollRef.current) {
        tl.to(farMountainScrollRef.current, { yPercent: 10, scale: 1.07 }, 0);
      }

      // Far emerald hills separate from distant peaks
      if (farHillsScrollRef.current) {
        tl.to(farHillsScrollRef.current, { yPercent: 19, scale: 1.12 }, 0);
      }

      // Warm sunlit valley mist glides gently across the valley
      if (mistScrollRef.current) {
        tl.fromTo(
          mistScrollRef.current,
          { xPercent: -5, yPercent: 0, opacity: 0.52 },
          { xPercent: 6, yPercent: 16, opacity: 0.86 },
          0
        );
      }

      // Near lush green rolling hills move faster for crisp depth separation
      if (nearHillsScrollRef.current) {
        tl.to(nearHillsScrollRef.current, { yPercent: 30, scale: 1.2 }, 0);
      }

      // Giant sandwiched title rises cleanly behind THIEYY
      if (titleScrollRef.current) {
        tl.fromTo(
          titleScrollRef.current,
          { yPercent: 26, opacity: 0.82, scale: 0.92 },
          { yPercent: -18, opacity: 1, scale: 1.06 },
          0
        );
      }

      // Foreground THIEYY portrait + grassy ridge pushes smoothly toward camera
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

      // Mid-foreground leafy trees part wide to left & right
      if (treesLeftScrollRef.current) {
        tl.to(
          treesLeftScrollRef.current,
          { xPercent: -48, yPercent: 14, scale: 1.24, opacity: 0.16 },
          0
        );
      }
      if (treesRightScrollRef.current) {
        tl.to(
          treesRightScrollRef.current,
          { xPercent: 48, yPercent: 14, scale: 1.24, opacity: 0.16 },
          0
        );
      }

      // Closest foreground branches & botanical leaves sweep dramatically past lens
      if (leavesLeftScrollRef.current) {
        tl.to(
          leavesLeftScrollRef.current,
          { xPercent: -86, yPercent: 12, scale: 1.42, opacity: 0 },
          0
        );
      }
      if (leavesRightScrollRef.current) {
        tl.to(
          leavesRightScrollRef.current,
          { xPercent: 86, yPercent: 12, scale: 1.42, opacity: 0 },
          0
        );
      }
      if (leavesTopScrollRef.current) {
        tl.to(
          leavesTopScrollRef.current,
          { yPercent: -88, scale: 1.3, opacity: 0 },
          0
        );
      }

      // Smooth twilight dissolve into #030712 Dark Zone (#about) during final 30% of runway
      if (exitShadeRef.current) {
        tl.fromTo(
          exitShadeRef.current,
          { opacity: 0 },
          { opacity: 0.94, duration: 0.34, ease: "power1.inOut" },
          0.66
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
      { q: makeQuick(cloudsIntroRef.current, 1.2), dx: -9, dy: -5 },
      { q: makeQuick(raysIntroRef.current, 1.15), dx: -11, dy: -6 },
      { q: makeQuick(sunIntroRef.current, 1.05), dx: -14, dy: -7 },
      { q: makeQuick(farMountainIntroRef.current, 1.0), dx: -9, dy: -4 },
      { q: makeQuick(farHillsIntroRef.current, 0.95), dx: -13, dy: -5 },
      { q: makeQuick(nearHillsIntroRef.current, 0.9), dx: -17, dy: -6 },
      { q: makeQuick(portraitIntroRef.current, 0.85), dx: 6, dy: 2 },
      { q: makeQuick(treesLeftIntroRef.current, 0.8), dx: 18, dy: 6 },
      { q: makeQuick(treesRightIntroRef.current, 0.8), dx: 18, dy: 6 },
      { q: makeQuick(leavesLeftIntroRef.current, 0.72), dx: 28, dy: 9 },
      { q: makeQuick(leavesRightIntroRef.current, 0.72), dx: 28, dy: 9 },
      { q: makeQuick(leavesTopIntroRef.current, 0.75), dx: 16, dy: 8 },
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
          className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-end justify-center bg-[#1c6dd0]"
        >
          {/* LAYER 1: VIBRANT DAYLIGHT BLUE SKY GRADIENT */}
          <div
            ref={skyIntroRef}
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(180deg, #165fd4 0%, #2e8bf0 34%, #6ec3ff 66%, #cbeeff 92%, #e6f7ff 100%)",
            }}
            className="pointer-events-none absolute inset-0 z-0 will-change-transform"
          />

          {/* LAYER 1B: SOFT WARM VOLUMETRIC SUNBEAMS */}
          <div
            ref={raysScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] will-change-transform"
          >
            <div
              ref={raysIntroRef}
              style={{
                background:
                  "conic-gradient(from 180deg at 50% 15%, transparent 0deg, rgba(255,253,230,0.16) 14deg, transparent 30deg, rgba(255,255,255,0.2) 48deg, transparent 66deg, transparent 294deg, rgba(255,255,255,0.18) 314deg, transparent 334deg, rgba(255,253,230,0.15) 348deg, transparent 360deg)",
              }}
              className="w-full h-full will-change-transform"
            />
          </div>

          {/* LAYER 2: LUMINOUS SUN & GOLDEN-WHITE ATMOSPHERIC GLOW */}
          <div
            ref={sunScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-[11%] sm:top-[10%] left-1/2 -translate-x-1/2 z-[2] will-change-transform"
          >
            <div
              ref={sunIntroRef}
              className="relative w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-full will-change-transform"
            >
              <div
                ref={sunHaloIntroRef}
                style={{
                  background:
                    "radial-gradient(circle, rgba(255,252,224,0.75) 0%, rgba(254,240,138,0.3) 34%, rgba(186,230,253,0.16) 56%, transparent 74%)",
                }}
                className="absolute -inset-24 sm:-inset-36 rounded-full will-change-transform"
              />
              <div
                style={{
                  background:
                    "radial-gradient(circle at 42% 38%, #ffffff 0%, #fffbeb 58%, #fef08a 100%)",
                  boxShadow:
                    "0 0 60px rgba(255, 251, 220, 0.85), 0 0 140px rgba(253, 224, 71, 0.4)",
                }}
                className="relative w-full h-full rounded-full"
              />
            </div>
          </div>

          {/* LAYER 2B: SUNLIT FLUFFY CUMULUS CLOUDS */}
          <div
            ref={cloudsScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[6%] sm:top-[8%] h-[42vh] z-[2] will-change-transform"
          >
            <svg
              ref={cloudsIntroRef}
              viewBox="0 0 1440 360"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMidYMin slice"
              className="w-full h-full will-change-transform"
            >
              <defs>
                <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                  <stop offset="65%" stopColor="#e8f5ff" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#bae0ff" stopOpacity="0.15" />
                </linearGradient>
              </defs>
              {/* Left sunlit cloud bank */}
              <path
                d="M60 195 C60 160 95 135 135 142 C152 104 202 88 242 108 C272 86 326 95 344 132 C378 134 405 160 405 195 Z"
                fill="url(#cloudGrad)"
                opacity="0.88"
              />
              {/* Right sunlit cloud bank */}
              <path
                d="M1015 178 C1015 145 1046 122 1082 128 C1102 88 1156 76 1196 98 C1228 74 1284 86 1304 122 C1342 122 1372 146 1372 178 Z"
                fill="url(#cloudGrad)"
                opacity="0.85"
              />
              {/* High wispy distant cloud */}
              <path
                d="M495 108 C495 90 518 78 542 82 C558 62 595 58 618 74 C640 66 668 78 674 108 Z"
                fill="url(#cloudGrad)"
                opacity="0.58"
              />
              <path
                d="M790 230 C790 212 814 200 840 204 C856 184 892 180 916 196 C938 190 966 204 972 230 Z"
                fill="url(#cloudGrad)"
                opacity="0.5"
              />
            </svg>
          </div>

          {/* LAYER 3: DISTANT BLUE-TEAL HORIZON MOUNTAINS */}
          <div
            ref={farMountainScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[22%] sm:bottom-[20%] z-[3] will-change-transform"
          >
            <div
              ref={farMountainIntroRef}
              className="w-full will-change-transform"
            >
              <svg
                viewBox="0 0 1440 380"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMax slice"
                className="w-full h-[38vh] sm:h-[44vh] md:h-[48vh]"
              >
                <defs>
                  <linearGradient
                    id="dayFarMountain"
                    x1="720"
                    y1="25"
                    x2="720"
                    y2="380"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#6ea8cb" />
                    <stop offset="55%" stopColor="#4c8c9c" />
                    <stop offset="100%" stopColor="#357276" />
                  </linearGradient>
                </defs>
                <path
                  d="M-60 380 L140 165 L280 215 L445 110 L620 205 L780 95 L955 188 L1135 82 L1310 175 L1500 380 Z"
                  fill="url(#dayFarMountain)"
                  opacity="0.72"
                />
              </svg>
            </div>
          </div>

          {/* LAYER 4: FAR SUNLIT EMERALD ROLLING HILLS */}
          <div
            ref={farHillsScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[13%] sm:bottom-[11%] z-[4] will-change-transform"
          >
            <div
              ref={farHillsIntroRef}
              className="w-full will-change-transform"
            >
              <svg
                viewBox="0 0 1440 420"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMax slice"
                className="w-full h-[44vh] sm:h-[50vh] md:h-[54vh]"
              >
                <defs>
                  <linearGradient
                    id="farGreenHill"
                    x1="720"
                    y1="40"
                    x2="720"
                    y2="420"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#6ccf78" />
                    <stop offset="42%" stopColor="#3ca360" />
                    <stop offset="100%" stopColor="#1e6340" />
                  </linearGradient>
                </defs>
                <path
                  d="M-40 420 L-40 190 C140 90 340 115 540 195 C720 265 920 85 1150 120 C1300 142 1395 190 1480 215 L1480 420 Z"
                  fill="url(#farGreenHill)"
                />
                {/* Soft warm sunlit rim along crest */}
                <path
                  d="M-40 190 C140 90 340 115 540 195 C720 265 920 85 1150 120 C1300 142 1395 190 1480 215 L1480 235 C1390 212 1295 162 1148 140 C920 105 722 285 538 214 C338 135 140 110 -40 208 Z"
                  fill="#a7f3a0"
                  opacity="0.38"
                />
              </svg>
            </div>
          </div>

          {/* LAYER 4B: SOFT WARM VALLEY SUNLIGHT MIST */}
          <div
            ref={mistScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[-10%] bottom-[16%] h-[32vh] z-[4] will-change-transform"
          >
            <div
              ref={mistIntroRef}
              style={{
                background:
                  "radial-gradient(ellipse 68% 54% at 50% 60%, rgba(236,253,245,0.42) 0%, rgba(186,230,253,0.18) 46%, transparent 74%)",
              }}
              className="w-full h-full will-change-transform"
            />
          </div>

          {/* LAYER 5: NEAR LUSH ROLLING GREEN MEADOW HILLS */}
          <div
            ref={nearHillsScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[3%] sm:bottom-[2%] z-[5] will-change-transform"
          >
            <div
              ref={nearHillsIntroRef}
              className="w-full will-change-transform"
            >
              <svg
                viewBox="0 0 1440 460"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMax slice"
                className="w-full h-[46vh] sm:h-[52vh] md:h-[58vh]"
              >
                <defs>
                  <linearGradient
                    id="nearGreenHill"
                    x1="720"
                    y1="70"
                    x2="720"
                    y2="460"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#52b95f" />
                    <stop offset="35%" stopColor="#278248" />
                    <stop offset="78%" stopColor="#124a2c" />
                    <stop offset="100%" stopColor="#061d14" />
                  </linearGradient>
                  <linearGradient
                    id="hillHighlight"
                    x1="360"
                    y1="80"
                    x2="960"
                    y2="340"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#bef264" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Primary undulating green meadow hills */}
                <path
                  d="M-40 460 L-40 165 C155 110 345 148 535 235 C715 316 905 258 1095 162 C1240 88 1365 112 1480 155 L1480 460 Z"
                  fill="url(#nearGreenHill)"
                />
                {/* Golden-green sunlit meadow patches */}
                <path
                  d="M-40 165 C155 110 345 148 535 235 C630 278 725 292 810 282 L640 460 L-40 460 Z"
                  fill="url(#hillHighlight)"
                />
                {/* Distant sunlit treeline dots along left & right hill crests */}
                <path
                  d="M115 148 C115 128 132 118 148 124 C158 112 180 116 186 132 C198 130 212 142 210 156 L112 156 Z"
                  fill="#1f6d3d"
                  opacity="0.85"
                />
                <path
                  d="M1195 130 C1195 112 1212 100 1230 106 C1242 92 1266 98 1272 114 C1286 112 1302 122 1300 138 L1192 138 Z"
                  fill="#1c6438"
                  opacity="0.85"
                />
              </svg>
            </div>
          </div>

          {/* LAYER 6: GIANT SANDWICHED HERO TYPOGRAPHY (Between hills & portrait) */}
          <div className="pointer-events-none absolute inset-x-0 top-[19%] sm:top-[17%] md:top-[15%] z-[8] flex justify-center px-4 text-center">
            <h1
              ref={titleScrollRef}
              aria-label={heroTitle}
              className="font-display font-black uppercase tracking-[-0.03em] leading-[0.95] text-[clamp(2.4rem,8.4vw,8.25rem)] max-w-[14ch] drop-shadow-[0_14px_38px_rgba(12,50,86,0.45)] will-change-transform select-none flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-[0.04em]"
            >
              {heroTitleWords.map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  className="inline-block overflow-hidden py-[0.06em] -my-[0.06em]"
                >
                  <span
                    data-hero-word
                    className="inline-block bg-gradient-to-b from-white via-[#f7fbff] to-[#d8efff] bg-clip-text text-transparent will-change-transform"
                  >
                    {word}
                  </span>
                </span>
              ))}
            </h1>
          </div>

          {/* LAYER 7A: WARM SUNLIGHT RIM BACKLIGHT BEHIND PORTRAIT */}
          <div
            ref={backlightIntroRef}
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 38% 48% at 50% 62%, rgba(254,249,195,0.28) 0%, rgba(134,239,172,0.12) 45%, transparent 72%)",
            }}
            className="pointer-events-none absolute inset-0 z-[10] will-change-transform"
          />

          {/* LAYER 7B: FOREGROUND THIEYY CUTOUT PORTRAIT + LUSH FOREGROUND MEADOW SLOPE */}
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
                    className="object-contain object-bottom drop-shadow-[0_22px_44px_rgba(6,28,20,0.68)]"
                  />
                </div>
              </div>
            )}

            {/* Lush foreground grassy slope melting seamlessly into #030712 Dark Zone */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 210"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              className="w-full h-24 sm:h-32 md:h-36 -mt-9 relative z-10"
            >
              <defs>
                <linearGradient
                  id="fgGrassSlope"
                  x1="720"
                  y1="30"
                  x2="720"
                  y2="210"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#1b5e37" />
                  <stop offset="46%" stopColor="#0b2c1d" />
                  <stop offset="82%" stopColor="#041114" />
                  <stop offset="100%" stopColor="#030712" />
                </linearGradient>
              </defs>
              <path
                d="M0 92 Q250 32 510 78 T1000 68 T1440 84 L1440 210 L0 210 Z"
                fill="url(#fgGrassSlope)"
              />
            </svg>
          </div>

          {/* LAYER 8: MID-FOREGROUND LEAFY TREES & WOODLAND (Left & Right) */}
          <div
            ref={treesLeftScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 bottom-0 h-[66vh] w-[46vw] max-w-[540px] z-[14] will-change-transform"
          >
            <svg
              ref={treesLeftIntroRef}
              viewBox="0 0 500 580"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMinYMax slice"
              className="w-full h-full will-change-transform"
            >
              {/* Warm sunlit leafy tree canopy cluster (left) */}
              <path
                d="M42 580 L48 310 L76 310 L86 580 Z"
                fill="#1d3a27"
              />
              <path
                d="M175 580 L178 390 L196 390 L202 580 Z"
                fill="#143121"
              />
              {/* Back leafy crown (emerald green) */}
              <path
                d="M-30 330 C-30 240 25 180 95 190 C125 125 215 122 252 182 C298 188 335 232 322 288 C355 322 342 385 288 400 L-30 400 Z"
                fill="#247344"
                opacity="0.92"
              />
              {/* Mid forest green foliage clusters */}
              <path
                d="M-30 420 C-20 320 42 268 115 282 C152 225 238 232 264 298 C312 310 340 362 315 415 C340 448 320 510 265 520 L-30 580 Z"
                fill="#165231"
              />
              {/* Closer dark-emerald bush & undergrowth */}
              <path
                d="M-20 580 V395 C30 365 88 378 122 420 C162 400 222 422 238 468 C275 478 302 515 292 580 Z"
                fill="#0c311e"
              />
            </svg>
          </div>

          <div
            ref={treesRightScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-[66vh] w-[46vw] max-w-[540px] z-[14] will-change-transform"
          >
            <svg
              ref={treesRightIntroRef}
              viewBox="0 0 500 580"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMaxYMax slice"
              className="w-full h-full will-change-transform"
            >
              {/* Tree trunks (right) */}
              <path
                d="M458 580 L452 310 L424 310 L414 580 Z"
                fill="#1d3a27"
              />
              <path
                d="M325 580 L322 390 L304 390 L298 580 Z"
                fill="#143121"
              />
              {/* Back leafy crown (emerald green) */}
              <path
                d="M530 335 C530 245 475 185 405 195 C375 130 285 128 248 188 C202 194 165 238 178 292 C145 326 158 388 212 404 L530 404 Z"
                fill="#247344"
                opacity="0.92"
              />
              {/* Mid forest green foliage clusters */}
              <path
                d="M530 425 C520 325 458 272 385 286 C348 230 262 236 236 302 C188 314 160 366 185 418 C160 452 180 512 235 524 L530 580 Z"
                fill="#165231"
              />
              {/* Closer dark-emerald bush & undergrowth */}
              <path
                d="M520 580 V400 C470 370 412 382 378 424 C338 404 278 426 262 472 C225 482 198 518 208 580 Z"
                fill="#0c311e"
              />
            </svg>
          </div>

          {/* LAYER 9: CLOSEST FOREGROUND BRANCHES & BOTANICAL LEAVES (Sweep wide past lens) */}
          <div
            ref={leavesLeftScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 inset-y-0 h-full w-[34vw] max-w-[380px] z-[16] will-change-transform"
          >
            <svg
              ref={leavesLeftIntroRef}
              viewBox="0 0 380 820"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMinYMid slice"
              className="w-full h-full will-change-transform"
            >
              {/* Reaching dark branch stems */}
              <path
                d="M-10 155 Q110 175 215 228 M-10 475 Q105 460 225 512 M-10 695 Q95 660 205 690"
                stroke="#0f2b1c"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Sunlit emerald accent leaves */}
              <path
                d="M72 162 C110 120 178 118 205 152 C164 182 108 188 72 162 Z"
                fill="#349655"
              />
              <path
                d="M128 206 C176 178 240 190 258 232 C210 252 155 242 128 206 Z"
                fill="#277a46"
              />
              <path
                d="M56 320 C112 288 185 304 206 348 C154 374 92 362 56 320 Z"
                fill="#2b844c"
              />
              <path
                d="M112 482 C166 446 238 456 262 504 C206 530 144 520 112 482 Z"
                fill="#2e8b50"
              />
              <path
                d="M84 624 C144 590 218 606 238 652 C180 676 118 664 84 624 Z"
                fill="#226e3f"
              />
              {/* Deep foreground framing leaves */}
              <path
                d="M0 0 H158 C142 54 114 96 68 118 C118 128 158 164 172 212 C116 226 68 214 34 188 C86 240 124 294 128 364 C74 372 34 352 10 326 C64 384 114 438 142 518 C88 532 42 518 14 494 C78 552 138 616 176 704 C132 746 92 782 140 820 H0 Z"
                fill="#0b2919"
              />
              {/* Leaf vein highlights */}
              <path
                d="M0 78 C54 64 112 76 146 112 C94 122 44 112 0 78 Z"
                fill="#1d6339"
              />
              <path
                d="M0 422 C66 392 142 406 172 454 C112 474 44 462 0 422 Z"
                fill="#1a5833"
              />
              <path
                d="M0 688 C74 656 156 672 194 724 C126 752 50 740 0 688 Z"
                fill="#134529"
              />
            </svg>
          </div>

          <div
            ref={leavesRightScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 inset-y-0 h-full w-[34vw] max-w-[380px] z-[16] will-change-transform"
          >
            <svg
              ref={leavesRightIntroRef}
              viewBox="0 0 380 820"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMaxYMid slice"
              className="w-full h-full will-change-transform"
            >
              {/* Reaching dark branch stems */}
              <path
                d="M390 165 Q270 185 165 238 M390 485 Q275 470 155 522 M390 700 Q285 668 175 698"
                stroke="#0f2b1c"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Sunlit emerald accent leaves */}
              <path
                d="M308 170 C270 128 202 126 175 160 C216 190 272 196 308 170 Z"
                fill="#349655"
              />
              <path
                d="M252 214 C204 186 140 198 122 240 C170 260 225 250 252 214 Z"
                fill="#277a46"
              />
              <path
                d="M324 332 C268 300 195 316 174 360 C226 386 288 374 324 332 Z"
                fill="#2b844c"
              />
              <path
                d="M268 492 C214 456 142 466 118 514 C174 540 236 530 268 492 Z"
                fill="#2e8b50"
              />
              <path
                d="M296 632 C236 598 162 614 142 660 C200 684 262 672 296 632 Z"
                fill="#226e3f"
              />
              {/* Deep foreground framing leaves */}
              <path
                d="M380 0 H222 C238 54 266 96 312 118 C262 128 222 164 208 212 C264 226 312 214 346 188 C294 240 256 294 252 364 C306 372 346 352 370 326 C316 384 266 438 238 518 C292 532 338 518 366 494 C302 552 242 616 204 704 C248 746 288 782 240 820 H380 Z"
                fill="#0b2919"
              />
              <path
                d="M380 86 C326 72 268 84 234 120 C286 130 336 120 380 86 Z"
                fill="#1d6339"
              />
              <path
                d="M380 432 C314 402 238 416 208 464 C268 484 336 472 380 432 Z"
                fill="#1a5833"
              />
              <path
                d="M380 694 C306 662 224 678 186 730 C254 758 330 746 380 694 Z"
                fill="#134529"
              />
            </svg>
          </div>

          {/* TOP OVERHANGING LEAVES & CANOPY CORNERS */}
          <div
            ref={leavesTopScrollRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 w-full h-28 sm:h-36 z-[16] will-change-transform"
          >
            <svg
              ref={leavesTopIntroRef}
              viewBox="0 0 1440 180"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              className="w-full h-full will-change-transform"
            >
              {/* Hanging sunlit leaf clusters on left & right top edges (center stays clean for Navbar) */}
              <path
                d="M0 0 H480 C425 46 356 62 290 42 C245 84 166 96 105 68 C65 112 28 128 0 132 Z"
                fill="#154d2e"
              />
              <path
                d="M0 0 H340 C295 32 236 42 184 26 C142 62 76 74 0 88 Z"
                fill="#0b2919"
              />
              <path
                d="M1440 0 H960 C1015 46 1084 62 1150 42 C1195 84 1274 96 1335 68 C1375 112 1412 128 1440 132 Z"
                fill="#154d2e"
              />
              <path
                d="M1440 0 H1100 C1145 32 1204 42 1256 26 C1298 62 1364 74 1440 88 Z"
                fill="#0b2919"
              />
              {/* Delicate sunlit leaf blades peeking from top corners */}
              <path
                d="M170 42 C215 62 248 96 242 124 C200 112 168 82 170 42 Z"
                fill="#2e8b50"
                opacity="0.9"
              />
              <path
                d="M1270 42 C1225 62 1192 96 1198 124 C1240 112 1272 82 1270 42 Z"
                fill="#2e8b50"
                opacity="0.9"
              />
            </svg>
          </div>

          {/* Seamless Bottom Blend into Dark Zone (#030712) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#030712] via-[#030712]/72 to-transparent z-[18]"
          />

          {/* Smooth Twilight Dissolve into Dark Zone (#about) at end of Hero scroll */}
          <div
            ref={exitShadeRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030712]/88 via-[#030712]/80 to-[#030712] z-[19]"
          />

          {/* Minimalist Scroll Cue (fades out smoothly in first 15% of scroll) */}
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
                <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/85 drop-shadow">
                  Scroll
                </span>
                <span className="relative block w-px h-8 bg-white/30 overflow-hidden">
                  <span className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-transparent via-emerald-200 to-white animate-pulse" />
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
