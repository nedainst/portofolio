"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

const INTRO_STARS = [
  { x: 10, y: 14, r: 1.3, o: 0.7 },
  { x: 22, y: 24, r: 1.0, o: 0.45 },
  { x: 31, y: 11, r: 1.5, o: 0.8 },
  { x: 44, y: 18, r: 1.0, o: 0.5 },
  { x: 64, y: 13, r: 1.4, o: 0.72 },
  { x: 76, y: 22, r: 1.1, o: 0.55 },
  { x: 88, y: 12, r: 1.6, o: 0.85 },
  { x: 16, y: 76, r: 1.1, o: 0.45 },
  { x: 84, y: 74, r: 1.2, o: 0.5 },
];

function IntroMascot() {
  return (
    <svg
      width="24"
      height="22"
      viewBox="0 0 28 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-6 h-[22px] drop-shadow-[0_4px_10px_rgba(3,7,18,0.45)] shrink-0"
    >
      <circle
        cx="14"
        cy="11"
        r="9.5"
        fill="#FFFFFF"
        stroke="#E4E4E7"
        strokeWidth="1"
      />
      <circle cx="10.8" cy="10.2" r="1.45" fill="#09090B" />
      <circle cx="17.2" cy="10.2" r="1.45" fill="#09090B" />
      <circle cx="11.3" cy="9.7" r="0.45" fill="#FFFFFF" />
      <circle cx="17.7" cy="9.7" r="0.45" fill="#FFFFFF" />
      <ellipse cx="8.4" cy="12.6" rx="1.65" ry="1.05" fill="#F9A8D4" opacity="0.85" />
      <ellipse cx="19.6" cy="12.6" rx="1.65" ry="1.05" fill="#F9A8D4" opacity="0.85" />
      <path
        d="M11.6 13.2C12.3 14.4 15.7 14.4 16.4 13.2"
        stroke="#09090B"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <rect
        x="18.2"
        y="16.4"
        width="5.4"
        height="3.6"
        rx="1.8"
        transform="rotate(-14 18.2 16.4)"
        fill="#FFFFFF"
        stroke="#E4E4E7"
        strokeWidth="0.9"
      />
    </svg>
  );
}

/**
 * Two-Zone Night Sky & Electric Blue Portal Welcome Intro:
 * - Matches the main homepage's exact art direction:
 *   #030712 deep starry twilight sky + subtle topographic contour lines
 *   + glowing pale moon halo + signature electric-blue #2c67ed peeking mascot pill
 *   + bold uppercase character-masked identity reveal
 * - 100% GPU-composited dual-curtain exit (`translate3d` upward lift of #030712 followed
 *   by electric-blue #2c67ed ribbon) unveiling the Mountain & Moon Hero seamlessly at 60/120fps
 * - Instant safe Skip button + Escape key + zero scroll lock leaks
 */
