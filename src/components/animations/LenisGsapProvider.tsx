"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useWelcomeIntroState } from "../layout/WelcomeIntro";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export type StrokeTextPlacement =
  | "hero"
  | "hero-about"
  | "hero-about-projects"
  | "all";

export interface StrokeTextConfig {
  enabled: boolean;
  content: string;
  placement: StrokeTextPlacement;
  fontSize: number;
  strokeWidth: number;
  strokeColor: string;
  opacity: number;
  showHero: boolean;
  showAbout: boolean;
  showProjects: boolean;
  showContact: boolean;
}

export interface AnimationConfig {
  gsapEnabled: boolean;
  smoothScrollEnabled: boolean;
  scenes3dEnabled: boolean;
  cards3dEnabled: boolean;
  parallaxEnabled: boolean;
  customCursorEnabled: boolean;
  particlesEnabled: boolean;
  doodleAnimationsEnabled: boolean;
  pageTransitionsEnabled: boolean;
  intensity: "subtle" | "balanced" | "expressive";
  strokeText: StrokeTextConfig;
  reducedMotion: boolean;
  introRevealed: boolean;
  setIntroRevealed: (revealed: boolean) => void;
  setScrollLocked: (locked: boolean) => void;
  scrollTo: (target: string | number) => void;
}

const defaultStrokeText: StrokeTextConfig = {
  enabled: true,
  content: "SWISS ATELIER",
  placement: "hero-about-projects",
  fontSize: 112,
  strokeWidth: 1.25,
  strokeColor: "",
  opacity: 0.22,
  showHero: true,
  showAbout: true,
  showProjects: true,
  showContact: false,
};

const defaultConfig: AnimationConfig = {
  gsapEnabled: true,
  smoothScrollEnabled: true,
  scenes3dEnabled: true,
  cards3dEnabled: true,
  parallaxEnabled: true,
  customCursorEnabled: true,
  particlesEnabled: true,
  doodleAnimationsEnabled: true,
  pageTransitionsEnabled: true,
  intensity: "balanced",
  strokeText: defaultStrokeText,
  reducedMotion: false,
  introRevealed: true,
  setIntroRevealed: () => {},
  setScrollLocked: () => {},
  scrollTo: () => {},
};

const AnimationContext = createContext<AnimationConfig>(defaultConfig);

export function useAnimationConfig() {
  return useContext(AnimationContext);
}

interface ProviderProps {
  children: React.ReactNode;
  settings: {
    gsapEnabled: boolean;
    smoothScrollEnabled: boolean;
    scenes3dEnabled: boolean;
    cards3dEnabled: boolean;
    parallaxEnabled: boolean;
    customCursorEnabled: boolean;
    particlesEnabled: boolean;
    doodleAnimationsEnabled: boolean;
    pageTransitionsEnabled: boolean;
    intensity: string;
    strokeTextEnabled?: boolean;
    strokeTextContent?: string;
    strokeTextPlacement?: string;
    strokeTextSize?: number;
    strokeTextWidth?: number;
    strokeTextColor?: string;
    strokeTextOpacity?: number;
  };
}

