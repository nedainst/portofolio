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

interface PageTransitionContextValue {
  navigateWithTransition: (href: string, label?: string) => void;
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

const BLIND_COUNT = 6;

/**
 * Kinetic Shutter Blinds GSAP Page Transition Provider mounted in RootLayout.
 * - Never wraps {children} in a transformed div (preserves fixed Navbar, Dock, cursor, Lenis & ScrollTrigger)
 * - 6 vertical architectural shutter blinds sweep shut in a staggered wave (GPU scaleY)
 * - Oversized exhibition title rises from a clip mask with a vermilion accent bar
 * - Route swap & scroll alignment happen invisibly while sealed, then blinds peel open in reverse wave
 */
export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const overlayRef = useRef<HTMLDivElement>(null);
  const blindsRef = useRef<Array<HTMLDivElement | null>>([]);
  const contentRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const accentLineRef = useRef<HTMLSpanElement>(null);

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
    const blinds = blindsRef.current.filter(Boolean) as HTMLDivElement[];
    const eyebrow = eyebrowRef.current;
    const label = labelRef.current;
    const accentLine = accentLineRef.current;

    if (!overlay || blinds.length === 0) {
      busyRef.current = false;
      coverDoneRef.current = false;
      pageReadyRef.current = false;
      pendingHrefRef.current = null;
      pendingPathRef.current = null;
      setIsTransitioning(false);
      return;
    }

    // Align scroll invisibly while blinds fully cover the viewport
    alignScrollUnderVeil(pendingHrefRef.current);

    gsap.killTweensOf([overlay, ...blinds, eyebrow, label, accentLine].filter(Boolean));
    gsap.set(blinds, { transformOrigin: "top center" });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, { display: "none" });
        busyRef.current = false;
        coverDoneRef.current = false;
        pageReadyRef.current = false;
        pendingHrefRef.current = null;
        pendingPathRef.current = null;
        setIsTransitioning(false);
      },
    });

    if (eyebrow) {
      tl.to(
        eyebrow,
        {
          yPercent: -120,
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        },
        0
      );
    }

    if (label) {
      tl.to(
        label,
        {
          yPercent: -115,
          opacity: 0,
          duration: 0.24,
          ease: "power3.in",
        },
        0.02
      );
    }

    if (accentLine) {
      tl.to(
        accentLine,
        {
          scaleX: 0,
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        },
        0
      );
    }

    // Reverse wave peel-open revealing the new page
    tl.to(
      blinds,
      {
        scaleY: 0,
        duration: 0.46,
        ease: "power4.inOut",
        stagger: { each: 0.042, from: "end" },
      },
      0.1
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
      }, 120);
      return () => window.clearTimeout(t);
    }
  }, [pathname, tryReveal]);

  const navigateWithTransition = useCallback(
    (href: string, labelText?: string) => {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const targetClean = href.split("#")[0].split("?")[0] || "/";

      if (targetClean === pathname) {
        alignScrollUnderVeil(href);
        return;
      }

      const overlay = overlayRef.current;
      const blinds = blindsRef.current.filter(Boolean) as HTMLDivElement[];

      if (reduced || !overlay || blinds.length === 0) {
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

      const eyebrow = eyebrowRef.current;
      const label = labelRef.current;
      const accentLine = accentLineRef.current;

      gsap.killTweensOf([overlay, ...blinds, eyebrow, label, accentLine].filter(Boolean));

      if (label) {
        label.textContent = labelText || "OPENING";
      }
      if (eyebrow) {
        eyebrow.textContent =
          targetClean === "/works/projects"
            ? "FOLDER 01 / ARCHIVE"
            : targetClean === "/works/photography"
              ? "FOLDER 02 / GALLERY"
              : targetClean.startsWith("/works/films")
                ? "FOLDER 03 / CINEMA"
                : "NAVIGATING";
      }

      gsap.set(overlay, { display: "block" });
      gsap.set(blinds, { scaleY: 0, transformOrigin: "bottom center" });
      if (eyebrow) gsap.set(eyebrow, { yPercent: 120, opacity: 0 });
      if (label) gsap.set(label, { yPercent: 115, opacity: 0 });
      if (accentLine) gsap.set(accentLine, { scaleX: 0, opacity: 1 });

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

      // Staggered architectural shutter blinds wave shut
      tl.to(
        blinds,
        {
          scaleY: 1,
          duration: 0.42,
          ease: "power4.inOut",
          stagger: { each: 0.04, from: "start" },
        },
        0
      );

      if (eyebrow) {
        tl.to(
          eyebrow,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.28,
            ease: "power3.out",
          },
          0.2
        );
      }

      if (label) {
        tl.to(
          label,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.34,
            ease: "power3.out",
          },
          0.22
        );
      }

      if (accentLine) {
        tl.to(
          accentLine,
          {
            scaleX: 1,
            duration: 0.32,
            ease: "power3.out",
          },
          0.28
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

      {/* Kinetic Shutter Blinds Overlay */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        style={{ display: "none" }}
        className="fixed inset-0 z-[95] pointer-events-none select-none overflow-hidden"
      >
        {/* 6 Vertical Architectural Louvers */}
        <div className="absolute inset-0 grid grid-cols-6">
          {Array.from({ length: BLIND_COUNT }).map((_, idx) => (
            <div
              key={idx}
              ref={(el) => {
                blindsRef.current[idx] = el;
              }}
              className="relative h-full w-full bg-[#0d0d11] dark:bg-[#09090c] border-r border-white/[0.06] last:border-r-0 will-change-transform"
            >
              {/* Subtle vermilion leading hairline on each shutter blade */}
              <span className="absolute inset-x-0 top-0 h-[2px] bg-accent/70" />
            </div>
          ))}
        </div>

        {/* Centered Oversized Exhibition Typography */}
        <div
          ref={contentRef}
          className="relative z-10 h-full w-full flex flex-col items-center justify-center gap-3 px-6 text-center"
        >
          <div className="overflow-hidden">
            <span
              ref={eyebrowRef}
              className="block font-mono text-[10px] sm:text-xs uppercase tracking-[0.32em] text-white/55 will-change-transform"
            >
              FOLDER 01 / ARCHIVE
            </span>
          </div>

          <div className="overflow-hidden py-1">
            <span
              ref={labelRef}
              className="block font-display font-extrabold text-[clamp(2rem,8vw,5.25rem)] leading-[0.96] tracking-[-0.03em] uppercase text-[#f3f0e8] will-change-transform"
            >
              PROJECTS
            </span>
          </div>

          <span
            ref={accentLineRef}
            className="block h-[2.5px] w-20 sm:w-28 rounded-full bg-accent origin-center will-change-transform"
          />
        </div>
      </div>
    </PageTransitionContext.Provider>
  );
}
