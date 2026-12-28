"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";

export interface MorphOriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface PageTransitionContextValue {
  navigateWithTransition: (
    href: string,
    label?: string,
    originRect?: MorphOriginRect | null
  ) => void;
  prefetchRoute: (href: string) => void;
  signalPageReady: () => void;
  isTransitioning: boolean;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  navigateWithTransition: () => {},
  prefetchRoute: () => {},
  signalPageReady: () => {},
  isTransitioning: false,
});

export function usePageTransition() {
  return useContext(PageTransitionContext);
}

const PREFETCH_ROUTES = [
  "/",
  "/works/projects",
  "/works/photography",
  "/works/films",
];

function TransitionMascot() {
  return (
    <svg
      width="24"
      height="22"
      viewBox="0 0 28 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-6 h-[22px] drop-shadow-[0_4px_10px_rgba(3,7,18,0.45)] shrink-0"
    >
      <circle
        cx="14"
        cy="11"
        r="9.5"
        fill="#FFFFFF"
        stroke="#E4E4E7"
        strokeWidth="1"
      />
      <circle cx="10.8" cy="10.2" r="1.45" fill="#09090B" />
      <circle cx="17.2" cy="10.2" r="1.45" fill="#09090B" />
      <circle cx="11.3" cy="9.7" r="0.45" fill="#FFFFFF" />
      <circle cx="17.7" cy="9.7" r="0.45" fill="#FFFFFF" />
      <ellipse cx="8.4" cy="12.6" rx="1.65" ry="1.05" fill="#F9A8D4" opacity="0.85" />
      <ellipse cx="19.6" cy="12.6" rx="1.65" ry="1.05" fill="#F9A8D4" opacity="0.85" />
      <path
        d="M11.6 13.2C12.3 14.4 15.7 14.4 16.4 13.2"
        stroke="#09090B"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <rect
        x="18.2"
        y="16.4"
        width="5.4"
        height="3.6"
        rx="1.8"
        transform="rotate(-14 18.2 16.4)"
        fill="#FFFFFF"
        stroke="#E4E4E7"
        strokeWidth="0.9"
      />
    </svg>
  );
}

/**
 * Ultra-Smooth 100% GPU-Composited Two-Zone Portal Page Transition:
 * - Zero `clip-path` or `mask-image` frame repaints — uses ONLY hardware-accelerated
 *   `transform: translate3d(...) scale(...)` and `opacity` for locked 60/120fps fluidity
 * - IN: Dual GPU circular ripples (#2c67ed electric blue leading shockwave + #030712 dark portal)
 *   expand smoothly from the exact clicked element while the mascot pill & giant title glide up
 * - SETTLE: Brief hydration settle beat so Next.js route mounting never causes exit frame drops
 * - OUT: Staggered dual-layer GPU curtain lift (`power4.inOut`) smoothly sweeps upward,
 *   trailing a crisp electric-blue ribbon before unveiling the destination page
 */
