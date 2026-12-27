"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Clock,
  Gamepad2,
  KeyRound,
  Library,
  Search,
  Trophy,
} from "lucide-react";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { usePageTransition } from "../layout/PageTransition";
import {
  DEFAULT_SECTION_COPY,
  type SectionCopyConfig,
} from "@/lib/section-copy";
import { cn } from "@/lib/utils";

interface SteamPayload {
  configured: boolean;
  needsApiKey?: boolean;
  error?: string;
  profile?: {
    steamId: string;
    name: string;
    avatarUrl: string;
    avatarFrameUrl?: string | null;
    profileBackground?: {
      imageUrl: string | null;
      movieWebm: string | null;
      movieMp4: string | null;
      name: string | null;
    } | null;
    profileUrl: string;
    country: string | null;
    memberSince: number | null;
    status: "ingame" | "online" | "away" | "offline";
    statusLabel: string;
    currentGame: {
      name: string;
      appid: number | null;
      headerUrl: string | null;
    } | null;
  };
  stats?: {
    level: number | null;
    xp?: number | null;
    badgeCount?: number | null;
    totalGames: number;
    totalHours: number;
    recentHours: number;
  };
  recentGames?: Array<{
    appid: number;
    name: string;
    headerUrl: string;
    iconUrl?: string | null;
    storeUrl: string;
    hours2Weeks: number;
    hoursForever: number;
  }>;
  libraryGames?: Array<{
    appid: number;
    name: string;
    headerUrl: string;
    iconUrl?: string | null;
    storeUrl: string;
    hoursForever: number;
  }>;
}

function SteamGameThumb({
  appid,
  name,
  headerUrl,
  iconUrl,
  className,
}: {
  appid: number;
  name: string;
  headerUrl?: string | null;
  iconUrl?: string | null;
  className?: string;
}) {
  const candidates = useMemo(() => {
    const urls = [
      headerUrl,
      `https://cdn.akamai.steamstatic.com/steam/apps/${appid}/header.jpg`,
      `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/capsule_231x87.jpg`,
      `https://cdn.akamai.steamstatic.com/steam/apps/${appid}/capsule_231x87.jpg`,
    ].filter((u): u is string => Boolean(u));
    return Array.from(new Set(urls));
  }, [appid, headerUrl]);

  const [idx, setIdx] = useState(0);
  const exhausted = idx >= candidates.length;

  if (exhausted) {
    return (
      <div className="w-full h-full flex items-center justify-center gap-2.5 bg-gradient-to-br from-[#1b2838] via-[#171a21] to-[#2a475e] px-3 text-center">
        {iconUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={iconUrl}
            alt={name}
            loading="lazy"
            className="w-9 h-9 rounded-[4px] object-cover border border-white/15 shrink-0"
          />
        ) : (
          <Gamepad2 className="w-5 h-5 text-[#66c0f4]/80 shrink-0" />
        )}
        <span className="font-mono text-[11px] text-[#c7d5e0] line-clamp-2 leading-snug">
          {name}
        </span>
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={candidates[idx]}
      alt={name}
      loading="lazy"
      onError={() => setIdx((prev) => prev + 1)}
      className={className}
    />
  );
}

function SteamLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658a3.387 3.387 0 0 1 1.912-.593c.063 0 .125.004.188.006l2.861-4.142V8.91a4.528 4.528 0 0 1 4.524-4.524c2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012zm11.415-9.303a3.015 3.015 0 0 0-3.015-3.015 3.015 3.015 0 0 0-3.015 3.015 3.015 3.015 0 0 0 3.015 3.015 3.015 3.015 0 0 0 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z" />
    </svg>
  );
}

