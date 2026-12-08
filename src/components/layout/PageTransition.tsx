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

/**
 * Clean, zero-jank GSAP Page Transition Provider mounted in RootLayout.
 * - Never wraps {children} in a transformed div (preserves fixed Navbar, cursor, Lenis & ScrollTrigger)
 * - Smoothly dissolves a theme-matched veil (opacity 0 -> 1) over 0.28s
 * - Navigates once fully covered so the route swap & scroll alignment are 100% invisible
 * - Prefetches folder routes on mount & hover so transitions feel instant
 */
export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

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
    const content = contentRef.current;

    if (!overlay) {
      busyRef.current = false;
      coverDoneRef.current = false;
      pageReadyRef.current = false;
      pendingHrefRef.current = null;
      pendingPathRef.current = null;
      setIsTransitioning(false);
      return;
    }

    // Align scroll invisibly while screen is fully covered
    alignScrollUnderVeil(pendingHrefRef.current);

    gsap.killTweensOf([overlay, content].filter(Boolean));

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, { display: "none", opacity: 0 });
        busyRef.current = false;
        coverDoneRef.current = false;
        pageReadyRef.current = false;
        pendingHrefRef.current = null;
        pendingPathRef.current = null;
        setIsTransitioning(false);
      },
    });

    if (content) {
      tl.to(
        content,
        {
          y: -8,
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        },
        0
      );
    }

    tl.to(
      overlay,
      {
        opacity: 0,
        duration: 0.34,
        ease: "power2.out",
      },
      0.06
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
    (href: string, label?: string) => {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const targetClean = href.split("#")[0].split("?")[0] || "/";

      if (targetClean === pathname) {
        alignScrollUnderVeil(href);
        return;
      }

      if (reduced || !overlayRef.current) {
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

      const overlay = overlayRef.current;
      const content = contentRef.current;

      gsap.killTweensOf([overlay, content].filter(Boolean));

      if (labelRef.current) {
        labelRef.current.textContent = label || "OPENING FOLDER";
      }

      gsap.set(overlay, { display: "flex", opacity: 0 });
      if (content) {
        gsap.set(content, { y: 10, opacity: 0 });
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

      tl.to(
        overlay,
        {
          opacity: 1,
          duration: 0.28,
          ease: "power2.inOut",
        },
        0
      );

      if (content) {
        tl.to(
          content,
          {
            y: 0,
            opacity: 1,
            duration: 0.24,
            ease: "power2.out",
          },
          0.08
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

      {/* Clean Seamless Dissolve Overlay */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        style={{ display: "none", opacity: 0 }}
        className="fixed inset-0 z-[95] bg-canvas text-ink flex-col items-center justify-center pointer-events-none select-none"
      >
        <div
          ref={contentRef}
          className="flex flex-col items-center justify-center gap-2.5 px-6 text-center"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted">
            LOADING
          </span>
          <span
            ref={labelRef}
            className="font-display font-bold text-2xl sm:text-4xl tracking-tight uppercase text-ink"
          >
            PROJECTS
          </span>
          <span
            aria-hidden="true"
            className="mt-1 h-[2px] w-12 rounded-full bg-orange/85"
          />
        </div>
      </div>
    </PageTransitionContext.Provider>
  );
}
