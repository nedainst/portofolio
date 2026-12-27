"use client";

import { useEffect, type MutableRefObject, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  getDesktopMemorySlot,
  getTabletMemorySlot,
} from "@/lib/memory-archive-layout";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface MemoryArchiveScrollRefs {
  rootRef: RefObject<HTMLElement | null>;
  pinStageRef: RefObject<HTMLDivElement | null>;
  introRef: RefObject<HTMLDivElement | null>;
  featuredRef: RefObject<HTMLDivElement | null>;
  endingRef: RefObject<HTMLDivElement | null>;
  progressFillRef: RefObject<HTMLDivElement | null>;
  phaseLabelRef: RefObject<HTMLSpanElement | null>;
  cardRefs: MutableRefObject<Array<HTMLDivElement | null>>;
  mobileCardRefs: MutableRefObject<Array<HTMLDivElement | null>>;
}

interface UseMemoryArchiveScrollOptions {
  enabled: boolean;
  itemCount: number;
  featuredLocalIndex: number;
  gsapEnabled: boolean;
  reducedMotion: boolean;
  intensity: "subtle" | "balanced" | "expressive";
  refs: MemoryArchiveScrollRefs;
}

const PHASE_LABELS: ReadonlyArray<{ max: number; label: string }> = [
  { max: 0.15, label: "01 / INTRODUCTION" },
  { max: 0.35, label: "02 / SCATTERED" },
  { max: 0.6, label: "03 / DEPTH & ZOOM" },
  { max: 0.8, label: "04 / FEATURED MEMORY" },
  { max: 1.01, label: "05 / COLLECTION END" },
];

/**
 * Isolated GSAP ScrollTrigger controller for Memory Archive v2.0.
 *
 * Normalized 0-100 timeline mapped 1:1 to scroll progress:
 * - 00-15%: Archive introduction reveal & opening
 * - 15-35%: Deterministic scattered photograph entrance
 * - 35-60%: Scroll-driven zoom-in & depth movement (reversible on scroll up)
 * - 60-80%: Immersive featured memory centerpiece focus
 * - 80-100%: Gallery exit & collection ending transition
 */
