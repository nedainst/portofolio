"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface PortfolioPortalSectionProps {
  id?: string;
  word?: string;
  direction?: "dark-to-light" | "light-to-dark";
  defaultLetterIndex?: number;
  jumpToId?: string;
  ariaLabel?: string;
}

/**
 * Reusable Scroll-Driven Letter-Zoom Portal (`PORTOFOLIO` Dark->Light & `PERSONAL` Light->Dark):
 * - Edge-to-edge ultra-bold selectable wordmark (every letter is a clickable zoom target)
 * - Uses scale-invariant offset metrics + capped vector-crisp scale (`force3D: false`)
 *   paired with an expanding destination-color portal bloom centered on the chosen letter,
 *   eliminating GPU texture-tile clipping completely
 * - 100% reversible on scroll up, native CSS sticky (zero GSAP pin jitter)
 */
export function PortfolioPortalSection({
  id = "portfolio-portal",
  word = "PORTOFOLIO",
  direction = "dark-to-light",
  defaultLetterIndex = 2,
  jumpToId = "#portfolio-content",
  ariaLabel = "Portfolio Portal",
}: PortfolioPortalSectionProps) {
  const letters = React.useMemo(() => {
    const clean = (word || "PORTOFOLIO")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "")
      .slice(0, 14);
    const chars = Array.from(clean || "PORTOFOLIO");
    return chars.length > 0 ? chars : ["P", "O", "R", "T", "O", "F", "O", "L", "I", "O"];
  }, [word]);

  const [selectedIdx, setSelectedIdx] = useState<number>(defaultLetterIndex);
  const safeSelectedIdx = Math.min(selectedIdx, Math.max(0, letters.length - 1));
  const [originPct, setOriginPct] = useState<number>(30);
  const [stageOriginPct, setStageOriginPct] = useState<number>(35);

  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dotRef = useRef<HTMLSpanElement>(null);
  const portalBloomRef = useRef<HTMLDivElement>(null);
  const targetVeilRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const { gsapEnabled, reducedMotion, scrollTo } = useAnimationConfig();
  const shouldZoom = gsapEnabled && !reducedMotion;

  const isLightToDark = direction === "light-to-dark";
  const destinationBg = isLightToDark ? "#030712" : "#fafafa";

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

  // Glitch-free scrubbed letter-zoom + centered destination-portal handoff
  useEffect(() => {
    const runway = runwayRef.current;
    const wordEl = wordRef.current;
    const bloomEl = portalBloomRef.current;
    const targetVeil = targetVeilRef.current;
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
          scrub: 0.15,
          invalidateOnRefresh: true,
        },
      });

      tl.to({}, { duration: 100 }, 0);

      // Safe crisp vector zoom (force3D: false avoids Chrome GPU tile clipping)
      tl.fromTo(
        wordEl,
        { scale: 1, opacity: 1 },
        { scale: 10.5, duration: 76, ease: "power2.in", force3D: false },
        0
      );

      if (dotEl) {
        tl.to(dotEl, { opacity: 0, scale: 0, duration: 12, ease: "power1.out" }, 0);
      }
      if (hintEl) {
        tl.to(hintEl, { opacity: 0, y: 12, duration: 18, ease: "power1.out" }, 0);
      }

      if (bloomEl) {
        tl.fromTo(
          bloomEl,
          { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 },
          {
            xPercent: -50,
            yPercent: -50,
            scale: 1,
            opacity: 1,
            duration: 40,
            ease: "power2.inOut",
          },
          44
        );
      }

      if (targetVeil) {
        tl.fromTo(
          targetVeil,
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
      id={id}
      aria-label={ariaLabel}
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
          {/* Interactive Selectable Giant Wordmark */}
          <div
            ref={wordRef}
            role="radiogroup"
            aria-label={`Choose a zoom target letter in ${letters.join("")}`}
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
                  className={cn(
                    "relative inline-flex flex-col items-center font-display font-black uppercase leading-[0.86] tracking-[-0.03em] text-[clamp(3.1rem,13.8vw,13.5rem)] transition-colors duration-200 focus:outline-none focus-visible:text-[#2c67ed]",
                    isLightToDark
                      ? "text-[#09090b] hover:text-[#2c67ed]"
                      : "text-white hover:text-[#60a5fa]"
                  )}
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

          {/* Smooth Expanding Destination Portal Centered Directly on Selected Letter */}
          <div
            ref={portalBloomRef}
            aria-hidden="true"
            style={{
              left: `${stageOriginPct}%`,
              top: "50%",
              opacity: 0,
              backgroundColor: destinationBg,
            }}
            className="pointer-events-none absolute z-20 w-[240vmax] h-[240vmax] rounded-full"
          />

          {/* Bottom-Left Jump Anchor & Subtle Instruction */}
          <div
            ref={hintRef}
            className="absolute left-6 sm:left-10 bottom-8 sm:bottom-10 z-25 flex items-center gap-3"
          >
            <button
              type="button"
              onClick={() => scrollTo(jumpToId)}
              aria-label={`Jump to ${ariaLabel}`}
              className={cn(
                "w-11 h-11 rounded-full border flex items-center justify-center transition-colors",
                isLightToDark
                  ? "border-zinc-900/20 bg-zinc-900/[0.05] hover:bg-[#2c67ed] hover:border-[#2c67ed] text-zinc-900 hover:text-white"
                  : "border-white/20 bg-white/[0.06] hover:bg-[#2c67ed] hover:border-[#2c67ed] text-white"
              )}
            >
              <ArrowDownRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <span
              className={cn(
                "hidden sm:inline text-xs",
                isLightToDark ? "text-zinc-500" : "text-zinc-400"
              )}
            >
              Click any letter &amp; scroll to enter
            </span>
          </div>

          {/* Seamless Final Destination Veil */}
          <div
            ref={targetVeilRef}
            aria-hidden="true"
            style={{ opacity: 0, backgroundColor: destinationBg }}
            className="pointer-events-none absolute inset-0 z-30"
          />
        </div>
      </div>

      {!shouldZoom && (
        <div
          aria-hidden="true"
          style={{
            background: isLightToDark
              ? "linear-gradient(to bottom, #fafafa, #030712)"
              : "linear-gradient(to bottom, #030712, #fafafa)",
          }}
          className="h-24 w-full"
        />
      )}
    </section>
  );
}
