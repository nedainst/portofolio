"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useAnimationConfig } from "./animations/LenisGsapProvider";
import { cn } from "@/lib/utils";

function useElementWidth<T extends HTMLElement>(
  ref: React.RefObject<T | null>
): number {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    function updateWidth() {
      if (ref.current) {
        setWidth(ref.current.offsetWidth);
      }
    }
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [ref]);

  return width;
}

function wrap(min: number, max: number, v: number): number {
  const range = max - min;
  if (range === 0) return min;
  const mod = (((v - min) % range) + range) % range;
  return mod + min;
}

interface VelocityRowProps {
  children: React.ReactNode;
  baseVelocity: number;
  damping?: number;
  stiffness?: number;
  numCopies?: number;
  velocityMapping?: { input: [number, number]; output: [number, number] };
  className?: string;
  reducedMotion?: boolean;
}

function VelocityRow({
  children,
  baseVelocity,
  damping = 50,
  stiffness = 400,
  numCopies = 6,
  velocityMapping = { input: [0, 1000], output: [0, 5] },
  className,
  reducedMotion = false,
}: VelocityRowProps) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping,
    stiffness,
  });
  const velocityFactor = useTransform(
    smoothVelocity,
    velocityMapping.input,
    velocityMapping.output,
    { clamp: false }
  );

  const copyRef = useRef<HTMLSpanElement>(null);
  const copyWidth = useElementWidth(copyRef);

  const x = useTransform(baseX, (v) => {
    if (copyWidth === 0) return "0px";
    return `${wrap(-copyWidth, 0, v)}px`;
  });

  const directionFactor = useRef<number>(1);

  useAnimationFrame((_t, delta) => {
    if (reducedMotion || copyWidth === 0) return;

    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);

    const vf = velocityFactor.get();
    if (vf < 0) {
      directionFactor.current = -1;
    } else if (vf > 0) {
      directionFactor.current = 1;
    }

    moveBy += directionFactor.current * moveBy * vf;
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div className="relative overflow-hidden whitespace-nowrap">
      <motion.div
        style={{ x }}
        className="inline-flex flex-nowrap items-center whitespace-nowrap will-change-transform"
      >
        {Array.from({ length: numCopies }).map((_, i) => (
          <span
            key={i}
            ref={i === 0 ? copyRef : null}
            className={cn("inline-flex items-center shrink-0", className)}
          >
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export interface ScrollVelocityProps {
  texts: string[];
  velocity?: number;
  className?: string;
  damping?: number;
  stiffness?: number;
  numCopies?: number;
}

export function ScrollVelocity({
  texts,
  velocity = 70,
  className,
  damping = 50,
  stiffness = 400,
  numCopies = 6,
}: ScrollVelocityProps) {
  const { reducedMotion } = useAnimationConfig();
  const cleanTexts = texts.map((t) => t.trim()).filter(Boolean);
  if (cleanTexts.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="relative border-t border-ink/15 bg-canvas py-5 sm:py-7 overflow-hidden select-none"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
      }}
    >
      <div className="space-y-1.5 sm:space-y-2">
        {cleanTexts.map((text, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <VelocityRow
              key={`${idx}-${text}`}
              baseVelocity={isEven ? velocity : -velocity}
              damping={damping}
              stiffness={stiffness}
              numCopies={numCopies}
              reducedMotion={reducedMotion}
              className={cn(
                "font-display uppercase tracking-[-0.03em] leading-[1.08] text-[clamp(1.65rem,4.6vw,3.4rem)]",
                isEven ? "text-ink/90" : "text-ink/30",
                className
              )}
            >
              <span className="px-4 sm:px-6">{text}</span>
              <span className="text-accent/80 text-[0.55em] leading-none">
                ◆
              </span>
            </VelocityRow>
          );
        })}
      </div>
    </div>
  );
}
