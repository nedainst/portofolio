"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAnimationConfig } from "./LenisGsapProvider";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface MaskedTextRevealProps {
  text: string;
  trigger?: "scroll" | "mount";
  /** For trigger="mount": waits until ready is true before animating in. */
  ready?: boolean;
  delay?: number;
  duration?: number;
  stagger?: number;
  /** Subtle editorial tilt as each word rises out of its overflow mask. */
  tilt?: number;
  /** Replay on scroll up/down (false = bidirectional, true = play once). */
  once?: boolean;
  /** Apply .marker-highlight to the final word. */
  highlightLastWord?: boolean;
  className?: string;
}

/**
 * Editorial Masking Text Animation (GSAP + ScrollTrigger).
 * Each word sits inside an overflow-hidden mask box (with generous vertical
 * descender padding) and slides cleanly from yPercent: 115 -> 0 with power4.out.
 */
export function MaskedTextReveal({
  text,
  trigger = "scroll",
  ready = true,
  delay = 0,
  duration = 0.85,
  stagger = 0.055,
  tilt = 3,
  once = false,
  highlightLastWord = false,
  className,
}: MaskedTextRevealProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const { gsapEnabled, reducedMotion } = useAnimationConfig();
  const words = text.trim().split(/\s+/).filter(Boolean);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const inners = el.querySelectorAll<HTMLElement>("[data-mask-inner]");
    if (inners.length === 0) return;

    if (reducedMotion || !gsapEnabled) {
      gsap.set(inners, { yPercent: 0, rotate: 0, opacity: 1 });
      return;
    }

    if (trigger === "mount" && !ready) {
      gsap.set(inners, { yPercent: 115, rotate: tilt, opacity: 0.001 });
      return;
    }

    const ctx = gsap.context(() => {
      if (trigger === "mount") {
        gsap.fromTo(
          inners,
          { yPercent: 115, rotate: tilt, opacity: 0.001 },
          {
            yPercent: 0,
            rotate: 0,
            opacity: 1,
            duration,
            delay,
            stagger,
            ease: "power4.out",
            clearProps: "transform",
          }
        );
      } else {
        gsap.fromTo(
          inners,
          { yPercent: 115, rotate: tilt, opacity: 0.001 },
          {
            yPercent: 0,
            rotate: 0,
            opacity: 1,
            duration,
            delay,
            stagger,
            ease: "power4.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              end: "bottom 12%",
              toggleActions: once
                ? "play none none none"
                : "play none none reverse",
            },
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [
    text,
    trigger,
    ready,
    delay,
    duration,
    stagger,
    tilt,
    once,
    gsapEnabled,
    reducedMotion,
  ]);

  return (
    <span
      ref={rootRef}
      aria-label={text}
      className={cn("inline-flex flex-wrap gap-x-[0.26em] gap-y-[0.04em]", className)}
    >
      {words.map((word, idx) => {
        const isLast = idx === words.length - 1;
        return (
          <span
            key={`${word}-${idx}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom py-[0.07em] -my-[0.07em] px-[0.04em] -mx-[0.04em]"
          >
            <span
              data-mask-inner
              className={cn(
                "inline-block will-change-transform origin-bottom-left",
                isLast && highlightLastWord && "marker-highlight"
              )}
            >
              {word}
            </span>
          </span>
        );
      })}
    </span>
  );
}
