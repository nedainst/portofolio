"use client";

import { useEffect, type MutableRefObject, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CLIP_OPEN,
  getClosedClipPath,
  getDesktopMemorySlot,
  getMobileMemorySlot,
  getTabletMemorySlot,
} from "@/lib/memory-archive-layout";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface MemoryArchiveScrollRefs {
  rootRef: RefObject<HTMLElement | null>;
  pinStageRef: RefObject<HTMLDivElement | null>;
  openingRef: RefObject<HTMLDivElement | null>;
  openingTitleRef: RefObject<HTMLHeadingElement | null>;
  openingTeaserRef: RefObject<HTMLDivElement | null>;
  focusDimRef: RefObject<HTMLDivElement | null>;
  featuredRef: RefObject<HTMLDivElement | null>;
  featuredFrameRef: RefObject<HTMLDivElement | null>;
  transitionRef: RefObject<HTMLDivElement | null>;
  transitionFrameRef: RefObject<HTMLDivElement | null>;
  closingRef: RefObject<HTMLDivElement | null>;
  progressFillRef: RefObject<HTMLDivElement | null>;
  sceneLabelRef: RefObject<HTMLSpanElement | null>;
  timecodeRef: RefObject<HTMLSpanElement | null>;
  cardRefs: MutableRefObject<Array<HTMLDivElement | null>>;
  cardFrameRefs: MutableRefObject<Array<HTMLDivElement | null>>;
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

const SCENE_READOUTS: ReadonlyArray<{ max: number; label: string }> = [
  { max: 0.15, label: "SCENE 01 / THE OPENING" },
  { max: 0.35, label: "SCENE 02 / MEMORIES FLOATING" },
  { max: 0.55, label: "SCENE 03 / CAMERA PUSH-IN" },
  { max: 0.75, label: "SCENE 04 / MEMORY IN FOCUS" },
  { max: 0.9, label: "SCENE 05 / SCENE TRANSITION" },
  { max: 1.01, label: "SCENE 06 / CLOSING SEQUENCE" },
];

/**
 * Single Coordinated 6-Scene Cinematic GSAP ScrollTrigger Controller (v3.0)
 *
 * Normalized 0-100 timeline mapped 1:1 to scroll progress (100% reversible):
 * - 00-15%: Scene 01 The Opening (slow title reveal + partial first image)
 * - 15-35%: Scene 02 Memories Floating (layered scattered entrance + clip-path reveal)
 * - 35-55%: Scene 03 Camera Push-In (main image scales up, secondary recede with parallax)
 * - 55-75%: Scene 04 Memory in Focus (immersive featured frame + subtle dim scrim)
 * - 75-90%: Scene 05 Scene Transition (selective cross-dissolve + masked exit)
 * - 90-100%: Scene 06 Closing Sequence (contact-sheet return + exit into next section)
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
      intensity === "subtle" ? 0.75 : intensity === "expressive" ? 1.15 : 1;

    const mm = gsap.matchMedia();

    const buildPinnedCinema = (mode: "desktop" | "tablet") => {
      const pinStage = refs.pinStageRef.current;
      const openingEl = refs.openingRef.current;
      const openingTitleEl = refs.openingTitleRef.current;
      const openingTeaserEl = refs.openingTeaserRef.current;
      const focusDimEl = refs.focusDimRef.current;
      const featuredEl = refs.featuredRef.current;
      const featuredFrameEl = refs.featuredFrameRef.current;
      const transitionEl = refs.transitionRef.current;
      const transitionFrameEl = refs.transitionFrameRef.current;
      const closingEl = refs.closingRef.current;
      if (!pinStage || !pinStage.isConnected) return;

      const cards = refs.cardRefs.current
        .slice(0, itemCount)
        .filter((el): el is HTMLDivElement => Boolean(el));
      const frames = refs.cardFrameRefs.current.slice(0, itemCount);

      const getSlot =
        mode === "desktop" ? getDesktopMemorySlot : getTabletMemorySlot;
      const scrollDistance = mode === "desktop" ? "+=390%" : "+=290%";

      // Deterministic initial states before timeline scrub starts
      if (openingEl) {
        gsap.set(openingEl, { autoAlpha: 0.35, y: 24 });
      }
      if (openingTitleEl) {
        gsap.set(openingTitleEl, { clipPath: "inset(0% 0% 45% 0%)", y: 18 });
      }
      if (openingTeaserEl) {
        gsap.set(openingTeaserEl, {
          autoAlpha: 0,
          scale: 1.09,
          x: 24,
          clipPath: "inset(16% 0% 10% 34%)",
          pointerEvents: "none",
        });
      }
      if (focusDimEl) {
        gsap.set(focusDimEl, { opacity: 0 });
      }
      if (featuredEl) {
        gsap.set(featuredEl, {
          autoAlpha: 0,
          scale: 0.9,
          y: 30,
          filter: "blur(0px)",
          pointerEvents: "none",
        });
      }
      if (featuredFrameEl) {
        gsap.set(featuredFrameEl, { clipPath: "inset(7% 7% 7% 7%)" });
      }
      if (transitionEl) {
        gsap.set(transitionEl, {
          autoAlpha: 0,
          scale: 1.08,
          y: 18,
          pointerEvents: "none",
        });
      }
      if (transitionFrameEl) {
        gsap.set(transitionFrameEl, { clipPath: "inset(14% 5% 14% 5%)" });
      }
      if (closingEl) {
        gsap.set(closingEl, {
          autoAlpha: 0,
          y: 28,
          pointerEvents: "none",
        });
      }

      cards.forEach((card, idx) => {
        const slot = getSlot(idx);
        const frame = frames[idx];
        gsap.set(card, {
          left: `${slot.x}%`,
          top: `${slot.y}%`,
          width: slot.width,
          zIndex: slot.zIndex,
          x: 0,
          y: 36 * mult,
          rotation: slot.rotation,
          scale: slot.initialScale * 0.9,
          autoAlpha: 0,
          transformOrigin: "center center",
          pointerEvents: "none",
        });
        if (frame) {
          gsap.set(frame, {
            clipPath: getClosedClipPath(slot.revealDirection),
          });
        }
      });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: pinStage,
          start: "top top",
          end: scrollDistance,
          pin: true,
          pinSpacing: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (refs.progressFillRef.current) {
              refs.progressFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
            }
            if (refs.timecodeRef.current) {
              const pct = String(Math.round(p * 100)).padStart(3, "0");
              const nextTc = `${pct}%`;
              if (refs.timecodeRef.current.textContent !== nextTc) {
                refs.timecodeRef.current.textContent = nextTc;
              }
            }
            if (refs.sceneLabelRef.current) {
              const current =
                SCENE_READOUTS.find((s) => p <= s.max) ??
                SCENE_READOUTS[SCENE_READOUTS.length - 1];
              if (refs.sceneLabelRef.current.textContent !== current.label) {
                refs.sceneLabelRef.current.textContent = current.label;
              }
            }

            // Mutually exclusive interactive hit layers synced to exact scene windows
            const openingActive = p >= 0.02 && p < 0.16;
            const scatteredActive = p >= 0.16 && p < 0.56;
            const focusActive = p >= 0.56 && p < 0.77;
            const transitionActive = p >= 0.77 && p < 0.89;
            const closingActive = p >= 0.89;

            if (openingTeaserEl) {
              openingTeaserEl.style.pointerEvents = openingActive
                ? "auto"
                : "none";
            }
            cards.forEach((card) => {
              card.style.pointerEvents = scatteredActive ? "auto" : "none";
            });
            if (featuredEl) {
              featuredEl.style.pointerEvents = focusActive ? "auto" : "none";
            }
            if (transitionEl) {
              transitionEl.style.pointerEvents = transitionActive
                ? "auto"
                : "none";
            }
            if (closingEl) {
              closingEl.style.pointerEvents = closingActive ? "auto" : "none";
            }
          },
        },
      });

      // Normalize entire cinematic timeline to strictly 100 units (0..100%)
      tl.to({}, { duration: 100 }, 0);

      // -----------------------------------------------------------------------
      // SCENE 01 (0-15%): The Opening
      // Slow text reveal + first image partially visible on stage edge
      // -----------------------------------------------------------------------
      if (openingEl) {
        tl.to(
          openingEl,
          { autoAlpha: 1, y: 0, duration: 8, ease: "power2.out" },
          0
        );
        tl.to(
          openingEl,
          { autoAlpha: 0, y: -44, duration: 7, ease: "power1.inOut" },
          11
        );
      }
      if (openingTitleEl) {
        tl.to(
          openingTitleEl,
          { clipPath: CLIP_OPEN, y: 0, duration: 9, ease: "power2.out" },
          0
        );
      }
      if (openingTeaserEl) {
        tl.to(
          openingTeaserEl,
          {
            autoAlpha: 0.56,
            scale: 1,
            x: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 10,
            ease: "power2.out",
          },
          2.5
        );
        tl.to(
          openingTeaserEl,
          {
            autoAlpha: 0,
            scale: 1.06,
            x: 36,
            duration: 6,
            ease: "power1.in",
          },
          13
        );
      }

      // -----------------------------------------------------------------------
      // SCENE 02 (15-35%): Memories Floating
      // Layered scattered entrance with deterministic clip-path reveals
      // -----------------------------------------------------------------------
      cards.forEach((card, idx) => {
        const slot = getSlot(idx);
        const frame = frames[idx];
        const enterDur = Math.max(5, slot.enterEnd - slot.enterStart);

        tl.to(
          card,
          {
            autoAlpha: 1,
            y: 0,
            scale: slot.initialScale,
            duration: enterDur,
            ease: "power2.out",
          },
          slot.enterStart
        );

        if (frame) {
          tl.to(
            frame,
            {
              clipPath: CLIP_OPEN,
              duration: enterDur,
              ease: "power2.out",
            },
            slot.enterStart
          );
        }

        // ---------------------------------------------------------------------
        // SCENE 03 (35-55%): Camera Push-In
        // Featured image scales forward; secondary photos move away with parallax
        // ---------------------------------------------------------------------
        const isFeaturedCard = idx === featuredLocalIndex;
        const pushScale = isFeaturedCard
          ? slot.finalScale * (1 + 0.16 * mult)
          : slot.initialScale +
            (slot.finalScale - slot.initialScale) * 0.72 * mult;
        const pushX = isFeaturedCard
          ? (42 - slot.x) * 2.2 * mult
          : slot.driftX * slot.parallaxIntensity * mult;
        const pushY = isFeaturedCard
          ? (26 - slot.y) * 1.4 * mult
          : slot.driftY * slot.parallaxIntensity * mult;

        tl.to(
          card,
          {
            x: pushX,
            y: pushY,
            scale: pushScale,
            rotation: isFeaturedCard
              ? slot.rotation * 0.25
              : slot.rotation * 0.65,
            autoAlpha: isFeaturedCard ? 1 : 0.78,
            duration: 20,
            ease: "power1.inOut",
          },
          35
        );

        // ---------------------------------------------------------------------
        // SCENE 04 (55-75%): Supporting layers recede smoothly for Focus
        // ---------------------------------------------------------------------
        tl.to(
          card,
          {
            x: pushX + (isFeaturedCard ? 0 : slot.driftX * 0.45 * mult),
            y: pushY + (isFeaturedCard ? -10 : slot.driftY * 0.45 * mult),
            scale: isFeaturedCard ? pushScale * 1.04 : pushScale * 0.84,
            autoAlpha: isFeaturedCard ? 0 : 0.14,
            duration: 10,
            ease: "power2.inOut",
          },
          55
        );

        // ---------------------------------------------------------------------
        // SCENE 05 (75-90%): Deterministic masked exit of scattered background
        // ---------------------------------------------------------------------
        const exitDur = Math.max(5, slot.exitEnd - slot.exitStart);
        tl.to(
          card,
          {
            autoAlpha: 0,
            duration: exitDur,
            ease: "power1.in",
          },
          slot.exitStart
        );
      });

      // -----------------------------------------------------------------------
      // SCENE 04 (55-75%): Memory in Focus
      // Subtle dim scrim + immersive featured viewport reveal & slow push
      // -----------------------------------------------------------------------
      if (focusDimEl) {
        tl.to(focusDimEl, { opacity: 1, duration: 9, ease: "power2.out" }, 55);
        tl.to(focusDimEl, { opacity: 0.45, duration: 10, ease: "none" }, 76);
        tl.to(focusDimEl, { opacity: 0, duration: 7, ease: "power1.out" }, 86);
      }

      if (featuredEl) {
        tl.to(
          featuredEl,
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: 9,
            ease: "power2.out",
          },
          56
        );
        // Controlled camera push across focus hold (65..75)
        tl.to(
          featuredEl,
          {
            scale: 1.04,
            duration: 10,
            ease: "none",
          },
          65
        );
        // SCENE 05 (75-90%): Selective cross-dissolve & brief transition softness on exit
        tl.to(
          featuredEl,
          {
            autoAlpha: 0,
            scale: 1.09,
            y: -26,
            filter: "blur(3.5px)",
            duration: 9,
            ease: "power2.inOut",
          },
          75
        );
      }

      if (featuredFrameEl) {
        tl.to(
          featuredFrameEl,
          { clipPath: CLIP_OPEN, duration: 9, ease: "power2.out" },
          56
        );
        tl.to(
          featuredFrameEl,
          {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 9,
            ease: "power2.inOut",
          },
          75.5
        );
      }

      // -----------------------------------------------------------------------
      // SCENE 05 (75-90%): Scene Transition (Cross-Dissolve Companion Layer)
      // -----------------------------------------------------------------------
      if (transitionEl) {
        tl.to(
          transitionEl,
          {
            autoAlpha: 0.94,
            scale: 1,
            y: 0,
            duration: 7,
            ease: "power2.out",
          },
          76.5
        );
        tl.to(
          transitionEl,
          {
            autoAlpha: 0,
            scale: 0.94,
            y: -22,
            duration: 6.5,
            ease: "power2.in",
          },
          84
        );
      }

      if (transitionFrameEl) {
        tl.to(
          transitionFrameEl,
          { clipPath: CLIP_OPEN, duration: 7, ease: "power2.out" },
          76.5
        );
        tl.to(
          transitionFrameEl,
          { clipPath: "inset(100% 0% 0% 0%)", duration: 6.5, ease: "power2.in" },
          84
        );
      }

      // -----------------------------------------------------------------------
      // SCENE 06 (90-100%): Closing Sequence (Contact-Sheet Return & Exit)
      // -----------------------------------------------------------------------
      if (closingEl) {
        tl.to(
          closingEl,
          {
            autoAlpha: 1,
            y: 0,
            duration: 6.5,
            ease: "power2.out",
          },
          89.5
        );
        // Gentle settle at end before unpinning to next section
        tl.to(
          closingEl,
          {
            y: -6,
            duration: 4,
            ease: "none",
          },
          96
        );
      }
    };

    const buildMobileCinema = () => {
      const mobileCards = refs.mobileCardRefs.current.filter(
        (el): el is HTMLDivElement => Boolean(el)
      );

      mobileCards.forEach((card, idx) => {
        if (!card.isConnected) return;
        const slot = getMobileMemorySlot(idx);
        const frame = card.querySelector<HTMLElement>("[data-mobile-frame]");

        gsap.fromTo(
          card,
          { scale: 0.94, y: 20, opacity: 0.78 },
          {
            scale: 1,
            y: -6,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top 92%",
              end: "center 48%",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );

        if (frame) {
          gsap.fromTo(
            frame,
            { clipPath: getClosedClipPath(slot.revealDirection) },
            {
              clipPath: CLIP_OPEN,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top 94%",
                end: "top 58%",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });
    };

    mm.add("(min-width: 1024px)", () => buildPinnedCinema("desktop"));
    mm.add("(min-width: 768px) and (max-width: 1023px)", () =>
      buildPinnedCinema("tablet")
    );
    mm.add("(max-width: 767px)", () => buildMobileCinema());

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
