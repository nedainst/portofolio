"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";

export interface TargetCursorProps {
  targetSelector?: string;
  spinDuration?: number;
  hideDefaultCursor?: boolean;
  hoverDuration?: number;
  parallaxOn?: boolean;
}

/**
 * React Bits TargetCursor (GSAP-driven):
 * - 4 precision corner brackets + center registration dot
 * - Gently spins when idle; locks cleanly onto the bounding box of hovered interactive targets
 * - Restores native cursor automatically on text inputs & disables itself on touch-only devices
 */
export function TargetCursor({
  targetSelector = "a, button, [role='button'], [role='tab'], [role='radio'], .cursor-target",
  spinDuration = 2,
  hideDefaultCursor = true,
  hoverDuration = 0.2,
  parallaxOn = true,
}: TargetCursorProps) {
  const cursorRef = useRef<HTMLDivElement>(null);
  const cornersRef = useRef<NodeListOf<HTMLDivElement> | null>(null);
  const spinTl = useRef<gsap.core.Timeline | null>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  const isActiveRef = useRef(false);
  const targetCornerPositionsRef = useRef<{ x: number; y: number }[] | null>(
    null
  );
  const tickerFnRef = useRef<(() => void) | null>(null);
  const activeStrengthRef = useRef({ current: 0 });

  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const check = () => {
      const hasCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches;
      const hasFinePointer = window.matchMedia?.("(pointer: fine)").matches;
      const isSmallScreen = window.innerWidth <= 768;
      const isTouchOnly = (hasCoarsePointer && !hasFinePointer) || isSmallScreen;
      setEnabled(!isTouchOnly);
    };
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  const constants = useMemo(
    () => ({
      borderWidth: 2.5,
      cornerSize: 11,
    }),
    []
  );

  const moveCursor = useCallback((x: number, y: number) => {
    if (!cursorRef.current) return;
    gsap.to(cursorRef.current, {
      x,
      y,
      duration: 0.1,
      ease: "power3.out",
      overwrite: "auto",
    });
  }, []);

  useEffect(() => {
    if (!enabled || !cursorRef.current) return;

    const originalCursor = document.body.style.cursor;
    if (hideDefaultCursor) {
      document.body.style.cursor = "none";
    }

    const cursor = cursorRef.current;
    cornersRef.current = cursor.querySelectorAll<HTMLDivElement>(
      ".target-cursor-corner"
    );

    let activeTarget: Element | null = null;
    let currentLeaveHandler: (() => void) | null = null;
    let resumeTimeout: ReturnType<typeof setTimeout> | null = null;

    const cleanupTarget = (target: Element) => {
      if (currentLeaveHandler) {
        target.removeEventListener("mouseleave", currentLeaveHandler);
      }
      currentLeaveHandler = null;
    };

    gsap.set(cursor, {
      xPercent: -50,
      yPercent: -50,
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      opacity: 0,
    });

    const createSpinTimeline = () => {
      if (spinTl.current) {
        spinTl.current.kill();
      }
      spinTl.current = gsap.timeline({ repeat: -1 }).to(cursor, {
        rotation: "+=360",
        duration: spinDuration,
        ease: "none",
      });
    };

    createSpinTimeline();

    const tickerFn = () => {
      if (
        !targetCornerPositionsRef.current ||
        !cursorRef.current ||
        !cornersRef.current
      ) {
        return;
      }

      const strength = activeStrengthRef.current.current;
      if (strength === 0) return;

      const cursorX = gsap.getProperty(cursorRef.current, "x") as number;
      const cursorY = gsap.getProperty(cursorRef.current, "y") as number;

      const corners = Array.from(cornersRef.current);
      corners.forEach((corner, i) => {
        const currentX = gsap.getProperty(corner, "x") as number;
        const currentY = gsap.getProperty(corner, "y") as number;

        const targetX = targetCornerPositionsRef.current![i].x - cursorX;
        const targetY = targetCornerPositionsRef.current![i].y - cursorY;

        const finalX = currentX + (targetX - currentX) * strength;
        const finalY = currentY + (targetY - currentY) * strength;

        const duration = strength >= 0.99 ? (parallaxOn ? 0.2 : 0) : 0.05;

        gsap.to(corner, {
          x: finalX,
          y: finalY,
          duration,
          ease: duration === 0 ? "none" : "power1.out",
          overwrite: "auto",
        });
      });
    };

    tickerFnRef.current = tickerFn;

    let revealed = false;
    const moveHandler = (e: MouseEvent) => {
      if (!revealed && cursorRef.current) {
        revealed = true;
        gsap.to(cursorRef.current, { opacity: 1, duration: 0.2 });
      }
      moveCursor(e.clientX, e.clientY);
    };
    window.addEventListener("mousemove", moveHandler, { passive: true });

    const scrollHandler = () => {
      if (!activeTarget || !cursorRef.current) return;
      const mouseX = gsap.getProperty(cursorRef.current, "x") as number;
      const mouseY = gsap.getProperty(cursorRef.current, "y") as number;
      const elementUnderMouse = document.elementFromPoint(mouseX, mouseY);
      const isStillOverTarget =
        elementUnderMouse &&
        (elementUnderMouse === activeTarget ||
          elementUnderMouse.closest(targetSelector) === activeTarget);
      if (!isStillOverTarget && currentLeaveHandler) {
        currentLeaveHandler();
      }
    };
    window.addEventListener("scroll", scrollHandler, { passive: true });

    const mouseDownHandler = () => {
      if (!dotRef.current || !cursorRef.current) return;
      gsap.to(dotRef.current, { scale: 0.7, duration: 0.2 });
      gsap.to(cursorRef.current, { scale: 0.92, duration: 0.16 });
    };

    const mouseUpHandler = () => {
      if (!dotRef.current || !cursorRef.current) return;
      gsap.to(dotRef.current, { scale: 1, duration: 0.2 });
      gsap.to(cursorRef.current, { scale: 1, duration: 0.16 });
    };

    window.addEventListener("mousedown", mouseDownHandler);
    window.addEventListener("mouseup", mouseUpHandler);

    const enterHandler = (e: MouseEvent) => {
      const directTarget = e.target as Element | null;
      if (!directTarget) return;

      // Ignore text inputs so user keeps crisp native I-beam cursor
      if (
        directTarget.closest(
          "input, textarea, select, [contenteditable='true']"
        )
      ) {
        return;
      }

      const target = directTarget.closest(targetSelector);
      if (!target || !cursorRef.current || !cornersRef.current) return;
      if (activeTarget === target) return;

      // Skip disabled controls
      if (
        (target as HTMLButtonElement).disabled ||
        target.getAttribute("aria-disabled") === "true"
      ) {
        return;
      }

      if (activeTarget) {
        cleanupTarget(activeTarget);
      }
      if (resumeTimeout) {
        clearTimeout(resumeTimeout);
        resumeTimeout = null;
      }

      activeTarget = target;
      const corners = Array.from(cornersRef.current);
      corners.forEach((corner) => gsap.killTweensOf(corner));

      gsap.killTweensOf(cursorRef.current, "rotation");
      spinTl.current?.pause();
      gsap.set(cursorRef.current, { rotation: 0 });

      const rect = target.getBoundingClientRect();
      const { borderWidth, cornerSize } = constants;
      const cursorX = gsap.getProperty(cursorRef.current, "x") as number;
      const cursorY = gsap.getProperty(cursorRef.current, "y") as number;

      targetCornerPositionsRef.current = [
        { x: rect.left - borderWidth, y: rect.top - borderWidth },
        { x: rect.right + borderWidth - cornerSize, y: rect.top - borderWidth },
        {
          x: rect.right + borderWidth - cornerSize,
          y: rect.bottom + borderWidth - cornerSize,
        },
        {
          x: rect.left - borderWidth,
          y: rect.bottom + borderWidth - cornerSize,
        },
      ];

      isActiveRef.current = true;
      gsap.ticker.add(tickerFnRef.current!);

      gsap.to(activeStrengthRef.current, {
        current: 1,
        duration: hoverDuration,
        ease: "power2.out",
      });

      corners.forEach((corner, i) => {
        gsap.to(corner, {
          x: targetCornerPositionsRef.current![i].x - cursorX,
          y: targetCornerPositionsRef.current![i].y - cursorY,
          duration: hoverDuration,
          ease: "power2.out",
        });
      });

      const leaveHandler = () => {
        if (tickerFnRef.current) {
          gsap.ticker.remove(tickerFnRef.current);
        }

        isActiveRef.current = false;
        targetCornerPositionsRef.current = null;
        gsap.set(activeStrengthRef.current, { current: 0, overwrite: true });
        activeTarget = null;

        if (cornersRef.current) {
          const cs = Array.from(cornersRef.current);
          gsap.killTweensOf(cs);
          const { cornerSize: sz } = constants;
          const positions = [
            { x: -sz * 1.35, y: -sz * 1.35 },
            { x: sz * 0.35, y: -sz * 1.35 },
            { x: sz * 0.35, y: sz * 0.35 },
            { x: -sz * 1.35, y: sz * 0.35 },
          ];
          const tl = gsap.timeline();
          cs.forEach((corner, idx) => {
            tl.to(
              corner,
              {
                x: positions[idx].x,
                y: positions[idx].y,
                duration: 0.28,
                ease: "power3.out",
              },
              0
            );
          });
        }

        resumeTimeout = setTimeout(() => {
          if (!activeTarget && cursorRef.current && spinTl.current) {
            const currentRotation = gsap.getProperty(
              cursorRef.current,
              "rotation"
            ) as number;
            const normalizedRotation = currentRotation % 360;
            spinTl.current.kill();
            spinTl.current = gsap.timeline({ repeat: -1 }).to(cursorRef.current, {
              rotation: "+=360",
              duration: spinDuration,
              ease: "none",
            });
            gsap.to(cursorRef.current, {
              rotation: normalizedRotation + 360,
              duration: spinDuration * (1 - normalizedRotation / 360),
              ease: "none",
              onComplete: () => {
                spinTl.current?.restart();
              },
            });
          }
          resumeTimeout = null;
        }, 50);

        cleanupTarget(target);
      };

      currentLeaveHandler = leaveHandler;
      target.addEventListener("mouseleave", leaveHandler);
    };

    window.addEventListener("mouseover", enterHandler, { passive: true });

    return () => {
      if (tickerFnRef.current) {
        gsap.ticker.remove(tickerFnRef.current);
      }
      window.removeEventListener("mousemove", moveHandler);
      window.removeEventListener("mouseover", enterHandler);
      window.removeEventListener("scroll", scrollHandler);
      window.removeEventListener("mousedown", mouseDownHandler);
      window.removeEventListener("mouseup", mouseUpHandler);

      if (activeTarget) {
        cleanupTarget(activeTarget);
      }
      if (resumeTimeout) {
        clearTimeout(resumeTimeout);
      }
      spinTl.current?.kill();
      document.body.style.cursor = originalCursor;
      isActiveRef.current = false;
      targetCornerPositionsRef.current = null;
      activeStrengthRef.current.current = 0;
    };
  }, [
    targetSelector,
    spinDuration,
    moveCursor,
    constants,
    hideDefaultCursor,
    enabled,
    hoverDuration,
    parallaxOn,
  ]);

  if (!enabled) return null;

  const sz = constants.cornerSize;

  return (
    <div
      ref={cursorRef}
      data-smooth-cursor="true"
      aria-hidden="true"
      className="fixed top-0 left-0 w-0 h-0 pointer-events-none z-[9999] will-change-transform"
    >
      {/* Center Dot */}
      <div
        ref={dotRef}
        className="absolute left-1/2 top-1/2 w-1.5 h-1.5 bg-accent rounded-full -translate-x-1/2 -translate-y-1/2 will-change-transform"
      />
      {/* Top-Left Bracket */}
      <div
        style={{
          width: sz,
          height: sz,
          transform: `translate(${-sz * 1.35}px, ${-sz * 1.35}px)`,
        }}
        className="target-cursor-corner absolute left-0 top-0 border-[2.5px] border-ink border-r-0 border-b-0 will-change-transform"
      />
      {/* Top-Right Bracket */}
      <div
        style={{
          width: sz,
          height: sz,
          transform: `translate(${sz * 0.35}px, ${-sz * 1.35}px)`,
        }}
        className="target-cursor-corner absolute left-0 top-0 border-[2.5px] border-ink border-l-0 border-b-0 will-change-transform"
      />
      {/* Bottom-Right Bracket */}
      <div
        style={{
          width: sz,
          height: sz,
          transform: `translate(${sz * 0.35}px, ${sz * 0.35}px)`,
        }}
        className="target-cursor-corner absolute left-0 top-0 border-[2.5px] border-ink border-l-0 border-t-0 will-change-transform"
      />
      {/* Bottom-Left Bracket */}
      <div
        style={{
          width: sz,
          height: sz,
          transform: `translate(${-sz * 1.35}px, ${sz * 0.35}px)`,
        }}
        className="target-cursor-corner absolute left-0 top-0 border-[2.5px] border-ink border-r-0 border-t-0 will-change-transform"
      />
    </div>
  );
}

export default TargetCursor;
