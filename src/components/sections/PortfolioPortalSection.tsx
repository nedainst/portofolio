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
 * Cinematic Scroll-Driven Letter-Zoom Portal (`PORTOFOLIO` Dark->Light & `PERSONAL` Light->Dark):
 * - Entry kinetic reveal as the portal scrolls into view
 * - Every letter is a selectable zoom doorway with a gliding #2c67ed precision indicator
 * - 3-stage reversible dive sequence synced with Lenis (`scrub: 0.15`):
 *   1. Focus lock: surrounding letters dim via CSS var while chosen letter glows
 *   2. Vector dive (`force3D: false`, capped crisp scale -> zero Chrome GPU tile clipping)
 *      paired with a dual-layer #2c67ed shockwave ring + destination portal bloom
 *   3. Seamless destination veil handoff into #fafafa (Light Zone) or #030712 (Personal Zone)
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
    return chars.length > 0
      ? chars
      : ["P", "O", "R", "T", "O", "F", "O", "L", "I", "O"];
  }, [word]);

  const [selectedIdx, setSelectedIdx] = useState<number>(defaultLetterIndex);
  const safeSelectedIdx = Math.min(selectedIdx, Math.max(0, letters.length - 1));
  const [originPct, setOriginPct] = useState<number>(30);
  const [stageOriginPct, setStageOriginPct] = useState<number>(35);

  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const entryWrapRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const topMetaRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const shockwaveRingRef = useRef<HTMLDivElement>(null);
  const portalBloomRef = useRef<HTMLDivElement>(null);
  const targetVeilRef = useRef<HTMLDivElement>(null);

  const { gsapEnabled, reducedMotion, scrollTo } = useAnimationConfig();
  const shouldZoom = gsapEnabled && !reducedMotion;

  const isLightToDark = direction === "light-to-dark";
  const destinationBg = isLightToDark ? "#030712" : "#fafafa";
  const zoneLabel = isLightToDark
    ? "NEXT CHAPTER / PERSONAL LOUNGE"
    : "NEXT CHAPTER / SELECTED WORKS";

  // Scale-invariant center measurement using layout offsetLeft / offsetWidth
  useEffect(() => {
    let rafId = 0;

    const measureOrigin = () => {
      const wordEl = wordRef.current;
      const stageEl = stageRef.current;
      const letterEl = letterRefs.current[safeSelectedIdx];
      if (!wordEl || !letterEl) return;

      const totalWidth = wordEl.offsetWidth;
      if (totalWidth <= 0) return;

      const letterCenterInWord = letterEl.offsetLeft + letterEl.offsetWidth / 2;
      const pct = Number(((letterCenterInWord / totalWidth) * 100).toFixed(2));
      setOriginPct(pct);

      if (stageEl && stageEl.offsetWidth > 0) {
        const stagePct = Number(
          (((wordEl.offsetLeft + letterCenterInWord) / stageEl.offsetWidth) *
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
  }, [safeSelectedIdx, letters.length]);

  // Pre-sticky entry anticipation + 3-stage scrubbed portal dive-through
  useEffect(() => {
    const runway = runwayRef.current;
    const stageEl = stageRef.current;
    const entryWrap = entryWrapRef.current;
    const wordEl = wordRef.current;
    const spotlightEl = spotlightRef.current;
    const indicatorEl = indicatorRef.current;
    const topMetaEl = topMetaRef.current;
    const hintEl = hintRef.current;
    const progressEl = progressBarRef.current;
    const ringEl = shockwaveRingRef.current;
    const bloomEl = portalBloomRef.current;
    const targetVeil = targetVeilRef.current;
    if (!shouldZoom || !runway || !stageEl || !wordEl) return;

    const ctx = gsap.context(() => {
      // 1. Subtle kinetic approach finishing cleanly BEFORE sticky lock (zero dual-trigger overlap on scroll up)
      if (entryWrap) {
        gsap.fromTo(
          entryWrap,
          { yPercent: 10, scale: 0.92, opacity: 0.55 },
          {
            yPercent: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: runway,
              start: "top 92%",
              end: "top 20%",
              scrub: 0.15,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 2. Main 3-stage sticky dive-through timeline (0 -> 100 normalized units)
      // Strict rule: NEVER overlap two tweens on the same property of the same element (guarantees 100% glitch-free reverse scroll)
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

      // Anchor timeline duration to 100 units
      tl.to({}, { duration: 100 }, 0);

      // Continuous thin progress bar at bottom-right
      if (progressEl) {
        tl.fromTo(
          progressEl,
          { scaleX: 0 },
          { scaleX: 1, duration: 86, ease: "none", force3D: true },
          0
        );
      }

      // Stage 1 (0 -> 30): Dim surrounding letters so chosen doorway stands out
      tl.fromTo(
        stageEl,
        { "--portal-dim": 1 },
        { "--portal-dim": 0.18, duration: 30, ease: "power1.inOut" },
        0
      );

      // Spotlight behind selected letter (strictly non-overlapping opacity segments)
      if (spotlightEl) {
        tl.fromTo(
          spotlightEl,
          { xPercent: -50, yPercent: -50, scale: 0.65 },
          {
            xPercent: -50,
            yPercent: -50,
            scale: 1.5,
            duration: 56,
            ease: "power2.out",
            force3D: true,
          },
          0
        );
        tl.fromTo(
          spotlightEl,
          { opacity: 0.35 },
          { opacity: 0.85, duration: 32, ease: "power1.out" },
          0
        );
        tl.fromTo(
          spotlightEl,
          { opacity: 0.85 },
          { opacity: 0, duration: 20, ease: "power1.in", immediateRender: false },
          36
        );
      }

      // Dismiss top metadata, sliding dot & bottom controls gracefully
      if (indicatorEl) {
        tl.fromTo(
          indicatorEl,
          { opacity: 1, scaleY: 1 },
          { opacity: 0, scaleY: 0, duration: 14, ease: "power1.out" },
          0
        );
      }
      if (topMetaEl) {
        tl.fromTo(
          topMetaEl,
          { opacity: 1, y: 0 },
          { opacity: 0, y: -16, duration: 18, ease: "power1.out" },
          0
        );
      }
      if (hintEl) {
        tl.fromTo(
          hintEl,
          { opacity: 1, y: 0 },
          { opacity: 0, y: 16, duration: 18, ease: "power1.out" },
          0
        );
      }

      // Stage 2: Separate scale & opacity tweens on wordEl (zero property collision on reverse scroll)
      // (force3D: false avoids Chrome GPU tile clipping at high scale)
      tl.fromTo(
        wordEl,
        { scale: 1 },
        { scale: 10.5, duration: 72, ease: "power2.in", force3D: false },
        4
      );
      tl.fromTo(
        wordEl,
        { opacity: 1 },
        { opacity: 0, duration: 22, ease: "power1.in" },
        52
      );

      // Electric-blue energy shockwave leading the destination aperture (compact GPU texture scaled cleanly)
      if (ringEl) {
        tl.fromTo(
          ringEl,
          { xPercent: -50, yPercent: -50, scale: 0, opacity: 1 },
          {
            xPercent: -50,
            yPercent: -50,
            scale: 9.8,
            opacity: 1,
            duration: 44,
            ease: "power2.inOut",
            force3D: true,
          },
          36
        );
      }

      // Destination zone core expanding seamlessly right inside the blue shockwave
      if (bloomEl) {
        tl.fromTo(
          bloomEl,
          { xPercent: -50, yPercent: -50, scale: 0, opacity: 1 },
          {
            xPercent: -50,
            yPercent: -50,
            scale: 9.4,
            opacity: 1,
            duration: 44,
            ease: "power2.inOut",
            force3D: true,
          },
          42
        );
      }

      // Stage 3 (76 -> 96): Final lock onto destination canvas (#fafafa or #030712)
      if (targetVeil) {
        tl.fromTo(
          targetVeil,
          { opacity: 0 },
          { opacity: 1, duration: 20, ease: "power1.inOut" },
          76
        );
      }
    }, runway);

    return () => ctx.revert();
  }, [shouldZoom]);

  return (
    <section id={id} aria-label={ariaLabel} className="relative z-10 w-full">
      <div
        ref={runwayRef}
        className={
          shouldZoom
            ? "relative h-[205svh] md:h-[235svh] w-full"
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

          {/* Soft Atmospheric Spotlight Centered Behind Selected Letter */}
          <div
            ref={spotlightRef}
            aria-hidden="true"
            style={{
              left: `${stageOriginPct}%`,
              top: "50%",
              background: isLightToDark
                ? "radial-gradient(circle, rgba(44,103,237,0.22) 0%, rgba(9,9,11,0.08) 42%, transparent 72%)"
                : "radial-gradient(circle, rgba(44,103,237,0.32) 0%, rgba(147,197,253,0.12) 42%, transparent 72%)",
            }}
            className="pointer-events-none absolute z-[2] w-[42vmax] h-[42vmax] rounded-full transition-[left] duration-300 ease-out will-change-transform"
          />

          {/* Pre-sticky Kinetic Approach Wrapper (isolated from wordRef scale) */}
          <div
            ref={entryWrapRef}
            className="relative z-10 flex flex-col items-center justify-center will-change-transform"
          >
            {/* Interactive Selectable Giant Wordmark */}
            <div
              ref={wordRef}
              role="radiogroup"
              aria-label={`Choose a zoom target letter in ${letters.join("")}`}
              style={{ transformOrigin: `${originPct}% 50%` }}
              className="relative inline-flex items-center justify-center px-3 sm:px-6 select-none"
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
                      "relative inline-flex flex-col items-center font-display font-black uppercase leading-[0.86] tracking-[-0.03em] text-[clamp(3.1rem,13.8vw,13.5rem)] transition-colors duration-200 focus:outline-none focus-visible:text-[#2c67ed]",
                      isLightToDark
                        ? isSelected
                          ? "text-[#09090b] drop-shadow-[0_12px_36px_rgba(44,103,237,0.24)]"
                          : "text-[#09090b] hover:text-[#2c67ed]"
                        : isSelected
                          ? "text-white drop-shadow-[0_12px_40px_rgba(44,103,237,0.45)]"
                          : "text-white hover:text-[#60a5fa]"
                    )}
                  >
                    <span>{char}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Smooth Gliding Target Indicator Below Chosen Letter (Always Mounted for GSAP) */}
          <div
            ref={indicatorRef}
            aria-hidden="true"
            style={{ left: `${stageOriginPct}%` }}
            className="pointer-events-none absolute top-[calc(50%+clamp(2.4rem,9vw,8.2rem))] -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 transition-[left] duration-300 ease-out"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#2c67ed] shadow-[0_0_18px_rgba(44,103,237,0.95)]" />
            <span className="w-px h-7 bg-gradient-to-b from-[#2c67ed] to-transparent" />
          </div>

          {/* Layer A: Leading Electric-Blue Aperture Shockwave Ring (lightweight 28vmax texture -> zero VRAM eviction) */}
          <div
            ref={shockwaveRingRef}
            aria-hidden="true"
            style={{
              left: `${stageOriginPct}%`,
              top: "50%",
              opacity: 0,
              background:
                "radial-gradient(circle, #2c67ed 0%, #2c67ed 92%, rgba(44,103,237,0.35) 100%)",
            }}
            className="pointer-events-none absolute z-[19] w-[28vmax] h-[28vmax] rounded-full will-change-transform"
          />

          {/* Layer B: Smooth Expanding Destination Portal Core Centered on Chosen Letter */}
          <div
            ref={portalBloomRef}
            aria-hidden="true"
            style={{
              left: `${stageOriginPct}%`,
              top: "50%",
              opacity: 0,
              backgroundColor: destinationBg,
            }}
            className="pointer-events-none absolute z-20 w-[28vmax] h-[28vmax] rounded-full will-change-transform"
          />

          {/* Bottom Controls: Jump Anchor + Thin Progress Hairline */}
          <div
            ref={hintRef}
            className="absolute inset-x-6 sm:inset-x-10 bottom-8 sm:bottom-10 z-[25] flex items-center justify-between gap-4"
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
                  "hidden sm:inline text-xs",
                  isLightToDark ? "text-zinc-500" : "text-zinc-400"
                )}
              >
                Click any letter &amp; scroll to enter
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
