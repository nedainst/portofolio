"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";

/**
 * 5 Bespoke Non-Generic Interactive Section Bridges:
 * 1. "stack-ribbon"  — Interactive Topographic Elevation Ruler (cursor-tracked needle cycling stack items)
 * 2. "telemetry"     — Scroll-Scrubbed 35mm Aperture & Code Brackets
 * 3. "kinetic-split" — Interactive Pluckable Elastic String (SVG Bezier + GSAP elastic.out spring)
 * 4. "waveform"      — Scroll-Scrubbed Analog Sine Groove + Diamond Stylus (leads into Vinyl Music)
 * 5. "feedback-cue"  — Mechanical Split-Flap Scramble Cue (leads into Upvote & Feedback)
 */
export function SectionBridge({
  variant,
  items = [],
  metaLeft,
  metaRight,
}: {
  variant:
    | "stack-ribbon"
    | "telemetry"
    | "kinetic-split"
    | "waveform"
    | "feedback-cue";
  items?: string[];
  metaLeft?: string;
  metaRight?: string;
}) {
  const { reducedMotion, gsapEnabled, scrollTo } = useAnimationConfig();

  if (variant === "stack-ribbon") {
    return (
      <TopographicElevationRuler items={items} reducedMotion={reducedMotion} />
    );
  }

  if (variant === "telemetry") {
    return (
      <ApertureShutterBridge
        metaLeft={metaLeft}
        metaRight={metaRight}
        reducedMotion={reducedMotion}
        gsapEnabled={gsapEnabled}
      />
    );
  }

  if (variant === "kinetic-split") {
    return (
      <ElasticPluckString
        metaLeft={metaLeft}
        metaRight={metaRight}
        reducedMotion={reducedMotion}
      />
    );
  }

  if (variant === "waveform") {
    return (
      <AnalogGrooveBridge
        reducedMotion={reducedMotion}
        gsapEnabled={gsapEnabled}
      />
    );
  }

  return (
    <ScrambleFeedbackCue
      metaLeft={metaLeft}
      reducedMotion={reducedMotion}
      onJump={() => scrollTo("#contact")}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* 1. INTERACTIVE TOPOGRAPHIC ELEVATION RULER (About -> Works)                */
/* -------------------------------------------------------------------------- */
function TopographicElevationRuler({
  items,
  reducedMotion,
}: {
  items: string[];
  reducedMotion: boolean;
}) {
  const tags =
    items.length > 0
      ? items
      : ["Next.js", "TypeScript", "React", "GSAP", "Photography", "Short Films"];

  const trackRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(0.28);
  const [hovering, setHovering] = useState(false);

  const activeIdx = Math.min(
    tags.length - 1,
    Math.max(0, Math.floor(ratio * tags.length))
  );
  const elevation = Math.round(120 + ratio * 2480);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const next = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setRatio(next);
  };

  return (
    <div className="py-5 sm:py-7 overflow-x-clip select-none">
      <div className="page-container">
        <div
          ref={trackRef}
          onPointerEnter={() => setHovering(true)}
          onPointerLeave={() => setHovering(false)}
          onPointerMove={handlePointerMove}
          className="relative py-5 cursor-crosshair"
        >
          {/* Floating Live Readout Attached to Needle */}
          <div
            style={{ left: `${Math.max(6, Math.min(94, ratio * 100))}%` }}
            className="pointer-events-none absolute -top-1 -translate-x-1/2 flex items-center gap-2 px-2.5 py-0.5 rounded-[3px] bg-ink text-canvas font-mono text-[10px] tracking-[0.14em] uppercase whitespace-nowrap transition-[left] duration-75 ease-out"
          >
            <span className="text-accent">●</span>
            <span>{tags[activeIdx]}</span>
            <span className="opacity-55 tabular-nums">{elevation}M</span>
          </div>

          {/* Graduated Topographic Ruler Ticks */}
          <div className="relative flex items-end justify-between h-7 border-b border-ink/20">
            {Array.from({ length: 49 }).map((_, i) => {
              const isMajor = i % 8 === 0;
              const isMid = i % 4 === 0 && !isMajor;
              const tickPos = i / 48;
              const dist = Math.abs(tickPos - ratio);
              const near = hovering && dist < 0.09;

              return (
                <span
                  key={i}
                  style={{
                    height: near
                      ? `${Math.round(12 + (1 - dist / 0.09) * 14)}px`
                      : isMajor
                        ? "16px"
                        : isMid
                          ? "10px"
                          : "5px",
                  }}
                  className={
                    near
                      ? "w-[1.5px] bg-accent transition-[height,background-color] duration-75"
                      : isMajor
                        ? "w-px bg-ink/45 transition-[height] duration-150"
                        : "w-px bg-ink/18 transition-[height] duration-150"
                  }
                />
              );
            })}

            {/* Moving Vermilion Survey Needle */}
            <span
              aria-hidden="true"
              style={{ left: `${ratio * 100}%` }}
              className="pointer-events-none absolute bottom-0 top-0 w-[1.5px] bg-accent -translate-x-1/2 transition-[left] duration-75 ease-out"
            />
          </div>

          {/* Subtle Scale Labels */}
          <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-muted/75">
            <span>00°N · STACK INDEX</span>
            <span className="hidden sm:inline">
              {hovering ? "SCANNING COORDINATES" : "GESER KURSOR DI ATAS SKALA"}
            </span>
            <span className="tabular-nums">
              {String(activeIdx + 1).padStart(2, "0")}/
              {String(tags.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. SCROLL-SCRUBBED 35MM APERTURE & CODE BRACKETS (Works -> GitHub)         */
/* -------------------------------------------------------------------------- */
function ApertureShutterBridge({
  metaLeft,
  metaRight,
  reducedMotion,
  gsapEnabled,
}: {
  metaLeft?: string;
  metaRight?: string;
  reducedMotion: boolean;
  gsapEnabled: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion || !gsapEnabled) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const rings = root.querySelectorAll<HTMLElement>("[data-shutter-ring]");
      rings.forEach((ring, i) => {
        gsap.fromTo(
          ring,
          { rotate: i % 2 === 0 ? -45 : 45 },
          {
            rotate: i % 2 === 0 ? 135 : -135,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
            },
          }
        );
      });

      const leftB = root.querySelector<HTMLElement>("[data-bracket-l]");
      const rightB = root.querySelector<HTMLElement>("[data-bracket-r]");
      if (leftB && rightB) {
        gsap.fromTo(
          leftB,
          { x: 18 },
          {
            x: -8,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top 90%",
              end: "bottom 20%",
              scrub: 0.7,
            },
          }
        );
        gsap.fromTo(
          rightB,
          { x: -18 },
          {
            x: 8,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top 90%",
              end: "bottom 20%",
              scrub: 0.7,
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [reducedMotion, gsapEnabled]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="py-6 sm:py-8 overflow-x-clip select-none"
    >
      <div className="page-container flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-muted">
          <span data-bracket-l className="text-ink/50 text-sm">
            [
          </span>
          <span>{metaLeft || "CREATIVE WORKS"}</span>
        </div>

        {/* Mechanical Optical Aperture Blades */}
        <div className="relative flex items-center justify-center w-11 h-11 shrink-0">
          <svg
            data-shutter-ring
            viewBox="0 0 44 44"
            className="w-11 h-11 text-ink/30 will-change-transform"
            fill="none"
          >
            <circle
              cx="22"
              cy="22"
              r="19"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <path
              d="M22 3V9M22 35V41M3 22H9M35 22H41"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
          <svg
            data-shutter-ring
            viewBox="0 0 28 28"
            className="absolute w-6 h-6 text-accent will-change-transform"
            fill="none"
          >
            <polygon
              points="14,2 24,8 24,20 14,26 4,20 4,8"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <circle cx="14" cy="14" r="2.2" fill="currentColor" />
          </svg>
        </div>

        <div className="flex items-center gap-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-muted">
          <span className="tabular-nums">{metaRight || "OPEN SOURCE"}</span>
          <span data-bracket-r className="text-ink/50 text-sm">
            ]
          </span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. INTERACTIVE PLUCKABLE ELASTIC STRING (Steam -> Experience)              */
/* -------------------------------------------------------------------------- */
function ElasticPluckString({
  metaLeft,
  metaRight,
  reducedMotion,
}: {
  metaLeft?: string;
  metaRight?: string;
  reducedMotion: boolean;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [plucked, setPlucked] = useState(false);

  const BASE_PATH = "M 16 40 Q 500 40 984 40";

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (reducedMotion || !svgRef.current || !pathRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(
      60,
      Math.min(940, ((e.clientX - rect.left) / rect.width) * 1000)
    );
    const rawY = ((e.clientY - rect.top) / rect.height) * 80;
    const y = Math.max(6, Math.min(74, rawY));

    setPlucked(true);
    gsap.to(pathRef.current, {
      attr: { d: `M 16 40 Q ${x.toFixed(1)} ${y.toFixed(1)} 984 40` },
      duration: 0.22,
      ease: "power2.out",
      overwrite: true,
    });
  };

  const handlePointerLeave = () => {
    if (reducedMotion || !pathRef.current) return;
    setPlucked(false);
    gsap.to(pathRef.current, {
      attr: { d: BASE_PATH },
      duration: 1.35,
      ease: "elastic.out(1.25, 0.22)",
      overwrite: true,
    });
  };

  return (
    <div className="py-2 sm:py-3 overflow-x-clip select-none">
      <div className="page-container">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted/70 px-1">
          <span>{metaLeft || "STEAM"}</span>
          <span className="hidden sm:inline text-accent/80">
            {plucked ? "RELEASE TO SNAP" : "PETIK GARIS INI"}
          </span>
          <span>{metaRight || "BACKGROUNDS"}</span>
        </div>

        <svg
          ref={svgRef}
          viewBox="0 0 1000 80"
          preserveAspectRatio="none"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="w-full h-16 sm:h-20 cursor-grab active:cursor-grabbing overflow-visible"
        >
          {/* Left & Right Tension Anchor Pins */}
          <circle cx="16" cy="40" r="3.5" className="fill-ink/40" />
          <circle cx="984" cy="40" r="3.5" className="fill-ink/40" />

          {/* Elastic Pluckable String */}
          <path
            ref={pathRef}
            d={BASE_PATH}
            fill="none"
            stroke="currentColor"
            strokeWidth={plucked ? "2" : "1.25"}
            className={
              plucked
                ? "text-accent transition-colors duration-150"
                : "text-ink/35 transition-colors duration-300"
            }
          />
        </svg>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. SCROLL-SCRUBBED ANALOG SINE GROOVE + STYLUS (Experience -> Music)       */
/* -------------------------------------------------------------------------- */
function AnalogGrooveBridge({
  reducedMotion,
  gsapEnabled,
}: {
  reducedMotion: boolean;
  gsapEnabled: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion || !gsapEnabled) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const stylus = root.querySelector<HTMLElement>("[data-vinyl-stylus]");
      if (stylus) {
        gsap.fromTo(
          stylus,
          { left: "6%" },
          {
            left: "94%",
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top 92%",
              end: "bottom 15%",
              scrub: 0.75,
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [reducedMotion, gsapEnabled]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="py-5 sm:py-7 overflow-x-clip select-none"
    >
      <div className="page-container">
        <div className="relative flex items-center h-12">
          {/* Continuous Analog Sine Wave Groove */}
          <svg
            viewBox="0 0 1000 48"
            preserveAspectRatio="none"
            className="w-full h-10 text-ink/25"
            fill="none"
          >
            <path
              d="M0 24 Q 25 6, 50 24 T 100 24 T 150 24 T 200 24 T 250 24 T 300 24 T 350 24 T 400 24 T 450 24 T 500 24 T 550 24 T 600 24 T 650 24 T 700 24 T 750 24 T 800 24 T 850 24 T 900 24 T 950 24 T 1000 24"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <line
              x1="0"
              y1="24"
              x2="1000"
              y2="24"
              stroke="currentColor"
              strokeWidth="0.6"
              strokeDasharray="3 5"
              opacity="0.5"
            />
          </svg>

          {/* Scroll-Scrubbed Diamond Tonearm Stylus */}
          <div
            data-vinyl-stylus
            style={{ left: "50%" }}
            className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1"
          >
            <span className="w-2.5 h-2.5 rotate-45 bg-accent shadow-[0_0_12px_var(--accent-primary)]" />
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted/70">
          <span>SIDE A · 33⅓ RPM</span>
          <span>STEREO GROOVE</span>
          <span>FAVORITE SONGS</span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. MECHANICAL SPLIT-FLAP SCRAMBLE CUE (Archive -> Contact)                 */
/* -------------------------------------------------------------------------- */
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-#";

function ScrambleFeedbackCue({
  metaLeft,
  reducedMotion,
  onJump,
}: {
  metaLeft?: string;
  reducedMotion: boolean;
  onJump: () => void;
}) {
  const baseText = (
    metaLeft || "DROP FEEDBACK OR UPVOTE BELOW"
  ).toUpperCase();
  const [display, setDisplay] = useState(baseText);
  const frameRef = useRef<number | null>(null);

  const triggerScramble = () => {
    if (reducedMotion) return;
    if (frameRef.current) window.cancelAnimationFrame(frameRef.current);

    let iteration = 0;
    const step = () => {
      setDisplay(
        baseText
          .split("")
          .map((ch, idx) => {
            if (ch === " ") return " ";
            if (idx < iteration) return baseText[idx];
            return SCRAMBLE_CHARS[
              Math.floor(Math.random() * SCRAMBLE_CHARS.length)
            ];
          })
          .join("")
      );
      iteration += 0.9;
      if (iteration <= baseText.length) {
        frameRef.current = window.requestAnimationFrame(step);
      } else {
        setDisplay(baseText);
      }
    };
    frameRef.current = window.requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <div className="py-5 sm:py-7 overflow-x-clip">
      <div className="page-container">
        <button
          type="button"
          onClick={onJump}
          onMouseEnter={triggerScramble}
          onFocus={triggerScramble}
          className="group w-full py-4 flex items-center justify-between gap-4 border-y border-ink/15 hover:border-accent/60 transition-colors text-left"
        >
          <span className="font-mono text-xs sm:text-sm tracking-[0.18em] text-ink/80 group-hover:text-ink transition-colors truncate">
            {display}
          </span>
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-accent shrink-0">
            <span className="hidden sm:inline">Scroll</span>
            <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-1" />
          </span>
        </button>
      </div>
    </div>
  );
}
