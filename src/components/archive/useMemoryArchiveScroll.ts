"use client";

import { useEffect, type MutableRefObject, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getTunnelSlot } from "@/lib/memory-archive-layout";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface MemoryArchiveScrollRefs {
  runwayRef: RefObject<HTMLDivElement | null>;
  cardRefs: MutableRefObject<Array<HTMLDivElement | null>>;
  progressFillRef: RefObject<HTMLDivElement | null>;
}

interface UseMemoryArchiveScrollOptions {
  enabled: boolean;
  itemCount: number;
  gsapEnabled: boolean;
  reducedMotion: boolean;
  refs: MemoryArchiveScrollRefs;
}

/**
 * 3D Z-Axis Fly-Through Photo Tunnel Controller:
 * - Native CSS sticky stage inside a smooth scroll runway (zero GSAP `pin: true`)
 * - Photos emerge softly from the distant center and fly outward/forward in 3D perspective
 * - 100% reversible when scrolling upward
 */
export function useMemoryArchiveScroll({
  enabled,
  itemCount,
  gsapEnabled,
  reducedMotion,
  refs,
}: UseMemoryArchiveScrollOptions) {
  useEffect(() => {
    const runway = refs.runwayRef.current;
    if (!enabled || itemCount === 0 || !runway || reducedMotion || !gsapEnabled) {
      return;
    }

    const mm = gsap.matchMedia();

    const bindTunnel = (spreadMult: number) => {
      if (!runway.isConnected) return;

      const cards = refs.cardRefs.current
        .slice(0, itemCount)
        .filter((el): el is HTMLDivElement => Boolean(el));

      cards.forEach((card, idx) => {
        const slot = getTunnelSlot(idx);
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50,
          x: `${(slot.endX * 0.14 * spreadMult).toFixed(2)}vw`,
          y: `${(slot.endY * 0.14 * spreadMult).toFixed(2)}vh`,
          scale: 0.24,
          rotation: slot.rotation * 0.5,
          autoAlpha: 0,
          transformOrigin: "center center",
          pointerEvents: "none",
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

            // Enable clicking only for cards currently visible in the mid-flight sweet spot
            const timelinePos = p * 100;
            cards.forEach((card, idx) => {
              const slot = getTunnelSlot(idx);
              const inWindow =
                timelinePos >= slot.startAt + 4 &&
                timelinePos <= slot.startAt + slot.duration - 4;
              card.style.pointerEvents = inWindow ? "auto" : "none";
            });
          },
        },
      });

      tl.to({}, { duration: 100 }, 0);

      cards.forEach((card, idx) => {
        const slot = getTunnelSlot(idx);
        const start = slot.startAt;
        const dur = slot.duration;

        // Fly from distant center outward toward viewer in 3D depth
        tl.to(
          card,
          {
            x: `${(slot.endX * spreadMult).toFixed(2)}vw`,
            y: `${(slot.endY * spreadMult).toFixed(2)}vh`,
            scale: 1.28,
            rotation: slot.rotation,
            duration: dur,
            ease: "power1.in",
          },
          start
        );

        // Smooth fade-in as frame sharpens into middle depth
        tl.to(
          card,
          {
            autoAlpha: 1,
            duration: dur * 0.32,
            ease: "power2.out",
          },
          start
        );

        // Soft fade-out as frame glides past the camera edge
        tl.to(
          card,
          {
            autoAlpha: 0,
            duration: dur * 0.22,
            ease: "power1.in",
          },
          start + dur * 0.78
        );
      });
    };

    mm.add("(min-width: 1024px)", () => bindTunnel(1));
    mm.add("(min-width: 768px) and (max-width: 1023px)", () => bindTunnel(0.8));

    return () => {
      mm.revert();
    };
  }, [enabled, itemCount, gsapEnabled, reducedMotion, refs]);
}