export function useMemoryArchiveScroll({
  enabled,
  itemCount,
  featuredLocalIndex,
  gsapEnabled,
  reducedMotion,
  intensity,
  refs,
}: UseMemoryArchiveScrollOptions) {
  useEffect(() => {
    const root = refs.rootRef.current;
    if (!enabled || itemCount === 0 || !root || reducedMotion || !gsapEnabled) {
      return;
    }

    const mult =
      intensity === "subtle" ? 0.72 : intensity === "expressive" ? 1.15 : 1;

    const mm = gsap.matchMedia();

    const buildPinnedSequence = (mode: "desktop" | "tablet") => {
      const pinStage = refs.pinStageRef.current;
      const introEl = refs.introRef.current;
      const featuredEl = refs.featuredRef.current;
      const endingEl = refs.endingRef.current;
      if (!pinStage || !pinStage.isConnected) return;

      const cards = refs.cardRefs.current
        .slice(0, itemCount)
        .filter((el): el is HTMLDivElement => Boolean(el));

      const getSlot =
        mode === "desktop" ? getDesktopMemorySlot : getTabletMemorySlot;
      const scrollDistance = mode === "desktop" ? "+=310%" : "+=235%";

      // Set deterministic initial styles before timeline starts (autoAlpha manages opacity + visibility for keyboard a11y)
      if (introEl) {
        gsap.set(introEl, { autoAlpha: 0.25, y: 32, scale: 0.98 });
      }
      if (featuredEl) {
        gsap.set(featuredEl, {
          autoAlpha: 0,
          scale: 0.76,
          y: 44,
          pointerEvents: "none",
        });
      }
      if (endingEl) {
        gsap.set(endingEl, {
          autoAlpha: 0,
          y: 34,
          pointerEvents: "none",
        });
      }

      cards.forEach((card, idx) => {
        const slot = getSlot(idx);
        gsap.set(card, {
          left: `${slot.x}%`,
          top: `${slot.y}%`,
          width: slot.width,
          zIndex: slot.zIndex,
          x: 0,
          y: 46 * mult,
          rotation: slot.rotation,
          scale: slot.initialScale * 0.84,
          autoAlpha: 0,
          transformOrigin: "center center",
          pointerEvents: "none",
        });
      });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: pinStage,
          start: "top top",
          end: scrollDistance,
          pin: true,
          pinSpacing: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (refs.progressFillRef.current) {
              refs.progressFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
            }
            if (refs.phaseLabelRef.current) {
              const current =
                PHASE_LABELS.find((item) => p <= item.max) ??
                PHASE_LABELS[PHASE_LABELS.length - 1];
              if (refs.phaseLabelRef.current.textContent !== current.label) {
                refs.phaseLabelRef.current.textContent = current.label;
              }
            }
            // Mutually exclusive interactive layers synced to scroll progress
            const scatteredActive = p >= 0.15 && p < 0.61;
            const featuredActive = p >= 0.61 && p < 0.84;
            const endingActive = p >= 0.84;

            if (featuredEl) {
              featuredEl.style.pointerEvents = featuredActive ? "auto" : "none";
            }
            if (endingEl) {
              endingEl.style.pointerEvents = endingActive ? "auto" : "none";
            }
            cards.forEach((card) => {
              card.style.pointerEvents = scatteredActive ? "auto" : "none";
            });
          },
        },
      });

      // Dummy anchor so total timeline duration is strictly normalized to 100 units (0..100%)
      tl.to({}, { duration: 100 }, 0);

      // -----------------------------------------------------------------------
      // PHASE 1: 0-15%: Archive Introduction reveal & gentle ascent
      // -----------------------------------------------------------------------
      if (introEl) {
        tl.to(
          introEl,
          { autoAlpha: 1, y: 0, scale: 1, duration: 9, ease: "power2.out" },
          0
        );
        tl.to(
          introEl,
          { autoAlpha: 0.1, y: -56, scale: 0.96, duration: 9, ease: "power1.inOut" },
          11
        );
        tl.to(introEl, { autoAlpha: 0, duration: 5 }, 20);
      }

      // -----------------------------------------------------------------------
      // PHASE 2: 15-35%: Deterministic Scattered Gallery Entrance
      // -----------------------------------------------------------------------
      cards.forEach((card, idx) => {
        const slot = getSlot(idx);
        const startPos = 15 + slot.enterDelay * 11; // staggered deterministically across 15..26
        const enterDur = 9;

        tl.to(
          card,
          {
            autoAlpha: 1,
            y: 0,
            scale: slot.initialScale,
            duration: enterDur,
            ease: "power2.out",
          },
          startPos
        );

        // ---------------------------------------------------------------------
        // PHASE 3: 35-60%: Scroll-Driven Zoom-In & Depth Convergence
        // ---------------------------------------------------------------------
        const targetScale =
          slot.initialScale + (slot.finalScale - slot.initialScale) * mult;

        tl.to(
          card,
          {
            x: slot.driftX * mult,
            y: slot.driftY * mult,
            scale: targetScale,
            rotation: slot.rotation * 0.55,
            duration: 25,
            ease: "power1.inOut",
          },
          35
        );

        // ---------------------------------------------------------------------
        // PHASE 4: 60-80%: Supporting Photos Recede for Immersive Featured Memory
        // ---------------------------------------------------------------------
        const isFeaturedCard = idx === featuredLocalIndex;
        const outwardX = slot.x < 45 ? -44 * mult : 44 * mult;
        const outwardY = slot.y < 45 ? -32 * mult : 32 * mult;

        tl.to(
          card,
          {
            x: slot.driftX * mult + (isFeaturedCard ? 0 : outwardX),
            y: slot.driftY * mult + (isFeaturedCard ? -16 : outwardY),
            scale: isFeaturedCard ? targetScale * 1.06 : targetScale * 0.8,
            autoAlpha: isFeaturedCard ? 0 : 0.14,
            duration: 12,
            ease: "power2.inOut",
          },
          60
        );

        // ---------------------------------------------------------------------
        // PHASE 5: 80-100%: Scattered Layer Exit
        // ---------------------------------------------------------------------
        tl.to(
          card,
          {
            autoAlpha: 0,
            y: slot.driftY * mult + outwardY - 24,
            duration: 9,
            ease: "power1.in",
          },
          80
        );
      });

      // -----------------------------------------------------------------------
      // PHASE 4: 60-80%: Immersive Featured Memory Spotlight
      // -----------------------------------------------------------------------
      if (featuredEl) {
        tl.to(
          featuredEl,
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: 11,
            ease: "power2.out",
          },
          62
        );

        // Gentle breathing zoom-in across the hold window (73..80)
        tl.to(
          featuredEl,
          {
            scale: 1.035,
            duration: 7,
            ease: "none",
          },
          73
        );

        // PHASE 5: 80-100%: Featured Memory Exit
        tl.to(
          featuredEl,
          {
            autoAlpha: 0,
            scale: 0.94,
            y: -40,
            duration: 10,
            ease: "power2.in",
          },
          80
        );
      }

      // -----------------------------------------------------------------------
      // PHASE 5: 80-100%: Collection Ending Reveal
      // -----------------------------------------------------------------------
      if (endingEl) {
        tl.to(
          endingEl,
          {
            autoAlpha: 1,
            y: 0,
            duration: 12,
            ease: "power2.out",
          },
          86
        );
      }
    };

    const buildMobileSequence = () => {
      const mobileCards = refs.mobileCardRefs.current.filter(
        (el): el is HTMLDivElement => Boolean(el)
      );

      mobileCards.forEach((card) => {
        if (!card.isConnected) return;
        gsap.fromTo(
          card,
          { scale: 0.93, y: 24, opacity: 0.72 },
          {
            scale: 1,
            y: -8,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top 92%",
              end: "center 45%",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    };

    mm.add("(min-width: 1024px)", () => buildPinnedSequence("desktop"));
    mm.add("(min-width: 768px) and (max-width: 1023px)", () =>
      buildPinnedSequence("tablet")
    );
    mm.add("(max-width: 767px)", () => buildMobileSequence());

    return () => {
      mm.revert();
    };
  }, [
    enabled,
    itemCount,
    featuredLocalIndex,
    gsapEnabled,
    reducedMotion,
    intensity,
    refs,
  ]);
}
