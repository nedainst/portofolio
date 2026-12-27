"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const PORTAL_LETTERS = ["P", "O", "R", "T", "O", "F", "O", "L", "I", "O"] as const;

/**
 * Signature Scroll-Driven `PORTOFOLIO` Letter-Zoom Portal:
 * - Edge-to-edge ultra-bold white wordmark on Dark Zone (#030712)
 * - Every letter is selectable (default: "R", index 2) as the zoom target
 * - Scrolling downward zooms smoothly through the selected white letter until
 *   solid #fafafa fills the entire viewport, seamlessly morphing Dark -> Light Zone
 * - 100% reversible on scroll up, native CSS sticky (zero GSAP pin jitter)
 */
export function PortfolioPortalSection() {
  const [selectedIdx, setSelectedIdx] = useState<number>(2); // "R" default
  const runwayRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lightVeilRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const { gsapEnabled, reducedMotion, scrollTo } = useAnimationConfig();
  const shouldZoom = gsapEnabled && !reducedMotion;

  // Keep transform-origin locked onto the exact center of the chosen letter
  useEffect(() => {
    const wordEl = wordRef.current;
    const letterEl = letterRefs.current[selectedIdx];
    if (!wordEl || !letterEl) return;

    const updateOrigin = () => {
      const wordRect = wordEl.getBoundingClientRect();
      const letterRect = letterEl.getBoundingClientRect();
      if (wordRect.width <= 0) return;
      const centerX =
        ((letterRect.left - wordRect.left + letterRect.width / 2) /
          wordRect.width) *
        100;
      wordEl.style.transformOrigin = `${centerX.toFixed(2)}% 52%`;
    };

    updateOrigin();
    window.addEventListener("resize", updateOrigin, { passive: true });
    return () => window.removeEventListener("resize", updateOrigin);
  }, [selectedIdx]);

  // Scrubbed letter-zoom timeline (100% reversible)
  useEffect(() => {
    const runway = runwayRef.current;
    const wordEl = wordRef.current;
    const lightVeil = lightVeilRef.current;
    const hintEl = hintRef.current;
    if (!shouldZoom || !runway || !wordEl) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: runway,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      });

      tl.to({}, { duration: 100 }, 0);

      // Smooth exponential zoom right through the selected letter
      tl.fromTo(
        wordEl,
        { scale: 1 },
        { scale: 42, duration: 84, ease: "power3.in" },
        0
      );

      if (hintEl) {
        tl.to(hintEl, { opacity: 0, y: 14, duration: 22, ease: "power1.out" }, 0);
      }

      // Solid #fafafa light wash seamlessly completes the Dark -> Light Zone handoff
      if (lightVeil) {
        tl.fromTo(
          lightVeil,
          { opacity: 0 },
          { opacity: 1, duration: 30, ease: "power2.inOut" },
          60
        );
      }
    }, runway);

    return () => ctx.revert();
  }, [shouldZoom]);

  return (
    <section
      id="portfolio-portal"
      aria-label="Portfolio Portal"
      className="relative z-10 w-full"
    >
      <div
        ref={runwayRef}
        className={
          shouldZoom
            ? "relative h-[195svh] md:h-[225svh] w-full"
            : "relative h-[70svh] w-full"
        }
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center">
          {/* Interactive Selectable PORTOFOLIO Wordmark */}
          <div
            ref={wordRef}
            role="radiogroup"
            aria-label="Choose a zoom target letter in PORTOFOLIO"
            className="relative z-10 flex items-center justify-center px-3 sm:px-6 will-change-transform select-none"
          >
            {PORTAL_LETTERS.map((char, idx) => {
              const isSelected = selectedIdx === idx;
              return (
                <button
                  key={`${char}-${idx}`}
                  ref={(el) => {
                    letterRefs.current[idx] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`Letter ${char} (${idx + 1} of ${PORTAL_LETTERS.length})`}
                  onClick={() => setSelectedIdx(idx)}
                  className={cn(
                    "relative inline-flex flex-col items-center font-display font-black uppercase leading-[0.86] tracking-[-0.04em] text-[clamp(3.2rem,14.8vw,14.5rem)] transition-colors duration-200 focus:outline-none focus-visible:text-[#2c67ed]",
                    isSelected
                      ? "text-white"
                      : "text-white/90 hover:text-[#60a5fa]"
                  )}
                >
                  <span>{char}</span>
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="mt-2 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#2c67ed] shadow-[0_0_16px_rgba(44,103,237,0.9)]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom-Left Jump Anchor & Subtle Instruction */}
          <div
            ref={hintRef}
            className="absolute left-6 sm:left-10 bottom-8 sm:bottom-10 z-20 flex items-center gap-3"
          >
            <button
              type="button"
              onClick={() => scrollTo("#portfolio-content")}
              aria-label="Jump to Portfolio showcase"
              className="w-11 h-11 rounded-full border border-white/20 bg-white/[0.06] hover:bg-[#2c67ed] hover:border-[#2c67ed] text-white flex items-center justify-center transition-colors"
            >
              <ArrowDownRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="hidden sm:inline text-xs text-zinc-400">
              Click any letter & scroll to enter
            </span>
          </div>

          {/* Seamless Light-Zone Reveal Veil (#fafafa) */}
          <div
            ref={lightVeilRef}
            aria-hidden="true"
            style={{ opacity: shouldZoom ? 0 : 0 }}
            className="pointer-events-none absolute inset-0 z-30 bg-[#fafafa] will-change-opacity"
          />
        </div>
      </div>

      {!shouldZoom && (
        <div
          aria-hidden="true"
          className="h-24 w-full bg-gradient-to-b from-[#030712] to-[#fafafa]"
        />
      )}
    </section>
  );
}
