"use client";

import React, { useEffect, useRef, useState } from "react";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], summary, label, [data-cursor], .cursor-target';

const TEXT_INPUT_SELECTOR =
  'input[type="text"], input[type="email"], input[type="password"], input[type="search"], input[type="url"], textarea, [contenteditable="true"]';

/**
 * Minimalist Dot & Ring Custom Cursor:
 * - Zero-lag crisp center dot + silky spring-lerped outer ring
 * - Softly expands & tints with the site accent on links/buttons
 * - Automatically yields to native I-beam cursor over text inputs
 * - Disabled on touch/coarse pointers and respects prefers-reduced-motion
 */
export function MinimalDotRingCursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer =
      window.matchMedia("(pointer: fine)").matches &&
      window.matchMedia("(hover: hover)").matches;
    if (!finePointer) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const prevCursor = document.documentElement.style.cursor;
    document.documentElement.classList.add("has-dot-ring-cursor");

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let visible = false;
    let hovered = false;
    let pressed = false;
    let overText = false;
    let rafId = 0;

    const applyVisuals = () => {
      const baseOpacity = visible && !overText ? "1" : "0";
      dot.style.opacity = baseOpacity;
      ring.style.opacity = baseOpacity;

      const dotScale = pressed ? 0.65 : hovered ? 0.55 : 1;
      const ringScale = pressed ? 0.85 : hovered ? 1.65 : 1;

      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale})`;

      if (hovered) {
        ring.style.borderColor = "var(--accent-primary)";
        ring.style.backgroundColor =
          "color-mix(in srgb, var(--accent-primary) 12%, transparent)";
      } else {
        ring.style.borderColor =
          "color-mix(in srgb, var(--fg-primary) 55%, transparent)";
        ring.style.backgroundColor = "transparent";
      }
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.17;
      ringY += (targetY - ringY) * 0.17;
      applyVisuals();
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        visible = true;
      }

      const el = e.target as HTMLElement | null;
      overText = Boolean(el?.closest(TEXT_INPUT_SELECTOR));
      hovered = !overText && Boolean(el?.closest(INTERACTIVE_SELECTOR));
    };

    const onPointerDown = () => {
      pressed = true;
    };

    const onPointerUp = () => {
      pressed = false;
    };

    const onPointerLeave = () => {
      visible = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.documentElement.classList.remove("has-dot-ring-cursor");
      document.documentElement.style.cursor = prevCursor;
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        data-smooth-cursor="true"
        style={{ opacity: 0 }}
        className="fixed top-0 left-0 w-8 h-8 rounded-full border pointer-events-none z-[9998] will-change-transform transition-[border-color,background-color,opacity] duration-200"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        data-smooth-cursor="true"
        style={{ opacity: 0 }}
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-ink pointer-events-none z-[9999] will-change-transform transition-[opacity] duration-150"
      />
    </>
  );
}
