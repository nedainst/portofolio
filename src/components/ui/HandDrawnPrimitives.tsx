"use client";

import React from "react";
import * as LucideIcons from "lucide-react";
import { cn } from "@/lib/utils";

export function DynamicIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const icons = LucideIcons as unknown as Record<
    string,
    React.ComponentType<{ className?: string }>
  >;
  const IconComponent = icons[name] || LucideIcons.Sparkles;
  return <IconComponent className={cn("w-4 h-4", className)} />;
}

export function ScribbleUnderline({
  className,
  color = "currentColor",
  animated = true,
}: {
  className?: string;
  color?: string;
  animated?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 220 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-full h-3 overflow-visible", className)}
      aria-hidden="true"
    >
      <path
        d="M3 12.5C45 4.5 98 3.5 142 9.5C172 13.5 198 7.5 217 6.5"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        className={animated ? "doodle-draw" : undefined}
      />
      <path
        d="M12 15.5C68 11 124 10 205 12"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.55"
        className={animated ? "doodle-draw" : undefined}
      />
    </svg>
  );
}

export function DoodleArrow({
  className,
  direction = "right",
}: {
  className?: string;
  direction?: "right" | "down" | "curved";
}) {
  if (direction === "down") {
    return (
      <svg
        viewBox="0 0 48 64"
        fill="none"
        className={cn("w-10 h-14", className)}
        aria-hidden="true"
      >
        <path
          d="M22 4C18 19 28 36 24 56M24 56L14 45M24 56L35 46"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (direction === "curved") {
    return (
      <svg
        viewBox="0 0 88 54"
        fill="none"
        className={cn("w-20 h-12", className)}
        aria-hidden="true"
      >
        <path
          d="M6 42C20 12 52 8 78 24M78 24L65 14M78 24L67 34"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 72 28"
      fill="none"
      className={cn("w-16 h-6", className)}
      aria-hidden="true"
    >
      <path
        d="M4 16C22 10 44 12 66 14M66 14L55 5M66 14L54 22"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ImperfectCircle({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <span className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        viewBox="0 0 120 56"
        fill="none"
        className="absolute -inset-x-3 -inset-y-2 w-[calc(100%+1.5rem)] h-[calc(100%+1rem)] pointer-events-none text-accent"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M14 28C10 12 42 5 64 6C92 7 112 16 110 30C108 44 82 51 56 49C28 47 16 39 19 25"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="relative z-10">{children}</span>
    </span>
  );
}

export function SketchStar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={cn("w-6 h-6", className)}
      aria-hidden="true"
    >
      <path
        d="M18 3L20.5 14.5L32 16L21 20.5L23 32L17 22.5L6 26L14 17.5L7 9L16.5 13.5L18 3Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TapeStrip({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none h-6 w-20 bg-lavender/85 border border-ink/30 shadow-[1px_2px_0px_rgba(0,0,0,0.12)] -rotate-3",
        className
      )}
      style={{
        clipPath: "polygon(3% 0%, 97% 4%, 100% 94%, 0% 98%)",
      }}
    />
  );
}

export function SketchFrame({
  children,
  className,
  strokeClassName,
  showFrame = true,
}: {
  children: React.ReactNode;
  className?: string;
  strokeClassName?: string;
  showFrame?: boolean;
}) {
  return (
    <div className={cn("relative", className)}>
      {children}
      {showFrame && (
        <svg
          viewBox="0 0 200 200"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)] text-ink/55 overflow-visible",
            strokeClassName
          )}
        >
          <path
            d="M4 7 C52 2, 148 5, 196 4 C198 54, 195 148, 197 195 C144 198, 56 194, 5 196 C2 146, 6 58, 4 7 Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M9 3 C72 6, 134 2, 193 7"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeOpacity="0.4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
    </div>
  );
}

export function HandBracket({
  side = "left",
  className,
}: {
  side?: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 80"
      fill="none"
      aria-hidden="true"
      className={cn(
        "w-4 h-16 text-ink/40 shrink-0",
        side === "right" && "scale-x-[-1]",
        className
      )}
    >
      <path
        d="M17 3 C7 4, 6 12, 6 24 C6 33, 4 38, 2 40 C5 42, 6 47, 6 57 C6 69, 8 76, 17 77"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SketchDivider({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 12"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("w-full h-3 text-ink/25", className)}
    >
      <path
        d="M2 7C110 3 220 9 340 5C470 2 610 9 798 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeDasharray="6 5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SectionHeading({
  number,
  eyebrow,
  title,
  annotation,
  doodlesVisible = true,
  className,
}: {
  number: string;
  eyebrow: string;
  title: string;
  annotation?: string;
  doodlesVisible?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("mb-12 md:mb-16", className)}>
      <div className="flex items-center gap-3 mb-3">
        <span className="font-mono text-xs uppercase tracking-[0.2em] px-2.5 py-1 border border-ink/30 rounded-full">
          {number}
        </span>
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
          {eyebrow}
        </span>
        {doodlesVisible && annotation && (
          <span className="hidden sm:inline-block font-hand text-xl text-accent -rotate-2 ml-2">
            ← {annotation}
          </span>
        )}
      </div>
      <div className="relative inline-block max-w-4xl min-w-0">
        <h2 className="font-display text-[clamp(1.65rem,6vw,3.75rem)] font-bold tracking-tight leading-[1.02] [overflow-wrap:anywhere]">
          {title}
        </h2>
        {doodlesVisible && (
          <ScribbleUnderline
            className="mt-2 max-w-[260px] text-orange"
            animated
          />
        )}
      </div>
    </div>
  );
}