export function SteamSection({
  enabled = true,
  copy,
  inHorizontalTrack = false,
}: {
  enabled?: boolean;
  copy?: SectionCopyConfig["steam"];
  inHorizontalTrack?: boolean;
}) {
  const c = copy ?? DEFAULT_SECTION_COPY.steam;
  const steamId = (c.steamId || "").trim();
  const { reducedMotion, gsapEnabled, parallaxEnabled, intensity } =
    useAnimationConfig();
  const { navigateWithTransition, prefetchRoute } = usePageTransition();
  const sectionRef = useRef<HTMLElement>(null);

  const openGameDetail = (
    e: React.MouseEvent<HTMLElement>,
    appid: number,
    name: string
  ) => {
    e.preventDefault();
    navigateWithTransition(
      `/steam/${appid}`,
      name.toUpperCase(),
      e.currentTarget.getBoundingClientRect()
    );
  };

  const [data, setData] = useState<SteamPayload | null>(null);
  const [loading, setLoading] = useState(Boolean(steamId));
  const [error, setError] = useState("");
  const [needsApiKey, setNeedsApiKey] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"hours" | "name">("hours");

  useEffect(() => {
    if (!enabled || !c.enabled) return;
    if (!steamId) {
      setLoading(false);
      setData(null);
      setError("");
      setNeedsApiKey(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError("");
    setNeedsApiKey(false);

    fetch(`/api/steam?steamId=${encodeURIComponent(steamId)}`)
      .then(async (res) => {
        const json = (await res.json()) as SteamPayload;
        if (!res.ok) {
          if (active && json.needsApiKey) {
            setNeedsApiKey(true);
          }
          throw new Error(json.error || "Gagal memuat profil Steam.");
        }
        return json;
      })
      .then((payload) => {
        if (!active) return;
        setData(payload);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Gagal memuat profil Steam."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled, c.enabled, steamId]);

  const allLibraryGames = data?.libraryGames ?? [];

  const filteredLibrary = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? allLibraryGames.filter((g) => g.name.toLowerCase().includes(q))
      : allLibraryGames;
    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [allLibraryGames, searchQuery, sortBy]);

  // Fluid GSAP ScrollTrigger choreography once Steam data mounts
  useEffect(() => {
    const root = sectionRef.current;
    if (!root || !data?.profile || reducedMotion || !gsapEnabled) return;

    // Inside HorizontalShowcaseTrack on desktop, skip vertical ScrollTrigger traps so panels are never stuck invisible
    if (
      inHorizontalTrack &&
      typeof window !== "undefined" &&
      window.innerWidth >= 1024
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mult =
      intensity === "subtle" ? 0.65 : intensity === "expressive" ? 1.2 : 1;

    const ctx = gsap.context(() => {
      // 1. Cinematic Steam Hero Banner glide-in
      const bannerEl = root.querySelector<HTMLElement>("[data-steam-banner]");
      if (bannerEl) {
        gsap.fromTo(
          bannerEl,
          { y: 34 * mult, scale: 0.985, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: bannerEl,
              start: "top 88%",
              once: true,
            },
          }
        );

        // Subtle scroll-linked artwork parallax inside the banner
        if (parallaxEnabled) {
          const backdropEl = bannerEl.querySelector<HTMLElement>(
            "[data-steam-backdrop]"
          );
          if (backdropEl) {
            gsap.fromTo(
              backdropEl,
              { y: -16 * mult },
              {
                y: 16 * mult,
                ease: "none",
                scrollTrigger: {
                  trigger: bannerEl,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.9,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        }
      }

      // 2. Smooth numeric roll-up counters (Games, Hours, Badges, Past 2W)
      const counterEls = root.querySelectorAll<HTMLElement>(
        "[data-steam-counter]"
      );
      counterEls.forEach((el) => {
        const target = Number(el.dataset.target || "0");
        const useLocale = el.dataset.locale === "1";
        const decimals = Number(el.dataset.decimals || "0");
        if (!Number.isFinite(target) || target <= 0) return;
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.25,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
          onUpdate: () => {
            if (decimals > 0) {
              el.textContent = obj.val.toFixed(decimals).replace(/\.0$/, "");
            } else {
              const rounded = Math.round(obj.val);
              el.textContent = useLocale
                ? rounded.toLocaleString("id-ID")
                : String(rounded);
            }
          },
        });
      });

      // 3. Spotlight Feature Card glide-in
      const spotlightEl = root.querySelector<HTMLElement>(
        "[data-steam-spotlight]"
      );
      if (spotlightEl) {
        gsap.fromTo(
          spotlightEl,
          { y: 32 * mult, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: spotlightEl,
              start: "top 88%",
              once: true,
            },
          }
        );
      }

      // 4. Recently Played rows fluid cascade
      const recentList = root.querySelector<HTMLElement>("[data-steam-recent]");
      const recentRows = root.querySelectorAll<HTMLElement>(
        "[data-steam-recent-row]"
      );
      if (recentList && recentRows.length > 0) {
        gsap.fromTo(
          recentRows,
          { x: 20 * mult, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: recentList,
              start: "top 88%",
              once: true,
            },
          }
        );
      }

      // 5. My Games Library shelf + crisp wave for initial visible cards
      const libraryWrap = root.querySelector<HTMLElement>(
        "[data-steam-library]"
      );
      if (libraryWrap) {
        gsap.fromTo(
          libraryWrap,
          { y: 26 * mult, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: libraryWrap,
              start: "top 90%",
              once: true,
            },
          }
        );

        const initialCards = Array.from(
          libraryWrap.querySelectorAll<HTMLElement>("[data-steam-game]")
        ).slice(0, 12);
        if (initialCards.length > 0) {
          gsap.fromTo(
            initialCards,
            { y: 22 * mult, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.035,
              ease: "power2.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: libraryWrap,
                start: "top 88%",
                once: true,
              },
            }
          );
        }
      }
    }, root);

    const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, [data, reducedMotion, gsapEnabled, parallaxEnabled, intensity, inHorizontalTrack]);

  if (!enabled || !c.enabled) return null;

  const profile = data?.profile;
  const stats = data?.stats;
  const recentGames = data?.recentGames ?? [];
  const topGame = allLibraryGames[0] ?? null;

  const steamBg = profile?.profileBackground ?? null;
  const bannerBackdropUrl =
    steamBg?.imageUrl ||
    profile?.currentGame?.headerUrl ||
    topGame?.headerUrl ||
    null;
  const bannerVideoWebm = steamBg?.movieWebm || null;
  const bannerVideoMp4 = steamBg?.movieMp4 || null;

  const statusRingClass =
    profile?.status === "ingame"
      ? "border-[#90ba3c]"
      : profile?.status === "online"
        ? "border-[#57cbde]"
        : profile?.status === "away"
          ? "border-[#f0b232]"
          : "border-white/25";

  const statusDotClass =
    profile?.status === "ingame"
      ? "bg-[#90ba3c]"
      : profile?.status === "online"
        ? "bg-[#57cbde]"
        : profile?.status === "away"
          ? "bg-[#f0b232]"
          : "bg-[#8f98a0]";

  const statusTextClass =
    profile?.status === "ingame"
      ? "text-[#90ba3c]"
      : profile?.status === "online"
        ? "text-[#57cbde]"
        : profile?.status === "away"
          ? "text-[#f0b232]"
          : "text-[#9ba3ae]";

  return (
    <section
      id="steam"
      ref={sectionRef}
      aria-label="Steam Profile Showcase"
      className={cn(
        "bg-transparent overflow-x-clip w-full",
        inHorizontalTrack ? "py-10 lg:py-4" : "section-pad"
      )}
    >
      <div className="page-container">
        {/* Editorial Masthead */}
        <div
          className={cn(
            inHorizontalTrack ? "mb-5 lg:mb-6" : "mb-10 sm:mb-12"
          )}
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="min-w-0">
              <h2
                className={cn(
                  "font-display tracking-[-0.02em] leading-[0.95] text-balance break-words",
                  inHorizontalTrack
                    ? "text-[clamp(1.85rem,3.4vw,2.85rem)]"
                    : "text-[clamp(2.1rem,5.5vw,4.5rem)]"
                )}
              >
                <MaskedTextReveal text={c.title} trigger="scroll" />
              </h2>
            </div>

            {(c.annotation || c.subtitle) && (
              <div className="md:text-right max-w-sm space-y-1">
                {c.annotation && (
                  <p className="font-editorial text-lg sm:text-xl text-accent leading-snug">
                    {c.annotation}
                  </p>
                )}
                {c.subtitle && !inHorizontalTrack && (
                  <p className="text-sm text-muted leading-relaxed">
                    {c.subtitle}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-44 rounded-[6px] border border-ink/10 bg-paper/50" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 h-60 rounded-[6px] border border-ink/10 bg-paper/50" />
              <div className="lg:col-span-7 h-60 rounded-[6px] border border-ink/10 bg-paper/50" />
            </div>
          </div>
        ) : !steamId || needsApiKey || error || !profile || !stats ? (
          /* Clean Setup / Error State */
          <div className="rounded-[4px] border border-dashed border-ink/25 bg-paper/50 p-8 sm:p-10 max-w-2xl mx-auto text-center space-y-4">
            <div className="w-11 h-11 rounded-[4px] border border-ink/15 bg-canvas mx-auto flex items-center justify-center text-ink">
              {needsApiKey ? (
                <KeyRound className="w-5 h-5 text-accent" />
              ) : (
                <SteamLogo className="w-5 h-5" />
              )}
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display text-2xl text-ink">
                {!steamId
                  ? "Hubungkan Profil Steam Kamu"
                  : needsApiKey
                    ? "STEAM_API_KEY Belum Dipasang"
                    : "Profil Steam Belum Dapat Dimuat"}
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                {!steamId ? (
                  <>
                    Isi <strong className="text-ink">Steam ID / Custom URL</strong> di{" "}
                    <strong className="text-ink">/studio → All Page Texts → Steam Profile</strong>{" "}
                    untuk menampilkan profil, level, dan seluruh game di library kamu secara live.
                  </>
                ) : needsApiKey ? (
                  <>
                    Ambil API Key gratis di{" "}
                    <a
                      href="https://steamcommunity.com/dev/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="underline text-ink hover:text-accent"
                    >
                      steamcommunity.com/dev/apikey
                    </a>
                    , lalu tambahkan sebagai{" "}
                    <code className="px-1.5 py-0.5 rounded bg-canvas border border-ink/15 font-mono text-xs text-ink">
                      STEAM_API_KEY
                    </code>{" "}
                    di Environment Variables Vercel.
                  </>
                ) : (
                  error
                )}
              </p>
            </div>
          </div>
        ) : (
          /* NEW WIDESCREEN SLIDE LAYOUT: Compact Profile Banner -> 5/7 Spotlight+Recent & My Games */
          <div
            className={cn(
              inHorizontalTrack ? "space-y-5" : "space-y-10 sm:space-y-12"
            )}
          >
            {/* BAND 1: Full-Width Cinematic Steam Profile Hero Banner */}
            <div
              data-steam-banner
              className="relative rounded-[6px] overflow-hidden border border-ink/15 bg-[#12151c] text-[#f2ece1] will-change-transform"
            >
              {/* Real Steam Profile Background (Animated Video or Static Artwork, fallback to game art) */}
              {bannerVideoWebm || bannerVideoMp4 ? (
                <video
                  data-steam-backdrop
                  autoPlay
                  loop
                  muted
                  playsInline
                  poster={bannerBackdropUrl || undefined}
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-y-6 inset-x-0 w-full h-[calc(100%+3rem)] object-cover opacity-55 scale-105 will-change-transform"
                >
                  {bannerVideoWebm && (
                    <source src={bannerVideoWebm} type="video/webm" />
                  )}
                  {bannerVideoMp4 && (
                    <source src={bannerVideoMp4} type="video/mp4" />
                  )}
                </video>
              ) : bannerBackdropUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  data-steam-backdrop
                  src={bannerBackdropUrl}
                  alt=""
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute -inset-y-6 inset-x-0 w-full h-[calc(100%+3rem)] object-cover scale-105 will-change-transform",
                    steamBg?.imageUrl ? "opacity-50" : "opacity-25"
                  )}
                />
              ) : null}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0e1117]/92 via-[#0e1117]/72 to-[#0e1117]/55"
              />

              <div
                className={cn(
                  "relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6",
                  inHorizontalTrack ? "p-4 sm:p-5 lg:p-6" : "p-6 sm:p-8 lg:p-9"
                )}
              >
                {/* Left: Avatar (+ Real Steam Avatar Frame) + Identity + Action */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                  <div
                    className={cn(
                      "relative shrink-0",
                      inHorizontalTrack
                        ? "w-16 h-16 sm:w-[72px] sm:h-[72px]"
                        : "w-20 h-20 sm:w-24 sm:h-24"
                    )}
                  >
                    <div
                      className={cn(
                        "relative w-full h-full rounded-[6px] overflow-hidden border-[3px] bg-[#1b2838] shadow-xl",
                        profile.avatarFrameUrl
                          ? "border-transparent"
                          : statusRingClass
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={profile.avatarUrl}
                        alt={profile.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {profile.avatarFrameUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={profile.avatarFrameUrl}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-2 w-[calc(100%+1rem)] h-[calc(100%+1rem)] object-contain"
                      />
                    )}
                  </div>

                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-sans font-bold text-2xl sm:text-3xl tracking-tight text-white truncate">
                        {profile.name}
                      </h3>
                      {stats.level !== null && (
                        <span
                          title={`Steam Level ${stats.level}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-white/15 bg-white/[0.06] font-mono text-[11px] text-[#c7d5e0]"
                        >
                          <span className="text-[#8f98a0]">LVL</span>
                          <strong className="text-white tabular-nums">
                            {stats.level}
                          </strong>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 font-medium",
                          statusTextClass
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "w-2 h-2 rounded-full shrink-0",
                            statusDotClass
                          )}
                        />
                        <span>{profile.statusLabel}</span>
                      </span>

                      {profile.memberSince && (
                        <span className="text-[#9ba3ae]">
                          Since {profile.memberSince}
                        </span>
                      )}
                      {profile.country && (
                        <span className="text-[#9ba3ae]">
                          {profile.country}
                        </span>
                      )}
                      {typeof stats.xp === "number" && stats.xp > 0 && (
                        <span className="text-[#9ba3ae] tabular-nums">
                          {stats.xp.toLocaleString("id-ID")} XP
                        </span>
                      )}
                    </div>

                    <div className="pt-1">
                      <a
                        href={profile.profileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 min-h-[38px] px-4 rounded-[4px] bg-white text-[#12151c] hover:bg-accent hover:text-white font-mono text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors"
                      >
                        <SteamLogo className="w-3.5 h-3.5" />
                        <span>Open Steam Profile</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right: Clean Ruled Horizontal Stat Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-x-7 gap-y-4 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-white/10 lg:pl-8 shrink-0">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8f98a0] block">
                      Games
                    </span>
                    <p
                      data-steam-counter
                      data-target={stats.totalGames}
                      className="font-display text-3xl sm:text-4xl text-white tabular-nums mt-0.5"
                    >
                      {stats.totalGames}
                    </p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8f98a0] block">
                      Hours
                    </span>
                    <p
                      data-steam-counter
                      data-target={stats.totalHours}
                      data-locale="1"
                      className="font-display text-3xl sm:text-4xl text-white tabular-nums mt-0.5"
                    >
                      {stats.totalHours.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8f98a0] block">
                      Badges
                    </span>
                    <p
                      data-steam-counter={
                        typeof stats.badgeCount === "number" ? "" : undefined
                      }
                      data-target={
                        typeof stats.badgeCount === "number"
                          ? stats.badgeCount
                          : undefined
                      }
                      className="font-display text-3xl sm:text-4xl text-[#66c0f4] tabular-nums mt-0.5"
                    >
                      {typeof stats.badgeCount === "number"
                        ? stats.badgeCount
                        : "–"}
                    </p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8f98a0] block">
                      Past 2W
                    </span>
                    <p className="font-display text-3xl sm:text-4xl text-white tabular-nums mt-0.5">
                      <span
                        data-steam-counter
                        data-target={stats.recentHours}
                        data-decimals="1"
                      >
                        {stats.recentHours}
                      </span>
                      <span className="text-sm font-mono text-[#8f98a0] ml-0.5">
                        h
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* BAND 2: Compact Widescreen 5/7 Split (Left: Spotlight + Recent | Right: My Games Library) */}
            <div
              className={cn(
                inHorizontalTrack
                  ? "grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start"
                  : "space-y-10 sm:space-y-12"
              )}
            >
              {/* Spotlight + Recent Block */}
              {(profile.currentGame || topGame || recentGames.length > 0) && (
                <div
                  className={cn(
                    inHorizontalTrack
                      ? "lg:col-span-5 space-y-4 min-w-0"
                      : "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
                  )}
                >
                  {/* Currently Playing OR #1 All-Time Most Played Feature */}
                  {(profile.currentGame || topGame) && (
                    <div
                      data-steam-spotlight
                      className={cn(
                        "space-y-2.5 will-change-transform",
                        !inHorizontalTrack && "lg:col-span-5"
                      )}
                    >
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted inline-flex items-center gap-2">
                        {profile.currentGame ? (
                          <>
                            <span className="w-2 h-2 rounded-full bg-[#90ba3c] animate-pulse" />
                            <span className="text-[#90ba3c]">Currently In-Game</span>
                          </>
                        ) : (
                          <>
                            <Trophy className="w-3.5 h-3.5 text-accent" />
                            <span>All-Time Most Played</span>
                          </>
                        )}
                      </span>

                      {profile.currentGame ? (
                        <a
                          href={
                            profile.currentGame.appid
                              ? `/steam/${profile.currentGame.appid}`
                              : profile.profileUrl
                          }
                          onClick={(e) => {
                            if (profile.currentGame?.appid) {
                              openGameDetail(
                                e,
                                profile.currentGame.appid,
                                profile.currentGame.name
                              );
                            }
                          }}
                          onMouseEnter={() => {
                            if (profile.currentGame?.appid) {
                              prefetchRoute(`/steam/${profile.currentGame.appid}`);
                            }
                          }}
                          className="group block rounded-[6px] overflow-hidden border border-[#90ba3c]/45 bg-paper transition-colors"
                        >
                          {profile.currentGame.appid && (
                            <div className="relative aspect-[460/215] w-full bg-canvas overflow-hidden">
                              <SteamGameThumb
                                appid={profile.currentGame.appid}
                                name={profile.currentGame.name}
                                headerUrl={profile.currentGame.headerUrl}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                              />
                            </div>
                          )}
                          <div className="p-3.5 sm:p-4 flex items-end justify-between gap-4">
                            <div className="min-w-0">
                              <h4 className="font-display text-lg sm:text-xl text-ink group-hover:text-accent transition-colors leading-tight truncate">
                                {profile.currentGame.name}
                              </h4>
                              <p className="font-mono text-[11px] text-[#90ba3c] mt-0.5">
                                Live session active on Steam
                              </p>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-ink shrink-0" />
                          </div>
                        </a>
                      ) : topGame ? (
                        <a
                          href={`/steam/${topGame.appid}`}
                          onClick={(e) =>
                            openGameDetail(e, topGame.appid, topGame.name)
                          }
                          onMouseEnter={() =>
                            prefetchRoute(`/steam/${topGame.appid}`)
                          }
                          className="group flex sm:block rounded-[6px] overflow-hidden border border-ink/15 hover:border-ink/40 bg-paper transition-colors"
                        >
                          <div className="relative w-32 sm:w-full aspect-[460/215] bg-canvas overflow-hidden shrink-0">
                            <SteamGameThumb
                              appid={topGame.appid}
                              name={topGame.name}
                              headerUrl={topGame.headerUrl}
                              iconUrl={topGame.iconUrl}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            />
                            <span className="hidden sm:inline-block absolute top-2.5 left-2.5 px-2 py-0.5 rounded-[2px] bg-black/75 text-white font-mono text-[10px] uppercase tracking-wider">
                              #01 Favorite
                            </span>
                          </div>
                          <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3 flex-1 min-w-0">
                            <div className="min-w-0">
                              <h4 className="font-display text-base sm:text-xl text-ink group-hover:text-accent transition-colors leading-tight truncate">
                                {topGame.name}
                              </h4>
                              <p className="font-mono text-[11px] text-muted mt-0.5 tabular-nums">
                                {topGame.hoursForever.toLocaleString("id-ID")} hrs on record
                              </p>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-ink shrink-0" />
                          </div>
                        </a>
                      ) : null}
                    </div>
                  )}

                  {/* Recently Played List */}
                  <div
                    className={cn(
                      "space-y-2.5 min-w-0",
                      !inHorizontalTrack && "lg:col-span-7"
                    )}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted inline-flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-accent" />
                        <span>Recently Played</span>
                      </span>
                      <span className="font-mono text-[11px] text-muted tabular-nums">
                        {stats.recentHours}h / 2w
                      </span>
                    </div>

                    {c.showRecent && recentGames.length > 0 ? (
                      <div
                        data-steam-recent
                        className="rounded-[6px] border border-ink/15 bg-paper divide-y divide-ink/10 overflow-hidden"
                      >
                        {(inHorizontalTrack
                          ? recentGames.slice(0, 2)
                          : recentGames
                        ).map((game) => (
                          <a
                            key={game.appid}
                            data-steam-recent-row
                            href={`/steam/${game.appid}`}
                            onClick={(e) =>
                              openGameDetail(e, game.appid, game.name)
                            }
                            onMouseEnter={() =>
                              prefetchRoute(`/steam/${game.appid}`)
                            }
                            className="group p-2.5 sm:p-3 flex items-center gap-3 hover:bg-canvas/60 transition-colors will-change-transform"
                          >
                            <div className="relative w-20 sm:w-24 aspect-[460/215] rounded-[3px] overflow-hidden border border-ink/15 bg-canvas shrink-0">
                              <SteamGameThumb
                                appid={game.appid}
                                name={game.name}
                                headerUrl={game.headerUrl}
                                iconUrl={game.iconUrl}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-xs sm:text-sm text-ink group-hover:text-accent transition-colors truncate">
                                {game.name}
                              </p>
                              <p className="font-mono text-[10px] sm:text-[11px] text-muted mt-0.5 tabular-nums">
                                {game.hours2Weeks}h past 2w ·{" "}
                                {game.hoursForever.toLocaleString("id-ID")}h total
                              </p>
                            </div>

                            <ArrowUpRight className="w-3.5 h-3.5 text-muted group-hover:text-ink shrink-0 transition-colors" />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-[6px] border border-ink/15 bg-paper/50 p-4 text-xs text-muted">
                        Belum ada aktivitas bermain dalam 2 minggu terakhir.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* My Games Library Shelf */}
              {allLibraryGames.length > 0 ? (
                <div
                  data-steam-library
                  className={cn(
                    "space-y-3 will-change-transform min-w-0",
                    inHorizontalTrack && "lg:col-span-7"
                  )}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <Library className="w-4 h-4 text-accent shrink-0" />
                      <h3 className="font-display text-xl sm:text-2xl text-ink leading-none">
                        My Games
                      </h3>
                      <span className="px-2 py-0.5 rounded-[2px] border border-ink/15 bg-paper font-mono text-[11px] text-muted tabular-nums">
                        {allLibraryGames.length}
                      </span>
                    </div>

                    {/* Search & Sort Controls */}
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1 sm:w-44">
                        <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Cari game..."
                          aria-label="Cari game di library"
                          className="w-full h-8 pl-8 pr-2.5 rounded-[4px] border border-ink/15 bg-paper text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent"
                        />
                      </div>

                      <div
                        role="group"
                        aria-label="Urutkan game"
                        className="inline-flex rounded-[4px] border border-ink/15 bg-paper p-0.5 shrink-0"
                      >
                        <button
                          type="button"
                          onClick={() => setSortBy("hours")}
                          className={cn(
                            "px-2 py-1 rounded-[2px] font-mono text-[10px] uppercase tracking-wider transition-colors",
                            sortBy === "hours"
                              ? "bg-ink text-canvas font-semibold"
                              : "text-muted hover:text-ink"
                          )}
                        >
                          Hours
                        </button>
                        <button
                          type="button"
                          onClick={() => setSortBy("name")}
                          className={cn(
                            "px-2 py-1 rounded-[2px] font-mono text-[10px] uppercase tracking-wider transition-colors",
                            sortBy === "name"
                              ? "bg-ink text-canvas font-semibold"
                              : "text-muted hover:text-ink"
                          )}
                        >
                          A–Z
                        </button>
                      </div>
                    </div>
                  </div>

                  {filteredLibrary.length === 0 ? (
                    <div className="rounded-[6px] border border-ink/15 bg-paper p-6 text-center text-sm text-muted">
                      Tidak ada game yang cocok dengan &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div
                      data-lenis-prevent
                      className={cn(
                        "grid gap-3 overflow-y-auto overscroll-y-contain rounded-[6px] border border-ink/15 bg-paper/30 p-3",
                        inHorizontalTrack
                          ? "grid-cols-2 xl:grid-cols-3 max-h-[370px]"
                          : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-h-[560px]"
                      )}
                    >
                      {filteredLibrary.map((game) => (
                        <a
                          key={game.appid}
                          data-steam-game
                          href={`/steam/${game.appid}`}
                          onClick={(e) =>
                            openGameDetail(e, game.appid, game.name)
                          }
                          onMouseEnter={() =>
                            prefetchRoute(`/steam/${game.appid}`)
                          }
                          className="group rounded-[4px] border border-ink/15 hover:border-ink/40 bg-paper overflow-hidden transition-colors flex flex-col will-change-transform"
                        >
                          <div className="relative aspect-[460/215] w-full bg-canvas overflow-hidden">
                            <SteamGameThumb
                              appid={game.appid}
                              name={game.name}
                              headerUrl={game.headerUrl}
                              iconUrl={game.iconUrl}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            />
                          </div>
                          <div className="p-2.5 flex-1 flex flex-col justify-between gap-1">
                            <p className="font-semibold text-xs text-ink group-hover:text-accent transition-colors line-clamp-1">
                              {game.name}
                            </p>
                            <p className="font-mono text-[10px] text-muted tabular-nums">
                              {game.hoursForever > 0
                                ? `${game.hoursForever.toLocaleString("id-ID")} hrs`
                                : "Unplayed"}
                            </p>
                          </div>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-[6px] border border-ink/15 bg-paper p-6 text-sm text-muted">
                  Profil Steam terhubung, namun daftar game belum tampil. Pastikan
                  pengaturan privasi Steam bagian{" "}
                  <strong className="text-ink">Game details</strong> diset ke{" "}
                  <strong className="text-ink">Public</strong>.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
