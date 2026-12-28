"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Award,
  Clock,
  Gamepad2,
  KeyRound,
  Library,
  Search,
} from "lucide-react";
import { usePageTransition } from "../layout/PageTransition";
import {
  DEFAULT_SECTION_COPY,
  type SectionCopyConfig,
} from "@/lib/section-copy";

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

/** Authentic Valve Steam Level Circle Ring Color */
function getSteamLevelRingColor(level: number): string {
  if (level >= 50) return "#4e8ddb";
  if (level >= 40) return "#467a3c";
  if (level >= 30) return "#fecc23";
  if (level >= 20) return "#d95b43";
  if (level >= 10) return "#c02942";
  return "#9b9b9b";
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
      <div className="w-full h-full flex items-center justify-center gap-2 bg-gradient-to-br from-[#1b2838] via-[#171a21] to-[#2a475e] px-3 text-center">
        {iconUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={iconUrl}
            alt={name}
            loading="lazy"
            className="w-8 h-8 rounded-[2px] object-cover border border-white/15 shrink-0"
          />
        ) : (
          <Gamepad2 className="w-5 h-5 text-[#66c0f4]/80 shrink-0" />
        )}
        <span className="text-[11px] text-[#c7d5e0] line-clamp-2 leading-snug">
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

/**
 * Authentic Valve Steam Community Profile UI (#steam):
 * - Top Steam Client Header Bar (#171a21) with STORE / COMMUNITY / PROFILE / LIBRARY tabs
 * - Full Steam Profile Background (live animated video or artwork) spanning the profile shell
 * - Authentic Profile Header: Square Avatar + Steam Avatar Frame + Persona Name + Level Ring + Badges
 * - Classic 2-Column Steam Community Layout:
 *   Left (8 cols): Game Collector Showcase, Recent Activity, and interactive My Games Library
 *   Right (4 cols): Live Status Sidebar, Steam Count Links, and Top Played Games
 */
