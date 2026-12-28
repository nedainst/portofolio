"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUp, MessageCircle, X } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { useWelcomeIntroState } from "../layout/WelcomeIntro";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { cn } from "@/lib/utils";

const TOUR_SETTLED_EVENT = "portfolio:waifu-tour-settled";

interface TourStop {
  id: string;
  side: "left" | "right";
  bottomOffset: number;
  tilt: number;
  zone: "dark" | "light";
  hidden?: boolean;
  settled?: boolean;
  label: string;
  message: string;
}

const TAP_REACTIONS = [
  "Hehe, lanjut scroll ke bawah yuk~",
  "Setiap section punya detail seru lho!",
  "Nanti aku tungguin di Upvote & Feedback ya!",
  "Klik aku lagi kalau bosen~",
];

function isGifUrl(url: string): boolean {
  return /\.gif(\?|$)/i.test(url);
}

/**
 * Clean Bottom-Corner Waifu Tour Guide Companion:
 * - Separated outer glide wrapper (horizontal left<->right translate3d) & inner presence wrapper
 *   (smooth duck-down / pop-up on Hero, Portofolio portal, Personal portal, and Contact handoff)
 * - Never snaps via `visibility: hidden`, and pre-stages the upcoming side while hidden inside portals
 * - Syncs via TOUR_SETTLED_EVENT with WaifuTourGuideDock so there are NEVER two duplicate Waifus visible
 */