export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const overlayRef = useRef<HTMLDivElement>(null);
  const exitLiftRef = useRef<HTMLDivElement>(null);
  const blueTrailRef = useRef<HTMLDivElement>(null);
  const blueCircleRef = useRef<HTMLDivElement>(null);
  const darkCircleRef = useRef<HTMLDivElement>(null);
  const topoTintRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const badgePillRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const busyRef = useRef(false);
  const coverDoneRef = useRef(false);
  const pageReadyRef = useRef(false);
  const revealingRef = useRef(false);
  const pendingHrefRef = useRef<string | null>(null);
  const pendingPathRef = useRef<string | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const prefetchedRef = useRef<Set<string>>(new Set());

  const [isTransitioning, setIsTransitioning] = useState(false);

  const prefetchRoute = useCallback(
    (href: string) => {
      const clean = href.split("#")[0].split("?")[0] || "/";
      if (prefetchedRef.current.has(clean)) return;
      prefetchedRef.current.add(clean);
      try {
        router.prefetch(clean);
      } catch {
        // Ignore prefetch errors
      }
    },
    [router]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      PREFETCH_ROUTES.forEach((route) => prefetchRoute(route));
    }, 600);
    return () => window.clearTimeout(timer);
  }, [prefetchRoute]);

  const clearTimers = useCallback(() => {
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  const alignScrollUnderVeil = useCallback((href: string | null) => {
    if (typeof window === "undefined") return;
    const hash = href && href.includes("#") ? href.split("#")[1] : null;
    if (hash) {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({
          behavior: "instant" as ScrollBehavior,
          block: "start",
        });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const runReveal = useCallback(() => {
    if (revealingRef.current) return;
    revealingRef.current = true;
    clearTimers();

    const overlay = overlayRef.current;
    const exitLift = exitLiftRef.current;
    const blueTrail = blueTrailRef.current;
    const content = contentRef.current;
    const progressBar = progressBarRef.current;

    if (!overlay || !exitLift || !blueTrail) {
      busyRef.current = false;
      coverDoneRef.current = false;
      pageReadyRef.current = false;
      revealingRef.current = false;
      pendingHrefRef.current = null;
      pendingPathRef.current = null;
      setIsTransitioning(false);
      return;
    }

    alignScrollUnderVeil(pendingHrefRef.current);

    gsap.killTweensOf(
      [overlay, exitLift, blueTrail, content, progressBar].filter(Boolean)
    );

    // Ensure full-bleed blue trail layer sits directly behind the dark lift layer
    gsap.set(blueTrail, { opacity: 1, yPercent: 0, force3D: true });
    gsap.set(exitLift, { yPercent: 0, force3D: true });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, { display: "none" });
        gsap.set([exitLift, blueTrail], { yPercent: 0, opacity: 1 });
        busyRef.current = false;
        coverDoneRef.current = false;
        pageReadyRef.current = false;
        revealingRef.current = false;
        pendingHrefRef.current = null;
        pendingPathRef.current = null;
        setIsTransitioning(false);
      },
    });

    if (progressBar) {
      tl.to(progressBar, { scaleX: 1, duration: 0.16, ease: "power2.out" }, 0);
    }

    if (content) {
      tl.to(
        content,
        {
          y: -22,
          opacity: 0,
          duration: 0.26,
          ease: "power2.in",
          force3D: true,
        },
        0.04
      );
    }

    // Pure GPU translate3d dual-curtain sweep upward (butter-smooth 60/120fps)
    tl.to(
      exitLift,
      {
        yPercent: -102,
        duration: 0.62,
        ease: "power4.inOut",
        force3D: true,
      },
      0.1
    );

    tl.to(
      blueTrail,
      {
        yPercent: -102,
        duration: 0.64,
        ease: "power4.inOut",
        force3D: true,
      },
      0.18
    );
  }, [alignScrollUnderVeil, clearTimers]);

  const tryReveal = useCallback(() => {
    if (!busyRef.current || revealingRef.current) return;
    if (coverDoneRef.current && pageReadyRef.current) {
      if (settleTimerRef.current !== null) return;
      // Short 140ms hydration settle beat so React mount work finishes before the exit sweep starts
      settleTimerRef.current = window.setTimeout(() => {
        settleTimerRef.current = null;
        requestAnimationFrame(() => {
          if (busyRef.current && !revealingRef.current) runReveal();
        });
      }, 140);
    }
  }, [runReveal]);

  const signalPageReady = useCallback(() => {
    if (!busyRef.current) return;
    const expected = pendingPathRef.current;
    if (!expected || pathname === expected) {
      pageReadyRef.current = true;
      tryReveal();
    }
  }, [pathname, tryReveal]);

  useEffect(() => {
    if (!busyRef.current || !pendingPathRef.current) return;
    if (pathname === pendingPathRef.current) {
      const t = window.setTimeout(() => {
        if (busyRef.current && !pageReadyRef.current) {
          pageReadyRef.current = true;
          tryReveal();
        }
      }, 90);
      return () => window.clearTimeout(t);
    }
  }, [pathname, tryReveal]);

  const navigateWithTransition = useCallback(
    (href: string, labelText?: string, originRect?: MorphOriginRect | null) => {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const targetClean = href.split("#")[0].split("?")[0] || "/";

      if (targetClean === pathname) {
        alignScrollUnderVeil(href);
        return;
      }

      const overlay = overlayRef.current;
      const exitLift = exitLiftRef.current;
      const blueTrail = blueTrailRef.current;
      const blueCircle = blueCircleRef.current;
      const darkCircle = darkCircleRef.current;
      const topoTint = topoTintRef.current;
      const content = contentRef.current;
      const badgePill = badgePillRef.current;
      const eyebrow = eyebrowRef.current;
      const label = labelRef.current;
      const progressBar = progressBarRef.current;

      if (
        reduced ||
        !overlay ||
        !exitLift ||
        !blueTrail ||
        !blueCircle ||
        !darkCircle
      ) {
        router.push(href);
        return;
      }

      if (busyRef.current) return;

      busyRef.current = true;
      coverDoneRef.current = false;
      pageReadyRef.current = false;
      revealingRef.current = false;
      pendingHrefRef.current = href;
      pendingPathRef.current = targetClean;
      setIsTransitioning(true);

      clearTimers();

      gsap.killTweensOf(
        [
          overlay,
          exitLift,
          blueTrail,
          blueCircle,
          darkCircle,
          topoTint,
          content,
          badgePill,
          eyebrow,
          label,
          progressBar,
        ].filter(Boolean)
      );

      if (label) {
        label.textContent = (labelText || "OPENING").slice(0, 36);
      }
      if (eyebrow) {
        eyebrow.textContent =
          targetClean === "/works/projects"
            ? "Portofolio · Projects"
            : targetClean === "/works/photography"
              ? "Portofolio · Photography"
              : targetClean.startsWith("/works/films")
                ? "Portofolio · Short Films"
                : targetClean.startsWith("/projects/")
                  ? "Project Case Study"
                  : targetClean.startsWith("/steam/")
                    ? "Steam Library · Game Stats"
                    : "Navigating";
      }

      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);

      // Exact click center in px (GPU transform scale on a pre-sized circle = zero clip-path repaint!)
      const hasOrigin =
        originRect && originRect.width > 8 && originRect.height > 8;
      const ox = hasOrigin ? originRect.left + originRect.width / 2 : vw / 2;
      const oy = hasOrigin ? originRect.top + originRect.height / 2 : vh / 2;

      // Exact radius needed from (ox, oy) to reach the farthest screen corner
      const maxDx = Math.max(ox, vw - ox);
      const maxDy = Math.max(oy, vh - oy);
      const diameter = Math.ceil(Math.hypot(maxDx, maxDy) * 2.08);

      gsap.set(overlay, { display: "block" });
      gsap.set(blueTrail, { opacity: 0, yPercent: 0, force3D: true });
      gsap.set(exitLift, { yPercent: 0, force3D: true });

      gsap.set([blueCircle, darkCircle], {
        left: ox,
        top: oy,
        width: diameter,
        height: diameter,
        xPercent: -50,
        yPercent: -50,
        scale: 0.001,
        force3D: true,
      });

      if (topoTint) {
        gsap.set(topoTint, { opacity: 0 });
      }
      if (content) {
        gsap.set(content, { opacity: 1, y: 0, scale: 1 });
      }
      if (badgePill) {
        gsap.set(badgePill, { opacity: 0, y: 14, scale: 0.9 });
      }
      if (label) {
        gsap.set(label, { opacity: 0, yPercent: 100 });
      }
      if (progressBar) {
        gsap.set(progressBar, { scaleX: 0 });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          // Swap route once fully covered so zero flicker is ever visible
          router.push(href, { scroll: false });
          coverDoneRef.current = true;
          tryReveal();

          failsafeTimerRef.current = window.setTimeout(() => {
            if (busyRef.current && !revealingRef.current) {
              pageReadyRef.current = true;
              runReveal();
            }
          }, 1500);
        },
      });

      // 1. Leading Electric Blue (#2c67ed) pure-GPU circular ripple
      tl.to(
        blueCircle,
        {
          scale: 1,
          duration: 0.56,
          ease: "power3.inOut",
          force3D: true,
        },
        0
      );

      // 2. Deep Navy (#030712) pure-GPU circular portal trailing 65ms behind
      tl.to(
        darkCircle,
        {
          scale: 1,
          duration: 0.58,
          ease: "power3.inOut",
          force3D: true,
        },
        0.065
      );

      // 3. Soft radial glow fades in cleanly once circle opens
      if (topoTint) {
        tl.to(topoTint, { opacity: 1, duration: 0.28, ease: "power2.out" }, 0.24);
      }

      // 4. Mascot pill & giant masked portal title glide up smoothly
      if (badgePill) {
        tl.to(
          badgePill,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.34,
            ease: "power3.out",
            force3D: true,
          },
          0.2
        );
      }

      if (label) {
        tl.to(
          label,
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.38,
            ease: "power3.out",
            force3D: true,
          },
          0.22
        );
      }

      if (progressBar) {
        tl.to(
          progressBar,
          {
            scaleX: 0.72,
            duration: 0.4,
            ease: "power2.out",
            force3D: true,
          },
          0.24
        );
      }
    },
    [
      pathname,
      router,
      alignScrollUnderVeil,
      clearTimers,
      tryReveal,
      runReveal,
    ]
  );

  useEffect(() => clearTimers, [clearTimers]);

  return (
    <PageTransitionContext.Provider
      value={{
        navigateWithTransition,
        prefetchRoute,
        signalPageReady,
        isTransitioning,
      }}
    >
      {children}

      {/* 100% GPU-Composited Two-Zone Portal Transition Overlay */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        style={{ display: "none" }}
        className="fixed inset-0 z-[95] pointer-events-none select-none overflow-hidden"
      >
        {/* Trailing Full-Bleed Electric Blue Curtain (revealed during smooth exit lift) */}
        <div
          ref={blueTrailRef}
          className="absolute inset-0 bg-[#2c67ed] will-change-transform"
        />

        {/* Primary Lifting Curtain Wrapper (lifts both expanded circles + center content together in 1 GPU layer) */}
        <div
          ref={exitLiftRef}
          className="absolute inset-0 overflow-hidden will-change-transform"
        >
          {/* GPU Circle 1: Leading Electric Blue Shockwave */}
          <div
            ref={blueCircleRef}
            className="absolute rounded-full bg-[#2c67ed] will-change-transform"
          />

          {/* GPU Circle 2: Deep Navy #030712 Portal */}
          <div
            ref={darkCircleRef}
            className="absolute rounded-full bg-[#030712] will-change-transform"
          />

          {/* Subtle Atmospheric Electric Blue Glow & Faint Static Grid Accent (opacity-only GPU fade) */}
          <div
            ref={topoTintRef}
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(44,103,237,0.22) 0%, transparent 62%)",
            }}
            className="pointer-events-none absolute inset-0 will-change-opacity"
          />

          {/* Center Portal Title + Peeking Mascot Pill */}
          <div
            ref={contentRef}
            className="relative z-10 w-full h-full flex flex-col items-center justify-center gap-5 px-6 text-center will-change-transform"
          >
            <div
              ref={badgePillRef}
              className="inline-flex items-center gap-2.5 pl-2.5 pr-4 py-1.5 rounded-full bg-[#2c67ed] text-white shadow-[0_8px_24px_rgba(44,103,237,0.45)] will-change-transform"
            >
              <TransitionMascot />
              <span
                ref={eyebrowRef}
                className="text-xs font-semibold tracking-wide"
              >
                Project Case Study
              </span>
            </div>

            <div className="overflow-hidden py-1 max-w-4xl">
              <span
                ref={labelRef}
                className="block font-display font-black uppercase text-[clamp(2rem,7.2vw,5.25rem)] leading-[0.95] tracking-[-0.03em] text-white text-balance will-change-transform"
              >
                PORTOFOLIO
              </span>
            </div>

            <div className="w-28 sm:w-36 h-[3px] rounded-full bg-white/15 overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full w-full bg-[#2c67ed] origin-left will-change-transform"
              />
            </div>
          </div>
        </div>
      </div>
    </PageTransitionContext.Provider>
  );
}
