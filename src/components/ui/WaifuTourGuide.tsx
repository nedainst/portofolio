"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUp, MessageCircle, X } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { useWelcomeIntroState } from "../layout/WelcomeIntro";
import { cn } from "@/lib/utils";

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
 * Interactive Waifu Tour Guide Companion:
 * - Uses the exact centerpiece photo from the Waifu Showcase section
 * - Appears starting at #about, then smoothly glides from side to side across every section
 *   using GPU translate3d(x, y, 0) transitions with playful lean & floating idle bob
 * - Politely tucks away on Hero (#home) and zoom portals (#portfolio-portal, #personal-portal)
 * - Settles permanently inside #contact (Upvote & Feedback) via WaifuTourGuideDock
 */
export function WaifuTourGuide({
  photoUrl,
  ownerName,
  guideName,
}: {
  photoUrl: string | null;
  ownerName: string;
  guideName?: string | null;
}) {
  const { reducedMotion } = useAnimationConfig();
  const { introActive, introRevealed } = useWelcomeIntroState();

  const [activeStopId, setActiveStopId] = useState<string>("home");
  const [minimized, setMinimized] = useState(false);
  const [viewportWidth, setViewportWidth] = useState<number>(1280);
  const [reactionIdx, setReactionIdx] = useState<number | null>(null);
  const [hopPulse, setHopPulse] = useState(false);

  const reactionTimerRef = useRef<number | null>(null);
  const hopTimerRef = useRef<number | null>(null);

  const shortOwner = (ownerName || "Thieyy").trim().split(/\s+/)[0] || "Thieyy";
  const displayName =
    guideName && guideName.trim() && guideName.trim().toLowerCase() !== "untitled"
      ? guideName.trim()
      : "Tour Guide";

  const stops = useMemo<TourStop[]>(
    () => [
      {
        id: "home",
        side: "right",
        bottomOffset: 24,
        tilt: 0,
        zone: "dark",
        hidden: true,
        label: "Hero",
        message: "",
      },
      {
        id: "about",
        side: "right",
        bottomOffset: 28,
        tilt: -4,
        zone: "dark",
        label: "About Me",
        message: `Halo! Aku tour guide kamu di sini~ Yuk kenalan dulu sama ${shortOwner}!`,
      },
      {
        id: "experience",
        side: "left",
        bottomOffset: 56,
        tilt: 5,
        zone: "dark",
        label: "Journey",
        message: "Di sini perjalanan pendidikan, pengalaman, dan folder karyanya.",
      },
      {
        id: "portfolio-portal",
        side: "right",
        bottomOffset: 28,
        tilt: 0,
        zone: "dark",
        hidden: true,
        label: "Portal",
        message: "",
      },
      {
        id: "portfolio-content",
        side: "right",
        bottomOffset: 34,
        tilt: -5,
        zone: "light",
        label: "Portofolio",
        message: "Masuk zona terang! Ini showcase project, fotografi, dan short film pilihan.",
      },
      {
        id: "archive",
        side: "left",
        bottomOffset: 68,
        tilt: 5,
        zone: "light",
        label: "Memory Archive",
        message: "Ini Memory Archive, kumpulan momen dan dokumentasi visual.",
      },
      {
        id: "skills",
        side: "right",
        bottomOffset: 30,
        tilt: -4,
        zone: "light",
        label: "Tech Stack",
        message: "Bahasa pemrograman di sini langsung diambil live dari GitHub lho!",
      },
      {
        id: "github",
        side: "left",
        bottomOffset: 52,
        tilt: 5,
        zone: "light",
        label: "GitHub",
        message: "Cek grafik kontribusi dan repository open-source di sini~",
      },
      {
        id: "steam",
        side: "right",
        bottomOffset: 38,
        tilt: -5,
        zone: "light",
        label: "Steam",
        message: "Kalau lagi santai, ini profil Steam dan koleksi game favoritnya!",
      },
      {
        id: "personal-portal",
        side: "left",
        bottomOffset: 32,
        tilt: 0,
        zone: "light",
        hidden: true,
        label: "Personal Portal",
        message: "",
      },
      {
        id: "music",
        side: "left",
        bottomOffset: 44,
        tilt: 5,
        zone: "dark",
        label: "Favorite Songs",
        message: "Selamat datang di Personal Zone! Cobain putar lagu favoritnya di sini~",
      },
      {
        id: "waifu",
        side: "right",
        bottomOffset: 26,
        tilt: -4,
        zone: "dark",
        label: "Waifu Showcase",
        message: "Eh... kok ada aku gede banget di sini?! Lanjut ke bawah yuk~",
      },
      {
        id: "contact",
        side: "right",
        bottomOffset: 24,
        tilt: 0,
        zone: "light",
        settled: true,
        label: "Upvote & Feedback",
        message: "Tur selesai! Aku tungguin di sini ya, jangan lupa Upvote & kirim saran~",
      },
    ],
    [shortOwner]
  );

  // Track viewport width for exact GPU translate3d horizontal glides (no left<->right teleport)
  useEffect(() => {
    const syncWidth = () => setViewportWidth(window.innerWidth);
    const raf = window.requestAnimationFrame(syncWidth);
    window.addEventListener("resize", syncWidth, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncWidth);
    };
  }, []);

  // Passive scroll checkpoint tracker (rAF throttled, zero heavy observers)
  useEffect(() => {
    if (!photoUrl) return;

    let rafId = 0;

    const detectActiveStop = () => {
      rafId = 0;
      const anchorY = window.innerHeight * 0.48;
      let matchedId = "home";

      for (const stop of stops) {
        const el = document.getElementById(stop.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          matchedId = stop.id;
        }
      }

      // Also settle permanently once the user scrolls into the bottom footer below #contact
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        const cRect = contactEl.getBoundingClientRect();
        if (cRect.top <= window.innerHeight * 0.72) {
          matchedId = "contact";
        }
      }

      setActiveStopId((prev) => (prev === matchedId ? prev : matchedId));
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
  }, [photoUrl, stops]);

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
    };
  }, []);

  const handleAvatarTap = useCallback(() => {
    setReactionIdx((prev) =>
      prev === null ? 0 : (prev + 1) % TAP_REACTIONS.length
    );
    setHopPulse(true);

    if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
    hopTimerRef.current = window.setTimeout(() => setHopPulse(false), 420);

    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = window.setTimeout(() => setReactionIdx(null), 3600);
  }, []);

  if (!photoUrl || introActive || !introRevealed) return null;

  const activeStop = stops.find((s) => s.id === activeStopId) ?? stops[0];
  const isFloatingHidden = Boolean(activeStop.hidden || activeStop.settled);
  const isMobile = viewportWidth < 640;

  // Calculate exact horizontal X position for buttery GPU glide between left & right sides
  const marginX = isMobile ? 14 : 26;
  const widgetApproxWidth = isMobile ? 250 : 326;
  const xPos =
    activeStop.side === "left"
      ? marginX
      : Math.max(marginX, viewportWidth - widgetApproxWidth - marginX);
  const yPos = -(isMobile ? Math.min(activeStop.bottomOffset, 22) : activeStop.bottomOffset);

  const isDarkBubble = activeStop.zone === "dark";
  const activeText =
    reactionIdx !== null ? TAP_REACTIONS[reactionIdx] : activeStop.message;

  if (minimized && !isFloatingHidden) {
    return (
      <div className="fixed bottom-5 right-5 z-[46]">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          aria-label="Tampilkan Tour Guide"
          className={cn(
            "group relative w-12 h-12 rounded-full p-0.5 border shadow-xl active:scale-95 transition-all",
            isDarkBubble
              ? "bg-[#0d1424]/95 border-white/20 hover:border-[#2c67ed]"
              : "bg-white border-zinc-200 hover:border-[#2c67ed]"
          )}
        >
          <span className="relative block w-full h-full rounded-full overflow-hidden">
            <Image
              src={photoUrl}
              alt={displayName}
              fill
              sizes="48px"
              unoptimized={isGifUrl(photoUrl)}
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
    <div
      aria-live="polite"
      style={{
        transform: `translate3d(${xPos}px, ${yPos}px, 0px)`,
        opacity: isFloatingHidden ? 0 : 1,
        transition: reducedMotion
          ? "opacity 200ms ease"
          : "transform 780ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease",
      }}
      className={cn(
        "fixed left-0 bottom-0 z-[46] pointer-events-none select-none will-change-transform",
        isFloatingHidden && "invisible"
      )}
    >
      <div
        className={cn(
          "flex items-end gap-2.5 sm:gap-3",
          activeStop.side === "left" ? "flex-row" : "flex-row-reverse"
        )}
      >
        {/* Interactive Floating Waifu Avatar Sticker */}
        <div
          style={{
            transform: hopPulse
              ? "translate3d(0, -14px, 0) scale(1.07)"
              : `rotate(${reducedMotion ? 0 : activeStop.tilt}deg)`,
            transition: reducedMotion
              ? "none"
              : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="relative shrink-0 pointer-events-auto"
        >
          <div className={cn(!reducedMotion && "animate-tour-bob")}>
            <button
              type="button"
              onClick={handleAvatarTap}
              aria-label={`Interaksi dengan ${displayName}`}
              className={cn(
                "relative block w-[68px] h-[84px] sm:w-[90px] sm:h-[112px] rounded-[22px] sm:rounded-[26px] p-1 border-2 shadow-[0_18px_42px_-12px_rgba(3,7,18,0.65)] active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                isDarkBubble
                  ? "bg-[#0d1424]/95 border-[#2c67ed]/60"
                  : "bg-white border-[#2c67ed]/55"
              )}
            >
              <span className="relative block w-full h-full rounded-[17px] sm:rounded-[20px] overflow-hidden bg-[#0a0f1c]">
                <Image
                  src={photoUrl}
                  alt={displayName}
                  fill
                  sizes="96px"
                  unoptimized={isGifUrl(photoUrl)}
                  className="object-cover object-top"
                />
              </span>
            </button>
          </div>
        </div>

        {/* Adaptive Speech Bubble */}
        <div
          className={cn(
            "pointer-events-auto relative w-[172px] sm:w-[224px] rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 border backdrop-blur-xl shadow-xl transition-colors duration-300",
            isDarkBubble
              ? "bg-[#0b1222]/90 border-white/15 text-zinc-100"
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
                {activeStop.label}
              </span>
            </span>

            <button
              type="button"
              onClick={() => setMinimized(true)}
              aria-label="Sembunyikan Tour Guide sementara"
              className={cn(
                "w-5 h-5 rounded-full inline-flex items-center justify-center transition-colors shrink-0",
                isDarkBubble
                  ? "text-zinc-400 hover:text-white hover:bg-white/10"
                  : "text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
              )}
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>

          <p
            key={`${activeStop.id}-${reactionIdx ?? "base"}`}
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
 * Once the visitor reaches the bottom Upvote & Feedback section, the Tour Guide
 * settles permanently here so she welcomes feedback & upvotes without blocking the Footer.
 */
export function WaifuTourGuideDock({
  photoUrl,
  guideName,
}: {
  photoUrl: string | null;
  guideName?: string | null;
}) {
  const { scrollTo, reducedMotion } = useAnimationConfig();
  const [tapped, setTapped] = useState(false);

  if (!photoUrl) return null;

  const displayName =
    guideName && guideName.trim() && guideName.trim().toLowerCase() !== "untitled"
      ? guideName.trim()
      : "Tour Guide";

  return (
    <div className="mt-8 sm:mt-10 rounded-2xl light-elevated-card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
      <div className="flex items-center gap-4 min-w-0">
        <button
          type="button"
          onClick={() => setTapped((prev) => !prev)}
          aria-label={`Sapa ${displayName}`}
          className={cn(
            "relative shrink-0 w-16 h-20 sm:w-20 sm:h-24 rounded-2xl p-1 bg-white border-2 border-[#2c67ed]/55 shadow-md active:scale-95 transition-transform",
            !reducedMotion && "animate-tour-bob"
          )}
        >
          <span className="relative block w-full h-full rounded-[12px] overflow-hidden bg-zinc-100">
            <Image
              src={photoUrl}
              alt={displayName}
              fill
              sizes="80px"
              unoptimized={isGifUrl(photoUrl)}
              className="object-cover object-top"
            />
          </span>
        </button>

        <div className="min-w-0 space-y-1">
          <div className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#2c67ed]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#2c67ed] font-semibold">
              {displayName} · Upvote &amp; Feedback
            </span>
          </div>
          <p className="text-sm sm:text-base font-semibold text-zinc-900 leading-snug">
            {tapped
              ? "Makasih udah nemenin keliling sampai akhir! Klik Upvote di atas ya~"
              : "Tur selesai! Aku menetap di sini ya, jangan lupa Upvote & kirim saran~"}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollTo("#about")}
        className="shrink-0 inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-zinc-100 hover:bg-[#2c67ed] text-zinc-700 hover:text-white text-xs font-semibold transition-all active:scale-95"
      >
        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Ulang Tur</span>
      </button>
    </div>
  );
}