export function CinematicIntroSequence({
  meta,
  portfolioReady,
  onRevealStart,
  onFinish,
}: CinematicIntroSequenceProps) {
  const c = meta.copy ?? DEFAULT_SECTION_COPY.welcome;

  const rootRef = useRef<HTMLDivElement>(null);
  const blueTrailRef = useRef<HTMLDivElement>(null);
  const darkCurtainRef = useRef<HTMLDivElement>(null);
  const moonGlowRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mascotPillRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const greetingRef = useRef<HTMLParagraphElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const footerMetaRef = useRef<HTMLDivElement>(null);

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const exitTlRef = useRef<gsap.core.Timeline | null>(null);
  const readyRef = useRef(portfolioReady);
  const sequenceReadyRef = useRef(false);
  const exitedRef = useRef(false);

  const [waitingForData, setWaitingForData] = useState(false);

  const onRevealStartRef = useRef(onRevealStart);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    readyRef.current = portfolioReady;
  }, [portfolioReady]);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
    onFinishRef.current = onFinish;
  }, [onRevealStart, onFinish]);

  const identityWord = useMemo(() => {
    const owner = (meta.ownerName || "").trim();
    const logo = (meta.logoText || "").trim();
    if (owner) return owner.toUpperCase();
    if (logo) return logo.toUpperCase();
    return "THIEYY";
  }, [meta.ownerName, meta.logoText]);

  const identityChars = useMemo(
    () => Array.from(identityWord),
    [identityWord]
  );

  const roleBadgeText = useMemo(() => {
    const role = (meta.mainRole || "Portfolio").trim();
    return role;
  }, [meta.mainRole]);

  // Pure GPU-composited dual-curtain exit straight into the Mountain & Moon Hero
  const runCinematicExit = useCallback((instantSkip = false) => {
    if (exitedRef.current) return;
    exitedRef.current = true;

    tlRef.current?.kill();
    exitTlRef.current?.kill();

    const blueTrail = blueTrailRef.current;
    const darkCurtain = darkCurtainRef.current;
    const stage = stageRef.current;
    const progressFill = progressFillRef.current;

    if (!darkCurtain || !blueTrail) {
      onRevealStartRef.current();
      onFinishRef.current();
      return;
    }

    if (instantSkip) {
      onRevealStartRef.current();
      exitTlRef.current = gsap.timeline({
        onComplete: () => onFinishRef.current(),
      });
      exitTlRef.current.to([darkCurtain, blueTrail], {
        opacity: 0,
        duration: 0.26,
        ease: "power2.out",
      });
      return;
    }

    const exitTl = gsap.timeline({
      onComplete: () => onFinishRef.current(),
    });
    exitTlRef.current = exitTl;

    if (progressFill) {
      exitTl.to(
        progressFill,
        { scaleX: 1, duration: 0.16, ease: "power2.out", force3D: true },
        0
      );
    }

    if (stage) {
      exitTl.to(
        stage,
        {
          y: -28,
          scale: 1.05,
          opacity: 0,
          duration: 0.3,
          ease: "power2.in",
          force3D: true,
        },
        0.04
      );
    }

    exitTl.call(
      () => {
        onRevealStartRef.current();
      },
      undefined,
      0.16
    );

    // Pure GPU translate3d dual-curtain upward lift (#030712 dark sky -> #2c67ed electric-blue ribbon)
    exitTl.to(
      darkCurtain,
      {
        yPercent: -102,
        duration: 0.68,
        ease: "power4.inOut",
        force3D: true,
      },
      0.12
    );

    exitTl.to(
      blueTrail,
      {
        yPercent: -102,
        duration: 0.7,
        ease: "power4.inOut",
        force3D: true,
      },
      0.2
    );
  }, []);

  // Coordinated opening sequence
  useEffect(() => {
    const root = rootRef.current;
    const darkCurtain = darkCurtainRef.current;
    const blueTrail = blueTrailRef.current;
    if (!root || !darkCurtain || !blueTrail) return;

    const isMobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      const chars = charRefs.current.filter(
        (el): el is HTMLSpanElement => Boolean(el)
      );

      gsap.set([darkCurtain, blueTrail], {
        yPercent: 0,
        opacity: 1,
        force3D: true,
      });

      if (moonGlowRef.current) {
        gsap.set(moonGlowRef.current, { opacity: 0, scale: 0.72, y: 24 });
      }
      if (mascotPillRef.current) {
        gsap.set(mascotPillRef.current, { opacity: 0, y: 16, scale: 0.86 });
      }
      if (chars.length > 0) {
        gsap.set(chars, { yPercent: 112, opacity: 0 });
      }
      if (greetingRef.current) {
        gsap.set(greetingRef.current, { opacity: 0, y: 14 });
      }
      if (progressFillRef.current) {
        gsap.set(progressFillRef.current, { scaleX: 0 });
      }
      if (footerMetaRef.current) {
        gsap.set(footerMetaRef.current, { opacity: 0, y: 10 });
      }

      const tl = gsap.timeline();
      tlRef.current = tl;

      // 1. Soft moon halo rises in the night sky
      if (moonGlowRef.current) {
        tl.to(
          moonGlowRef.current,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            force3D: true,
          },
          0.05
        );
      }

      // 2. Electric-blue peeking mascot pill bounces in
      if (mascotPillRef.current) {
        tl.to(
          mascotPillRef.current,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.45,
            ease: "back.out(1.6)",
            force3D: true,
          },
          0.14
        );
      }

      // 3. Bold uppercase identity letters rise character-by-character
      if (chars.length > 0) {
        tl.to(
          chars,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.58,
            stagger: isMobile ? 0.032 : 0.042,
            ease: "power4.out",
            force3D: true,
          },
          0.26
        );
      }

      // 4. Short welcome line + electric-blue progress bar
      if (greetingRef.current) {
        tl.to(
          greetingRef.current,
          { opacity: 1, y: 0, duration: 0.42, ease: "power2.out", force3D: true },
          0.56
        );
      }
      if (progressFillRef.current) {
        tl.to(
          progressFillRef.current,
          { scaleX: 0.82, duration: 0.9, ease: "power2.inOut", force3D: true },
          0.32
        );
      }
      if (footerMetaRef.current) {
        tl.to(
          footerMetaRef.current,
          { opacity: 1, y: 0, duration: 0.36, ease: "power2.out" },
          0.62
        );
      }

      // Trigger smooth exit into Mountain & Moon Hero (~1.42s)
      tl.call(
        () => {
          sequenceReadyRef.current = true;
          if (readyRef.current) {
            runCinematicExit(false);
          } else {
            setWaitingForData(true);
          }
        },
        undefined,
        isMobile ? 1.28 : 1.44
      );
    }, root);

    const failsafeTimer = window.setTimeout(() => {
      runCinematicExit(false);
    }, 3000);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        runCinematicExit(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(failsafeTimer);
      window.removeEventListener("keydown", onKeyDown);
      tlRef.current?.kill();
      exitTlRef.current?.kill();
      ctx.revert();
    };
  }, [runCinematicExit]);

  useEffect(() => {
    if (portfolioReady && sequenceReadyRef.current && !exitedRef.current) {
      runCinematicExit(false);
    }
  }, [portfolioReady, runCinematicExit]);

  return (
    <div
      id="welcome-intro-curtain"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome Intro"
      data-lenis-prevent
      className="fixed inset-0 z-[90] h-[100svh] w-full pointer-events-auto select-none overflow-hidden"
    >
      {/* Trailing Electric Blue Ribbon Curtain (unveiled cleanly as dark night sky lifts) */}
      <div
        ref={blueTrailRef}
        aria-hidden="true"
        className="absolute inset-0 bg-[#2c67ed] will-change-transform"
      />

      {/* Primary Night-Sky Topographic Curtain (#030712) */}
      <div
        ref={darkCurtainRef}
        className="relative h-full w-full bg-[#030712] text-white flex flex-col justify-between overflow-hidden will-change-transform"
      >
        {/* Night Twilight Gradient matching Hero */}
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 28%, #102a4c 0%, #07152a 48%, #030712 100%)",
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Subtle Topographic Contour Lines matching Homepage */}
        <div
          aria-hidden="true"
          style={{
            backgroundColor: "#ffffff",
            opacity: 0.065,
            WebkitMaskImage: 'url("/topography.svg")',
            maskImage: 'url("/topography.svg")',
            WebkitMaskRepeat: "repeat",
            maskRepeat: "repeat",
            WebkitMaskSize: "560px 560px",
            maskSize: "560px 560px",
            WebkitMaskPosition: "center top",
            maskPosition: "center top",
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Twinkling Night Stars */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          {INTRO_STARS.map((star, idx) => (
            <circle
              key={idx}
              cx={star.x}
              cy={star.y}
              r={star.r * 0.14}
              fill="#E0EEFF"
              opacity={star.o}
            />
          ))}
        </svg>

        {/* Soft Glowing Moon Halo at Top Center */}
        <div
          ref={moonGlowRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-[12%] left-1/2 -translate-x-1/2 will-change-transform"
        >
          <div
            style={{
              background:
                "radial-gradient(circle, rgba(191,219,254,0.28) 0%, rgba(44,103,237,0.14) 44%, transparent 72%)",
            }}
            className="w-56 h-56 sm:w-72 sm:h-72 rounded-full flex items-center justify-center"
          >
            <div
              style={{
                background:
                  "radial-gradient(circle at 38% 35%, #ffffff 0%, #dbeafe 55%, #93c5fd 100%)",
                boxShadow: "0 0 48px rgba(191,219,254,0.45)",
              }}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full opacity-90"
            />
          </div>
        </div>

        {/* TOP BAR: Subtle Brand Label + Glass Skip Pill */}
        <div className="relative z-20 w-full pt-[max(1.25rem,env(safe-area-inset-top))]">
          <div className="page-container flex items-center justify-between gap-4">
            <span className="text-xs font-semibold tracking-wide text-zinc-400">
              {meta.logoText || "MOVETHIEYY"}
            </span>

            {c.showSkip !== false && (
              <button
                type="button"
                onClick={() => runCinematicExit(true)}
                aria-label="Skip welcome intro"
                className="min-h-[40px] px-4 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 backdrop-blur-md text-xs font-semibold text-white/90 hover:text-white active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]"
              >
                Skip Intro
              </button>
            )}
          </div>
        </div>

        {/* CENTER STAGE: Mascot Pill + Oversized Identity + Progress Filament */}
        <div
          ref={stageRef}
          className="relative z-20 page-container my-auto flex flex-col items-center justify-center text-center will-change-transform"
        >
          {/* Peeking Smiling Mascot Pill matching Floating Navbar */}
          <div
            ref={mascotPillRef}
            className="mb-6 inline-flex items-center gap-2.5 pl-2.5 pr-4 py-1.5 rounded-full bg-[#2c67ed] text-white shadow-[0_8px_24px_rgba(44,103,237,0.48)] will-change-transform"
          >
            <IntroMascot />
            <span className="text-xs sm:text-sm font-semibold tracking-tight">
              {roleBadgeText}
            </span>
          </div>

          {/* Masked Character-by-Character Bold Uppercase Wordmark */}
          <div
            ref={wordmarkRef}
            aria-label={identityWord}
            className="font-display font-black uppercase tracking-[-0.03em] leading-[0.9] text-[clamp(3rem,13.5vw,9.5rem)] text-white flex flex-wrap items-center justify-center max-w-full drop-shadow-[0_14px_36px_rgba(3,7,18,0.8)]"
          >
            {identityChars.map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                className="inline-block overflow-hidden py-[0.06em] -my-[0.06em]"
              >
                <span
                  ref={(el) => {
                    charRefs.current[idx] = el;
                  }}
                  className="inline-block will-change-transform"
                >
                  {ch === " " ? "\u00A0" : ch}
                </span>
              </span>
            ))}
          </div>

          <p
            ref={greetingRef}
            className="mt-4 sm:mt-5 text-sm sm:text-base text-zinc-300 max-w-md leading-relaxed"
          >
            {c.greeting?.trim() || "Welcome to my digital portfolio."}
          </p>

          {/* Electric Blue Loading Filament */}
          <div className="mt-7 w-32 sm:w-44 h-[3px] rounded-full bg-white/15 overflow-hidden">
            <div
              ref={progressFillRef}
              className="h-full w-full bg-[#2c67ed] origin-left will-change-transform"
            />
          </div>
        </div>

        {/* BOTTOM BAR: Clean Year & Status */}
        <div
          ref={footerMetaRef}
          className="relative z-20 w-full pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          <div className="page-container flex items-center justify-between gap-4 text-xs text-zinc-400">
            <span>Portofolio · {new Date().getFullYear()}</span>
            <span className="inline-flex items-center gap-2 text-[#60a5fa] font-medium">
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[#2c67ed] animate-pulse"
              />
              <span>{waitingForData ? "Preparing..." : "Entering"}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
