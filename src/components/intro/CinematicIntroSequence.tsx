"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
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

/**
 * Cinematic Digital Identity Opening Sequence (4 Connected Scenes)
 * - Scene 01 (Black/Paper Screen): subtle metadata fade + blur-to-sharp + framing hairlines
 * - Scene 02 (Identity Reveal): character-by-character masked reveal + letter-spacing tighten
 * - Scene 03 (Visual Composition): floating real portfolio fragments + architectural coordinates
 * - Scene 04 (Seamless Transition): fullscreen clip-path reveal directly into Hero
 *
 * Compatible with Light & Dark themes (.cinema-archive tokens), dedicated Mobile layout,
 * instant safe Skip Intro (button + Escape), zero fake percentage counters, zero memory leaks.
 */
export function CinematicIntroSequence({
  meta,
  portfolioReady,
  onRevealStart,
  onFinish,
}: CinematicIntroSequenceProps) {
  const c = meta.copy ?? DEFAULT_SECTION_COPY.welcome;

  const rootRef = useRef<HTMLDivElement>(null);
  const shutterRef = useRef<HTMLDivElement>(null);
  const topLineRef = useRef<HTMLDivElement>(null);
  const bottomLineRef = useRef<HTMLDivElement>(null);
  const scene1Ref = useRef<HTMLDivElement>(null);
  const identityWrapRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const fragARef = useRef<HTMLDivElement>(null);
  const fragBRef = useRef<HTMLDivElement>(null);
  const fragMobileRef = useRef<HTMLDivElement>(null);
  const coordRef = useRef<HTMLDivElement>(null);

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const exitTlRef = useRef<gsap.core.Timeline | null>(null);
  const readyRef = useRef(portfolioReady);
  const sequenceReadyToExitRef = useRef(false);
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

  // Resolve primary identity wordmark (prioritizes THIEYY / MOVETHIEYY personal identity)
  const identityWord = useMemo(() => {
    const owner = (meta.ownerName || "").trim();
    const logo = (meta.logoText || "").trim();
    const headline = (c.headline || "").trim();
    if (owner) return owner.toUpperCase();
    if (logo) return logo.toUpperCase();
    if (headline && headline.toUpperCase() !== "WELCOME") {
      return headline.toUpperCase();
    }
    return "THIEYY";
  }, [meta.ownerName, meta.logoText, c.headline]);

  const identityChars = useMemo(
    () => Array.from(identityWord),
    [identityWord]
  );

  const brandSignature = useMemo(() => {
    const logo = (meta.logoText || "").trim().toUpperCase();
    return logo || "MOVETHIEYY";
  }, [meta.logoText]);

  const roleLine = useMemo(() => {
    const role = (meta.mainRole || "CREATIVE DEVELOPER").trim().toUpperCase();
    return `${role} / ${identityWord}`;
  }, [meta.mainRole, identityWord]);

  const fragments = useMemo(() => {
    return (meta.previewImages || []).filter(Boolean).slice(0, 2);
  }, [meta.previewImages]);

  // Scene 04: Fullscreen cinematic clip-path transition into homepage
  const runCinematicExit = useCallback((instantSkip = false) => {
    if (exitedRef.current) return;
    exitedRef.current = true;

    tlRef.current?.kill();
    exitTlRef.current?.kill();

    const shutter = shutterRef.current;
    const identityWrap = identityWrapRef.current;
    const fragA = fragARef.current;
    const fragB = fragBRef.current;
    const fragMob = fragMobileRef.current;

    if (!shutter) {
      onRevealStartRef.current();
      onFinishRef.current();
      return;
    }

    if (instantSkip) {
      onRevealStartRef.current();
      exitTlRef.current = gsap.timeline({
        onComplete: () => onFinishRef.current(),
      });
      exitTlRef.current.to(shutter, {
        opacity: 0,
        duration: 0.24,
        ease: "power2.out",
      });
      return;
    }

    const exitTl = gsap.timeline({
      onComplete: () => onFinishRef.current(),
    });
    exitTlRef.current = exitTl;

    // Gentle forward scale on identity so Hero emerges seamlessly beneath
    if (identityWrap) {
      exitTl.to(
        identityWrap,
        {
          scale: 1.06,
          opacity: 0,
          y: -18,
          duration: 0.45,
          ease: "power3.in",
        },
        0
      );
    }

    const activeFrags = [fragA, fragB, fragMob].filter(Boolean);
    if (activeFrags.length > 0) {
      exitTl.to(
        activeFrags,
        {
          opacity: 0,
          y: -26,
          duration: 0.36,
          ease: "power2.in",
        },
        0
      );
    }

    // Trigger Hero reveal mid-aperture so Hero feels like Scene 05 of the same film
    exitTl.call(
      () => {
        onRevealStartRef.current();
      },
      undefined,
      0.16
    );

    // Fullscreen clip-path upward aperture reveal
    exitTl.to(
      shutter,
      {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.68,
        ease: "expo.inOut",
      },
      0.12
    );
  }, []);

  // Main coordinated 3-scene GSAP entrance timeline -> triggers Scene 04 when data is ready
  useEffect(() => {
    const root = rootRef.current;
    const shutter = shutterRef.current;
    if (!root || !shutter) return;

    const isMobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      const chars = charRefs.current.filter(
        (el): el is HTMLSpanElement => Boolean(el)
      );

      gsap.set(shutter, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 });
      if (topLineRef.current) gsap.set(topLineRef.current, { scaleX: 0 });
      if (bottomLineRef.current) gsap.set(bottomLineRef.current, { scaleX: 0 });
      if (scene1Ref.current) {
        gsap.set(scene1Ref.current, {
          opacity: 0,
          y: 8,
          filter: isMobile ? "none" : "blur(4px)",
        });
      }
      if (wordmarkRef.current) {
        gsap.set(wordmarkRef.current, {
          letterSpacing: isMobile ? "0.08em" : "0.14em",
        });
      }
      if (chars.length > 0) {
        gsap.set(chars, {
          yPercent: 115,
          opacity: 0,
          scale: 1.06,
        });
      }
      if (subtitleRef.current) {
        gsap.set(subtitleRef.current, { opacity: 0, y: 12 });
      }
      if (coordRef.current) {
        gsap.set(coordRef.current, { opacity: 0, y: 8 });
      }

      const desktopFrags = [fragARef.current, fragBRef.current].filter(Boolean);
      if (desktopFrags.length > 0) {
        gsap.set(desktopFrags, {
          opacity: 0,
          clipPath: "inset(100% 0% 0% 0%)",
          scale: 1.07,
        });
      }
      if (fragMobileRef.current) {
        gsap.set(fragMobileRef.current, {
          opacity: 0,
          clipPath: "inset(0% 0% 100% 0%)",
        });
      }

      const tl = gsap.timeline();
      tlRef.current = tl;

      // -----------------------------------------------------------------------
      // SCENE 01: BLACK / MONOCHROME SCREEN (0.00s -> 0.55s)
      // Subtle metadata fade-in + blur-to-sharp + thin architectural framing lines
      // -----------------------------------------------------------------------
      if (topLineRef.current) {
        tl.to(
          topLineRef.current,
          { scaleX: 1, duration: 0.55, ease: "power3.out" },
          0.04
        );
      }
      if (bottomLineRef.current) {
        tl.to(
          bottomLineRef.current,
          { scaleX: 1, duration: 0.55, ease: "power3.out" },
          0.08
        );
      }
      if (scene1Ref.current) {
        tl.to(
          scene1Ref.current,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.48,
            ease: "power2.out",
          },
          0.08
        );
      }

      // -----------------------------------------------------------------------
      // SCENE 02: IDENTITY REVEAL (0.38s -> 1.18s)
      // Masked character-by-character rise + cinematic letter-spacing settle
      // -----------------------------------------------------------------------
      if (chars.length > 0) {
        tl.to(
          chars,
          {
            yPercent: 0,
            opacity: 1,
            scale: 1,
            duration: 0.62,
            stagger: isMobile ? 0.035 : 0.045,
            ease: "power4.out",
          },
          0.38
        );
      }
      if (wordmarkRef.current) {
        tl.to(
          wordmarkRef.current,
          {
            letterSpacing: "-0.04em",
            duration: 0.78,
            ease: "power3.out",
          },
          0.42
        );
      }
      if (subtitleRef.current) {
        tl.to(
          subtitleRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
          },
          0.78
        );
      }

      // -----------------------------------------------------------------------
      // SCENE 03: VISUAL COMPOSITION (0.85s -> 1.62s)
      // Floating real portfolio image fragments + architectural metadata
      // -----------------------------------------------------------------------
      if (!isMobile && desktopFrags.length > 0) {
        tl.to(
          desktopFrags,
          {
            opacity: 0.78,
            clipPath: "inset(0% 0% 0% 0%)",
            scale: 1,
            duration: 0.62,
            stagger: 0.12,
            ease: "power3.out",
          },
          0.85
        );
      } else if (isMobile && fragMobileRef.current) {
        tl.to(
          fragMobileRef.current,
          {
            opacity: 0.72,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.5,
            ease: "power3.out",
          },
          0.82
        );
      }

      if (coordRef.current) {
        tl.to(
          coordRef.current,
          { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
          0.95
        );
      }

      // Hand off to Scene 04 once visual sequence lands (~1.68s) and data is ready
      tl.call(
        () => {
          sequenceReadyToExitRef.current = true;
          if (readyRef.current) {
            runCinematicExit(false);
          } else {
            setWaitingForData(true);
          }
        },
        undefined,
        isMobile ? 1.48 : 1.72
      );
    }, root);

    // Failsafe so intro never blocks access even under slow network
    const failsafeTimer = window.setTimeout(() => {
      runCinematicExit(false);
    }, 3200);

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

  // If portfolio data finishes loading right after Scene 03 lands, immediately enter Scene 04
  useEffect(() => {
    if (portfolioReady && sequenceReadyToExitRef.current && !exitedRef.current) {
      runCinematicExit(false);
    }
  }, [portfolioReady, runCinematicExit]);

  return (
    <div
      id="welcome-intro-curtain"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Cinematic Portfolio Opening"
      data-lenis-prevent
      className="fixed inset-0 z-[90] h-[100svh] w-full pointer-events-auto select-none overflow-hidden"
    >
      {/* Clipped Fullscreen Shutter Surface (inherits Light & Dark .cinema-archive tokens) */}
      <div
        ref={shutterRef}
        className="cinema-archive relative h-full w-full flex flex-col justify-between overflow-hidden will-change-[clip-path,opacity]"
      >
        {/* Subtle Film Grain & Soft Vignette */}
        <div
          aria-hidden="true"
          className="cinema-grain pointer-events-none absolute inset-0 z-40"
        />
        <div
          aria-hidden="true"
          className="cinema-vignette pointer-events-none absolute inset-0 z-30"
        />

        {/* Scene 03 Desktop Floating Real Portfolio Fragments (never random, never decorative clutter) */}
        {fragments[0] && (
          <div
            ref={fragARef}
            aria-hidden="true"
            style={{
              borderColor: "var(--cinema-border)",
              backgroundColor: "var(--cinema-surface)",
            }}
            className="hidden md:block pointer-events-none absolute left-[6vw] bottom-[14vh] w-[16vw] max-w-[230px] aspect-[4/5] border rounded-[2px] overflow-hidden z-10 will-change-transform"
          >
            <Image
              src={fragments[0]}
              alt=""
              fill
              priority
              sizes="230px"
              className="object-cover"
            />
          </div>
        )}

        {fragments[1] && (
          <div
            ref={fragBRef}
            aria-hidden="true"
            style={{
              borderColor: "var(--cinema-border)",
              backgroundColor: "var(--cinema-surface)",
            }}
            className="hidden md:block pointer-events-none absolute right-[6vw] top-[15vh] w-[19vw] max-w-[270px] aspect-[16/11] border rounded-[2px] overflow-hidden z-10 will-change-transform"
          >
            <Image
              src={fragments[1]}
              alt=""
              fill
              priority
              sizes="270px"
              className="object-cover"
            />
          </div>
        )}

        {/* TOP BAR: Scene 01 Metadata + Prominent Accessible Skip Intro */}
        <div className="relative z-30 w-full pt-[max(1.25rem,env(safe-area-inset-top))]">
          <div className="page-container flex items-center justify-between gap-4 pb-4">
            <div ref={scene1Ref} className="min-w-0 space-y-0.5 will-change-transform">
              <p
                style={{ color: "var(--cinema-amber)" }}
                className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] truncate"
              >
                INDEPENDENT DIGITAL PORTFOLIO
              </p>
              <p
                style={{ color: "var(--cinema-muted)" }}
                className="font-mono text-[10px] uppercase tracking-[0.2em] truncate"
              >
                {roleLine}
              </p>
            </div>

            {c.showSkip !== false && (
              <button
                type="button"
                onClick={() => runCinematicExit(true)}
                aria-label="Skip opening intro"
                style={{
                  borderColor: "var(--cinema-border)",
                  color: "var(--cinema-fg)",
                }}
                className="shrink-0 min-h-[44px] px-4 rounded-[2px] border font-mono text-[11px] uppercase tracking-[0.2em] hover:border-[var(--cinema-amber)] hover:text-[var(--cinema-amber)] active:scale-95 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cinema-amber)]"
              >
                Skip Intro
              </button>
            )}
          </div>

          <div
            ref={topLineRef}
            aria-hidden="true"
            style={{ backgroundColor: "var(--cinema-border)" }}
            className="h-px w-full origin-left will-change-transform"
          />
        </div>

        {/* CENTER STAGE: Scene 02 Identity Reveal + Mobile Fragment */}
        <div
          ref={identityWrapRef}
          className="relative z-20 page-container my-auto flex flex-col items-center justify-center text-center will-change-transform"
        >
          {/* Dedicated Mobile Composition: single restrained archival strip above identity */}
          {fragments[0] && (
            <div
              ref={fragMobileRef}
              aria-hidden="true"
              style={{
                borderColor: "var(--cinema-border)",
                backgroundColor: "var(--cinema-surface)",
              }}
              className="md:hidden mb-7 w-[68vw] max-w-[250px] aspect-[16/10] border rounded-[2px] overflow-hidden relative will-change-[clip-path,opacity]"
            >
              <Image
                src={fragments[0]}
                alt=""
                fill
                priority
                sizes="250px"
                className="object-cover"
              />
            </div>
          )}

          {/* Character-by-character Masked Identity Wordmark */}
          <div
            ref={wordmarkRef}
            aria-label={identityWord}
            className="font-display font-bold uppercase leading-[0.88] text-[clamp(3.2rem,14vw,10.5rem)] flex flex-wrap items-center justify-center max-w-full"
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
            ref={subtitleRef}
            style={{ color: "var(--cinema-muted)" }}
            className="mt-5 sm:mt-6 font-editorial text-xl sm:text-2xl md:text-3xl tracking-normal max-w-md"
          >
            {c.greeting?.trim() || `${brandSignature} Digital Archive`}
          </p>
        </div>

        {/* BOTTOM BAR: Editorial Coordinates & Honest Data Status (Zero Fake Percentages) */}
        <div className="relative z-30 w-full pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div
            ref={bottomLineRef}
            aria-hidden="true"
            style={{ backgroundColor: "var(--cinema-border)" }}
            className="h-px w-full origin-right will-change-transform"
          />

          <div
            ref={coordRef}
            className="page-container pt-4 flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em]"
          >
            <span style={{ color: "var(--cinema-muted)" }} className="truncate">
              {`${brandSignature} / EDITION ${new Date().getFullYear()}`}
            </span>

            <span
              style={{ color: "var(--cinema-amber)" }}
              className="shrink-0 flex items-center gap-2"
            >
              {waitingForData ? (
                <>
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: "var(--cinema-amber)" }}
                    className="w-1.5 h-1.5 rounded-full animate-pulse"
                  />
                  <span>SYNCING ARCHIVE</span>
                </>
              ) : (
                <span>OPENING SEQUENCE</span>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
