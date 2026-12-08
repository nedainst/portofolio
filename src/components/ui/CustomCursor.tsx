"use client";

import React, { useEffect, useRef, useState } from "react";

interface CustomCursorProps {
  enabled: boolean;
}

export function CustomCursor({ enabled }: CustomCursorProps) {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isTouchOrReduced, setIsTouchOrReduced] = useState(true);

  useEffect(() => {
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setIsTouchOrReduced(isCoarse || reduced);
  }, []);

  useEffect(() => {
    if (!enabled || isTouchOrReduced) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setIsVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest(
        "a, button, [data-cursor-label], [role='button']"
      ) as HTMLElement | null;

      if (interactive) {
        setIsHovering(true);
        const customLabel = interactive.getAttribute("data-cursor-label");
        setLabel(customLabel || null);
      } else {
        setIsHovering(false);
        setLabel(null);
      }
    };

    const onMouseLeave = () => setIsVisible(false);

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = requestAnimationFrame(animateRing);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    rafId = requestAnimationFrame(animateRing);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      cancelAnimationFrame(rafId);
    };
  }, [enabled, isTouchOrReduced]);

  if (!enabled || isTouchOrReduced || !isVisible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      <div
        ref={dotRef}
        className="fixed top-0 left-0 -ml-1.5 -mt-1.5 w-3 h-3 rounded-full bg-accent transition-opacity duration-150"
      />
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center rounded-full border-2 border-ink transition-[width,height,margin,background-color] duration-200 ${
          label
            ? "-ml-10 -mt-10 w-20 h-20 bg-accent text-white border-accent"
            : isHovering
            ? "-ml-6 -mt-6 w-12 h-12 bg-accent/15 border-accent"
            : "-ml-4 -mt-4 w-8 h-8"
        }`}
      >
        {label && (
          <span className="font-hand text-sm font-bold tracking-wide px-1 text-center leading-none">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
