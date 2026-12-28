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
 * Two-Zone Portal Iris & Topographic Curtain Page Transition:
 * - Matches the main portfolio's exact identity (#030712 Dark Zone + topographic lines
 *   + electric royal blue #2c67ed shockwave + peeking white mascot + giant portal typography)
 * - IN: Radial electric-blue shockwave explodes from the clicked element, trailed 65ms
 *   later by the #030712 topographic portal canvas while the giant title & mascot pill reveal
 * - OUT: Title zooms gently forward as the #030712 topographic canvas and trailing #2c67ed
 *   electric-blue curtain sweep smoothly upward to unveil the destination page
 * - Never wraps {children} in a transformed container (preserves sticky, Lenis & ScrollTrigger)
 */
export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const overlayRef = useRef<HTMLDivElement>(null);
  const blueWaveRef = useRef<HTMLDivElement>(null);
  const darkPortalRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const badgePillRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const busyRef = useRef(false);
  const coverDoneRef = useRef(false);
  const pageReadyRef = useRef(false);
  const pendingHrefRef = useRef<string | null>(null);
  const pendingPathRef = useRef<string | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);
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

  const clearFailsafe = useCallback(() => {
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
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
    clearFailsafe();

    const overlay = overlayRef.current;
    const blueWave = blueWaveRef.current;
    const darkPortal = darkPortalRef.current;
    const content = contentRef.current;
    const progressBar = progressBarRef.current;

    if (!overlay || !blueWave || !darkPortal) {
      busyRef.current = false;
      coverDoneRef.current = false;
      pageReadyRef.current = false;
      pendingHrefRef.current = null;
      pendingPathRef.current = null;
      setIsTransitioning(false);
      return;
    }

    alignScrollUnderVeil(pendingHrefRef.current);

    gsap.killTweensOf(
      [overlay, blueWave, darkPortal, content, progressBar].filter(Boolean)
    );

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, { display: "none" });
        gsap.set([darkPortal, blueWave], {
          yPercent: 0,
          clipPath: "circle(0% at 50% 50%)",
        });
        busyRef.current = false;
        coverDoneRef.current = false;
        pageReadyRef.current = false;
        pendingHrefRef.current = null;
        pendingPathRef.current = null;
        setIsTransitioning(false);
      },
    });

    if (progressBar) {
      tl.to(progressBar, { scaleX: 1, duration: 0.14, ease: "power2.out" }, 0);
    }

    // Giant portal title glides forward & fades out
    if (content) {
      tl.to(
        content,
        {
          y: -26,
          scale: 1.08,
          opacity: 0,
          duration: 0.24,
          ease: "power2.in",
        },
        0.04
      );
    }

    // Staggered dual-layer upward curtain lift: dark topo lifts first, revealing electric-blue ribbon trailing behind!
    tl.to(
      darkPortal,
      {
        yPercent: -102,
        duration: 0.52,
        ease: "expo.inOut",
      },
      0.1
    );

    tl.to(
      blueWave,
      {
        yPercent: -102,
        duration: 0.54,
        ease: "expo.inOut",
      },
      0.17
    );
  }, [alignScrollUnderVeil, clearFailsafe]);

  const tryReveal = useCallback(() => {
    if (!busyRef.current) return;
    if (coverDoneRef.current && pageReadyRef.current) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (busyRef.current) runReveal();
        });
      });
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
      }, 100);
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
      const blueWave = blueWaveRef.current;
      const darkPortal = darkPortalRef.current;
      const content = contentRef.current;
      const badgePill = badgePillRef.current;
      const eyebrow = eyebrowRef.current;
      const label = labelRef.current;
      const progressBar = progressBarRef.current;

      if (reduced || !overlay || !blueWave || !darkPortal) {
        router.push(href);
        return;
      }

      if (busyRef.current) return;

      busyRef.current = true;
      coverDoneRef.current = false;
      pageReadyRef.current = false;
      pendingHrefRef.current = href;
      pendingPathRef.current = targetClean;
      setIsTransitioning(true);

      gsap.killTweensOf(
        [
          overlay,
          blueWave,
          darkPortal,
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

      // Compute exact click center in viewport % for the radial iris explosion
      const hasOrigin =
        originRect && originRect.width > 8 && originRect.height > 8;
      const ox = hasOrigin
        ? Math.max(
            4,
            Math.min(96, ((originRect.left + originRect.width / 2) / vw) * 100)
          )
        : 50;
      const oy = hasOrigin
        ? Math.max(
            4,
            Math.min(96, ((originRect.top + originRect.height / 2) / vh) * 100)
          )
        : 50;

      const startCircle = `circle(0% at ${ox.toFixed(1)}% ${oy.toFixed(1)}%)`;
      const endCircle = `circle(155% at ${ox.toFixed(1)}% ${oy.toFixed(1)}%)`;

      gsap.set(overlay, { display: "block" });
      gsap.set(blueWave, { yPercent: 0, clipPath: startCircle });
      gsap.set(darkPortal, { yPercent: 0, clipPath: startCircle });

      if (content) {
        gsap.set(content, { opacity: 1, y: 0, scale: 1 });
      }
      if (badgePill) {
        gsap.set(badgePill, { opacity: 0, y: 16, scale: 0.88 });
      }
      if (label) {
        gsap.set(label, { opacity: 0, yPercent: 105 });
      }
      if (progressBar) {
        gsap.set(progressBar, { scaleX: 0 });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          router.push(href, { scroll: false });
          coverDoneRef.current = true;
          tryReveal();

          clearFailsafe();
          failsafeTimerRef.current = window.setTimeout(() => {
            if (busyRef.current) {
              pageReadyRef.current = true;
              runReveal();
            }
          }, 1600);
        },
      });

      // 1. Leading Electric Blue (#2c67ed) radial portal shockwave
      tl.to(
        blueWave,
        {
          clipPath: endCircle,
          duration: 0.5,
          ease: "expo.inOut",
        },
        0
      );

      // 2. Deep Navy (#030712) topographic portal trailing right behind the blue wave
      tl.to(
        darkPortal,
        {
          clipPath: endCircle,
          duration: 0.52,
          ease: "expo.inOut",
        },
        0.065
      );

      // 3. Mascot pill badge pops in
      if (badgePill) {
        tl.to(
          badgePill,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.34,
            ease: "back.out(1.7)",
          },
          0.18
        );
      }

      // 4. Giant bold portal title rises cleanly out of mask
      if (label) {
        tl.to(
          label,
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.38,
            ease: "power3.out",
          },
          0.2
        );
      }

      // 5. Electric blue progress filament sweeps across
      if (progressBar) {
        tl.to(
          progressBar,
          {
            scaleX: 0.72,
            duration: 0.38,
            ease: "power2.out",
          },
          0.22
        );
      }
    },
    [
      pathname,
      router,
      alignScrollUnderVeil,
      clearFailsafe,
      tryReveal,
      runReveal,
    ]
  );

  useEffect(() => clearFailsafe, [clearFailsafe]);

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

      {/* Two-Zone Electric-Blue Shockwave + Dark Topographic Portal Overlay */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        style={{ display: "none" }}
        className="fixed inset-0 z-[95] pointer-events-none select-none overflow-hidden"
      >
        {/* Layer 1: Leading Electric Blue (#2c67ed) Radial Shockwave & Trailing Exit Ribbon */}
        <div
          ref={blueWaveRef}
          className="absolute inset-0 bg-[#2c67ed] will-change-[clip-path,transform]"
        />

        {/* Layer 2: Deep Navy (#030712) Topographic Portal Canvas */}
        <div
          ref={darkPortalRef}
          className="absolute inset-0 bg-[#030712] flex items-center justify-center overflow-hidden will-change-[clip-path,transform]"
        >
          {/* Matching Homepage Topographic Contour Lines */}
          <div
            style={{
              backgroundColor: "#ffffff",
              opacity: 0.085,
              WebkitMaskImage: 'url("/topography.svg")',
              maskImage: 'url("/topography.svg")',
              WebkitMaskRepeat: "repeat",
              maskRepeat: "repeat",
              WebkitMaskSize: "560px 560px",
              maskSize: "560px 560px",
              WebkitMaskPosition: "center top",
              maskPosition: "center top",
            }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Subtle Radial Electric Blue Atmospheric Glow */}
          <div
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(44,103,237,0.22) 0%, transparent 62%)",
            }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Center Portal Title + Peeking Mascot Pill */}
          <div
            ref={contentRef}
            className="relative z-10 flex flex-col items-center justify-center gap-5 px-6 text-center max-w-4xl will-change-transform"
          >
            {/* Electric Blue Pill with Peeking Smiling Mascot (matching Navbar!) */}
            <div
              ref={badgePillRef}
              className="inline-flex items-center gap-2.5 pl-2.5 pr-4 py-1.5 rounded-full bg-[#2c67ed] text-white shadow-[0_8px_24px_rgba(44,103,237,0.45)]"
            >
              <TransitionMascot />
              <span
                ref={eyebrowRef}
                className="text-xs font-semibold tracking-wide"
              >
                Project Case Study
              </span>
            </div>

            {/* Masked Oversized Portal Typography */}
            <div className="overflow-hidden py-1">
              <span
                ref={labelRef}
                className="block font-display font-black uppercase text-[clamp(2rem,7.2vw,5.25rem)] leading-[0.95] tracking-[-0.03em] text-white text-balance"
              >
                PORTOFOLIO
              </span>
            </div>

            {/* Razor-thin Electric Blue Loading Track */}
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
