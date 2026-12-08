"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";

const STORAGE_KEY = "portfolio_welcome_seen";
const MIN_DISPLAY_MS = 1350;
const EXIT_DURATION_MS = 720;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface WelcomeMeta {
  logoText: string;
  ownerName: string;
  mainRole: string;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["welcome"];
}

interface WelcomeContextValue {
  introActive: boolean;
  introRevealed: boolean;
  notifyPortfolioReady: (meta: WelcomeMeta) => void;
}

const WelcomeContext = createContext<WelcomeContextValue>({
  introActive: false,
  introRevealed: true,
  notifyPortfolioReady: () => {},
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
  const isDisabled = initialMeta?.copy?.enabled === false;
  const [introActive, setIntroActive] = useState(!isDisabled);
  const [introRevealed, setIntroRevealed] = useState(isDisabled);
  const [portfolioReady, setPortfolioReady] = useState(Boolean(initialMeta));
  const [meta, setMeta] = useState<WelcomeMeta>(
    initialMeta ?? {
      logoText: "",
      ownerName: "",
      mainRole: "",
      doodlesVisible: true,
      copy: DEFAULT_SECTION_COPY.welcome,
    }
  );

  useIsomorphicLayoutEffect(() => {
    if (isDisabled) {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
        document.documentElement.dataset.skipWelcome = "1";
      } catch {}
      setIntroActive(false);
      setIntroRevealed(true);
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }

    const forceIntro =
      typeof window !== "undefined" &&
      window.location.search.includes("intro=1");

    let seen = false;
    try {
      if (forceIntro) {
        sessionStorage.removeItem(STORAGE_KEY);
        delete document.documentElement.dataset.skipWelcome;
      } else {
        seen = sessionStorage.getItem(STORAGE_KEY) === "1";
      }
    } catch {
      seen = false;
    }

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if ((seen && !forceIntro) || reduced) {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
        document.documentElement.dataset.skipWelcome = "1";
      } catch {}
      setIntroActive(false);
      setIntroRevealed(true);
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    setIntroActive(true);
    setIntroRevealed(false);

    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [isDisabled]);

  const notifyPortfolioReady = useCallback((nextMeta: WelcomeMeta) => {
    setMeta(nextMeta);
    setPortfolioReady(true);

    if (nextMeta.copy && nextMeta.copy.enabled === false) {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
        document.documentElement.dataset.skipWelcome = "1";
      } catch {}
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
    } catch {}
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    setIntroRevealed(true);
    setIntroActive(false);
    // Defer ScrollTrigger refresh slightly after WebGL mounts so there is zero hitch
    window.setTimeout(() => {
      try {
        ScrollTrigger.refresh();
      } catch {}
    }, 120);
  }, []);

  return (
    <WelcomeContext.Provider
      value={{ introActive, introRevealed, notifyPortfolioReady }}
    >
      {introActive && (
        <WelcomeIntroCurtain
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

/**
 * Pure GPU-Composited Welcome Intro Curtain:
 * - Zero JS per-frame ticker loops (runs on the browser's dedicated Compositor Thread)
 * - Heavy WebGL scenes (Lanyard3D, CircularCarousel, TechText) are deferred until after exit
 * - Locked 60fps smooth entrance, progress fill, and upward curtain lift
 */
function WelcomeIntroCurtain({
  meta,
  portfolioReady,
  onRevealStart,
  onFinish,
}: {
  meta: WelcomeMeta;
  portfolioReady: boolean;
  onRevealStart: () => void;
  onFinish: () => void;
}) {
  const c = meta.copy ?? DEFAULT_SECTION_COPY.welcome;
  const durationMs =
    typeof c.durationMs === "number" && c.durationMs >= 400
      ? c.durationMs
      : MIN_DISPLAY_MS;
  const isInverted = c.themeMode === "inverted";

  // "enter" -> "entered" (GPU transition in + progress fill) -> "exit" (GPU curtain lift)
  const [phase, setPhase] = useState<"enter" | "entered" | "exit">("enter");
  const exitedRef = useRef(false);
  const minTimeDoneRef = useRef(false);
  const readyRef = useRef(portfolioReady);
  readyRef.current = portfolioReady;

  const onRevealStartRef = useRef(onRevealStart);
  onRevealStartRef.current = onRevealStart;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const triggerExit = useCallback(() => {
    if (exitedRef.current) return;
    exitedRef.current = true;
    setPhase("exit");

    // Reveal Hero typography mid-lift
    window.setTimeout(() => {
      onRevealStartRef.current();
    }, 280);

    // Unmount intro right after CSS transition completes
    window.setTimeout(() => {
      onFinishRef.current();
    }, EXIT_DURATION_MS + 40);
  }, []);

  // Kick off GPU entrance & progress bar on the very next paint frame
  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setPhase("entered");
      });
    });

    const minTimer = window.setTimeout(() => {
      minTimeDoneRef.current = true;
      if (readyRef.current) triggerExit();
    }, durationMs);

    // Failsafe so intro never hangs even if network is slow
    const failsafeTimer = window.setTimeout(() => {
      triggerExit();
    }, Math.max(durationMs + 900, 2400));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerExit();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(minTimer);
      window.clearTimeout(failsafeTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [durationMs, triggerExit]);

  // If portfolioReady arrives right after minTimeDoneRef, exit immediately
  useEffect(() => {
    if (portfolioReady && minTimeDoneRef.current) {
      triggerExit();
    }
  }, [portfolioReady, triggerExit]);

  const isEntered = phase === "entered";
  const isExiting = phase === "exit";

  return (
    <div
      id="welcome-intro-curtain"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome intro"
      data-lenis-prevent
      className="fixed inset-0 z-[90] h-[100svh] w-full pointer-events-auto select-none overflow-hidden"
    >
      {/* Pure GPU-composited curtain surface */}
      <div
        style={{
          transform: isExiting
            ? "translate3d(0, -102%, 0)"
            : "translate3d(0, 0, 0)",
          transition: `transform ${EXIT_DURATION_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`,
        }}
        className={`relative h-full w-full flex flex-col justify-between py-6 sm:py-8 will-change-transform ${
          isInverted
            ? "bg-ink text-canvas"
            : "bg-canvas text-ink border-b border-ink/10"
        }`}
      >
        {/* Quiet Top Row */}
        <div
          style={{
            opacity: isEntered ? 0.65 : 0,
            transform: isEntered
              ? "translate3d(0, 0, 0)"
              : isExiting
                ? "translate3d(0, -10px, 0)"
                : "translate3d(0, 8px, 0)",
            transition:
              "opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="page-container w-full flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] will-change-transform"
        >
          <span className="truncate">{meta.logoText || c.eyebrow}</span>
          {c.showSkip !== false && (
            <button
              type="button"
              onClick={triggerExit}
              className={`min-h-[40px] transition-colors ${
                isInverted
                  ? "text-canvas/70 hover:text-canvas"
                  : "text-ink/70 hover:text-ink"
              }`}
            >
              {c.skipLabel}
            </button>
          )}
        </div>

        {/* Centerpiece Typography */}
        <div className="page-container w-full my-auto flex flex-col items-center text-center">
          {c.annotation && (
            <div className="overflow-hidden mb-3 sm:mb-4">
              <p
                style={{
                  opacity: isEntered ? 1 : 0,
                  transform: isEntered
                    ? "translate3d(0, 0, 0)"
                    : isExiting
                      ? "translate3d(0, -18px, 0)"
                      : "translate3d(0, 20px, 0)",
                  transition:
                    "opacity 520ms cubic-bezier(0.22, 1, 0.36, 1), transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className="font-hand text-xl sm:text-2xl text-orange will-change-transform"
              >
                {c.annotation}
              </p>
            </div>
          )}

          <div className="overflow-hidden py-[0.06em] -my-[0.06em]">
            <h1
              style={{
                opacity: isEntered ? 1 : 0,
                transform: isEntered
                  ? "translate3d(0, 0, 0)"
                  : isExiting
                    ? "translate3d(0, -28px, 0)"
                    : "translate3d(0, 36px, 0)",
                transition:
                  "opacity 600ms cubic-bezier(0.22, 1, 0.36, 1) 60ms, transform 640ms cubic-bezier(0.22, 1, 0.36, 1) 60ms",
              }}
              className="font-display font-extrabold uppercase tracking-[-0.04em] leading-[0.92] text-[clamp(2.25rem,8.5vw,6.75rem)] max-w-full will-change-transform"
            >
              {c.headline}
            </h1>
          </div>

          {meta.doodlesVisible && (
            <div
              style={{
                opacity: isEntered ? 1 : 0,
                transform: isEntered ? "scaleX(1)" : "scaleX(0)",
                transition:
                  "opacity 420ms ease 140ms, transform 620ms cubic-bezier(0.22, 1, 0.36, 1) 140ms",
              }}
              className="mt-3 sm:mt-4 w-32 sm:w-44 h-[3px] rounded-full bg-orange origin-center will-change-transform"
            />
          )}

          <div className="overflow-hidden mt-5 sm:mt-6 max-w-md">
            <p
              style={{
                opacity: isEntered ? 0.78 : 0,
                transform: isEntered
                  ? "translate3d(0, 0, 0)"
                  : isExiting
                    ? "translate3d(0, -14px, 0)"
                    : "translate3d(0, 18px, 0)",
                transition:
                  "opacity 560ms cubic-bezier(0.22, 1, 0.36, 1) 120ms, transform 560ms cubic-bezier(0.22, 1, 0.36, 1) 120ms",
              }}
              className="text-sm sm:text-base leading-relaxed will-change-transform"
            >
              {c.greeting}
            </p>
          </div>
        </div>

        {/* Quiet Bottom Row + Smooth Composited Progress Bar */}
        <div className="w-full">
          <div
            style={{
              opacity: isEntered ? 0.6 : 0,
              transform: isEntered
                ? "translate3d(0, 0, 0)"
                : "translate3d(0, 8px, 0)",
              transition:
                "opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="page-container flex items-center justify-between gap-4 pb-4 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] will-change-transform"
          >
            <span className="truncate">
              {meta.ownerName
                ? `${meta.ownerName}${meta.mainRole ? ` / ${meta.mainRole}` : ""}`
                : c.eyebrow}
            </span>
            <span className="shrink-0">{c.loadingLabel}</span>
          </div>

          <div
            className={`w-full h-[2px] overflow-hidden ${
              isInverted ? "bg-canvas/15" : "bg-ink/15"
            }`}
          >
            <div
              style={{
                transform:
                  isEntered || isExiting ? "scaleX(1)" : "scaleX(0)",
                transition: `transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
              }}
              className="h-full w-full bg-orange origin-left will-change-transform"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
