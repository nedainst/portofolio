"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Gamepad2,
  Lock,
  Maximize2,
  Search,
  Sparkles,
  Trophy,
} from "lucide-react";
import { usePageTransition } from "../layout/PageTransition";
import { PhotoLightbox } from "../ui/PhotoLightbox";
import { cn } from "@/lib/utils";

interface SteamAchievementItem {
  id: string;
  name: string;
  description: string;
  icon: string | null;
  iconGray: string | null;
  achieved: boolean;
  unlockTime: number | null;
  globalPercent: number | null;
  isRare: boolean;
}

interface SteamGameDetailPayload {
  appid: number;
  name: string;
  shortDescription: string | null;
  developers: string[];
  publishers: string[];
  releaseDate: string | null;
  genres: string[];
  metacritic: number | null;
  storeUrl: string;
  heroUrl: string;
  headerUrl: string;
  playtime: {
    hoursForever: number;
    hours2Weeks: number;
    lastPlayedMs: number | null;
  };
  progress: {
    unlockedCount: number;
    totalCount: number;
    completionPercent: number;
    rareUnlockedCount: number;
    isPerfect: boolean;
  };
  achievements: SteamAchievementItem[];
  screenshots: Array<{
    id: string;
    thumbnail: string;
    full: string;
  }>;
}