export function WaifuTourGuide({
  photoUrl,
  ownerName,
  guideName,
  config,
}: {
  photoUrl: string | null;
  ownerName: string;
  guideName?: string | null;
  config?: SectionCopyConfig["tourGuide"];
}) {
  const cfg = config ?? DEFAULT_SECTION_COPY.tourGuide;
  const { reducedMotion } = useAnimationConfig();
  const { introActive, introRevealed } = useWelcomeIntroState();

  const [activeStopId, setActiveStopId] = useState<string>("home");
  const [minimized, setMinimized] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [viewportWidth, setViewportWidth] = useState<number>(1280);
  const [reactionIdx, setReactionIdx] = useState<number | null>(null);
  const [hopPulse, setHopPulse] = useState(false);

  // Keep last visible stop text/side during smooth exit duck-down so she never jumps sideways mid-fade
  const [renderedStopId, setRenderedStopId] = useState<string>("about");
  const [skipHorizontalGlide, setSkipHorizontalGlide] = useState(false);

  const prevHiddenRef = useRef<boolean>(true);
  const reactionTimerRef = useRef<number | null>(null);
  const hopTimerRef = useRef<number | null>(null);
  const mobileAutoCloseRef = useRef<number | null>(null);

  const resolvedPhotoUrl = (cfg.avatarUrl || "").trim() || photoUrl || null;
  const shortOwner = (ownerName || "Thieyy").trim().split(/\s+/)[0] || "Thieyy";
  const displayName =
    (cfg.name || "").trim() ||
    (guideName &&
    guideName.trim() &&
    guideName.trim().toLowerCase() !== "untitled"
      ? guideName.trim()
      : "Tour Guide");

  const tapReactions = useMemo(() => {
    const custom = (cfg.tapReactions || "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    return custom.length > 0 ? custom : TAP_REACTIONS;
  }, [cfg.tapReactions]);

  const stops = useMemo<TourStop[]>(
    () => [
      {
        id: "home",
        side: "right",
        bottomOffset: 22,
        tilt: 0,
        zone: "dark",
        hidden: true,
        label: "Hero",
        message: "",
      },
      {
        id: "about",
        side: "right",
        bottomOffset: 22,
        tilt: -4,
        zone: "dark",
        label: "About Me",
        message:
          (cfg.aboutMessage || "").trim() ||
          `Halo! Aku tour guide kamu di sini~ Yuk kenalan dulu sama ${shortOwner}!`,
      },
      {
        id: "experience",
        side: "left",
        bottomOffset: 26,
        tilt: 4,
        zone: "dark",
        label: "Journey",
        message:
          (cfg.experienceMessage || "").trim() ||
          DEFAULT_SECTION_COPY.tourGuide.experienceMessage,
      },
      {
        id: "portfolio-portal",
        // Pre-stage on right so emerging into #portfolio-content pops straight up without sliding sideways
        side: "right",
        bottomOffset: 24,
        tilt: 0,
        zone: "dark",
        hidden: true,
        label: "Portal",
        message: "",
      },
      {
        id: "portfolio-content",
        side: "right",
        bottomOffset: 24,
        tilt: -4,
        zone: "light",
        label: "Portofolio",
        message:
          (cfg.portfolioMessage || "").trim() ||
          DEFAULT_SECTION_COPY.tourGuide.portfolioMessage,
      },
      {
        id: "archive",
        side: "left",
        bottomOffset: 26,
        tilt: 4,
        zone: "light",
        label: "Memory Archive",
        message:
          (cfg.archiveMessage || "").trim() ||
          DEFAULT_SECTION_COPY.tourGuide.archiveMessage,
      },
      {
        id: "skills",
        side: "right",
        bottomOffset: 22,
        tilt: -4,
        zone: "light",
        label: "Tech Stack",
        message:
          (cfg.skillsMessage || "").trim() ||
          DEFAULT_SECTION_COPY.tourGuide.skillsMessage,
      },
      {
        id: "github",
        side: "left",
        bottomOffset: 26,
        tilt: 4,
        zone: "light",
        label: "GitHub",
        message:
          (cfg.githubMessage || "").trim() ||
          DEFAULT_SECTION_COPY.tourGuide.githubMessage,
      },
      {
        id: "steam",
        side: "right",
        bottomOffset: 24,
        tilt: -4,
        zone: "light",
        label: "Steam",
        message:
          (cfg.steamMessage || "").trim() ||
          DEFAULT_SECTION_COPY.tourGuide.steamMessage,
      },
      {
        id: "personal-portal",
        // Pre-stage on left so emerging into #music pops straight up cleanly
        side: "left",
        bottomOffset: 26,
        tilt: 0,
        zone: "light",
        hidden: true,
        label: "Personal Portal",
        message: "",
      },
      {
        id: "music",
        side: "left",
        bottomOffset: 26,
        tilt: 4,
        zone: "dark",
        label: "Favorite Songs",
        message:
          (cfg.musicMessage || "").trim() ||
          DEFAULT_SECTION_COPY.tourGuide.musicMessage,
      },
      {
        id: "waifu",
        side: "right",
        bottomOffset: 22,
        tilt: -4,
        zone: "dark",
        label: "Waifu Showcase",
        message:
          (cfg.waifuMessage || "").trim() ||
          DEFAULT_SECTION_COPY.tourGuide.waifuMessage,
      },
      {
        id: "contact",
        side: "right",
        bottomOffset: 22,
        tilt: 0,
        zone: "dark",
        settled: true,
        label: "Upvote & Feedback",
        message:
          (cfg.contactMessage || "").trim() ||
          DEFAULT_SECTION_COPY.tourGuide.contactMessage,
      },
    ],
    [
      shortOwner,
      cfg.aboutMessage,
      cfg.experienceMessage,
      cfg.portfolioMessage,
      cfg.archiveMessage,
      cfg.skillsMessage,
      cfg.githubMessage,
      cfg.steamMessage,
      cfg.musicMessage,
      cfg.waifuMessage,
      cfg.contactMessage,
    ]
  );

  useEffect(() => {
    const syncWidth = () => setViewportWidth(window.innerWidth);
    const raf = window.requestAnimationFrame(syncWidth);
    window.addEventListener("resize", syncWidth, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncWidth);
    };
  }, []);

  useEffect(() => {
    if (!cfg.enabled || !resolvedPhotoUrl) return;

    let rafId = 0;

    const detectActiveStop = () => {
      rafId = 0;
      const vh = window.innerHeight;
      const anchorY = vh * 0.5;
      let matchedId = "home";

      // 1. Check standard sections in top-to-bottom order
      for (const stop of stops) {
        if (stop.id === "portfolio-portal" || stop.id === "personal-portal") {
          continue;
        }
        const el = document.getElementById(stop.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          matchedId = stop.id;
        }
      }

      // 2. Smoothly duck away slightly BEFORE and DURING both zoom portals
      //    so she exits gracefully before the big word locks sticky and pops up cleanly after it exits
      const portalIds = ["portfolio-portal", "personal-portal"];
      for (const pid of portalIds) {
        const pel = document.getElementById(pid);
        if (!pel) continue;
        const pr = pel.getBoundingClientRect();
        if (pr.top <= vh * 0.72 && pr.bottom >= vh * 0.28) {
          matchedId = pid;
          break;
        }
      }

      // 3. Hand off seamlessly into WaifuTourGuideDock once the dock slot inside #contact nears view
      const dockEl = document.getElementById("waifu-tour-dock");
      const contactEl = document.getElementById("contact");
      if (dockEl) {
        const dr = dockEl.getBoundingClientRect();
        if (dr.top <= vh * 0.94) {
          matchedId = "contact";
        }
      } else if (contactEl) {
        const cr = contactEl.getBoundingClientRect();
        if (cr.top <= vh * 0.45) {
          matchedId = "contact";
        }
      }

      const isNowHidden =
        matchedId === "home" ||
        matchedId === "portfolio-portal" ||
        matchedId === "personal-portal" ||
        matchedId === "contact";

      if (!isNowHidden && prevHiddenRef.current) {
        // Emerging out of a portal/Hero/Contact: position silently on the new side so she pops straight up
        setSkipHorizontalGlide(true);
      } else if (!isNowHidden) {
        setSkipHorizontalGlide(false);
      }
      prevHiddenRef.current = isNowHidden;

      setActiveStopId((prev) => (prev === matchedId ? prev : matchedId));
      if (!isNowHidden) {
        setRenderedStopId((prev) => (prev === matchedId ? prev : matchedId));
      }
    };

    const scheduleDetect = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(detectActiveStop);
    };

    scheduleDetect();
    window.addEventListener("scroll", scheduleDetect, { passive: true });
    window.addEventListener("resize", scheduleDetect, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleDetect);
      window.removeEventListener("resize", scheduleDetect);
    };
  }, [cfg.enabled, resolvedPhotoUrl, stops]);

  // Broadcast settled state to WaifuTourGuideDock inside #contact for zero-clone smooth handoff
  const isSettledInContact = activeStopId === "contact";
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent(TOUR_SETTLED_EVENT, { detail: isSettledInContact })
    );
  }, [isSettledInContact]);

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
      if (mobileAutoCloseRef.current) {
        window.clearTimeout(mobileAutoCloseRef.current);
      }
    };
  }, []);

  const handleOpenMobileBubble = useCallback(() => {
    setMobileExpanded(true);
    if (mobileAutoCloseRef.current) {
      window.clearTimeout(mobileAutoCloseRef.current);
    }
    mobileAutoCloseRef.current = window.setTimeout(() => {
      setMobileExpanded(false);
    }, 5200);
  }, []);

  const handleCloseMobileBubble = useCallback(() => {
    setMobileExpanded(false);
    if (mobileAutoCloseRef.current) {
      window.clearTimeout(mobileAutoCloseRef.current);
    }
  }, []);

  const handleAvatarTap = useCallback(() => {
    setReactionIdx((prev) =>
      prev === null ? 0 : (prev + 1) % tapReactions.length
    );
    setHopPulse(true);

    if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
    hopTimerRef.current = window.setTimeout(() => setHopPulse(false), 420);

    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = window.setTimeout(() => setReactionIdx(null), 3600);
  }, [tapReactions.length]);

  if (!cfg.enabled || !resolvedPhotoUrl || introActive || !introRevealed) {
    return null;
  }

  const activeStop = stops.find((s) => s.id === activeStopId) ?? stops[0];
  const displayStop =
    !activeStop.hidden && !activeStop.settled
      ? activeStop
      : (stops.find((s) => s.id === renderedStopId) ?? stops[1]);

  const isFloatingHidden = Boolean(activeStop.hidden || activeStop.settled);
  const isPhone = viewportWidth < 768;
  const isTablet = viewportWidth >= 768 && viewportWidth < 1024;

  // Always keep displayStop.side while ducking down so she NEVER jumps horizontally mid-fade
  const targetSide = displayStop.side;
  const marginX = isPhone ? 14 : isTablet ? 18 : 24;
  const widgetApproxWidth = isPhone ? 256 : isTablet ? 286 : 326;
  const xPos =
    targetSide === "left"
      ? marginX
      : Math.max(marginX, viewportWidth - widgetApproxWidth - marginX);
  const yPos = -(isPhone ? 16 : isTablet ? 20 : displayStop.bottomOffset);

  const isDarkBubble = displayStop.zone === "dark";
  const activeText =
    reactionIdx !== null
      ? tapReactions[reactionIdx % tapReactions.length]
      : displayStop.message;

  // On phones (< 768px), default to a super-compact unobtrusive 48px corner badge
  // (tapping expands her speech bubble on demand so mobile reading is NEVER blocked!)
  if (minimized || (isPhone && !mobileExpanded)) {
    return (
      <div
        style={{
          opacity: isFloatingHidden ? 0 : 1,
          transform: isFloatingHidden
            ? "translate3d(0, 28px, 0) scale(0.8)"
            : "translate3d(0, 0, 0) scale(1)",
          transition: reducedMotion
            ? "opacity 200ms ease"
            : "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease",
        }}
        className={cn(
          "fixed bottom-[calc(0.95rem+env(safe-area-inset-bottom))] left-4 md:left-auto md:right-5 z-[46]",
          isFloatingHidden ? "pointer-events-none" : "pointer-events-auto"
        )}
      >
        <button
          type="button"
          onClick={() => {
            if (minimized) setMinimized(false);
            if (isPhone) handleOpenMobileBubble();
          }}
          tabIndex={isFloatingHidden ? -1 : 0}
          aria-label={`Buka pesan ${displayName}`}
          className={cn(
            "group relative w-12 h-12 rounded-full p-0.5 border shadow-xl active:scale-95 transition-all",
            isDarkBubble
              ? "bg-[#0d1424]/95 border-white/20 hover:border-[#2c67ed]"
              : "bg-white border-zinc-200 hover:border-[#2c67ed]"
          )}
        >
          <span className="relative block w-full h-full rounded-full overflow-hidden">
            <Image
              src={resolvedPhotoUrl}
              alt={displayName}
              fill
              sizes="48px"
              unoptimized={isGifUrl(resolvedPhotoUrl)}
              className="object-cover object-top"
            />
          </span>
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#2c67ed] text-white inline-flex items-center justify-center shadow">
            <MessageCircle className="w-2.5 h-2.5" aria-hidden="true" />
          </span>
        </button>
      </div>
    );
  }

  return (
    /* OUTER LAYER: Smooth horizontal left <-> right glide across bottom corners */
    <div
      aria-live="polite"
      style={{
        transform: `translate3d(${isPhone ? marginX : xPos}px, ${yPos}px, 0px)`,
        transition:
          reducedMotion || skipHorizontalGlide || isPhone
            ? "transform 0ms linear"
            : "transform 760ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="fixed left-0 bottom-[env(safe-area-inset-bottom)] z-[46] pointer-events-none select-none will-change-transform"
    >
      {/* INNER LAYER: Silky vertical duck-down / pop-up entrance & exit (never snaps invisible!) */}
      <div
        style={{
          opacity: isFloatingHidden ? 0 : 1,
          transform: isFloatingHidden
            ? "translate3d(0, 44px, 0) scale(0.86)"
            : "translate3d(0, 0, 0) scale(1)",
          transition: reducedMotion
            ? "opacity 220ms ease"
            : "transform 440ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease",
        }}
        className={cn(
          "flex items-end gap-2 sm:gap-2.5 will-change-transform",
          isPhone
            ? "flex-row"
            : targetSide === "left"
              ? "flex-row"
              : "flex-row-reverse"
        )}
      >
        {/* Clean Borderless Waifu Cutout Portrait Sprite */}
        <div
          style={{
            transform: hopPulse
              ? "translate3d(0, -14px, 0) scale(1.07)"
              : `rotate(${reducedMotion ? 0 : displayStop.tilt}deg)`,
            transition: reducedMotion
              ? "none"
              : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className={cn(
            "relative shrink-0",
            isFloatingHidden ? "pointer-events-none" : "pointer-events-auto"
          )}
        >
          <div className={cn(!reducedMotion && "animate-tour-bob")}>
            <button
              type="button"
              onClick={handleAvatarTap}
              tabIndex={isFloatingHidden ? -1 : 0}
              aria-label={`Interaksi dengan ${displayName}`}
              className="relative block w-[68px] h-[88px] md:w-[82px] md:h-[106px] lg:w-[96px] lg:h-[124px] active:scale-95 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed] rounded-2xl"
            >
              <Image
                src={resolvedPhotoUrl}
                alt={displayName}
                fill
                sizes="(max-width: 768px) 72px, 104px"
                unoptimized={isGifUrl(resolvedPhotoUrl)}
                className="object-contain object-bottom"
              />
            </button>
          </div>
        </div>

        {/* Adaptive Speech Bubble */}
        <div
          className={cn(
            "relative w-[184px] md:w-[196px] lg:w-[224px] rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 border backdrop-blur-xl shadow-xl transition-colors duration-300 mb-2",
            isFloatingHidden ? "pointer-events-none" : "pointer-events-auto",
            isDarkBubble
              ? "bg-[#0b1222]/92 border-white/15 text-zinc-100"
              : "bg-white/95 border-zinc-200/95 text-zinc-900"
          )}
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2c67ed] shrink-0" />
              <span
                className={cn(
                  "font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] truncate",
                  isDarkBubble ? "text-blue-300" : "text-[#2c67ed]"
                )}
              >
                {displayStop.label}
              </span>
            </span>

            <button
              type="button"
              onClick={() => {
                if (isPhone) handleCloseMobileBubble();
                else setMinimized(true);
              }}
              tabIndex={isFloatingHidden ? -1 : 0}
              aria-label="Sembunyikan Tour Guide sementara"
              className={cn(
                "w-6 h-6 rounded-full inline-flex items-center justify-center transition-colors shrink-0",
                isDarkBubble
                  ? "text-zinc-400 hover:text-white hover:bg-white/10"
                  : "text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
              )}
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <p
            key={`${displayStop.id}-${reactionIdx ?? "base"}`}
            className={cn(
              "text-[11px] sm:text-xs leading-relaxed font-medium",
              isDarkBubble ? "text-zinc-200" : "text-zinc-700"
            )}
          >
            {activeText}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Settled Resting Perch inside #contact (Upvote & Feedback):
 * Stays quietly tucked until the floating Tour Guide hands off at #contact,
 * then smoothly pops into place so there are NEVER two duplicate Waifus on screen at once.
 */
export function WaifuTourGuideDock({
  photoUrl,
  guideName,
  config,
}: {
  photoUrl: string | null;
  guideName?: string | null;
  config?: SectionCopyConfig["tourGuide"];
}) {
  const cfg = config ?? DEFAULT_SECTION_COPY.tourGuide;
  const { scrollTo, reducedMotion } = useAnimationConfig();
  const [arrived, setArrived] = useState(false);
  const [tapped, setTapped] = useState(false);

  useEffect(() => {
    const onSettled = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      setArrived(Boolean(custom.detail));
    };
    window.addEventListener(TOUR_SETTLED_EVENT, onSettled);
    return () => window.removeEventListener(TOUR_SETTLED_EVENT, onSettled);
  }, []);

  const resolvedPhotoUrl = (cfg.avatarUrl || "").trim() || photoUrl || null;
  if (!cfg.enabled || !resolvedPhotoUrl) return null;

  const displayName =
    (cfg.name || "").trim() ||
    (guideName &&
    guideName.trim() &&
    guideName.trim().toLowerCase() !== "untitled"
      ? guideName.trim()
      : "Tour Guide");

  const settledMessage =
    (cfg.contactMessage || "").trim() ||
    DEFAULT_SECTION_COPY.tourGuide.contactMessage;
  const tappedMessage =
    (cfg.contactTappedMessage || "").trim() ||
    DEFAULT_SECTION_COPY.tourGuide.contactTappedMessage;

  return (
    <div id="waifu-tour-dock" className="mt-8 sm:mt-10">
      <div
        style={{
          opacity: arrived ? 1 : 0,
          transform: arrived
            ? "translate3d(0, 0, 0) scale(1)"
            : "translate3d(0, 26px, 0) scale(0.95)",
          transition: reducedMotion
            ? "opacity 220ms ease"
            : arrived
              ? "transform 540ms cubic-bezier(0.22, 1, 0.36, 1) 90ms, opacity 420ms ease 90ms"
              : "transform 320ms ease-in, opacity 240ms ease-in",
        }}
        className={cn(
          "rounded-2xl bg-[#0b1120]/90 border border-white/10 backdrop-blur-md shadow-[0_28px_72px_-24px_rgba(0,0,0,0.88)] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 will-change-transform",
          !arrived && "pointer-events-none"
        )}
      >
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => setTapped((prev) => !prev)}
            tabIndex={arrived ? 0 : -1}
            aria-label={`Sapa ${displayName}`}
            className={cn(
              "relative shrink-0 w-16 h-22 sm:w-20 sm:h-26 active:scale-95 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed] rounded-xl",
              !reducedMotion && "animate-tour-bob"
            )}
          >
            <Image
              src={resolvedPhotoUrl}
              alt={displayName}
              fill
              sizes="88px"
              unoptimized={isGifUrl(resolvedPhotoUrl)}
              className="object-contain object-bottom"
            />
          </button>

          <div className="min-w-0 space-y-1">
            <div className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#2c67ed]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa] font-semibold">
                {displayName} · Upvote &amp; Feedback
              </span>
            </div>
            <p className="text-sm sm:text-base font-semibold text-white leading-snug">
              {tapped ? tappedMessage : settledMessage}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => scrollTo("#about")}
          tabIndex={arrived ? 0 : -1}
          className="shrink-0 inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white/[0.06] border border-white/12 hover:bg-[#2c67ed] hover:border-[#2c67ed] text-zinc-200 hover:text-white text-xs font-semibold transition-all active:scale-95"
        >
          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Ulang Tur</span>
        </button>
      </div>
    </div>
  );
}
