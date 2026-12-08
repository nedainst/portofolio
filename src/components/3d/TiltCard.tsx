"use client";

import React, { useRef, useState } from "react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  cursorLabel?: string;
}

export function TiltCard({
  children,
  className,
  maxTilt = 8,
  cursorLabel,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { cards3dEnabled, intensity } = useAnimationConfig();
  const [transform, setTransform] = useState(
    "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)"
  );
  const [shinePos, setShinePos] = useState({ x: 50, y: 50, opacity: 0 });

  const effectiveTilt =
    intensity === "subtle"
      ? maxTilt * 0.6
      : intensity === "expressive"
      ? maxTilt * 1.25
      : maxTilt;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cards3dEnabled || !cardRef.current) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * effectiveTilt * 2;
    const rotateX = (0.5 - py) * effectiveTilt * 2;

    setTransform(
      `perspective(1000px) rotateX(${rotateX.toFixed(
        2
      )}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`
    );
    setShinePos({ x: px * 100, y: py * 100, opacity: 0.14 });
  };

  const handleMouseLeave = () => {
    setTransform(
      "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)"
    );
    setShinePos((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      data-cursor-label={cursorLabel}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: cards3dEnabled ? transform : undefined,
        transformStyle: "preserve-3d",
      }}
      className={cn(
        "relative transition-transform duration-300 ease-out will-change-transform",
        className
      )}
    >
      {children}
      {cards3dEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: shinePos.opacity,
            background: `radial-gradient(circle at ${shinePos.x}% ${shinePos.y}%, rgba(255,255,255,0.7), transparent 60%)`,
          }}
        />
      )}
    </div>
  );
}

export function Project3DCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <TiltCard maxTilt={7} cursorLabel="View" className={className}>
      {children}
    </TiltCard>
  );
}

export function Skill3DCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <TiltCard maxTilt={10} className={className}>
      {children}
    </TiltCard>
  );
}

export function Profile3DCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <TiltCard maxTilt={6} cursorLabel="Hello!" className={className}>
      {children}
    </TiltCard>
  );
}

export function InteractiveImageCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <TiltCard maxTilt={6} className={className}>
      {children}
    </TiltCard>
  );
}