function formatDate(ms: number): string {
  try {
    return new Date(ms).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export function SteamGameDetailClient({
  appid,
  steamId,
}: {
  appid: number;
  steamId?: string;
}) {
  const { navigateWithTransition, signalPageReady } = usePageTransition();
  const [data, setData] = useState<SteamGameDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [heroSrc, setHeroSrc] = useState<string>(
    `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/library_hero.jpg`
  );
  const [heroFallbackUsed, setHeroFallbackUsed] = useState(false);

  const [filter, setFilter] = useState<"all" | "unlocked" | "locked" | "rare">(
    "all"
  );
  const [query, setQuery] = useState("");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    signalPageReady();
  }, [signalPageReady]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setHeroFallbackUsed(false);

    const qs = new URLSearchParams({ appid: String(appid) });
    if (steamId?.trim()) qs.set("steamId", steamId.trim());

    fetch(`/api/steam/game?${qs.toString()}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Gagal memuat detail game.");
        return json as SteamGameDetailPayload;
      })
      .then((payload) => {
        if (!active) return;
        setData(payload);
        setHeroSrc(payload.heroUrl);
        if (typeof document !== "undefined" && payload.name) {
          document.title = `${payload.name} · Steam Stats`;
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Gagal memuat detail game."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [appid, steamId]);

  const filteredAchievements = useMemo(() => {
    const list = data?.achievements ?? [];
    const q = query.trim().toLowerCase();
    return list.filter((ach) => {
      if (filter === "unlocked" && !ach.achieved) return false;
      if (filter === "locked" && ach.achieved) return false;
      if (filter === "rare" && !ach.isRare) return false;
      if (q) {
        return (
          ach.name.toLowerCase().includes(q) ||
          ach.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data?.achievements, filter, query]);

  const lightboxImages = useMemo(
    () =>
      (data?.screenshots ?? []).map((s, idx) => ({
        id: s.id,
        url: s.full,
        title: `${data?.name || "Screenshot"} #${idx + 1}`,
        description: null,
      })),
    [data?.screenshots, data?.name]
  );

  const handleBack = (e: React.MouseEvent<HTMLButtonElement>) => {
    navigateWithTransition(
      "/#steam",
      "STEAM",
      e.currentTarget.getBoundingClientRect()
    );
  };

  return (
    <div className="relative z-10 min-h-screen bg-transparent pt-20 pb-24">
      <div className="page-container space-y-10 sm:space-y-12">
        {/* Top Back Navigation */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-[6px] border border-ink/15 bg-paper hover:border-ink/40 text-xs font-mono uppercase tracking-[0.14em] text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Steam</span>
          </button>

          <a
            href={`https://store.steampowered.com/app/${appid}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-accent transition-colors"
          >
            <span>Steam Store</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-64 sm:h-80 rounded-[8px] border border-ink/10 bg-paper/50" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="h-24 rounded-[6px] bg-paper/50" />
              <div className="h-24 rounded-[6px] bg-paper/50" />
              <div className="h-24 rounded-[6px] bg-paper/50" />
              <div className="h-24 rounded-[6px] bg-paper/50" />
            </div>
            <div className="h-40 rounded-[6px] bg-paper/50" />
          </div>
        ) : error || !data ? (
          <div className="rounded-[6px] border border-dashed border-ink/25 bg-paper/50 p-10 text-center space-y-4 max-w-xl mx-auto">
            <Gamepad2 className="w-8 h-8 mx-auto text-muted" />
            <p className="font-display text-2xl text-ink">
              {error || "Detail game tidak ditemukan."}
            </p>
            <a
              href={`https://store.steampowered.com/app/${appid}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 min-h-[42px] px-5 rounded-[6px] bg-ink text-canvas font-mono text-xs uppercase tracking-[0.14em] font-semibold hover:bg-accent hover:text-white transition-colors"
            >
              <span>Buka di Steam Store</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <>
            {/* 1. CINEMATIC GAME HERO BANNER */}
            <div className="relative rounded-[8px] overflow-hidden border border-ink/15 bg-[#11141b] text-[#f2ece1]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroSrc}
                alt={data.name}
                onError={() => {
                  if (!heroFallbackUsed) {
                    setHeroFallbackUsed(true);
                    setHeroSrc(data.headerUrl);
                  }
                }}
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-40 scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1016] via-[#0d1016]/75 to-[#0d1016]/35"
              />

              <div className="relative z-10 p-6 sm:p-8 lg:p-10 pt-24 sm:pt-32 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-3 max-w-3xl min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    {data.genres.slice(0, 4).map((g) => (
                      <span
                        key={g}
                        className="px-2.5 py-0.5 rounded-[4px] bg-white/10 border border-white/15 text-white/90"
                      >
                        {g}
                      </span>
                    ))}
                    {data.metacritic !== null && (
                      <span className="px-2.5 py-0.5 rounded-[4px] bg-[#23a55a]/20 border border-[#23a55a]/40 text-[#5ce090] font-semibold">
                        Metacritic {data.metacritic}
                      </span>
                    )}
                    {data.progress.isPerfect && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[4px] bg-[#f0b232]/20 border border-[#f0b232]/50 text-[#f5c85c] font-semibold">
                        <Trophy className="w-3 h-3" />
                        <span>100% Perfect Game</span>
                      </span>
                    )}
                  </div>

                  <h1 className="font-display text-[clamp(2rem,5vw,3.75rem)] leading-[0.98] tracking-[-0.03em] text-white text-balance">
                    {data.name}
                  </h1>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-white/70">
                    {data.developers.length > 0 && (
                      <span>Dev: {data.developers.join(", ")}</span>
                    )}
                    {data.releaseDate && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{data.releaseDate}</span>
                      </span>
                    )}
                  </div>
                </div>

                <a
                  href={data.storeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[6px] bg-white text-[#0d1016] hover:bg-accent hover:text-white font-mono text-xs uppercase tracking-[0.14em] font-semibold transition-colors shrink-0 self-start lg:self-end"
                >
                  <span>Open on Steam</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* 2. PLAYTIME STATS + ACHIEVEMENT PROGRESS BAR */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* 4 Playtime & Rare Stats */}
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div className="rounded-[6px] border border-ink/15 bg-paper p-4 flex flex-col justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    Total Playtime
                  </span>
                  <p className="font-display text-2xl sm:text-3xl text-ink tabular-nums mt-2">
                    {data.playtime.hoursForever.toLocaleString("id-ID")}
                    <span className="text-xs font-mono text-muted ml-1">h</span>
                  </p>
                </div>

                <div className="rounded-[6px] border border-ink/15 bg-paper p-4 flex flex-col justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    Past 2 Weeks
                  </span>
                  <p className="font-display text-2xl sm:text-3xl text-ink tabular-nums mt-2">
                    {data.playtime.hours2Weeks}
                    <span className="text-xs font-mono text-muted ml-1">h</span>
                  </p>
                </div>

                <div className="rounded-[6px] border border-ink/15 bg-paper p-4 flex flex-col justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    Last Played
                  </span>
                  <p className="font-display text-base sm:text-lg text-ink mt-2 leading-snug">
                    {data.playtime.lastPlayedMs
                      ? formatDate(data.playtime.lastPlayedMs)
                      : "–"}
                  </p>
                </div>

                <div className="rounded-[6px] border border-ink/15 bg-paper p-4 flex flex-col justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    Rare Unlocks
                  </span>
                  <p className="font-display text-2xl sm:text-3xl text-accent tabular-nums mt-2">
                    {data.progress.rareUnlockedCount}
                  </p>
                </div>
              </div>

              {/* Achievement Completion Progress Card */}
              <div className="lg:col-span-5 rounded-[6px] border border-ink/15 bg-paper p-5 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                    <Trophy className="w-3.5 h-3.5 text-accent" />
                    <span>Achievement Progress</span>
                  </span>
                  <span className="font-display text-2xl text-ink tabular-nums">
                    {data.progress.completionPercent}%
                  </span>
                </div>

                <div className="h-2.5 w-full rounded-full bg-ink/10 overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-700",
                      data.progress.isPerfect ? "bg-[#f0b232]" : "bg-accent"
                    )}
                    style={{ width: `${data.progress.completionPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between font-mono text-[11px] text-muted tabular-nums">
                  <span>
                    {data.progress.unlockedCount} of {data.progress.totalCount}{" "}
                    unlocked
                  </span>
                  <span>
                    {data.progress.totalCount - data.progress.unlockedCount}{" "}
                    remaining
                  </span>
                </div>
              </div>
            </div>

            {/* 3. ABOUT GAME */}
            {data.shortDescription && (
              <div className="rounded-[6px] border border-ink/15 bg-paper/60 p-5 sm:p-6">
                <p className="text-sm sm:text-base text-ink/85 leading-relaxed max-w-4xl">
                  {data.shortDescription}
                </p>
              </div>
            )}

            {/* 4. ACHIEVEMENTS EXPLORER */}
            <div className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Award className="w-5 h-5 text-accent shrink-0" />
                  <h2 className="font-display text-2xl sm:text-3xl text-ink">
                    Achievements
                  </h2>
                  <span className="px-2 py-0.5 rounded-[4px] border border-ink/15 bg-paper font-mono text-xs text-muted tabular-nums">
                    {data.progress.unlockedCount}/{data.progress.totalCount}
                  </span>
                </div>

                {data.achievements.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 sm:w-52">
                      <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cari achievement..."
                        aria-label="Cari achievement"
                        className="w-full h-9 pl-8 pr-2.5 rounded-[4px] border border-ink/15 bg-paper text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div
                      role="group"
                      aria-label="Filter achievement"
                      className="inline-flex rounded-[4px] border border-ink/15 bg-paper p-0.5"
                    >
                      {(
                        [
                          ["all", "All"],
                          ["unlocked", "Unlocked"],
                          ["locked", "Locked"],
                          ["rare", "Rare"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setFilter(key)}
                          className={cn(
                            "px-2.5 py-1 rounded-[3px] font-mono text-[10px] uppercase tracking-wider transition-colors",
                            filter === key
                              ? "bg-ink text-canvas font-semibold"
                              : "text-muted hover:text-ink"
                          )}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {data.achievements.length === 0 ? (
                <div className="rounded-[6px] border border-ink/15 bg-paper/60 p-8 text-center text-sm text-muted">
                  Game ini tidak memiliki Steam Achievements atau data
                  achievement tidak tersedia.
                </div>
              ) : filteredAchievements.length === 0 ? (
                <div className="rounded-[6px] border border-ink/15 bg-paper/60 p-8 text-center text-sm text-muted">
                  Tidak ada achievement yang cocok dengan filter saat ini.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {filteredAchievements.map((ach) => {
                    const iconSrc = ach.achieved ? ach.icon : ach.iconGray;
                    return (
                      <div
                        key={ach.id}
                        className={cn(
                          "rounded-[6px] border p-4 flex items-start gap-4 transition-colors",
                          ach.achieved
                            ? ach.isRare
                              ? "border-[#f0b232]/45 bg-paper"
                              : "border-ink/20 bg-paper"
                            : "border-ink/10 bg-paper/40 opacity-75"
                        )}
                      >
                        {/* Official Steam Achievement Icon */}
                        <div className="relative w-12 h-12 rounded-[4px] overflow-hidden border border-ink/15 bg-canvas shrink-0">
                          {iconSrc ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={iconSrc}
                              alt={ach.name}
                              loading="lazy"
                              className={cn(
                                "w-full h-full object-cover",
                                !ach.achieved && "grayscale opacity-65"
                              )}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted">
                              {ach.achieved ? (
                                <Trophy className="w-5 h-5 text-accent" />
                              ) : (
                                <Lock className="w-4 h-4" />
                              )}
                            </div>
                          )}
                        </div>

                        {/* Details */}
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold text-sm text-ink leading-snug">
                              {ach.name}
                            </h3>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {ach.isRare && (
                                <span
                                  title="Rare achievement (<10% of global players)"
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] bg-[#f0b232]/15 text-[#f0b232] font-mono text-[10px] font-semibold"
                                >
                                  <Sparkles className="w-2.5 h-2.5" />
                                  <span>Rare</span>
                                </span>
                              )}
                              {ach.achieved ? (
                                <CheckCircle2 className="w-4 h-4 text-[#23a55a]" />
                              ) : (
                                <Lock className="w-3.5 h-3.5 text-muted" />
                              )}
                            </div>
                          </div>

                          <p className="text-xs text-muted leading-relaxed">
                            {ach.description}
                          </p>

                          <div className="pt-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-muted">
                            {ach.globalPercent !== null ? (
                              <span>{ach.globalPercent}% global players</span>
                            ) : (
                              <span />
                            )}

                            {ach.achieved && ach.unlockTime && (
                              <span className="inline-flex items-center gap-1 text-ink/75">
                                <Clock className="w-3 h-3" />
                                <span>
                                  Unlocked {formatDate(ach.unlockTime)}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 5. SCREENSHOTS GALLERY (Clickable Fullscreen Lightbox) */}
            {data.screenshots.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl text-ink">
                  Screenshots
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {data.screenshots.map((shot, idx) => (
                    <button
                      key={shot.id}
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      className="group relative aspect-[16/9] w-full rounded-[6px] overflow-hidden border border-ink/15 bg-paper cursor-zoom-in"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={shot.thumbnail}
                        alt={`${data.name} screenshot ${idx + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      <span className="absolute top-2 right-2 w-7 h-7 rounded-[4px] bg-black/65 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <PhotoLightbox
        images={lightboxImages}
        index={lightboxIdx}
        onIndexChange={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
      />
    </div>
  );
}
