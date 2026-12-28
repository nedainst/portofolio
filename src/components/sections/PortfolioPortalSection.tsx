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

export interface PortfolioPortalSectionProps {
  id?: string;
  word?: string;
  direction?: "dark-to-light" | "light-to-dark";
  defaultLetterIndex?: number;
  jumpToId?: string;
  ariaLabel?: string;
}

/**
 * Return a guaranteed SOLID-STROKE point [xRatio, yRatio] inside any uppercase Geist Black glyph
 * so zooming straight into that point fills 100% of the viewport purely with the letter's solid color
 * (never zooming into the empty hole of 'O', 'P', 'R', 'A', etc.).
 */
function getSolidStrokePoint(char: string): [number, number] {
  switch (char.toUpperCase()) {
    case "O":
    case "C":
    case "G":
    case "Q":
    case "U":
      return [0.19, 0.5]; // thick left curved wall
    case "P":
    case "R":
    case "F":
    case "E":
    case "B":
    case "D":
    case "H":
    case "K":
    case "L":
    case "M":
      return [0.24, 0.5]; // thick left vertical stem
    case "T":
    case "I":
    case "Y":
      return [0.5, 0.5]; // thick central vertical stem
    case "S":
    case "N":
    case "Z":
    case "X":
      return [0.5, 0.5]; // thick central spine/cross
    case "A":
      return [0.5, 0.66]; // solid horizontal crossbar
    case "V":
    case "W":
      return [0.5, 0.78]; // solid lower vertex
    default:
      return [0.26, 0.5];
  }
}

/**
 * Pure Letter-Stroke Zoom Portal (`PORTOFOLIO` Dark->Light & `PERSONAL` Light->Dark):
 * - Zero fade veil, zero circle overlays: the solid stroke of the chosen letter itself
 *   expands cleanly to fill 100% of the viewport (#fafafa or #030712)
 * - Uses native vector rendering (force3D: false, zero will-change-transform, zero drop-shadow
 *   filters on the scaled text) so Chrome renders crisp glyphs without GPU tile clipping
 * - 100% symmetrical & glitch-free on reverse scroll
 */
