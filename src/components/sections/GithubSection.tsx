"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookMarked,
  Calendar,
  Flame,
  GitCommitHorizontal,
  GitFork,
  Globe,
  MapPin,
  Star,
  Users,
} from "lucide-react";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { ScribbleUnderline } from "../ui/HandDrawnPrimitives";
import { SocialPlatformIcon } from "../ui/SocialBrandBadge";
import {
  DEFAULT_SECTION_COPY,
  type SectionCopyConfig,
} from "@/lib/section-copy";
import { cn } from "@/lib/utils";

interface GithubPayload {
  profile: {
    login: string;
    name: string;
    avatarUrl: string;
    bio: string | null;
    location: string | null;
    company: string | null;
    blog: string | null;
    htmlUrl: string;
    publicRepos: number;
    followers: number;
    following: number;
    createdAt: string;
  };
  stats: {
    totalStars: number;
    totalForks: number;
    totalContributions: number;
    currentStreak: number;
    longestStreak: number;
  };
  languages: Array<{
    name: string;
    count: number;
    percent: number;
    color: string;
  }>;
  repos: Array<{
    id: number;
    name: string;
    description: string | null;
    htmlUrl: string;
    homepage: string | null;
    language: string | null;
    languageColor: string | null;
    stars: number;
    forks: number;
    topics: string[];
    pushedAt: string;
  }>;
  contributions: Array<{
    date: string;
    count: number;
    level: 0 | 1 | 2 | 3 | 4;
  }>;
  activity: Array<{
    id: string;
    type: string;
    repo: string;
    summary: string;
    createdAt: string;
  }>;
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return "just now";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

function formatShortDate(isoDate: string): string {
  try {
    return new Date(isoDate).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return isoDate;
  }
}

export function GithubSection({
  enabled = true,
  doodlesVisible,
  copy,
}: {
  enabled?: boolean;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["github"];
}) {
  const c = copy ?? DEFAULT_SECTION_COPY.github;
  const username = (c.username || "nedainst").trim();
  const maxRepos = Math.max(1, Math.min(9, Number(c.maxRepos) || 6));

  const [data, setData] = useState<GithubPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hoveredDay, setHoveredDay] = useState<{
    date: string;
    count: number;
  } | null>(null);