export function SteamSection({
  enabled = true,
  copy,
  inHorizontalTrack = false,
}: {
  enabled?: boolean;
  copy?: SectionCopyConfig["steam"];
  inHorizontalTrack?: boolean;
}) {
  void inHorizontalTrack;
  const c = copy ?? DEFAULT_SECTION_COPY.steam;
  const steamId = (c.steamId || "").trim();
  const { navigateWithTransition, prefetchRoute } = usePageTransition();
  const sectionRef = useRef<HTMLElement>(null);

  const [data, setData] = useState<SteamPayload | null>(null);
  const [loading, setLoading] = useState(Boolean(steamId));
  const [error, setError] = useState("");
  const [needsApiKey, setNeedsApiKey] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"hours" | "name">("hours");

  useEffect(() => {
    if (!enabled || !c.enabled || !steamId) return;

    const controller = new AbortController();
    fetch(`/api/steam?steamId=${encodeURIComponent(steamId)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = (await res.json()) as SteamPayload;
        if (!res.ok) {
          if (json.needsApiKey) {
            setNeedsApiKey(true);
          }
          throw new Error(json.error || "Gagal memuat profil Steam.");
        }
        return json;
      })
      .then((payload) => {
        if (controller.signal.aborted) return;
        setData(payload);
        setError("");
        setNeedsApiKey(false);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Gagal memuat profil Steam."
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [enabled, c.enabled, steamId]);

  const allLibraryGames = useMemo(
    () => data?.libraryGames ?? [],
    [data?.libraryGames]
  );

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

  if (!enabled || !c.enabled) return null;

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

  const profile = data?.profile;
  const stats = data?.stats;
  const recentGames = data?.recentGames ?? [];
  const topGames = allLibraryGames.slice(0, 5);
  const topGame = allLibraryGames[0] ?? null;

  const steamBg = profile?.profileBackground ?? null;
  const bannerBackdropUrl =
    steamBg?.imageUrl ||
    profile?.currentGame?.headerUrl ||
    topGame?.headerUrl ||
    null;
  const bannerVideoWebm = steamBg?.movieWebm || null;
  const bannerVideoMp4 = steamBg?.movieMp4 || null;

  const statusColorHex =
    profile?.status === "ingame"
      ? "#90ba3c"
      : profile?.status === "online"
        ? "#57cbde"
        : profile?.status === "away"
          ? "#f0b232"
          : "#898989";

  const levelNumber = stats?.level ?? 0;
  const levelRingColor = getSteamLevelRingColor(levelNumber);

  return (
    <section
      id="steam"
      ref={sectionRef}
      aria-label="Steam Community Profile"
      className="relative z-10 py-14 sm:py-20"
    >
      <div className="page-container">
        {/* Clean Light-Zone Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2 className="font-display font-black tracking-[-0.03em] text-3xl sm:text-4xl text-zinc-950">
            {c.title || "Steam Profile"}
          </h2>
          {c.subtitle && (
            <p className="mt-2.5 text-sm sm:text-base text-zinc-500 leading-relaxed">
              {c.subtitle}
            </p>
          )}
        </div>

        {/* Loading Skeleton in Authentic Steam Navy */}
        {loading && steamId ? (
          <div className="rounded-2xl overflow-hidden bg-[#1b2838] border border-[#2a475e]/60 shadow-[0_28px_70px_-24px_rgba(9,9,11,0.45)] animate-pulse">
            <div className="h-12 bg-[#171a21]" />
            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-5">
                <div className="w-28 h-28 bg-[#2a475e]/60 rounded-[2px]" />
                <div className="space-y-3 flex-1">
                  <div className="h-7 w-48 bg-[#2a475e]/60 rounded" />
                  <div className="h-4 w-36 bg-[#2a475e]/40 rounded" />
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 h-64 bg-black/25 rounded-[3px]" />
                <div className="lg:col-span-4 h-64 bg-black/25 rounded-[3px]" />
              </div>
            </div>
          </div>
        ) : !steamId || needsApiKey || error || !profile || !stats ? (
          /* Clean Steam Setup / Error Card */
          <div className="rounded-2xl bg-[#1b2838] border border-[#2a475e] text-[#c7d5e0] p-8 sm:p-10 max-w-2xl mx-auto text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-xl bg-[#171a21] border border-[#2a475e] mx-auto flex items-center justify-center text-[#66c0f4]">
              {needsApiKey ? (
                <KeyRound className="w-5 h-5" />
              ) : (
                <SteamLogo className="w-6 h-6" />
              )}
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display font-bold text-xl text-white">
                {!steamId
                  ? "Hubungkan Profil Steam Kamu"
                  : needsApiKey
                    ? "STEAM_API_KEY Belum Dipasang"
                    : "Profil Steam Belum Dapat Dimuat"}
              </h3>
              <p className="text-sm text-[#8f98a0] leading-relaxed">
                {!steamId ? (
                  <>
                    Isi <strong className="text-white">Steam ID / Custom URL</strong> di{" "}
                    <strong className="text-white">/studio -&gt; Steam Profile</strong>{" "}
                    untuk menampilkan profil Steam Community live kamu.
                  </>
                ) : needsApiKey ? (
                  <>
                    Tambahkan <code className="px-1.5 py-0.5 rounded bg-[#171a21] text-[#66c0f4] text-xs">STEAM_API_KEY</code> di Environment Variables Vercel.
                  </>
                ) : (
                  error
                )}
              </p>
            </div>
          </div>
        ) : (
          /* ===================================================================
             AUTHENTIC VALVE STEAM COMMUNITY WINDOW UI
             =================================================================== */
          <div className="rounded-2xl overflow-hidden bg-[#1b2838] text-[#c7d5e0] border border-[#2a475e]/80 shadow-[0_32px_80px_-24px_rgba(9,9,11,0.5)]">
            {/* 1. AUTHENTIC STEAM TOP HEADER BAR (#171a21) */}
            <div className="bg-[#171a21] border-b border-black/60 px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
              <div className="flex items-center gap-6 min-w-0">
                <a
                  href={profile.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-[#dcdedf] hover:text-white transition-colors shrink-0"
                >
                  <SteamLogo className="w-6 h-6 text-[#dcdedf]" />
                  <span className="font-sans font-extrabold tracking-[0.14em] text-sm uppercase">
                    STEAM
                  </span>
                </a>

                <nav
                  aria-label="Steam client tabs"
                  className="hidden sm:flex items-center gap-5 text-[12px] font-semibold uppercase tracking-[0.06em]"
                >
                  <span className="text-[#dcdedf]/60">Store</span>
                  <span className="text-[#1a9fff] border-b-2 border-[#1a9fff] py-4">
                    Community
                  </span>
                  <span className="text-[#dcdedf]/90">{profile.name}</span>
                  <span className="text-[#dcdedf]/60">Library</span>
                </nav>
              </div>

              <a
                href={profile.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#5c7e10] hover:bg-[#6e9613] text-[#e5e4dc] text-[11px] font-semibold tracking-wide transition-colors shrink-0"
              >
                <span>Open Steam</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            {/* 2. STEAM PROFILE CANVAS WITH REAL STEAM PROFILE BACKGROUND */}
            <div className="relative overflow-hidden">
              {/* Real Animated Steam Profile Background Video or Artwork */}
              {bannerVideoWebm || bannerVideoMp4 ? (
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  poster={bannerBackdropUrl || undefined}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover object-top opacity-45"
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
                  src={bannerBackdropUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover object-top opacity-35"
                />
              ) : null}

              {/* Authentic Steam Deep Navy Vignette Overlay */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    "radial-gradient(ellipse at top center, rgba(27,40,56,0.58) 0%, rgba(16,24,34,0.92) 68%, #101822 100%)",
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* Centered Translucent Steam Profile Column */}
              <div className="relative z-10 p-5 sm:p-7 lg:p-8 space-y-6">
                {/* PROFILE HEADER BLOCK (Avatar + Persona Name + Level Ring & Featured Badge) */}
                <div className="rounded-[3px] bg-[#16202d]/82 backdrop-blur-md border border-white/[0.07] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Left: Square Steam Avatar (+ Animated Frame) & Identity */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
                    <div className="relative w-[108px] h-[108px] sm:w-[132px] sm:h-[132px] shrink-0">
                      <div
                        style={{
                          borderColor: profile.avatarFrameUrl
                            ? "transparent"
                            : statusColorHex,
                          boxShadow: profile.avatarFrameUrl
                            ? undefined
                            : `0 0 18px ${statusColorHex}44`,
                        }}
                        className="relative w-full h-full rounded-[2px] overflow-hidden border-[3px] bg-[#171a21]"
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
                          className="pointer-events-none absolute -inset-2.5 w-[calc(100%+1.25rem)] h-[calc(100%+1.25rem)] object-contain"
                        />
                      )}
                    </div>

                    <div className="min-w-0 space-y-2">
                      <h3 className="font-sans font-normal text-2xl sm:text-[28px] leading-tight text-white truncate">
                        {profile.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8f98a0]">
                        {profile.country && (
                          <span className="inline-flex items-center gap-1.5 text-[#c7d5e0]">
                            <span className="px-1.5 py-0.5 rounded-[2px] bg-white/10 font-mono text-[10px]">
                              {profile.country}
                            </span>
                          </span>
                        )}
                        {profile.memberSince && (
                          <span>Member since {profile.memberSince}</span>
                        )}
                        {steamBg?.name && (
                          <span className="hidden sm:inline text-[#66c0f4]/80 truncate max-w-[240px]">
                            BG: {steamBg.name}
                          </span>
                        )}
                      </div>

                      <p
                        style={{ color: statusColorHex }}
                        className="text-sm font-medium pt-0.5"
                      >
                        {profile.status === "ingame" && profile.currentGame
                          ? `In-Game · ${profile.currentGame.name}`
                          : profile.statusLabel}
                      </p>
                    </div>
                  </div>

                  {/* Right: Authentic Steam Level Ring + Featured Badge + Action */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-light text-[#dcdedf]">
                        Level
                      </span>
                      <span
                        style={{ borderColor: levelRingColor }}
                        className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-base font-semibold text-white tabular-nums bg-[#101822]/80"
                      >
                        {stats.level ?? "–"}
                      </span>
                    </div>

                    {/* Mini Featured Steam Badge Box */}
                    <div className="rounded-[3px] bg-black/35 border border-white/[0.08] px-3.5 py-2 flex items-center gap-3 min-w-[210px]">
                      <span className="w-9 h-9 rounded-[2px] bg-gradient-to-br from-[#2a475e] to-[#171a21] border border-[#66c0f4]/30 flex items-center justify-center text-[#66c0f4] shrink-0">
                        <Award className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 text-xs leading-snug">
                        <p className="text-[#ebebeb] font-medium truncate">
                          {typeof stats.badgeCount === "number"
                            ? `${stats.badgeCount} Steam Badges`
                            : "Steam Collector"}
                        </p>
                        <p className="text-[#8f98a0] tabular-nums">
                          {typeof stats.xp === "number" && stats.xp > 0
                            ? `${stats.xp.toLocaleString("id-ID")} XP`
                            : `${stats.totalGames} Games Owned`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* =============================================================
                    CLASSIC 2-COLUMN STEAM COMMUNITY BODY (Left 8 / Right 4)
                   ============================================================= */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* LEFT MAIN COLUMN (8 cols): Showcases, Recent Activity & My Games */}
                  <div className="lg:col-span-8 space-y-6 min-w-0">
                    {/* BOX A: GAME COLLECTOR SHOWCASE */}
                    <div className="rounded-[3px] overflow-hidden bg-[#101822]/80 border border-white/[0.06]">
                      <div
                        style={{
                          background:
                            "linear-gradient(90deg, rgba(42,71,94,0.88) 0%, rgba(23,26,33,0.65) 100%)",
                        }}
                        className="px-4 py-2.5 flex items-center justify-between gap-3"
                      >
                        <span className="text-sm font-medium text-white tracking-wide">
                          Game Collector
                        </span>
                        <span className="text-[11px] text-[#66c0f4]">
                          Featured Showcase
                        </span>
                      </div>

                      <div className="p-4 sm:p-5 space-y-4">
                        {/* Authentic 4-Column Steam Stat Bar */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-white/[0.07]">
                          <div>
                            <p className="text-2xl sm:text-3xl font-light text-white tabular-nums">
                              {stats.totalGames}
                            </p>
                            <p className="text-xs text-[#8f98a0]">Games Owned</p>
                          </div>
                          <div>
                            <p className="text-2xl sm:text-3xl font-light text-white tabular-nums">
                              {stats.totalHours.toLocaleString("id-ID")}
                            </p>
                            <p className="text-xs text-[#8f98a0]">Hours Played</p>
                          </div>
                          <div>
                            <p className="text-2xl sm:text-3xl font-light text-[#66c0f4] tabular-nums">
                              {typeof stats.badgeCount === "number"
                                ? stats.badgeCount
                                : "–"}
                            </p>
                            <p className="text-xs text-[#8f98a0]">Badges</p>
                          </div>
                          <div>
                            <p className="text-2xl sm:text-3xl font-light text-white tabular-nums">
                              {stats.recentHours}
                              <span className="text-xs text-[#8f98a0] ml-1">
                                hrs
                              </span>
                            </p>
                            <p className="text-xs text-[#8f98a0]">Past 2 Weeks</p>
                          </div>
                        </div>

                        {/* Top 4 Game Collector Capsules (click to open detail) */}
                        {allLibraryGames.length > 0 && (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {allLibraryGames.slice(0, 4).map((g) => (
                              <a
                                key={`fav-${g.appid}`}
                                href={`/steam/${g.appid}`}
                                onClick={(e) => openGameDetail(e, g.appid, g.name)}
                                onMouseEnter={() =>
                                  prefetchRoute(`/steam/${g.appid}`)
                                }
                                className="group block rounded-[2px] overflow-hidden bg-[#171a21] border border-white/[0.08] hover:border-[#66c0f4] transition-colors"
                              >
                                <div className="relative aspect-[460/215] w-full overflow-hidden">
                                  <SteamGameThumb
                                    appid={g.appid}
                                    name={g.name}
                                    headerUrl={g.headerUrl}
                                    iconUrl={g.iconUrl}
                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                  />
                                </div>
                                <div className="px-2 py-1.5 flex items-center justify-between gap-1 text-[11px]">
                                  <span className="text-[#dcdedf] group-hover:text-white truncate">
                                    {g.name}
                                  </span>
                                  <span className="text-[#66c0f4] tabular-nums shrink-0">
                                    {g.hoursForever}h
                                  </span>
                                </div>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* BOX B: RECENT ACTIVITY (Classic Steam Rows) */}
                    {c.showRecent && recentGames.length > 0 && (
                      <div className="rounded-[3px] overflow-hidden bg-[#101822]/80 border border-white/[0.06]">
                        <div
                          style={{
                            background:
                              "linear-gradient(90deg, rgba(42,71,94,0.88) 0%, rgba(23,26,33,0.65) 100%)",
                          }}
                          className="px-4 py-2.5 flex items-center justify-between gap-3"
                        >
                          <span className="text-sm font-medium text-white">
                            Recent Activity
                          </span>
                          <span className="text-xs text-[#c7d5e0] tabular-nums">
                            {stats.recentHours} hours past 2 weeks
                          </span>
                        </div>

                        <div className="p-4 space-y-3">
                          {recentGames.slice(0, 4).map((game) => {
                            const barPct = Math.min(
                              100,
                              Math.max(
                                8,
                                Math.round(
                                  (game.hours2Weeks /
                                    Math.max(1, stats.recentHours)) *
                                    100
                                )
                              )
                            );
                            return (
                              <a
                                key={`rec-${game.appid}`}
                                href={`/steam/${game.appid}`}
                                onClick={(e) =>
                                  openGameDetail(e, game.appid, game.name)
                                }
                                onMouseEnter={() =>
                                  prefetchRoute(`/steam/${game.appid}`)
                                }
                                className="group block rounded-[2px] bg-black/30 hover:bg-[#2a475e]/45 border border-white/[0.06] hover:border-[#66c0f4]/50 p-3 transition-colors"
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                  <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="w-[126px] sm:w-[152px] aspect-[460/215] rounded-[2px] overflow-hidden bg-[#171a21] shrink-0">
                                      <SteamGameThumb
                                        appid={game.appid}
                                        name={game.name}
                                        headerUrl={game.headerUrl}
                                        iconUrl={game.iconUrl}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div className="min-w-0">
                                      <h4 className="text-sm sm:text-base font-medium text-white group-hover:text-[#66c0f4] truncate transition-colors">
                                        {game.name}
                                      </h4>
                                      <p className="text-xs text-[#8f98a0] mt-0.5">
                                        Click to view achievements &amp; stats
                                      </p>
                                    </div>
                                  </div>

                                  <div className="text-left sm:text-right text-xs text-[#8f98a0] tabular-nums shrink-0">
                                    <p className="text-[#c7d5e0]">
                                      {game.hoursForever} hrs on record
                                    </p>
                                    <p className="text-[#66c0f4]">
                                      {game.hours2Weeks} hrs last 2 weeks
                                    </p>
                                  </div>
                                </div>

                                {/* Classic Steam Achievement / Activity Progress Bar */}
                                <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center gap-3">
                                  <span className="text-[11px] text-[#8f98a0] shrink-0">
                                    2-Week Share
                                  </span>
                                  <div className="flex-1 h-2 rounded-[1px] bg-[#1b2838] overflow-hidden border border-white/[0.08]">
                                    <div
                                      style={{ width: `${barPct}%` }}
                                      className="h-full bg-gradient-to-r from-[#3b82f6] to-[#66c0f4]"
                                    />
                                  </div>
                                  <span className="text-[11px] font-mono text-[#c7d5e0] tabular-nums shrink-0">
                                    {barPct}%
                                  </span>
                                </div>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* BOX C: MY GAMES LIBRARY (Interactive Steam Library Shelf) */}
                    {c.showTopGames && allLibraryGames.length > 0 && (
                      <div className="rounded-[3px] overflow-hidden bg-[#101822]/80 border border-white/[0.06]">
                        <div
                          style={{
                            background:
                              "linear-gradient(90deg, rgba(42,71,94,0.88) 0%, rgba(23,26,33,0.65) 100%)",
                          }}
                          className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3"
                        >
                          <span className="inline-flex items-center gap-2 text-sm font-medium text-white">
                            <Library className="w-4 h-4 text-[#66c0f4]" aria-hidden="true" />
                            <span>My Games ({allLibraryGames.length})</span>
                          </span>

                          <div className="flex items-center gap-2 w-full sm:w-auto">
                            <div className="relative flex-1 sm:flex-none">
                              <Search className="w-3.5 h-3.5 text-[#8f98a0] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search library..."
                                className="min-h-[38px] sm:min-h-0 sm:h-8 w-full sm:w-48 pl-8 pr-2.5 rounded-[2px] bg-[#101822] border border-[#2a475e] text-xs text-white placeholder:text-[#8f98a0] focus:border-[#66c0f4] focus:outline-none"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setSortBy((prev) =>
                                  prev === "hours" ? "name" : "hours"
                                )
                              }
                              className="min-h-[38px] sm:min-h-0 sm:h-8 px-3 sm:px-2.5 rounded-[2px] bg-[#2a475e]/70 hover:bg-[#2a475e] text-[11px] font-medium text-[#c7d5e0] transition-colors shrink-0"
                            >
                              {sortBy === "hours" ? "By Hours" : "A–Z"}
                            </button>
                          </div>
                        </div>

                        <div
                          data-lenis-prevent
                          className="p-4 max-h-[380px] overflow-y-auto overscroll-y-contain"
                        >
                          {filteredLibrary.length === 0 ? (
                            <p className="py-10 text-center text-xs text-[#8f98a0]">
                              No games match &ldquo;{searchQuery}&rdquo;.
                            </p>
                          ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                              {filteredLibrary.map((game) => (
                                <a
                                  key={`lib-${game.appid}`}
                                  href={`/steam/${game.appid}`}
                                  onClick={(e) =>
                                    openGameDetail(e, game.appid, game.name)
                                  }
                                  onMouseEnter={() =>
                                    prefetchRoute(`/steam/${game.appid}`)
                                  }
                                  className="group block rounded-[2px] overflow-hidden bg-[#16202d] border border-white/[0.06] hover:border-[#66c0f4] transition-colors"
                                >
                                  <div className="relative aspect-[460/215] w-full overflow-hidden bg-[#171a21]">
                                    <SteamGameThumb
                                      appid={game.appid}
                                      name={game.name}
                                      headerUrl={game.headerUrl}
                                      iconUrl={game.iconUrl}
                                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                  </div>
                                  <div className="p-2.5 flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium text-[#dcdedf] group-hover:text-white truncate">
                                      {game.name}
                                    </span>
                                    <span className="text-[11px] font-mono text-[#66c0f4] tabular-nums shrink-0">
                                      {game.hoursForever}h
                                    </span>
                                  </div>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT SIDEBAR (4 cols): Authentic Steam `profile_rightcol` */}
                  <aside className="lg:col-span-4 rounded-[3px] bg-black/30 backdrop-blur-md border border-white/[0.07] p-5 space-y-6">
                    {/* Live Status Block */}
                    <div className="space-y-2 pb-4 border-b border-white/[0.08]">
                      <p
                        style={{ color: statusColorHex }}
                        className="text-xl font-light"
                      >
                        {profile.status === "ingame"
                          ? "Currently In-Game"
                          : profile.status === "online"
                            ? "Currently Online"
                            : profile.status === "away"
                              ? "Currently Away"
                              : "Currently Offline"}
                      </p>

                      {profile.currentGame && (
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
                          className="block rounded-[2px] overflow-hidden border border-[#90ba3c]/40 bg-[#171a21] mt-2"
                        >
                          {profile.currentGame.appid && (
                            <div className="relative aspect-[460/215] w-full">
                              <SteamGameThumb
                                appid={profile.currentGame.appid}
                                name={profile.currentGame.name}
                                headerUrl={profile.currentGame.headerUrl}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <p className="px-3 py-2 text-xs font-medium text-[#90ba3c] truncate">
                            {profile.currentGame.name}
                          </p>
                        </a>
                      )}
                    </div>

                    {/* Authentic Steam Profile Count Links */}
                    <div className="space-y-2.5 text-sm">
                      {[
                        { label: "Games", value: String(stats.totalGames) },
                        {
                          label: "Badges",
                          value:
                            typeof stats.badgeCount === "number"
                              ? String(stats.badgeCount)
                              : "–",
                        },
                        {
                          label: "Total Hours",
                          value: `${stats.totalHours.toLocaleString("id-ID")}h`,
                        },
                        {
                          label: "Past 2 Weeks",
                          value: `${stats.recentHours}h`,
                        },
                        {
                          label: "Steam Level",
                          value:
                            stats.level !== null ? String(stats.level) : "–",
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-baseline justify-between gap-2 py-1 border-b border-white/[0.04]"
                        >
                          <span className="text-[#ebebeb]">{row.label}</span>
                          <span className="text-lg font-light text-[#8f98a0] tabular-nums">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Top 5 Most Played Sidebar List */}
                    {topGames.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between text-xs text-[#8f98a0]">
                          <span className="uppercase tracking-wider font-medium text-[#dcdedf]">
                            Most Played
                          </span>
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        </div>

                        <div className="space-y-2">
                          {topGames.map((game) => (
                            <a
                              key={`top-${game.appid}`}
                              href={`/steam/${game.appid}`}
                              onClick={(e) =>
                                openGameDetail(e, game.appid, game.name)
                              }
                              onMouseEnter={() =>
                                prefetchRoute(`/steam/${game.appid}`)
                              }
                              className="group flex items-center gap-2.5 p-1.5 rounded-[2px] hover:bg-white/[0.06] transition-colors"
                            >
                              <div className="w-12 aspect-[460/215] rounded-[2px] overflow-hidden bg-[#171a21] shrink-0">
                                <SteamGameThumb
                                  appid={game.appid}
                                  name={game.name}
                                  headerUrl={game.headerUrl}
                                  iconUrl={game.iconUrl}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium text-[#dcdedf] group-hover:text-[#66c0f4] truncate">
                                  {game.name}
                                </p>
                                <p className="text-[11px] text-[#8f98a0] tabular-nums">
                                  {game.hoursForever} hrs on record
                                </p>
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Bottom Steam Community Link */}
                    <a
                      href={profile.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-[2px] bg-[#2a475e] hover:bg-[#3d6c8d] text-white text-xs font-semibold tracking-wide transition-colors"
                    >
                      <SteamLogo className="w-3.5 h-3.5" />
                      <span>View Full Steam Profile</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </aside>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