export function LenisGsapProvider({ children, settings }: ProviderProps) {
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [scrollLocked, setScrollLockedState] = useState(false);
  const [introRevealed, setIntroRevealedState] = useState(true);
  const { introActive } = useWelcomeIntroState();

  const setScrollLocked = useCallback((locked: boolean) => {
    setScrollLockedState(locked);
  }, []);

  const setIntroRevealed = useCallback((revealed: boolean) => {
    setIntroRevealedState(revealed);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const locked = scrollLocked || introActive;
    if (locked) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      lenisInstance?.stop();
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      lenisInstance?.start();
      lenisInstance?.resize();
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [scrollLocked, introActive, lenisInstance]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!settings.smoothScrollEnabled || reducedMotion) {
      setLenisInstance(null);
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
      autoResize: true,
    });

    setLenisInstance(lenis);

    lenis.on("scroll", ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    // Keep Lenis scroll limits & GSAP ScrollTrigger synced whenever async data (GitHub, Steam, Achievements) changes page height
    let resizeRaf = 0;
    const syncDimensions = () => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      resizeRaf = window.requestAnimationFrame(() => {
        lenis.resize();
        ScrollTrigger.refresh();
      });
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(syncDimensions)
        : null;
    if (resizeObserver && document.body) {
      resizeObserver.observe(document.body);
    }
    window.addEventListener("load", syncDimensions);

    return () => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      resizeObserver?.disconnect();
      window.removeEventListener("load", syncDimensions);
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      setLenisInstance(null);
    };
  }, [settings.smoothScrollEnabled, reducedMotion]);

  const scrollTo = (target: string | number) => {
    if (typeof target === "string" && target.startsWith("#")) {
      const panelY = window.__getHorizontalPanelScrollY?.(target.slice(1));
      if (typeof panelY === "number") {
        if (lenisInstance) {
          lenisInstance.scrollTo(panelY, { offset: 0 });
        } else {
          window.scrollTo({ top: panelY, behavior: "smooth" });
        }
        return;
      }
    }
    if (lenisInstance) {
      lenisInstance.scrollTo(
        target,
        typeof target === "number" ? { offset: 0 } : { offset: -72 }
      );
      return;
    }
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    } else if (typeof target === "string") {
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const intensity: "subtle" | "balanced" | "expressive" =
    settings.intensity === "subtle" || settings.intensity === "expressive"
      ? settings.intensity
      : "balanced";

  const stEnabled = settings.strokeTextEnabled ?? true;
  const rawPlacement = settings.strokeTextPlacement || "hero-about-projects";
  const placement: StrokeTextPlacement =
    rawPlacement === "hero" ||
    rawPlacement === "hero-about" ||
    rawPlacement === "hero-about-projects" ||
    rawPlacement === "all"
      ? rawPlacement
      : "hero-about-projects";

  const strokeText: StrokeTextConfig = {
    enabled: stEnabled,
    content: (settings.strokeTextContent || "SWISS ATELIER").trim() || "SWISS ATELIER",
    placement,
    fontSize: Math.min(200, Math.max(48, Number(settings.strokeTextSize ?? 112))),
    strokeWidth: Math.min(4, Math.max(0.5, Number(settings.strokeTextWidth ?? 1.25))),
    strokeColor: (settings.strokeTextColor || "").trim(),
    opacity: Math.min(1, Math.max(0.05, Number(settings.strokeTextOpacity ?? 0.22))),
    showHero: stEnabled,
    showAbout:
      stEnabled &&
      (placement === "hero-about" ||
        placement === "hero-about-projects" ||
        placement === "all"),
    showProjects:
      stEnabled &&
      (placement === "hero-about-projects" || placement === "all"),
    showContact: stEnabled && placement === "all",
  };

  return (
    <AnimationContext.Provider
      value={{
        gsapEnabled: settings.gsapEnabled && !reducedMotion,
        smoothScrollEnabled: settings.smoothScrollEnabled && !reducedMotion,
        scenes3dEnabled: settings.scenes3dEnabled,
        cards3dEnabled: settings.cards3dEnabled && !reducedMotion,
        parallaxEnabled: settings.parallaxEnabled && !reducedMotion,
        customCursorEnabled: settings.customCursorEnabled && !reducedMotion,
        particlesEnabled: settings.particlesEnabled && !reducedMotion,
        doodleAnimationsEnabled:
          settings.doodleAnimationsEnabled && !reducedMotion,
        pageTransitionsEnabled:
          settings.pageTransitionsEnabled && !reducedMotion,
        intensity,
        strokeText,
        reducedMotion,
        introRevealed,
        setIntroRevealed,
        setScrollLocked,
        scrollTo,
      }}
    >
      {children}
    </AnimationContext.Provider>
  );
}