export function PortfolioPortalSection({
  id = "portfolio-portal",
  word = "PORTOFOLIO",
  direction = "dark-to-light",
  defaultLetterIndex = 3,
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
    return chars.length > 0
      ? chars
      : ["P", "O", "R", "T", "O", "F", "O", "L", "I", "O"];
  }, [word]);

  const [selectedIdx, setSelectedIdx] = useState<number>(defaultLetterIndex);
  const safeSelectedIdx = Math.min(selectedIdx, Math.max(0, letters.length - 1));
  const [origin, setOrigin] = useState<{ x: number; y: number }>({
    x: 36,
    y: 50,
  });
  const [stageOriginPct, setStageOriginPct] = useState<number>(36);

  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const topMetaRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const { gsapEnabled, reducedMotion, scrollTo } = useAnimationConfig();
  const shouldZoom = gsapEnabled && !reducedMotion;

  const isLightToDark = direction === "light-to-dark";
  const zoneLabel = isLightToDark
    ? "NEXT CHAPTER / PERSONAL LOUNGE"
    : "NEXT CHAPTER / SELECTED WORKS";

  // Measure the exact solid-stroke anchor of the selected letter (scale-invariant via offset metrics)
  useEffect(() => {
    let rafId = 0;

    const measureOrigin = () => {
      const wordEl = wordRef.current;
      const stageEl = stageRef.current;
      const letterEl = letterRefs.current[safeSelectedIdx];
      if (!wordEl || !letterEl) return;

      const totalWidth = wordEl.offsetWidth;
      if (totalWidth <= 0) return;

      const selectedChar = letters[safeSelectedIdx] || "T";
      const [strokeXRatio, strokeYRatio] = getSolidStrokePoint(selectedChar);

      const targetXInWord =
        letterEl.offsetLeft + letterEl.offsetWidth * strokeXRatio;
      const originX = Number(((targetXInWord / totalWidth) * 100).toFixed(3));
      const originY = Number((strokeYRatio * 100).toFixed(2));
      setOrigin({ x: originX, y: originY });

      if (stageEl && stageEl.offsetWidth > 0) {
        const visualCenterInWord = letterEl.offsetLeft + letterEl.offsetWidth / 2;
        const stagePct = Number(
          (((wordEl.offsetLeft + visualCenterInWord) / stageEl.offsetWidth) *
            100).toFixed(2)
        );
        setStageOriginPct(stagePct);
      }
    };

    const scheduleMeasure = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measureOrigin);
    };

    scheduleMeasure();
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", scheduleMeasure);
    };
  }, [safeSelectedIdx, letters]);

  // Pure reversible letter-stroke zoom timeline (zero fade overlay, zero overlapping tweens)
  useEffect(() => {
    const runway = runwayRef.current;
    const stageEl = stageRef.current;
    const wordEl = wordRef.current;
    const indicatorEl = indicatorRef.current;
    const topMetaEl = topMetaRef.current;
    const hintEl = hintRef.current;
    const progressEl = progressBarRef.current;
    if (!shouldZoom || !runway || !stageEl || !wordEl) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: runway,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      // Normalize timeline to 100 units
      tl.to({}, { duration: 100 }, 0);

      // Subtle progress bar at bottom-right
      if (progressEl) {
        tl.fromTo(
          progressEl,
          { scaleX: 0 },
          { scaleX: 1, duration: 92, ease: "none", force3D: true },
          0
        );
      }

      // Gently dim non-selected letters while keeping chosen letter at full crispness
      tl.fromTo(
        stageEl,
        { "--portal-dim": 1 },
        { "--portal-dim": 0.16, duration: 24, ease: "power1.inOut" },
        0
      );

      // Dismiss UI chrome early so only the pure zooming letter remains
      if (indicatorEl) {
        tl.fromTo(
          indicatorEl,
          { opacity: 1, scaleY: 1 },
          { opacity: 0, scaleY: 0, duration: 12, ease: "power1.out" },
          0
        );
      }
      if (topMetaEl) {
        tl.fromTo(
          topMetaEl,
          { opacity: 1, y: 0 },
          { opacity: 0, y: -16, duration: 15, ease: "power1.out" },
          0
        );
      }
      if (hintEl) {
        tl.fromTo(
          hintEl,
          { opacity: 1, y: 0 },
          { opacity: 0, y: 16, duration: 15, ease: "power1.out" },
          0
        );
      }

      // Pure vector zoom into the chosen letter's solid stroke until it fills 100% of the viewport
      // (force3D: false + zero will-change/filter prevents Chrome GPU tile clipping)
      tl.fromTo(
        wordEl,
        { scale: 1 },
        { scale: 95, duration: 98, ease: "power3.in", force3D: false },
        0
      );
    }, runway);

    return () => ctx.revert();
  }, [shouldZoom]);

  return (
    <section id={id} aria-label={ariaLabel} className="relative z-10 w-full">
      <div
        ref={runwayRef}
        className={
          shouldZoom
            ? "relative h-[145svh] sm:h-[175svh] md:h-[225svh] w-full"
            : "relative h-[68svh] w-full"
        }
      >
        <div
          ref={stageRef}
          className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center"
        >
          {/* Minimalist Top Editorial Chapter Cue */}
          <div
            ref={topMetaRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-24 sm:top-28 inset-x-0 z-10 flex justify-center px-6"
          >
            <div className="inline-flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2c67ed]" />
              <span
                className={cn(
                  "font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em]",
                  isLightToDark ? "text-zinc-500" : "text-zinc-400"
                )}
              >
                {zoneLabel}
              </span>
            </div>
          </div>

          {/* Pure Vector Selectable Giant Wordmark (exact destination color: #fafafa or #030712) */}
          <div
            ref={wordRef}
            role="radiogroup"
            aria-label={`Choose a zoom target letter in ${letters.join("")}`}
            style={{ transformOrigin: `${origin.x}% ${origin.y}%` }}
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
                  style={{
                    opacity: isSelected ? 1 : "var(--portal-dim, 1)",
                  }}
                  className={cn(
                    "relative inline-flex flex-col items-center font-display font-black uppercase leading-[0.86] tracking-[-0.03em] text-[clamp(3.1rem,13.8vw,13.5rem)] focus:outline-none",
                    isLightToDark ? "text-[#030712]" : "text-[#fafafa]"
                  )}
                >
                  <span>{char}</span>
                </button>
              );
            })}
          </div>

          {/* Smooth Gliding Target Indicator Below Chosen Letter */}
          <div
            ref={indicatorRef}
            aria-hidden="true"
            style={{ left: `${stageOriginPct}%` }}
            className="pointer-events-none absolute top-[calc(50%+clamp(2.4rem,9vw,8.2rem))] -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 transition-[left] duration-300 ease-out"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#2c67ed] shadow-[0_0_18px_rgba(44,103,237,0.95)]" />
            <span className="w-px h-7 bg-gradient-to-b from-[#2c67ed] to-transparent" />
          </div>

          {/* Bottom Controls: Jump Anchor + Thin Progress Hairline */}
          <div
            ref={hintRef}
            className="absolute inset-x-5 sm:inset-x-10 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] sm:bottom-10 z-[25] flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => scrollTo(jumpToId)}
                aria-label={`Jump to ${ariaLabel}`}
                className={cn(
                  "w-11 h-11 rounded-full border flex items-center justify-center active:scale-95 transition-all",
                  isLightToDark
                    ? "border-zinc-900/20 bg-zinc-900/[0.05] hover:bg-[#2c67ed] hover:border-[#2c67ed] text-zinc-900 hover:text-white"
                    : "border-white/20 bg-white/[0.06] hover:bg-[#2c67ed] hover:border-[#2c67ed] text-white"
                )}
              >
                <ArrowDownRight className="w-5 h-5" aria-hidden="true" />
              </button>
              <span
                className={cn(
                  "text-xs",
                  isLightToDark ? "text-zinc-500" : "text-zinc-400"
                )}
              >
                <span className="sm:hidden">Tap letter · scroll</span>
                <span className="hidden sm:inline">
                  Click any letter &amp; scroll to enter
                </span>
              </span>
            </div>

            {shouldZoom && (
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "font-mono text-[10px] uppercase tracking-[0.2em]",
                    isLightToDark ? "text-zinc-500" : "text-zinc-400"
                  )}
                >
                  Scroll
                </span>
                <div
                  className={cn(
                    "w-20 sm:w-28 h-[2px] rounded-full overflow-hidden",
                    isLightToDark ? "bg-zinc-900/15" : "bg-white/15"
                  )}
                >
                  <div
                    ref={progressBarRef}
                    style={{ transform: "scaleX(0)" }}
                    className="w-full h-full origin-left bg-[#2c67ed] will-change-transform"
                  />
                </div>
              </div>
            )}
          </div>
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
