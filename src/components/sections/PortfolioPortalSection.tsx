"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const PORTAL_LETTERS = ["P", "O", "R", "T", "O", "F", "O", "L", "I", "O"] as const;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Signature Scroll-Driven `PORTOFOLIO` Letter-Zoom Portal:
 * - Edge-to-edge ultra-bold white wordmark on Dark Zone (#030712)
 * - Every letter is selectable (default: "R", index 2) as the zoom target
 * - Uses scale-invariant offset metrics + capped vector-crisp scale (`force3D: false`)
 *   paired with an expanding `#fafafa` portal bloom centered on the chosen letter,
 *   completely eliminating Chrome GPU texture-tile clipping glitches!
 * - 100% reversible on scroll up, native CSS sticky (zero GSAP pin jitter)
 */
export function PortfolioPortalSection({
  word = "PORTOFOLIO",
}: {
  word?: string;
}) {
  const letters = React.useMemo(() => {
    const clean = (word || "PORTOFOLIO")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "")
      .slice(0, 14);
    const chars = Array.from(clean || "PORTOFOLIO");
    return chars.length > 0 ? chars : [...PORTAL_LETTERS];
  }, [word]);

  const [selectedIdx, setSelectedIdx] = useState<number>(2); // "R" default
  const safeSelectedIdx = Math.min(selectedIdx, Math.max(0, letters.length - 1));
  const [originPct, setOriginPct] = useState<number>(25);
  const [stageOriginPct, setStageOriginPct] = useState<number>(30);

  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dotRef = useRef<HTMLSpanElement>(null);
  const portalBloomRef = useRef<HTMLDivElement>(null);
  const lightVeilRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const { gsapEnabled, reducedMotion, scrollTo } = useAnimationConfig();
  const shouldZoom = gsapEnabled && !reducedMotion;

  // Scale-invariant center measurement using layout offsetLeft / offsetWidth
  useIsomorphicLayoutEffect(() => {
    const wordEl = wordRef.current;
    const letterEl = letterRefs.current[safeSelectedIdx];
    if (!wordEl || !letterEl) return;

    const measureOrigin = () => {
      const stageEl = stageRef.current;
      const totalWidth = wordEl.offsetWidth;
      if (totalWidth <= 0) return;
      const letterCenterInWord = letterEl.offsetLeft + letterEl.offsetWidth / 2;
      const pct = (letterCenterInWord / totalWidth) * 100;
      setOriginPct(Number(pct.toFixed(2)));
      if (stageEl && stageEl.offsetWidth > 0) {
        const stagePct =
          ((wordEl.offsetLeft + letterCenterInWord) / stageEl.offsetWidth) * 100;
        setStageOriginPct(Number(stagePct.toFixed(2)));
      }
    };

    measureOrigin();
    window.addEventListener("resize", measureOrigin, { passive: true });
    return () => window.removeEventListener("resize", measureOrigin);
  }, [safeSelectedIdx, letters.length]);

  // Glitch-free scrubbed letter-zoom + centered light-portal handoff
  useEffect(() => {
    const runway = runwayRef.current;
    const wordEl = wordRef.current;
    const bloomEl = portalBloomRef.current;
    const lightVeil = lightVeilRef.current;
    const hintEl = hintRef.current;
    const dotEl = dotRef.current;
    if (!shouldZoom || !runway || !wordEl) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: runway,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });

      tl.to({}, { duration: 100 }, 0);

      // Keep zoom scale within safe crisp vector range (force3D: false avoids GPU tile clipping)
      tl.fromTo(
        wordEl,
        { scale: 1, opacity: 1 },
        { scale: 10.5, duration: 76, ease: "power2.in", force3D: false },
        0
      );

      // Fade selection dot & bottom hint cleanly as zoom starts
      if (dotEl) {
        tl.to(dotEl, { opacity: 0, scale: 0, duration: 12, ease: "power1.out" }, 0);
      }
      if (hintEl) {
        tl.to(hintEl, { opacity: 0, y: 12, duration: 18, ease: "power1.out" }, 0);
      }

      // Centered `#fafafa` portal bloom expanding directly out of the chosen letter
      if (bloomEl) {
        tl.fromTo(
          bloomEl,
          { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 },
          { xPercent: -50, yPercent: -50, scale: 1, opacity: 1, duration: 40, ease: "power2.inOut" },
          44
        );
      }

      // Final full-bleed `#fafafa` handoff matching Light Zone seamlessly
      if (lightVeil) {
        tl.fromTo(
          lightVeil,
          { opacity: 0 },
          { opacity: 1, duration: 24, ease: "power1.inOut" },
          72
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
            ? "relative h-[185svh] md:h-[210svh] w-full"
            : "relative h-[68svh] w-full"
        }
      >
        <div
          ref={stageRef}
          className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center"
        >
          {/* Interactive Selectable PORTOFOLIO Wordmark (uniform pure white, zero tile clip) */}
          <div
            ref={wordRef}
            role="radiogroup"
            aria-label="Choose a zoom target letter in PORTOFOLIO"
            style={{ transformOrigin: `${originPct}% 50%` }}
            className="relative z-10 inline-flex items-center justify-center px-3 sm:px-6 select-none"
          >
            {letters.map((char, idx) => {
              const isSelected = safeSelectedIdx === idx;
              return (
                <button
                  key={`${char}-${idx}`}
                  ref={(el) => {
                    letterRefs.current[idx] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`Letter ${char} (${idx + 1} of ${letters.length})`}
                  onClick={() => setSelectedIdx(idx)}
                  className="relative inline-flex flex-col items-center font-display font-black uppercase leading-[0.86] tracking-[-0.03em] text-[clamp(3.1rem,13.8vw,13.5rem)] text-white hover:text-[#60a5fa] transition-colors duration-200 focus:outline-none focus-visible:text-[#2c67ed]"
                >
                  <span>{char}</span>
                  {isSelected && (
                    <span
                      ref={dotRef}
                      aria-hidden="true"
                      className="absolute -bottom-4 sm:-bottom-5 left-1/2 -translate-x-1/2 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#2c67ed] shadow-[0_0_16px_rgba(44,103,237,0.95)]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Smooth Expanding Light Portal Centered Directly on the Selected Letter */}
          <div
            ref={portalBloomRef}
            aria-hidden="true"
            style={{
              left: `${stageOriginPct}%`,
              top: "50%",
              opacity: 0,
            }}
            className="pointer-events-none absolute z-20 w-[240vmax] h-[240vmax] rounded-full bg-[#fafafa]"
          />

          {/* Bottom-Left Jump Anchor & Subtle Instruction */}
          <div
            ref={hintRef}
            className="absolute left-6 sm:left-10 bottom-8 sm:bottom-10 z-25 flex items-center gap-3"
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
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-30 bg-[#fafafa]"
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
