"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { ArrowDown } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";

/**
 * Curated non-repetitive kinetic transition bridges between homepage sections:
 * 1. "stack-ribbon"   — Sleek slightly-angled stack/discipline ticker (About -> Works)
 * 2. "telemetry"      — Scroll-scrubbed progress beam + live archive counts (Works -> GitHub)
 * 3. "kinetic-split"  — Opposing scroll-scrubbed typography drift (Steam -> Experience)
 * 4. "waveform"       — Scroll-velocity reactive audio bars (Experience -> Music)
 * 5. "feedback-cue"   — Kinetic scroll prompt leading into Upvote & Feedback (Archive -> Contact)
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
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion || !gsapEnabled) return;
    if (variant !== "telemetry" && variant !== "kinetic-split" && variant !== "feedback-cue") {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (variant === "telemetry") {
        const beam = root.querySelector<HTMLElement>("[data-bridge-beam]");
        if (beam) {
          gsap.fromTo(
            beam,
            { scaleX: 0.08 },
            {
              scaleX: 1,
              ease: "none",
              transformOrigin: "left center",
              scrollTrigger: {
                trigger: root,
                start: "top 92%",
                end: "bottom 25%",
                scrub: 0.7,
              },
            }
          );
        }
      }

      if (variant === "kinetic-split") {
        const left = root.querySelector<HTMLElement>("[data-drift-left]");
        const right = root.querySelector<HTMLElement>("[data-drift-right]");
        if (left) {
          gsap.fromTo(
            left,
            { x: -36 },
            {
              x: 36,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            }
          );
        }
        if (right) {
          gsap.fromTo(
            right,
            { x: 36 },
            {
              x: -36,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            }
          );
        }
      }

      if (variant === "feedback-cue") {
        const cue = root.querySelector<HTMLElement>("[data-cue-text]");
        if (cue) {
          gsap.fromTo(
            cue,
            { x: 28, opacity: 0.45 },
            {
              x: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top 92%",
                end: "top 45%",
                scrub: 0.7,
              },
            }
          );
        }
      }
    }, root);

    return () => ctx.revert();
  }, [variant, reducedMotion, gsapEnabled]);

  if (variant === "stack-ribbon") {
    const tags =
      items.length > 0
        ? items
        : [
            "Next.js",
            "TypeScript",
            "React",
            "Tailwind CSS",
            "GSAP",
            "Photography",
            "Short Films",
            "UI Engineering",
          ];
    const loop = [...tags, ...tags, ...tags];

    return (
      <div
        aria-hidden="true"
        className="relative py-3 sm:py-4 overflow-hidden select-none"
      >
        <div className="bg-paper/80 border-y border-ink/10 py-3 sm:py-3.5 lg:-rotate-[0.55deg] scale-[1.01]">
          <div
            className="flex items-center gap-6 sm:gap-8 w-max animate-marquee"
            style={
              {
                "--duration": reducedMotion ? "0s" : "30s",
                "--gap": "2rem",
              } as React.CSSProperties
            }
          >
            {loop.map((tag, idx) => (
              <span
                key={`${tag}-${idx}`}
                className="inline-flex items-center gap-6 sm:gap-8 font-mono text-xs sm:text-[13px] uppercase tracking-[0.18em] text-ink/75 whitespace-nowrap"
              >
                <span>{tag}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-accent/80 shrink-0" />
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === "telemetry") {
    return (
      <div ref={rootRef} className="py-4 sm:py-6 overflow-x-clip">
        <div className="page-container">
          <div className="rounded-[6px] bg-paper/65 border border-ink/10 px-4 sm:px-6 py-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted">
              <span className="text-ink/85 font-medium">
                {metaLeft || "WORKS -> OPEN SOURCE"}
              </span>
              <span className="tabular-nums">
                {metaRight || "LIVE TELEMETRY"}
              </span>
            </div>
            <div className="h-[3px] w-full rounded-full bg-ink/10 overflow-hidden">
              <div
                data-bridge-beam
                className="h-full w-full bg-accent rounded-full will-change-transform"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "kinetic-split") {
    return (
      <div
        ref={rootRef}
        aria-hidden="true"
        className="py-5 sm:py-7 overflow-hidden select-none"
      >
        <div className="page-container flex items-center justify-between gap-4 sm:gap-8">
          <span
            data-drift-left
            className="font-display text-lg sm:text-2xl lg:text-3xl tracking-[-0.03em] text-ink/25 whitespace-nowrap will-change-transform"
          >
            {metaLeft || "AFTER HOURS & PLAY"}
          </span>

          <span className="flex items-center gap-2 shrink-0">
            <span className="w-8 sm:w-14 h-px bg-ink/15" />
            <span className="w-2 h-2 rotate-45 bg-accent" />
            <span className="w-8 sm:w-14 h-px bg-ink/15" />
          </span>

          <span
            data-drift-right
            className="font-display text-lg sm:text-2xl lg:text-3xl tracking-[-0.03em] text-ink/25 whitespace-nowrap will-change-transform"
          >
            {metaRight || "JOURNEY & GROWTH"}
          </span>
        </div>
      </div>
    );
  }

  if (variant === "waveform") {
    return <ScrollWaveformBridge reducedMotion={reducedMotion} />;
  }

  // variant === "feedback-cue"
  return (
    <div ref={rootRef} className="py-4 sm:py-6 overflow-x-clip">
      <div className="page-container">
        <button
          type="button"
          onClick={() => scrollTo("#contact")}
          className="group w-full rounded-[6px] border border-ink/12 bg-paper/55 hover:bg-paper hover:border-ink/30 px-5 sm:px-7 py-4 flex items-center justify-between gap-4 text-left transition-colors"
        >
          <span
            data-cue-text
            className="font-display text-base sm:text-xl text-ink/85 group-hover:text-ink transition-colors will-change-transform"
          >
            {metaLeft || "Punya saran, kritik, atau ide kolaborasi? Kirim di bawah."}
          </span>
          <span className="w-9 h-9 rounded-full border border-ink/15 bg-canvas group-hover:bg-accent group-hover:border-accent group-hover:text-white inline-flex items-center justify-center text-ink transition-colors shrink-0">
            <ArrowDown className="w-4 h-4" />
          </span>
        </button>
      </div>
    </div>
  );
}

const WAVE_WEIGHTS = [
  0.35, 0.6, 0.85, 0.5, 0.95, 0.7, 0.4, 0.8, 1, 0.65, 0.45, 0.9, 0.55, 0.75,
  0.35, 0.85, 0.95, 0.5, 0.7, 0.4, 0.9, 0.6, 0.8, 0.45, 0.75, 0.55, 0.35, 0.65,
];

function ScrollWaveformBridge({ reducedMotion }: { reducedMotion: boolean }) {
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVel = useSpring(velocity, { stiffness: 220, damping: 28 });
  const boost = useTransform(smoothVel, [-1800, 0, 1800], [1.65, 0.55, 1.65]);

  return (
    <div
      aria-hidden="true"
      className="py-5 sm:py-6 overflow-hidden select-none"
    >
      <div className="page-container flex items-center justify-center gap-4 sm:gap-6">
        <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          NOW ENTERING
        </span>
        <div className="flex items-center justify-center gap-[4px] sm:gap-[5px] h-9">
          {WAVE_WEIGHTS.map((weight, idx) => (
            <motion.span
              key={idx}
              style={{
                scaleY: reducedMotion ? weight * 0.6 : boost,
                height: `${Math.round(weight * 28)}px`,
              }}
              className="w-[3px] rounded-full bg-accent/65 origin-center"
            />
          ))}
        </div>
        <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          SOUNDTRACK
        </span>
      </div>
    </div>
  );
}
