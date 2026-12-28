"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useWelcomeIntroState } from "../layout/WelcomeIntro";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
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
  const lenisRef = useRef<Lenis | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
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
      lenisRef.current?.stop();
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      lenisRef.current?.start();
      lenisRef.current?.resize();
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [scrollLocked, introActive]);

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (!settings.smoothScrollEnabled || reducedMotion) {
      lenisRef.current = null;
      return;
    }

    // Creamy, frame-rate-independent inertial lerp tuned for notched mice & high-Hz displays
    const lenis = new Lenis({
      lerp: 0.068,
      smoothWheel: true,
      wheelMultiplier: 1.05,
      syncTouch: false,
      touchMultiplier: 1.25,
      overscroll: false,
      autoResize: true,
      prevent: (node) => {
        if (node.hasAttribute("data-lenis-prevent")) return true;
        if (node.tagName === "TEXTAREA" && node.scrollHeight > node.clientHeight) {
          return true;
        }
        return false;
      },
    });

    lenisRef.current = lenis;
    if (scrollLocked || introActive) {
      lenis.stop();
    }

    lenis.on("scroll", ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    // Prioritize Lenis BEFORE GSAP renders ScrollTrigger on each VSync tick (eliminates 1-frame parallax judder)
    gsap.ticker.add(tickerCallback, false, true);
    gsap.ticker.lagSmoothing(0);

    // Zero-hitch height sync: defer ScrollTrigger.refresh() while actively scrolling
    let lastHeight = document.body?.scrollHeight ?? 0;
    let debounceTimer: number | null = null;
    const scheduleRefresh = (delayMs: number) => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      debounceTimer = window.setTimeout(() => {
        debounceTimer = null;
        lenis.resize();
        if (lenis.isScrolling) {
          scheduleRefresh(220);
          return;
        }
        ScrollTrigger.refresh();
      }, delayMs);
    };

    const syncDimensions = (force = false) => {
      const nextHeight = document.body?.scrollHeight ?? 0;
      if (!force && Math.abs(nextHeight - lastHeight) < 4) return;
      lastHeight = nextHeight;
      scheduleRefresh(280);
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => syncDimensions(false))
        : null;
    if (resizeObserver && document.body) {
      resizeObserver.observe(document.body);
    }
    const onLoad = () => syncDimensions(true);
    window.addEventListener("load", onLoad);

    return () => {
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      resizeObserver?.disconnect();
      window.removeEventListener("load", onLoad);
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
    // Lock/unlock state is managed by the dedicated effect above without recreating Lenis
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.smoothScrollEnabled, reducedMotion]);

  const scrollTo = useCallback((target: string | number) => {
    const lenis = lenisRef.current;
    const quartOut = (t: number) => 1 - Math.pow(1 - t, 4);

    if (typeof target === "string" && target.startsWith("#")) {
      const panelY = window.__getHorizontalPanelScrollY?.(target.slice(1));
      if (typeof panelY === "number") {
        if (lenis) {
          lenis.scrollTo(panelY, {
            offset: 0,
            duration: 1.35,
            easing: quartOut,
            lock: false,
          });
        } else {
          window.scrollTo({ top: panelY, behavior: "smooth" });
        }
        return;
      }
    }
    if (lenis) {
      lenis.scrollTo(target, {
        offset: typeof target === "number" ? 0 : -72,
        duration: 1.35,
        easing: quartOut,
        lock: false,
      });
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
  }, []);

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
