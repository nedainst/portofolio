"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { SectionCopyConfig } from "@/lib/section-copy";
import { DEFAULT_SECTION_COPY } from "@/lib/section-copy";

export interface CinematicIntroMeta {
  logoText: string;
  ownerName: string;
  mainRole: string;
  doodlesVisible: boolean;
  previewImages?: string[];
  copy?: SectionCopyConfig["welcome"];
}

interface CinematicIntroSequenceProps {
  meta: CinematicIntroMeta;
  portfolioReady: boolean;
  onRevealStart: () => void;
  onFinish: () => void;
}

const HELLO_WORDS: ReadonlyArray<{ text: string; holdMs: number }> = [
  { text: "Halo", holdMs: 440 },
  { text: "Hello", holdMs: 145 },
  { text: "Bonjour", holdMs: 135 },
  { text: "こんにちは", holdMs: 135 },
  { text: "안녕하세요", holdMs: 135 },
  { text: "Hola", holdMs: 135 },
  { text: "Welcome", holdMs: 260 },
];

/**
 * Multi-Language Hello Flash + Curved Bottom Curtain Lift Welcome Intro:
 * - Ultra-clean #030712 canvas with a single electric-blue (#2c67ed) dot + crisp greetings
 * - Rhythmic cadence (Halo -> Hello -> Bonjour -> こんにちは -> 안녕하세요 -> Hola -> Welcome)
 * - Smooth GPU-composited upward lift with an organic curved bottom SVG arc revealing the Hero
 * - Instant safe Skip button + Escape key + zero scroll lock leaks
 */
export function CinematicIntroSequence({
  meta,
  portfolioReady,
  onRevealStart,
  onFinish,
}: CinematicIntroSequenceProps) {
  const c = meta.copy ?? DEFAULT_SECTION_COPY.welcome;

  const [wordIdx, setWordIdx] = useState(0);

  const curtainWrapRef = useRef<HTMLDivElement>(null);
  const wordWrapRef = useRef<HTMLDivElement>(null);
  const curvePathRef = useRef<SVGPathElement>(null);

  const exitTlRef = useRef<gsap.core.Timeline | null>(null);
  const timerRef = useRef<number | null>(null);
  const readyRef = useRef(portfolioReady);
  const sequenceDoneRef = useRef(false);
  const exitedRef = useRef(false);

  const onRevealStartRef = useRef(onRevealStart);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    readyRef.current = portfolioReady;
  }, [portfolioReady]);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
    onFinishRef.current = onFinish;
  }, [onRevealStart, onFinish]);

  const runCurvedExit = useCallback((instantSkip = false) => {
    if (exitedRef.current) return;
    exitedRef.current = true;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    exitTlRef.current?.kill();

    const curtainWrap = curtainWrapRef.current;
    const wordWrap = wordWrapRef.current;
    const curvePath = curvePathRef.current;

    if (!curtainWrap) {
      onRevealStartRef.current();
      onFinishRef.current();
      return;
    }

    if (instantSkip) {
      onRevealStartRef.current();
      exitTlRef.current = gsap.timeline({
        onComplete: () => onFinishRef.current(),
      });
      exitTlRef.current.to(curtainWrap, {
        opacity: 0,
        duration: 0.24,
        ease: "power2.out",
      });
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => onFinishRef.current(),
    });
    exitTlRef.current = tl;

    // Word glides gently upward & fades right before the curved curtain lifts
    if (wordWrap) {
      tl.to(
        wordWrap,
        {
          y: -26,
          opacity: 0,
          duration: 0.28,
          ease: "power2.in",
          force3D: true,
        },
        0
      );
    }

    tl.call(
      () => {
        onRevealStartRef.current();
      },
      undefined,
      0.16
    );

    // Pure GPU translate3d upward curtain lift
    tl.to(
      curtainWrap,
      {
        yPercent: -115,
        duration: 0.78,
        ease: "power4.inOut",
        force3D: true,
      },
      0.08
    );

    // Simultaneously flatten the bottom SVG curve as the curtain sweeps off the top edge
    if (curvePath) {
      tl.to(
        curvePath,
        {
          attr: { d: "M0 0 Q720 0 1440 0 L1440 0 L0 0 Z" },
          duration: 0.72,
          ease: "power4.inOut",
        },
        0.12
      );
    }
  }, []);

  // Gentle entrance + rhythmic greeting word cadence
  useEffect(() => {
    const wordWrap = wordWrapRef.current;
    if (wordWrap) {
      gsap.fromTo(
        wordWrap,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.36, ease: "power3.out", force3D: true }
      );
    }

    let step = 0;

    const advance = () => {
      if (exitedRef.current) return;
      if (step < HELLO_WORDS.length - 1) {
        step += 1;
        setWordIdx(step);
        timerRef.current = window.setTimeout(advance, HELLO_WORDS[step].holdMs);
      } else {
        sequenceDoneRef.current = true;
        if (readyRef.current) {
          runCurvedExit(false);
        }
      }
    };

    timerRef.current = window.setTimeout(advance, HELLO_WORDS[0].holdMs);

    // Hard failsafe so intro never lingers
    const failsafe = window.setTimeout(() => {
      runCurvedExit(false);
    }, 3000);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        runCurvedExit(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      window.clearTimeout(failsafe);
      window.removeEventListener("keydown", onKeyDown);
      exitTlRef.current?.kill();
    };
  }, [runCurvedExit]);

  useEffect(() => {
    if (portfolioReady && sequenceDoneRef.current && !exitedRef.current) {
      runCurvedExit(false);
    }
  }, [portfolioReady, runCurvedExit]);

  const currentGreeting = HELLO_WORDS[wordIdx]?.text ?? "Halo";

  return (
    <div
      id="welcome-intro-curtain"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome Intro"
      data-lenis-prevent
      className="fixed inset-0 z-[90] pointer-events-auto select-none overflow-hidden"
    >
      {/* GPU-Lifting Dark Curtain with Organic Curved Bottom SVG Edge */}
      <div
        ref={curtainWrapRef}
        className="relative w-full h-[100svh] bg-[#030712] text-white flex items-center justify-center will-change-transform"
      >
        {/* Minimal Skip Button (top-right, completely unobtrusive) */}
        {c.showSkip !== false && (
          <button
            type="button"
            onClick={() => runCurvedExit(true)}
            aria-label="Skip welcome intro"
            className="absolute top-[max(1.25rem,env(safe-area-inset-top))] right-5 sm:right-8 z-20 min-h-[40px] px-3 text-xs font-medium text-zinc-500 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed] rounded-full"
          >
            Skip
          </button>
        )}

        {/* Centerpiece: Single Electric Blue Dot + Multi-Language Greeting */}
        <div
          ref={wordWrapRef}
          className="relative z-10 inline-flex items-center gap-3.5 sm:gap-4 px-6 will-change-transform"
        >
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#2c67ed] shadow-[0_0_18px_rgba(44,103,237,0.85)] shrink-0"
          />
          <span className="font-display font-semibold tracking-[-0.03em] leading-none text-[clamp(2.25rem,6.5vw,4.5rem)] text-white">
            {currentGreeting}
          </span>
        </div>

        {/* Organic Curved Bottom Arc attached to Curtain Base */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-0 right-0 top-full w-full h-[14vh] sm:h-[18vh] -mt-px"
        >
          <path
            ref={curvePathRef}
            d="M0 0 Q720 180 1440 0 L1440 0 L0 0 Z"
            fill="#030712"
          />
        </svg>
      </div>
    </div>
  );
}
