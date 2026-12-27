"use client";

import { useEffect, type MutableRefObject, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  getDesktopSatelliteSlot,
  getTabletSatelliteSlot,
} from "@/lib/memory-archive-layout";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface MemoryArchiveScrollRefs {
  runwayRef: RefObject<HTMLDivElement | null>;
  featuredWrapRef: RefObject<HTMLDivElement | null>;
  featuredCaptionRef: RefObject<HTMLDivElement | null>;
  satelliteRefs: MutableRefObject<Array<HTMLDivElement | null>>;
  progressFillRef: RefObject<HTMLDivElement | null>;
  stageHintRef: RefObject<HTMLSpanElement | null>;
}

interface UseMemoryArchiveScrollOptions {
  enabled: boolean;
  satelliteCount: number;
  gsapEnabled: boolean;
  reducedMotion: boolean;
  intensity: "subtle" | "balanced" | "expressive";
  refs: MemoryArchiveScrollRefs;
}

/**
 * Smooth Sticky Camera Push-In Controller (Zero GSAP `pin: true` DOM mutation!)
 *
 * Uses a native CSS `sticky top-0 h-[100svh]` stage inside a tall scroll runway,
 * synchronized 1:1 to scroll progress via GSAP ScrollTrigger scrub:
 * - 00-64%: Camera Push-In: Featured Memory smoothly scales up and levels at center
 *           while orbiting satellite frames glide radially outward with depth parallax.
 * - 64-92%: Memory in Focus: Featured Memory holds crisp at full scale and its quiet
 *           editorial caption rises smoothly beneath the frame.
 * - 92-100%: Gentle settle before releasing cleanly to the full archive index below.
 *
 * 100% reversible on upward scroll, zero pin jitter with Lenis or ScrollExpand.
 */
export function useMemoryArchiveScroll({
  enabled,
  satelliteCount,
  gsapEnabled,
  reducedMotion,
  intensity,
  refs,
}: UseMemoryArchiveScrollOptions) {
  useEffect(() => {
    const runway = refs.runwayRef.current;
    if (!enabled || !runway || reducedMotion || !gsapEnabled) {
      return;
    }

    const mult =
      intensity === "subtle" ? 0.8 : intensity === "expressive" ? 1.15 : 1;

    const mm = gsap.matchMedia();

    const bindStickyCamera = (mode: "desktop" | "tablet") => {
      if (!runway.isConnected) return;

      const featuredWrap = refs.featuredWrapRef.current;
      const featuredCaption = refs.featuredCaptionRef.current;
      const satellites = refs.satelliteRefs.current
        .slice(0, satelliteCount)
        .filter((el): el is HTMLDivElement => Boolean(el));

      const getSlot =
        mode === "desktop" ? getDesktopSatelliteSlot : getTabletSatelliteSlot;

      const startScale = satelliteCount > 0 ? 0.56 : 0.82;
      const startRotation = satelliteCount > 0 ? -1.1 : 0;

      // Clean deterministic starting state: EVERYTHING is crisp and visible on arrival
      if (featuredWrap) {
        gsap.set(featuredWrap, {
          scale: startScale,
          rotation: startRotation,
          y: 0,
          transformOrigin: "center center",
        });
      }

      if (featuredCaption) {
        gsap.set(featuredCaption, {
          autoAlpha: 0,
          y: 14,
          pointerEvents: "none",
        });
      }

      satellites.forEach((el, idx) => {
        const slot = getSlot(idx);
        gsap.set(el, {
          left: `${slot.cx}%`,
          top: `${slot.cy}%`,
          width: slot.width,
          xPercent: -50,
          yPercent: -50,
          x: 0,
          y: 0,
          scale: 1,
          rotation: slot.rotation,
          autoAlpha: 0.94,
          transformOrigin: "center center",
          pointerEvents: "auto",
        });
      });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: runway,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;

            if (refs.progressFillRef.current) {
              refs.progressFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
            }

            if (refs.stageHintRef.current) {
              const nextText =
                p < 0.52 ? "Scroll to zoom in" : "Click frame to inspect";
              if (refs.stageHintRef.current.textContent !== nextText) {
                refs.stageHintRef.current.textContent = nextText;
              }
            }

            // Disable clicks on faded satellites once focus is dominant
            const satClickable = p < 0.55;
            satellites.forEach((el) => {
              el.style.pointerEvents = satClickable ? "auto" : "none";
            });

            if (featuredCaption) {
              featuredCaption.style.pointerEvents = p >= 0.52 ? "auto" : "none";
            }
          },
        },
      });

      // Normalize entire timeline to 100 units
      tl.to({}, { duration: 100 }, 0);

      // 0..64: Center Featured Memory smoothly zooms into full hero prominence
      if (featuredWrap) {
        tl.to(
          featuredWrap,
          {
            scale: 1,
            rotation: 0,
            y: -18,
            duration: 64,
            ease: "power2.out",
          },
          0
        );
        // Subtle calm breathe during hold (64..100)
        tl.to(
          featuredWrap,
          {
            scale: 1.025,
            duration: 36,
            ease: "none",
          },
          64
        );
      }

      // 0..64: Surrounding satellite constellation glides radially outward in depth
      satellites.forEach((el, idx) => {
        const slot = getSlot(idx);
        tl.to(
          el,
          {
            x: `${(slot.outX * mult).toFixed(2)}vw`,
            y: `${(slot.outY * mult).toFixed(2)}vh`,
            scale: slot.outScale,
            rotation: slot.rotation * 1.35,
            autoAlpha: 0.06,
            duration: 62,
            ease: "power2.inOut",
          },
          0
        );
      });

      // 52..72: Quiet editorial caption rises beneath the Featured Memory
      if (featuredCaption) {
        tl.to(
          featuredCaption,
          {
            autoAlpha: 1,
            y: 0,
            duration: 20,
            ease: "power2.out",
          },
          52
        );
      }
    };

    mm.add("(min-width: 1024px)", () => bindStickyCamera("desktop"));
    mm.add("(min-width: 768px) and (max-width: 1023px)", () =>
      bindStickyCamera("tablet")
    );

    return () => {
      mm.revert();
    };
  }, [enabled, satelliteCount, gsapEnabled, reducedMotion, intensity, refs]);
}
