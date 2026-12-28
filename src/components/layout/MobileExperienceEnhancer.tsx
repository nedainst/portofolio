"use client";

import React, { useEffect, useRef } from "react";

/**
 * Mobile & Tablet Reading Progress Indicator:
 * - Razor-thin 2px GPU-composited scroll progress hairline along the top edge (< lg)
 * - Zero intrusive bottom popups so touch navigation, Tour Guide, and forms stay 100% unobstructed
 */
export function MobileExperienceEnhancer() {
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="lg:hidden fixed top-0 inset-x-0 z-[65] h-[2px] bg-white/10 pointer-events-none"
    >
      <div
        ref={progressRef}
        style={{ transform: "scaleX(0)" }}
        className="h-full w-full bg-[#2c67ed] origin-left will-change-transform"
      />
    </div>
  );
}
