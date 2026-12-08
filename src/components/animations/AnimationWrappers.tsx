"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { useAnimationConfig } from "./LenisGsapProvider";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function TextReveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { gsapEnabled, intensity } = useAnimationConfig();

  useEffect(() => {
    if (!gsapEnabled || !ref.current) return;
    const distance =
      intensity === "subtle" ? 18 : intensity === "expressive" ? 48 : 30;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y: distance, opacity: 0, clipPath: "inset(0 0 100% 0)" },
        {
          y: 0,
          opacity: 1,
          clipPath: "inset(0 0 0% 0)",
          duration: intensity === "subtle" ? 0.55 : 0.85,
          delay,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 88%",
            once: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [gsapEnabled, intensity, delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export type RevealVariant =
  | "up"
  | "down"
  | "left"
  | "right"
  | "scale"
  | "tilt"
  | "clip"
  | "line-x"
  | "line-y";

export function ScrollReveal({
  children,
  className,
  delay = 0,
  variant = "up",
  duration = 0.52,
  once = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  variant?: RevealVariant;
  duration?: number;
  once?: boolean;
}) {
  const { gsapEnabled, reducedMotion, intensity } = useAnimationConfig();

  if (!gsapEnabled || reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const dist =
    intensity === "subtle" ? 14 : intensity === "expressive" ? 28 : 20;

  const getInitial = () => {
    switch (variant) {
      case "down":
        return { opacity: 0, y: -dist };
      case "left":
        return { opacity: 0, x: -dist };
      case "right":
        return { opacity: 0, x: dist };
      case "scale":
        return { opacity: 0, scale: 0.94 };
      case "tilt":
        return { opacity: 0, y: dist, rotate: -2.2, scale: 0.96 };
      case "clip":
        return { opacity: 0, y: dist * 0.7, clipPath: "inset(0 0 100% 0)" };
      case "line-x":
        return { opacity: 0, scaleX: 0 };
      case "line-y":
        return { opacity: 0, scaleY: 0 };
      case "up":
      default:
        return { opacity: 0, y: dist };
    }
  };

  const getAnimate = () => {
    if (variant === "clip") {
      return { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" };
    }
    if (variant === "line-x") {
      return { opacity: 1, scaleX: 1 };
    }
    if (variant === "line-y") {
      return { opacity: 1, scaleY: 1 };
    }
    return { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 };
  };

  return (
    <motion.div
      initial={getInitial()}
      whileInView={getAnimate()}
      viewport={{ once, amount: "some" }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      style={
        variant === "line-x"
          ? { transformOrigin: "left center" }
          : variant === "line-y"
            ? { transformOrigin: "top center" }
            : undefined
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollStaggerGroup({
  children,
  className,
  stagger = 0.06,
  delay = 0,
  once = false,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  once?: boolean;
}) {
  const { gsapEnabled, reducedMotion } = useAnimationConfig();

  if (!gsapEnabled || reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: "some" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollStaggerItem({
  children,
  className,
  variant = "up",
  duration = 0.45,
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "up" | "left" | "right" | "scale" | "pop";
  duration?: number;
}) {
  const { gsapEnabled, reducedMotion } = useAnimationConfig();

  if (!gsapEnabled || reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const hidden =
    variant === "left"
      ? { opacity: 0, x: -18 }
      : variant === "right"
        ? { opacity: 0, x: 18 }
        : variant === "scale"
          ? { opacity: 0, scale: 0.92 }
          : variant === "pop"
            ? { opacity: 0, scale: 0.8, y: 10 }
            : { opacity: 0, y: 16 };

  return (
    <motion.div
      variants={{
        hidden,
        visible: {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          transition: { duration, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxImage({
  children,
  className,
  speed = 30,
}: {
  children: React.ReactNode;
  className?: string;
  speed?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { gsapEnabled, parallaxEnabled, intensity } = useAnimationConfig();

  useEffect(() => {
    if (!gsapEnabled || !parallaxEnabled || !ref.current) return;
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.innerWidth < 768
    ) {
      return;
    }
    const mult =
      intensity === "subtle" ? 0.5 : intensity === "expressive" ? 1.4 : 1;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y: -speed * mult },
        {
          y: speed * mult,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [gsapEnabled, parallaxEnabled, intensity, speed]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function MagneticButton({
  children,
  className,
  onClick,
  href,
  cursorLabel,
  type = "button",
  disabled = false,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
  cursorLabel?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion, intensity } = useAnimationConfig();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    const strength = intensity === "subtle" ? 0.15 : 0.28;
    const x = (e.clientX - rect.left - rect.width / 2) * strength;
    const y = (e.clientY - rect.top - rect.height / 2) * strength;
    ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = "translate3d(0px, 0px, 0)";
  };

  const content = (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={reducedMotion ? undefined : { scale: 0.97 }}
      className="inline-block transition-transform duration-200 ease-out"
    >
      {href ? (
        <a
          href={href}
          data-cursor-label={cursorLabel}
          className={cn("inline-flex items-center justify-center", className)}
        >
          {children}
        </a>
      ) : (
        <button
          type={type}
          disabled={disabled}
          onClick={onClick}
          data-cursor-label={cursorLabel}
          className={cn("inline-flex items-center justify-center", className)}
        >
          {children}
        </button>
      )}
    </motion.div>
  );

  return content;
}

export function AnimatedDoodle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { doodleAnimationsEnabled } = useAnimationConfig();
  if (!doodleAnimationsEnabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      animate={{ rotate: [-1.5, 1.5, -1.5], y: [0, -4, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}
