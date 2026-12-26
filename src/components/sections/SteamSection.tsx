"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Gamepad2,
  KeyRound,
  Library,
  Search,
} from "lucide-react";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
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
            className="w-10 h-10 rounded-[4px] object-cover border border-white/15 shrink-0"
          />
        ) : (
          <Gamepad2 className="w-6 h-6 text-[#66c0f4]/80 shrink-0" />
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
}: {
  enabled?: boolean;
  copy?: SectionCopyConfig["steam"];
}) {
  const c = copy ?? DEFAULT_SECTION_COPY.steam;
  const steamId = (c.steamId || "").trim();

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

  if (!enabled || !c.enabled) return null;

  const profile = data?.profile;
  const stats = data?.stats;
  const recentGames = data?.recentGames ?? [];

  const statusRingClass =
    profile?.status === "ingame"
      ? "border-[#90ba3c]"
      : profile?.status === "online"
        ? "border-[#57cbde]"
        : profile?.status === "away"
          ? "border-[#f0b232]"
          : "border-ink/25";

  const statusDotClass =
    profile?.status === "ingame"
      ? "bg-[#90ba3c]"
      : profile?.status === "online"
        ? "bg-[#57cbde]"
        : profile?.status === "away"
          ? "bg-[#f0b232]"
          : "bg-muted";

  const statusTextClass =
    profile?.status === "ingame"
      ? "text-[#90ba3c]"
      : profile?.status === "online"
        ? "text-[#57cbde]"
        : profile?.status === "away"
          ? "text-[#f0b232]"
          : "text-muted";

  return (
    <section
      id="steam"
      aria-label="Steam Profile Showcase"
      className="section-pad border-t border-ink/15 bg-canvas overflow-x-clip"
    >
      <div className="page-container">
        {/* Editorial Masthead */}
        <div className="pb-8 sm:pb-10 border-b border-ink/15 mb-10 sm:mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="min-w-0">
              {c.eyebrow && (
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted block mb-3">
                  {c.eyebrow}
                </span>
              )}
              <h2 className="font-display tracking-[-0.02em] leading-[0.95] text-[clamp(2.1rem,5.5vw,4.5rem)] text-balance break-words">
                <MaskedTextReveal text={c.title} trigger="scroll" />
              </h2>
            </div>

            {(c.annotation || c.subtitle) && (
              <div className="md:text-right max-w-sm space-y-1.5">
                {c.annotation && (
                  <p className="font-hand text-xl sm:text-2xl text-accent leading-snug">
                    {c.annotation}
                  </p>
                )}
                {c.subtitle && (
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-4 h-80 rounded-[4px] border border-ink/10 bg-paper/50" />
            <div className="lg:col-span-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-44 rounded-[4px] border border-ink/10 bg-paper/50" />
                <div className="h-44 rounded-[4px] border border-ink/10 bg-paper/50" />
              </div>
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
          /* 2-Column Steam Dossier */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* LEFT SIDEBAR (4 cols): Authentic Steam Profile Card */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28">
              <div className="rounded-[10px] overflow-hidden border border-white/10 bg-[#171a21] text-[#e5e9f0] shadow-[0_20px_48px_-24px_rgba(0,0,0,0.75)]">
                {/* Atmospheric Game Banner Header */}
                <div className="relative h-[112px] w-full bg-[#1b2838] overflow-hidden">
                  {(profile.currentGame?.headerUrl || allLibraryGames[0]?.headerUrl) && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={
                        profile.currentGame?.headerUrl ||
                        allLibraryGames[0]?.headerUrl
                      }
                      alt=""
                      aria-hidden="true"
                      className="w-full h-full object-cover opacity-55 scale-105"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#171a21] via-[#171a21]/45 to-[#1b2838]/40"
                  />

                  {/* Top-Right Steam Pill + Level Badge */}
                  <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 text-[#c7d5e0] font-mono text-[10px] uppercase tracking-wider">
                      <SteamLogo className="w-3 h-3 text-[#66c0f4]" />
                      <span>Steam</span>
                    </span>

                    {stats.level !== null && (
                      <div
                        title={`Steam Level ${stats.level}`}
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/60 border border-white/10"
                      >
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#8f98a0]">
                          Lvl
                        </span>
                        <span className="w-6 h-6 rounded-full border-2 border-[#c94a22] bg-[#171a21] font-mono text-[11px] font-bold text-white inline-flex items-center justify-center tabular-nums">
                          {stats.level}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="px-5 pb-5">
                  {/* Avatar Overlapping Banner + Persona */}
                  <div className="relative flex items-end gap-3.5 -mt-10 mb-4">
                    <div
                      className={cn(
                        "relative w-[78px] h-[78px] rounded-[6px] overflow-hidden border-[3px] shrink-0 bg-[#1b2838] shadow-lg",
                        statusRingClass
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={profile.avatarUrl}
                        alt={profile.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 pb-0.5">
                      <h3 className="font-sans font-bold text-xl leading-tight text-white truncate">
                        {profile.name}
                      </h3>
                      <div
                        className={cn(
                          "inline-flex items-center gap-1.5 font-mono text-xs mt-1",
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
                        <span className="truncate">{profile.statusLabel}</span>
                      </div>
                    </div>
                  </div>

                  {/* Metadata Chips */}
                  {(profile.memberSince || profile.country || stats.xp) && (
                    <div className="flex flex-wrap items-center gap-2 mb-4 font-mono text-[11px] text-[#8f98a0]">
                      {profile.memberSince && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#1e232d] border border-white/[0.06]">
                          <Calendar className="w-3 h-3 text-[#66c0f4]" />
                          <span>Since {profile.memberSince}</span>
                        </span>
                      )}
                      {profile.country && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#1e232d] border border-white/[0.06]">
                          <Gamepad2 className="w-3 h-3 text-[#66c0f4]" />
                          <span>{profile.country}</span>
                        </span>
                      )}
                      {typeof stats.xp === "number" && stats.xp > 0 && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#1e232d] border border-white/[0.06] tabular-nums">
                          <span>{stats.xp.toLocaleString("id-ID")} XP</span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* 2x2 Steam Stats Ledger */}
                  <div className="grid grid-cols-2 gap-2.5 mb-4">
                    <div className="rounded-[6px] bg-[#1e232d] border border-white/[0.06] p-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8f98a0] block">
                        Games Owned
                      </span>
                      <p className="font-sans font-bold text-2xl text-white tabular-nums mt-0.5">
                        {stats.totalGames}
                      </p>
                    </div>
                    <div className="rounded-[6px] bg-[#1e232d] border border-white/[0.06] p-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8f98a0] block">
                        Total Hours
                      </span>
                      <p className="font-sans font-bold text-2xl text-white tabular-nums mt-0.5">
                        {stats.totalHours.toLocaleString("id-ID")}
                        <span className="text-xs font-mono text-[#8f98a0] ml-1">
                          h
                        </span>
                      </p>
                    </div>
                    <div className="rounded-[6px] bg-[#1e232d] border border-white/[0.06] p-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8f98a0] block">
                        {typeof stats.badgeCount === "number"
                          ? "Badges"
                          : "Steam Level"}
                      </span>
                      <p className="font-sans font-bold text-2xl text-[#66c0f4] tabular-nums mt-0.5">
                        {typeof stats.badgeCount === "number"
                          ? stats.badgeCount
                          : stats.level !== null
                            ? stats.level
                            : "–"}
                      </p>
                    </div>
                    <div className="rounded-[6px] bg-[#1e232d] border border-white/[0.06] p-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8f98a0] block">
                        Past 2 Weeks
                      </span>
                      <p className="font-sans font-bold text-2xl text-white tabular-nums mt-0.5">
                        {stats.recentHours}
                        <span className="text-xs font-mono text-[#8f98a0] ml-1">
                          h
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Signature Most Played Highlight */}
                  {allLibraryGames[0] && (
                    <a
                      href={allLibraryGames[0].storeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 p-2.5 rounded-[6px] bg-[#1e232d]/90 hover:bg-[#252c38] border border-white/[0.06] transition-colors mb-4 group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={allLibraryGames[0].headerUrl}
                        alt={allLibraryGames[0].name}
                        className="w-16 h-8 rounded-[3px] object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#8f98a0]">
                          Most Played
                        </span>
                        <p className="text-xs font-semibold text-white group-hover:text-[#66c0f4] transition-colors truncate">
                          {allLibraryGames[0].name}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-[#66c0f4] tabular-nums shrink-0">
                        {allLibraryGames[0].hoursForever.toLocaleString("id-ID")}h
                      </span>
                    </a>
                  )}

                  {/* Steam Action Button */}
                  <a
                    href={profile.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-[6px] bg-[#2a475e] hover:bg-[#66c0f4] text-[#66c0f4] hover:text-[#171a21] font-mono text-xs uppercase tracking-[0.14em] font-semibold transition-colors"
                  >
                    <SteamLogo className="w-4 h-4" />
                    <span>Open Steam Profile</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </aside>

            {/* RIGHT MAIN STAGE (8 cols): Currently Playing + Recent + My Games */}
            <div className="lg:col-span-8 space-y-10 min-w-0">
              {/* Live Currently Playing Banner */}
              {profile.currentGame && (
                <div className="rounded-[4px] border border-[#90ba3c]/50 bg-paper overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-12 items-center">
                    {profile.currentGame.headerUrl && (
                      <div className="sm:col-span-5 relative aspect-[460/215] w-full bg-canvas overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={profile.currentGame.headerUrl}
                          alt={profile.currentGame.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="sm:col-span-7 p-5 space-y-1.5">
                      <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#90ba3c] font-semibold">
                        <span className="w-2 h-2 rounded-full bg-[#90ba3c] animate-pulse" />
                        <span>Currently In-Game</span>
                      </span>
                      <h4 className="font-display text-2xl sm:text-3xl text-ink leading-tight">
                        {profile.currentGame.name}
                      </h4>
                      {profile.currentGame.appid && (
                        <a
                          href={`https://store.steampowered.com/app/${profile.currentGame.appid}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-xs text-muted hover:text-accent transition-colors pt-1"
                        >
                          <span>View on Steam Store</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Recently Played (Last 2 Weeks) */}
              {c.showRecent && recentGames.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted inline-flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-accent" />
                      <span>Recently Played (Past 2 Weeks)</span>
                    </span>
                    <span className="font-mono text-[11px] text-muted tabular-nums">
                      {stats.recentHours} hrs total
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {recentGames.map((game) => (
                      <a
                        key={game.appid}
                        href={game.storeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group rounded-[4px] border border-ink/15 hover:border-ink/40 bg-paper overflow-hidden transition-colors flex flex-col"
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
                        <div className="p-4 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-ink group-hover:text-accent transition-colors truncate">
                              {game.name}
                            </p>
                            <p className="font-mono text-[11px] text-muted mt-0.5 tabular-nums">
                              {game.hours2Weeks} hrs past 2w ·{" "}
                              {game.hoursForever.toLocaleString("id-ID")} hrs total
                            </p>
                          </div>
                          <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-ink shrink-0 transition-colors" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* MY GAMES (Full Steam Library) */}
              {allLibraryGames.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-ink/15">
                    <div className="flex items-center gap-2.5">
                      <Library className="w-4 h-4 text-accent shrink-0" />
                      <h3 className="font-display text-2xl sm:text-3xl text-ink leading-none">
                        My Games
                      </h3>
                      <span className="px-2 py-0.5 rounded-[2px] border border-ink/15 bg-paper font-mono text-[11px] text-muted tabular-nums">
                        {allLibraryGames.length}
                      </span>
                    </div>

                    {/* Search & Sort Controls */}
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1 sm:w-52">
                        <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Cari game..."
                          aria-label="Cari game di library"
                          className="w-full h-9 pl-8 pr-2.5 rounded-[4px] border border-ink/15 bg-paper text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent"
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
                            "px-2.5 py-1 rounded-[2px] font-mono text-[10px] uppercase tracking-wider transition-colors",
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
                            "px-2.5 py-1 rounded-[2px] font-mono text-[10px] uppercase tracking-wider transition-colors",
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
                    <div className="rounded-[4px] border border-ink/15 bg-paper p-6 text-center text-sm text-muted">
                      Tidak ada game yang cocok dengan &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div
                      data-lenis-prevent
                      className={cn(
                        "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
                        filteredLibrary.length > 9 &&
                          "max-h-[620px] overflow-y-auto overscroll-y-contain rounded-[4px] border border-ink/15 bg-paper/30 p-3 sm:p-4 pr-2"
                      )}
                    >
                      {filteredLibrary.map((game) => (
                        <a
                          key={game.appid}
                          href={game.storeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="group rounded-[4px] border border-ink/15 hover:border-ink/40 bg-paper overflow-hidden transition-colors flex flex-col"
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
                          <div className="p-3.5 flex-1 flex flex-col justify-between gap-1.5">
                            <p className="font-semibold text-[13px] text-ink group-hover:text-accent transition-colors line-clamp-1">
                              {game.name}
                            </p>
                            <p className="font-mono text-[11px] text-muted tabular-nums">
                              {game.hoursForever > 0
                                ? `${game.hoursForever.toLocaleString("id-ID")} hrs on record`
                                : "Unplayed"}
                            </p>
                          </div>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Fallback if profile is connected but Game Details privacy is set to Private */}
              {recentGames.length === 0 && allLibraryGames.length === 0 && (
                <div className="rounded-[4px] border border-ink/15 bg-paper p-6 text-sm text-muted">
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
