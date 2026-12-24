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

/**
 * PowerPoint-style Morph Page Transition Provider mounted in RootLayout.
 * - Captures the exact bounding rect of the clicked folder/card (`originRect`)
 * - Spawns a matching surface at that exact box and morphs it smoothly into the full viewport (expo.inOut)
 * - Simultaneously morphs & scales the title from card scale into editorial exhibition scale
 * - Swaps the Next.js route & aligns scroll invisibly once fullscreen, then dissolves seamlessly into the new page
 * - Never wraps {children} in a transformed div (preserves fixed Navbar, Dock, cursor, Lenis & ScrollTrigger)
 */
export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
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
    const backdrop = backdropRef.current;
    const card = cardRef.current;
    const content = contentRef.current;

    if (!overlay || !card) {
      busyRef.current = false;
      coverDoneRef.current = false;
      pageReadyRef.current = false;
      pendingHrefRef.current = null;
      pendingPathRef.current = null;
      setIsTransitioning(false);
      return;
    }

    // Align scroll invisibly while the morphed surface covers the screen
    alignScrollUnderVeil(pendingHrefRef.current);

    gsap.killTweensOf([overlay, backdrop, card, content].filter(Boolean));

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

    if (content) {
      tl.to(
        content,
        {
          y: -22,
          scale: 1.03,
          opacity: 0,
          duration: 0.24,
          ease: "power2.in",
        },
        0
      );
    }

    if (backdrop) {
      tl.to(
        backdrop,
        {
          opacity: 0,
          duration: 0.25,
          ease: "power2.out",
        },
        0.04
      );
    }

    // Smooth PPT Morph fade-through into the newly mounted page
    tl.to(
      card,
      {
        opacity: 0,
        scale: 1.02,
        duration: 0.36,
        ease: "power2.out",
      },
      0.08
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
      const backdrop = backdropRef.current;
      const card = cardRef.current;
      const content = contentRef.current;
      const eyebrow = eyebrowRef.current;
      const label = labelRef.current;
      const accentLine = accentLineRef.current;

      if (reduced || !overlay || !card) {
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
        [overlay, backdrop, card, content, eyebrow, label, accentLine].filter(
          Boolean
        )
      );

      if (label) {
        label.textContent = labelText || "OPENING";
      }
      if (eyebrow) {
        eyebrow.textContent =
          targetClean === "/works/projects"
            ? "FOLDER 01 / PROJECTS"
            : targetClean === "/works/photography"
              ? "FOLDER 02 / PHOTOGRAPHY"
              : targetClean.startsWith("/works/films")
                ? "FOLDER 03 / SHORT FILMS"
                : "MORPHING VIEW";
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // Start from the exact clicked card rect (or a centered floating card if no rect provided)
      const hasOrigin =
        originRect &&
        originRect.width > 20 &&
        originRect.height > 20;

      const startRect = hasOrigin
        ? {
            left: originRect.left,
            top: originRect.top,
            width: originRect.width,
            height: originRect.height,
          }
        : {
            left: vw * 0.18,
            top: vh * 0.28,
            width: vw * 0.64,
            height: vh * 0.44,
          };

      gsap.set(overlay, { display: "block" });
      if (backdrop) {
        gsap.set(backdrop, { opacity: 0 });
      }
      gsap.set(card, {
        left: startRect.left,
        top: startRect.top,
        width: startRect.width,
        height: startRect.height,
        borderRadius: hasOrigin ? 20 : 28,
        opacity: hasOrigin ? 0.92 : 0,
        scale: hasOrigin ? 1 : 0.92,
      });

      if (content) {
        gsap.set(content, {
          opacity: 0,
          y: 20,
          scale: 0.84,
        });
      }
      if (accentLine) {
        gsap.set(accentLine, { scaleX: 0 });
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

      if (backdrop) {
        tl.to(
          backdrop,
          {
            opacity: 0.6,
            duration: 0.36,
            ease: "power2.out",
          },
          0
        );
      }

      // PowerPoint Morph expansion from clicked card bounds -> full viewport
      tl.to(
        card,
        {
          left: 0,
          top: 0,
          width: vw,
          height: vh,
          borderRadius: 0,
          opacity: 1,
          scale: 1,
          duration: 0.54,
          ease: "expo.inOut",
        },
        0
      );

      if (content) {
        tl.to(
          content,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
            ease: "power3.out",
          },
          0.14
        );
      }

      if (accentLine) {
        tl.to(
          accentLine,
          {
            scaleX: 1,
            duration: 0.36,
            ease: "power3.out",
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

      {/* PowerPoint-style Morph Transition Layer */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        style={{ display: "none" }}
        className="fixed inset-0 z-[95] pointer-events-none select-none overflow-hidden"
      >
        {/* Soft ambient backdrop dimming behind the morphing card */}
        <div
          ref={backdropRef}
          className="absolute inset-0 bg-black/75 backdrop-blur-sm will-change-opacity"
        />

        {/* The Morphing Card Surface */}
        <div
          ref={cardRef}
          className="fixed overflow-hidden bg-canvas border border-ink/20 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.65)] flex items-center justify-center will-change-[left,top,width,height,transform,opacity,border-radius]"
        >
          {/* Subtle architectural top accent bar */}
          <span className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-80" />

          {/* Morphing Editorial Title */}
          <div
            ref={contentRef}
            className="relative z-10 flex flex-col items-center justify-center gap-3 px-6 text-center will-change-transform"
          >
            <span
              ref={eyebrowRef}
              className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.28em] text-muted"
            >
              FOLDER 01 / PROJECTS
            </span>

            <span
              ref={labelRef}
              className="font-display font-extrabold text-[clamp(1.85rem,7vw,4.75rem)] leading-[0.98] tracking-[-0.03em] uppercase text-ink"
            >
              PROJECTS
            </span>

            <span
              ref={accentLineRef}
              className="block h-[2.5px] w-16 sm:w-24 rounded-full bg-accent origin-center will-change-transform"
            />
          </div>
        </div>
      </div>
    </PageTransitionContext.Provider>
  );
}