  useEffect(() => {
    if (!enabled || !c.enabled || !username) return;
    let active = true;
    setLoading(true);
    setError("");

    fetch(`/api/github?username=${encodeURIComponent(username)}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to fetch GitHub");
        return json as GithubPayload;
      })
      .then((payload) => {
        if (!active) return;
        setData(payload);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Gagal memuat profil GitHub.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled, c.enabled, username]);

  // Group 364 days into 52 columns of 7 days for an authentic GitHub heatmap
  const heatmapWeeks = useMemo(() => {
    if (!data?.contributions?.length) return [];
    const weeks: Array<GithubPayload["contributions"]> = [];
    for (let i = 0; i < data.contributions.length; i += 7) {
      weeks.push(data.contributions.slice(i, i + 7));
    }
    return weeks;
  }, [data?.contributions]);

  if (!enabled || !c.enabled) return null;

  const visibleRepos = data?.repos?.slice(0, maxRepos) ?? [];
  const joinedYear = data?.profile?.createdAt
    ? new Date(data.profile.createdAt).getFullYear()
    : null;

  const levelCellClass = (level: 0 | 1 | 2 | 3 | 4) => {
    switch (level) {
      case 1:
        return "bg-accent/25";
      case 2:
        return "bg-accent/50";
      case 3:
        return "bg-accent/75";
      case 4:
        return "bg-accent";
      default:
        return "bg-ink/[0.08] dark:bg-white/[0.07]";
    }
  };

  return (
    <section
      id="github"
      aria-label="GitHub Profile Showcase"
      className="section-pad border-t border-ink/15 bg-canvas overflow-x-clip"
    >
      <div className="page-container">
        {/* Editorial Masthead */}
        <div className="pb-8 sm:pb-12 border-b border-ink/15 mb-10 sm:mb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
            <div className="lg:col-span-8 min-w-0">
              {c.eyebrow && (
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted block mb-3">
                  {c.eyebrow}
                </span>
              )}
              <h2 className="font-display font-extrabold tracking-tight leading-[0.95] text-[clamp(1.85rem,5.5vw,4.25rem)] text-balance break-words">
                <MaskedTextReveal text={c.title} trigger="scroll" />
              </h2>
              {doodlesVisible && (
                <ScribbleUnderline className="mt-3 w-28 sm:w-36 text-orange/80" />
              )}
            </div>

            <div className="lg:col-span-4 lg:text-right space-y-3">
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
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="space-y-5 animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 h-60 rounded-2xl border border-ink/10 bg-paper/70" />
              <div className="lg:col-span-7 h-60 rounded-2xl border border-ink/10 bg-paper/70" />
            </div>
            <div className="h-44 rounded-2xl border border-ink/10 bg-paper/70" />
          </div>
        ) : error || !data ? (
          <div className="rounded-2xl border border-dashed border-ink/25 bg-paper/60 p-8 sm:p-12 text-center space-y-3">
            <SocialPlatformIcon
              presetKey="github"
              className="w-8 h-8 mx-auto text-muted"
            />
            <p className="font-display font-bold text-lg text-ink">
              {error || "Profil GitHub belum dapat dimuat"}
            </p>
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-ink text-canvas font-mono text-xs uppercase tracking-[0.16em] font-semibold hover:bg-accent hover:text-white transition-colors"
            >
              <span>Buka github.com/{username}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {/* ROW 1: Profile Bento Card + KPI & Language DNA */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
              {/* Profile Card (5 cols) */}
              <div className="lg:col-span-5 rounded-2xl border border-ink/15 bg-paper p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="relative shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.profile.avatarUrl}
                        alt={data.profile.name}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-ink/20 bg-canvas"
                      />
                      <span
                        title="Active on GitHub"
                        className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-paper"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-ink truncate">
                        {data.profile.name}
                      </h3>
                      <a
                        href={data.profile.htmlUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-accent transition-colors mt-0.5"
                      >
                        <SocialPlatformIcon
                          presetKey="github"
                          className="w-3.5 h-3.5"
                        />
                        <span>@{data.profile.login}</span>
                      </a>
                    </div>
                  </div>

                  {data.profile.bio && (
                    <p className="text-sm text-ink/80 leading-relaxed">
                      {data.profile.bio}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-muted">
                    {data.profile.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{data.profile.location}</span>
                      </span>
                    )}
                    {joinedYear && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Joined {joinedYear}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {data.profile.followers} followers ·{" "}
                        {data.profile.following} following
                      </span>
                    </span>
                  </div>
                </div>

                <a
                  href={data.profile.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-xl bg-ink text-canvas font-mono text-xs uppercase tracking-[0.16em] font-semibold hover:bg-accent hover:text-white transition-colors"
                >
                  <SocialPlatformIcon presetKey="github" className="w-4 h-4" />
                  <span>Follow @{data.profile.login}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>

              {/* Stats + Language DNA (7 cols) */}
              <div className="lg:col-span-7 rounded-2xl border border-ink/15 bg-paper p-6 sm:p-7 flex flex-col justify-between gap-6">
                {/* 4 KPI Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-ink/10 bg-canvas/75 p-4">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted block">
                      Repos
                    </span>
                    <p className="font-display font-extrabold text-2xl sm:text-3xl text-ink mt-1 tabular-nums">
                      {data.profile.publicRepos}
                    </p>
                  </div>
                  <div className="rounded-xl border border-ink/10 bg-canvas/75 p-4">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted block">
                      Stars
                    </span>
                    <p className="font-display font-extrabold text-2xl sm:text-3xl text-ink mt-1 tabular-nums">
                      {data.stats.totalStars}
                    </p>
                  </div>
                  <div className="rounded-xl border border-ink/10 bg-canvas/75 p-4">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted block">
                      Forks
                    </span>
                    <p className="font-display font-extrabold text-2xl sm:text-3xl text-ink mt-1 tabular-nums">
                      {data.stats.totalForks}
                    </p>
                  </div>
                  <div className="rounded-xl border border-ink/10 bg-canvas/75 p-4">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted block">
                      Contrib/Yr
                    </span>
                    <p className="font-display font-extrabold text-2xl sm:text-3xl text-accent mt-1 tabular-nums">
                      {data.stats.totalContributions.toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>

                {/* Language DNA Bar */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                      LANGUAGE DNA
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                      TOP {data.languages.length} STACKS
                    </span>
                  </div>

                  {data.languages.length > 0 ? (
                    <>
                      <div className="h-3 w-full rounded-full overflow-hidden flex bg-ink/10 gap-[2px]">
                        {data.languages.map((lang) => (
                          <div
                            key={lang.name}
                            title={`${lang.name}: ${lang.percent}%`}
                            style={{
                              width: `${Math.max(4, lang.percent)}%`,
                              backgroundColor: lang.color,
                            }}
                            className="h-full first:rounded-l-full last:rounded-r-full transition-all"
                          />
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {data.languages.map((lang) => (
                          <span
                            key={lang.name}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-ink/12 bg-canvas/70 font-mono text-[11px] text-ink/90"
                          >
                            <span
                              aria-hidden="true"
                              style={{ backgroundColor: lang.color }}
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                            />
                            <span>{lang.name}</span>
                            <span className="text-muted">{lang.percent}%</span>
                          </span>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-muted">
                      Belum ada data bahasa dari repository publik.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* ROW 2: Live 52-Week Contribution Heatmap */}
            {c.showHeatmap && heatmapWeeks.length > 0 && (
              <div className="rounded-2xl border border-ink/15 bg-paper p-5 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted block">
                      CONTRIBUTION GRAPH (LAST 12 MONTHS)
                    </span>
                    <p className="text-sm text-ink font-semibold mt-0.5">
                      {hoveredDay
                        ? `${hoveredDay.count} kontribusi pada ${formatShortDate(hoveredDay.date)}`
                        : `${data.stats.totalContributions.toLocaleString("id-ID")} kontribusi dalam setahun terakhir`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ink/15 bg-canvas">
                      <Flame className="w-3.5 h-3.5 text-accent" />
                      <span>Streak: {data.stats.currentStreak}d</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ink/15 bg-canvas text-muted">
                      <span>Best: {data.stats.longestStreak}d</span>
                    </span>
                  </div>
                </div>

                {/* Scrollable 52-week Grid */}
                <div className="overflow-x-auto overscroll-x-contain pb-2">
                  <div className="inline-flex gap-[4px] min-w-max">
                    {heatmapWeeks.map((week, wIdx) => (
                      <div key={wIdx} className="flex flex-col gap-[4px]">
                        {week.map((day) => (
                          <button
                            key={day.date}
                            type="button"
                            onMouseEnter={() =>
                              setHoveredDay({ date: day.date, count: day.count })
                            }
                            onFocus={() =>
                              setHoveredDay({ date: day.date, count: day.count })
                            }
                            onClick={() =>
                              setHoveredDay({ date: day.date, count: day.count })
                            }
                            aria-label={`${day.count} contributions on ${day.date}`}
                            className={cn(
                              "w-[11px] h-[11px] sm:w-[13px] sm:h-[13px] rounded-[3px] transition-transform hover:scale-125 focus:outline-none focus:ring-1 focus:ring-accent",
                              levelCellClass(day.level)
                            )}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <span>Less</span>
                  {([0, 1, 2, 3, 4] as const).map((lvl) => (
                    <span
                      key={lvl}
                      className={cn(
                        "w-3 h-3 rounded-[3px]",
                        levelCellClass(lvl)
                      )}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>
            )}

            {/* ROW 3: Featured Repositories Grid */}
            {c.showRepos && visibleRepos.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                    FEATURED REPOSITORIES
                  </span>
                  <a
                    href={`${data.profile.htmlUrl}?tab=repositories`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted hover:text-accent transition-colors"
                  >
                    <span>All Repos</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {visibleRepos.map((repo) => (
                    <article
                      key={repo.id}
                      className="group rounded-2xl border border-ink/15 hover:border-accent/60 bg-paper p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <a
                            href={repo.htmlUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 min-w-0 font-display font-bold text-base text-ink group-hover:text-accent transition-colors"
                          >
                            <BookMarked className="w-4 h-4 shrink-0 text-muted group-hover:text-accent transition-colors" />
                            <span className="truncate">{repo.name}</span>
                          </a>
                          <span className="font-mono text-[10px] text-muted shrink-0">
                            {formatRelativeTime(repo.pushedAt)}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-2 min-h-[2.5rem]">
                          {repo.description ||
                            "Public repository crafted and maintained on GitHub."}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-ink/10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 font-mono text-[11px] text-muted min-w-0">
                          {repo.language && (
                            <span className="inline-flex items-center gap-1.5 truncate">
                              <span
                                aria-hidden="true"
                                style={{
                                  backgroundColor:
                                    repo.languageColor || "#8b8b96",
                                }}
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                              />
                              <span className="truncate">{repo.language}</span>
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 shrink-0">
                            <Star className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{repo.stars}</span>
                          </span>
                          {repo.forks > 0 && (
                            <span className="inline-flex items-center gap-1 shrink-0">
                              <GitFork
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                              <span>{repo.forks}</span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {repo.homepage && (
                            <a
                              href={
                                repo.homepage.startsWith("http")
                                  ? repo.homepage
                                  : `https://${repo.homepage}`
                              }
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Live demo for ${repo.name}`}
                              className="w-8 h-8 rounded-lg border border-ink/15 bg-canvas inline-flex items-center justify-center text-muted hover:text-accent hover:border-accent transition-colors"
                            >
                              <Globe className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <a
                            href={repo.htmlUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${repo.name} on GitHub`}
                            className="w-8 h-8 rounded-lg border border-ink/15 bg-canvas inline-flex items-center justify-center text-muted hover:text-ink hover:border-ink transition-colors"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* ROW 4: Recent Public Activity Feed */}
            {c.showActivity && data.activity.length > 0 && (
              <div className="rounded-2xl border border-ink/15 bg-paper/75 p-5 sm:p-6 space-y-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted block">
                  RECENT PUBLIC ACTIVITY
                </span>
                <div className="divide-y divide-ink/10">
                  {data.activity.map((ev) => (
                    <div
                      key={ev.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GitCommitHorizontal className="w-4 h-4 text-accent shrink-0" />
                        <span className="text-ink/90 truncate">
                          {ev.summary}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-canvas border border-ink/15 font-mono text-[10px] text-muted shrink-0">
                          {ev.repo.split("/")[1] || ev.repo}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-muted shrink-0">
                        {formatRelativeTime(ev.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
