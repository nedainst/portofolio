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

function shouldSkipIntroOnClient(isDisabled: boolean): boolean {
  if (isDisabled) return true;
  if (typeof window === "undefined") return false;

  const forceIntro = window.location.search.includes("intro=1");
  if (forceIntro) {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
      delete document.documentElement.dataset.skipWelcome;
    } catch {
      // ignore storage errors
    }
    return false;
  }

  let seen = false;
  try {
    seen = sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    seen = false;
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return seen || reduced;
}

export function WelcomeHomeGate({
  children,
  initialMeta,
}: {
  children: React.ReactNode;
  initialMeta?: WelcomeMeta;
}) {
  const isDisabled = initialMeta?.copy?.enabled === false;
  const [introActive, setIntroActive] = useState(!isDisabled);
  const [introRevealed, setIntroRevealed] = useState(isDisabled);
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

  // Safe client lifecycle synchronization (respects sessionStorage, ?intro=1, and prefers-reduced-motion)
  useIsomorphicLayoutEffect(() => {
    if (replayNonce > 0) return;

    const skip = shouldSkipIntroOnClient(isDisabled);
    if (skip) {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
        document.documentElement.dataset.skipWelcome = "1";
      } catch {
        // ignore
      }
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      const raf = window.requestAnimationFrame(() => {
        setIntroActive(false);
        setIntroRevealed(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [isDisabled, replayNonce]);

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
