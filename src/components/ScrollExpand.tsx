"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAnimationConfig } from "./animations/LenisGsapProvider";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollExpandProps {
  children: React.ReactNode;
  overlay?: React.ReactNode;
  className?: string;
  initialRadius?: number;
  disabled?: boolean;
}

/**
 * React Bits-inspired ScrollExpand stage:
 * - Desktop & Tablet: starts as a centered rounded card and expands to full-bleed viewport
 * - Mobile (<768px): keeps a strict 16:9 landscape aspect ratio while smoothly expanding width
 * - Progressive edge fade & vignette blends the borders into the canvas as you scroll
 */
export function ScrollExpand({
  children,
  overlay,
  className,
  initialRadius = 24,
  disabled = false,
}: ScrollExpandProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const edgeFadeRef = useRef<HTMLDivElement>(null);
  const overlayWrapRef = useRef<HTMLDivElement>(null);
  const { reducedMotion, gsapEnabled, parallaxEnabled } = useAnimationConfig();

  const shouldAnimate =
    !disabled && !reducedMotion && gsapEnabled && parallaxEnabled;

  useEffect(() => {
    const runway = runwayRef.current;
    const frame = frameRef.current;
    const mediaWrap = mediaWrapRef.current;
    const edgeFade = edgeFadeRef.current;
    const overlayWrap = overlayWrapRef.current;
    if (!shouldAnimate || !runway || !frame) return;

    const mm = gsap.matchMedia();

    const bindDesktopExpand = (
      startWidth: string,
      startHeight: string,
      radius: number
    ) => {
      if (!runway.isConnected) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runway,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        frame,
        {
          width: startWidth,
          height: startHeight,
          borderRadius: `${radius}px`,
        },
        {
          width: "100%",
          height: "100%",
          borderRadius: "0px",
          ease: "power2.out",
        },
        0
      );

      if (mediaWrap) {
        tl.fromTo(
          mediaWrap,
          { scale: 1.1 },
          { scale: 1, ease: "power2.out" },
          0
        );
      }

      if (edgeFade) {
        tl.fromTo(
          edgeFade,
          { opacity: 0 },
          { opacity: 1, ease: "power2.out" },
          0.18
        );
      }

      if (overlayWrap) {
        tl.fromTo(
          overlayWrap,
          { y: 24, opacity: 0.85 },
          { y: 0, opacity: 1, ease: "power2.out" },
          0.1
        );
      }
    };

    const bindMobileExpand = (radius: number) => {
      if (!runway.isConnected) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runway,
          start: "top 75%",
          end: "center center",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      // Keep strict 16:9 ratio on mobile; expand width only
      tl.fromTo(
        frame,
        {
          width: "86%",
          borderRadius: `${radius}px`,
        },
        {
          width: "100%",
          borderRadius: "0px",
          ease: "power2.out",
        },
        0
      );

      if (mediaWrap) {
        tl.fromTo(
          mediaWrap,
          { scale: 1.06 },
          { scale: 1, ease: "power2.out" },
          0
        );
      }

      if (edgeFade) {
        tl.fromTo(
          edgeFade,
          { opacity: 0 },
          { opacity: 1, ease: "power2.out" },
          0.2
        );
      }
    };

    mm.add("(min-width: 1024px)", () =>
      bindDesktopExpand("62%", "58%", initialRadius)
    );
    mm.add("(min-width: 768px) and (max-width: 1023px)", () =>
      bindDesktopExpand("76%", "56%", Math.round(initialRadius * 0.85))
    );
    mm.add("(max-width: 767px)", () =>
      bindMobileExpand(Math.round(initialRadius * 0.65))
    );

    return () => mm.revert();
  }, [shouldAnimate, initialRadius]);

  return (
    <div
      ref={runwayRef}
      className={cn(
        "relative w-full bg-canvas",
        shouldAnimate
          ? "py-10 md:py-0 md:min-h-[155svh]"
          : "py-10 md:py-0 md:min-h-[70svh]",
        className
      )}
    >
      <div className="md:sticky md:top-0 md:h-[100svh] w-full flex items-center justify-center overflow-hidden">
        <div
          ref={frameRef}
          className="relative aspect-[16/9] md:aspect-auto w-full md:h-full overflow-hidden bg-paper will-change-[width,height,border-radius] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)]"
        >
          <div
            ref={mediaWrapRef}
            className="relative w-full h-full will-change-transform"
          >
            {children}
          </div>

          {/* Progressive Edge Vignette & Canvas Border Fade (fades in as user scrolls) */}
          <div
            ref={edgeFadeRef}
            aria-hidden="true"
            style={{ opacity: shouldAnimate ? 0 : 1 }}
            className="pointer-events-none absolute inset-0 z-[5] will-change-opacity"
          >
            {/* Top & bottom soft canvas fade */}
            <div className="absolute inset-x-0 top-0 h-20 sm:h-28 bg-gradient-to-b from-canvas via-canvas/45 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-24 sm:h-32 bg-gradient-to-t from-canvas via-canvas/45 to-transparent" />
            {/* Left & right soft edge fade */}
            <div className="absolute inset-y-0 left-0 w-10 sm:w-20 lg:w-28 bg-gradient-to-r from-canvas/90 via-canvas/35 to-transparent" />
            <div className="absolute inset-y-0 right-0 w-10 sm:w-20 lg:w-28 bg-gradient-to-l from-canvas/90 via-canvas/35 to-transparent" />
            {/* Subtle radial corner vignette */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at center, transparent 58%, rgba(0, 0, 0, 0.38) 100%)",
              }}
            />
          </div>

          {overlay && (
            <div
              ref={overlayWrapRef}
              className="pointer-events-none absolute inset-0 z-10 flex items-end will-change-transform"
            >
              {overlay}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
