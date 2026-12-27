"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DepthCarouselItem {
  id: string;
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
}

interface DepthCarouselProps {
  items: DepthCarouselItem[];
  activeIndex?: number;
  onActiveChange?: (index: number) => void;
  onCenterClick?: (index: number) => void;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Interactive 3D Perspective Stack Carousel:
 * - Active frame sits front-and-center; adjacent frames recede along Z-axis
 * - Balanced near-square card geometry accommodates both landscape and portrait photography
 * - Supports drag/swipe, non-passive horizontal wheel/touch lock (never triggers browser Back/Forward),
 *   keyboard ArrowLeft/ArrowRight, and click-to-inspect lightbox
 */
export function DepthCarousel({
  items,
  activeIndex,
  onActiveChange,
  onCenterClick,
  reducedMotion = false,
  className,
}: DepthCarouselProps) {
  const [internalActive, setInternalActive] = useState(0);
  const active = activeIndex !== undefined ? activeIndex : internalActive;
  const setActive = useCallback(
    (next: number | ((prev: number) => number)) => {
      const resolved = typeof next === "function" ? next(active) : next;
      if (activeIndex === undefined) {
        setInternalActive(resolved);
      }
      onActiveChange?.(resolved);
    },
    [active, activeIndex, onActiveChange]
  );

  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [cardMetrics, setCardMetrics] = useState({ width: 380, spread: 235 });
  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    pointerId: number;
    captured: boolean;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const wheelLockRef = useRef(0);

  const count = items.length;

  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) {
        setCardMetrics({ width: 256, spread: 132 });
      } else if (window.innerWidth < 1024) {
        setCardMetrics({ width: 340, spread: 195 });
      } else {
        setCardMetrics({ width: 420, spread: 255 });
      }
    };
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (active >= count && count > 0) {
      setActive(0);
    }
  }, [active, count, setActive]);

  const step = useCallback(
    (dir: 1 | -1) => {
      if (count <= 1) return;
      setActive((prev) => (prev + dir + count) % count);
    },
    [count, setActive]
  );

  const getOffset = (idx: number) => {
    let diff = idx - active;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
      captured: false,
      moved: false,
    };
    setIsDragging(true);
    setDragX(0);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStartRef.current;
    if (!st) return;
    const dx = e.clientX - st.x;
    const dy = e.clientY - st.y;

    if (!st.captured && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
      dragStartRef.current = null;
      setIsDragging(false);
      setDragX(0);
      return;
    }

    if (!st.captured && Math.abs(dx) > 8) {
      st.captured = true;
      st.moved = true;
      try {
        e.currentTarget.setPointerCapture(st.pointerId);
      } catch {
        // ignore pointer capture errors
      }
    }

    if (st.captured) {
      setDragX(dx);
    }
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStartRef.current;
    if (!st) return;
    if (st.captured) {
      try {
        e.currentTarget.releasePointerCapture(st.pointerId);
      } catch {
        // ignore
      }
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 140);
    }

    const threshold = 36;
    if (dragX <= -threshold) step(1);
    else if (dragX >= threshold) step(-1);
    dragStartRef.current = null;
    setIsDragging(false);
    setDragX(0);
  };

  // Non-passive listeners stop horizontal trackpad/touch swipe from triggering browser Back/Forward
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || count <= 1) return;

    const handleNativeWheel = (e: WheelEvent) => {
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const isShiftWheel = e.shiftKey && Math.abs(e.deltaY) > 0;
      if (!isHorizontal && !isShiftWheel) return;

      e.preventDefault();
      e.stopPropagation();

      const delta = isHorizontal ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 14) return;

      const now = performance.now();
      if (now - wheelLockRef.current < 320) return;
      wheelLockRef.current = now;
      step(delta > 0 ? 1 : -1);
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let touchLockedAxis: "x" | "y" | null = null;

    const handleTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      touchLockedAxis = null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;

      if (!touchLockedAxis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
        touchLockedAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      }

      if (touchLockedAxis === "x") {
        e.preventDefault();
      }
    };

    stage.addEventListener("wheel", handleNativeWheel, { passive: false });
    stage.addEventListener("touchstart", handleTouchStart, { passive: true });
    stage.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      stage.removeEventListener("wheel", handleNativeWheel);
      stage.removeEventListener("touchstart", handleTouchStart);
      stage.removeEventListener("touchmove", handleTouchMove);
    };
  }, [count, step]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  if (count === 0) return null;

  const activeItem = items[active];
  const cardHeight = Math.round(cardMetrics.width * 0.86);

  return (
    <div
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Documentation 3D Stack"
      onKeyDown={onKeyDown}
      className={cn(
        "relative w-full select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[6px]",
        className
      )}
    >
      {/* 3D Perspective Stage */}
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        style={{
          height: cardHeight + 56,
          perspective: "1300px",
          touchAction: "pan-y",
          overscrollBehaviorX: "contain",
        }}
        className={cn(
          "relative w-full flex items-center justify-center overflow-hidden",
          isDragging ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        {items.map((item, idx) => {
          const offset = getOffset(idx);
          const abs = Math.abs(offset);
          if (abs > 2) return null;

          const dragFraction = isDragging
            ? Math.max(-0.5, Math.min(0.5, dragX / cardMetrics.spread))
            : 0;
          const effOffset = offset + dragFraction;
          const effAbs = Math.abs(effOffset);

          const translateX = effOffset * cardMetrics.spread;
          const translateZ = -effAbs * 155;
          const rotateY = -effOffset * 15;
          const scale = Math.max(0.7, 1 - effAbs * 0.14);
          const opacity = Math.max(0.3, 1 - effAbs * 0.34);
          const zIndex = 30 - Math.round(effAbs * 10);
          const isCenter = offset === 0;

          return (
            <motion.button
              key={item.id}
              type="button"
              aria-label={
                isCenter ? `Inspect ${item.alt}` : `Focus ${item.alt}`
              }
              onClick={() => {
                if (suppressClickRef.current) return;
                if (isCenter) {
                  onCenterClick?.(idx);
                } else {
                  setActive(idx);
                }
              }}
              animate={{
                x: translateX,
                z: translateZ,
                rotateY,
                scale,
                opacity,
              }}
              transition={
                reducedMotion || isDragging
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 260, damping: 28, mass: 0.9 }
              }
              style={{
                width: cardMetrics.width,
                height: cardHeight,
                zIndex,
                transformStyle: "preserve-3d",
              }}
              className={cn(
                "group absolute rounded-[6px] overflow-hidden border bg-paper transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                isCenter
                  ? "border-ink/35 shadow-[0_28px_64px_-22px_rgba(0,0,0,0.65)] cursor-zoom-in"
                  : "border-ink/15 shadow-[0_14px_30px_-16px_rgba(0,0,0,0.45)] cursor-pointer"
              )}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                draggable={false}
                sizes="(max-width: 640px) 256px, (max-width: 1024px) 340px, 420px"
                className="object-cover pointer-events-none"
              />
              <span className="pointer-events-none absolute top-3 left-3 px-2 py-0.5 rounded-[2px] bg-black/65 text-white font-mono text-[10px] tracking-[0.14em]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              {isCenter ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-3 w-8 h-8 rounded-[3px] bg-black/65 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>
              ) : (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-black/30"
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Caption & Stepper Bar */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4 px-1">
        <div className="min-w-0 text-center sm:text-left">
          <p className="font-display font-semibold text-base sm:text-lg text-ink truncate">
            {activeItem?.title || `Frame ${String(active + 1).padStart(2, "0")}`}
          </p>
          {activeItem?.subtitle && (
            <p className="text-xs sm:text-sm text-muted truncate max-w-lg mt-0.5">
              {activeItem.subtitle}
            </p>
          )}
        </div>

        {count > 1 && (
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Foto sebelumnya"
              className="w-11 h-11 inline-flex items-center justify-center rounded-[4px] border border-ink/20 bg-paper text-ink hover:bg-ink hover:text-canvas active:scale-95 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="font-mono text-xs tracking-[0.16em] text-muted px-2 tabular-nums">
              {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Foto berikutnya"
              className="w-11 h-11 inline-flex items-center justify-center rounded-[4px] border border-ink/20 bg-paper text-ink hover:bg-ink hover:text-canvas active:scale-95 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
