"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CinematicIntroSequence,
  type CinematicIntroMeta,
} from "../intro/CinematicIntroSequence";
import { DEFAULT_SECTION_COPY } from "@/lib/section-copy";

const STORAGE_KEY = "portfolio_welcome_seen";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type WelcomeMeta = CinematicIntroMeta;

interface WelcomeContextValue {
  introActive: boolean;
  introRevealed: boolean;
  notifyPortfolioReady: (meta: WelcomeMeta) => void;
  replayIntro: () => void;
}

const WelcomeContext = createContext<WelcomeContextValue>({
  introActive: false,
  introRevealed: true,
  notifyPortfolioReady: () => {},
  replayIntro: () => {},
});

export function useWelcomeIntroState() {
  return useContext(WelcomeContext);
}

export function WelcomeHomeGate({
  children,
  initialMeta,
}: {
  children: React.ReactNode;
  initialMeta?: WelcomeMeta;
}) {
  // Open straight into the Hero Parallax (like reference), only run intro on ?intro=1 or replayIntro()
  const [introActive, setIntroActive] = useState(false);
  const [introRevealed, setIntroRevealed] = useState(true);
  const [portfolioReady, setPortfolioReady] = useState(Boolean(initialMeta));
  const [replayNonce, setReplayNonce] = useState(0);
  const [meta, setMeta] = useState<WelcomeMeta>(
    initialMeta ?? {
      logoText: "MOVETHIEYY",
      ownerName: "THIEYY",
      mainRole: "Creative Developer",
      doodlesVisible: true,
      previewImages: [],
      copy: DEFAULT_SECTION_COPY.welcome,
    }
  );

  useIsomorphicLayoutEffect(() => {
    if (replayNonce > 0) return;
    if (typeof window === "undefined") return;

    const forceIntro = window.location.search.includes("intro=1");
    if (forceIntro && initialMeta?.copy?.enabled !== false) {
      const raf = window.requestAnimationFrame(() => {
        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
        setIntroRevealed(false);
        setIntroActive(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }, [initialMeta?.copy?.enabled, replayNonce]);

  const notifyPortfolioReady = useCallback((nextMeta: WelcomeMeta) => {
    setMeta((prev) => ({
      ...prev,
      ...nextMeta,
      previewImages:
        nextMeta.previewImages && nextMeta.previewImages.length > 0
          ? nextMeta.previewImages
          : prev.previewImages,
    }));
    setPortfolioReady(true);

    if (nextMeta.copy && nextMeta.copy.enabled === false) {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
        document.documentElement.dataset.skipWelcome = "1";
      } catch {
        // ignore
      }
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      setIntroRevealed(true);
      setIntroActive(false);
    }
  }, []);

  const handleRevealStart = useCallback(() => {
    setIntroRevealed(true);
  }, []);

  const handleFinish = useCallback(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
      document.documentElement.dataset.skipWelcome = "1";
    } catch {
      // ignore
    }
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    setIntroRevealed(true);
    setIntroActive(false);

    window.setTimeout(() => {
      try {
        ScrollTrigger.refresh();
      } catch {
        // ignore
      }
    }, 120);
  }, []);

  const replayIntro = useCallback(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    try {
      sessionStorage.removeItem(STORAGE_KEY);
      delete document.documentElement.dataset.skipWelcome;
    } catch {
      // ignore
    }

    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    setIntroRevealed(false);
    setReplayNonce((n) => n + 1);
    setIntroActive(true);
  }, []);

  return (
    <WelcomeContext.Provider
      value={{ introActive, introRevealed, notifyPortfolioReady, replayIntro }}
    >
      {introActive && (
        <CinematicIntroSequence
          key={replayNonce}
          meta={meta}
          portfolioReady={portfolioReady}
          onRevealStart={handleRevealStart}
          onFinish={handleFinish}
        />
      )}
      {children}
    </WelcomeContext.Provider>
  );
}
