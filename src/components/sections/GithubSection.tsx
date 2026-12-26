"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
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
  void doodlesVisible;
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
        setError(
          err instanceof Error ? err.message : "Gagal memuat profil GitHub."
        );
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
        <div className="pb-8 sm:pb-10 border-b border-ink/15 mb-10 sm:mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
            <div className="lg:col-span-8 min-w-0">
              {c.eyebrow && (
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted block mb-3">
                  {c.eyebrow}
                </span>
              )}
              <h2 className="font-display tracking-[-0.02em] leading-[0.95] text-[clamp(2.1rem,5.5vw,4.5rem)] text-balance break-words">
                <MaskedTextReveal text={c.title} trigger="scroll" />
              </h2>
            </div>

            <div className="lg:col-span-4 lg:text-right space-y-2">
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
          <div className="space-y-8 animate-pulse">
            <div className="h-32 border-b border-ink/15 bg-paper/40 rounded-[4px]" />
            <div className="h-40 border-b border-ink/15 bg-paper/40 rounded-[4px]" />
            <div className="space-y-3">
              <div className="h-14 bg-paper/40 rounded-[4px]" />
              <div className="h-14 bg-paper/40 rounded-[4px]" />
              <div className="h-14 bg-paper/40 rounded-[4px]" />
            </div>
          </div>
        ) : error || !data ? (
          <div className="border border-dashed border-ink/25 bg-paper/50 rounded-[4px] p-8 sm:p-12 text-center space-y-3">
            <SocialPlatformIcon
              presetKey="github"
              className="w-7 h-7 mx-auto text-muted"
            />
            <p className="font-display text-2xl text-ink">
              {error || "Profil GitHub belum dapat dimuat"}
            </p>
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[4px] bg-ink text-canvas font-mono text-xs uppercase tracking-[0.16em] font-semibold hover:bg-accent hover:text-white transition-colors"
            >
              <span>Buka github.com/{username}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <div className="space-y-12">
            {/* BAND 1: Editorial Profile Header + Inline KPI Ledger */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-ink/15 items-start">
              {/* Profile Identity (7 cols) */}
              <div className="lg:col-span-7 flex flex-col sm:flex-row items-start gap-5 sm:gap-6 min-w-0">
                <div className="relative shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.profile.avatarUrl}
                    alt={data.profile.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-[4px] object-cover border border-ink/20 bg-paper"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-display text-2xl sm:text-3xl tracking-[-0.015em] text-ink">
                      {data.profile.name}
                    </h3>
                    <a
                      href={data.profile.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-accent transition-colors"
                    >
                      <SocialPlatformIcon
                        presetKey="github"
                        className="w-3.5 h-3.5"
                      />
                      <span>@{data.profile.login}</span>
                    </a>
                  </div>

                  {data.profile.bio && (
                    <p className="text-sm sm:text-base text-ink/80 leading-relaxed max-w-xl">
                      {data.profile.bio}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-muted">
                    {data.profile.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{data.profile.location}</span>
                      </span>
                    )}
                    {joinedYear && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Since {joinedYear}</span>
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
              </div>

              {/* Ruled KPI Ledger + Follow Action (5 cols) */}
              <div className="lg:col-span-5 space-y-5">
                <div className="grid grid-cols-4 border-y border-ink/15 divide-x divide-ink/15">
                  <div className="py-3 pr-2 sm:px-3 first:pl-0">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted block">
                      Repos
                    </span>
                    <p className="font-display text-2xl sm:text-3xl text-ink mt-1 tabular-nums">
                      {data.profile.publicRepos}
                    </p>
                  </div>
                  <div className="py-3 px-2 sm:px-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted block">
                      Stars
                    </span>
                    <p className="font-display text-2xl sm:text-3xl text-ink mt-1 tabular-nums">
                      {data.stats.totalStars}
                    </p>
                  </div>
                  <div className="py-3 px-2 sm:px-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted block">
                      Forks
                    </span>
                    <p className="font-display text-2xl sm:text-3xl text-ink mt-1 tabular-nums">
                      {data.stats.totalForks}
                    </p>
                  </div>
                  <div className="py-3 pl-2 sm:px-3 last:pr-0">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted block">
                      Yr
                    </span>
                    <p className="font-display text-2xl sm:text-3xl text-accent mt-1 tabular-nums">
                      {data.stats.totalContributions.toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 font-mono text-[11px] text-muted">
                    <span className="inline-flex items-center gap-1.5 text-ink">
                      <Flame className="w-3.5 h-3.5 text-accent" />
                      <span>Streak {data.stats.currentStreak}d</span>
                    </span>
                    <span>Best {data.stats.longestStreak}d</span>
                  </div>

                  <a
                    href={data.profile.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-[4px] bg-ink text-canvas font-mono text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-accent hover:text-white transition-colors shrink-0"
                  >
                    <span>Follow</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* BAND 2: Contribution Heatmap + Language DNA Strip */}
            {(c.showHeatmap && heatmapWeeks.length > 0) ||
            data.languages.length > 0 ? (
              <div className="pb-10 border-b border-ink/15 space-y-8">
                {c.showHeatmap && heatmapWeeks.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                        Contribution Ledger / 12 Months
                      </span>
                      <p className="text-xs sm:text-sm text-ink/90 font-medium">
                        {hoveredDay
                          ? `${hoveredDay.count} kontribusi pada ${formatShortDate(hoveredDay.date)}`
                          : `${data.stats.totalContributions.toLocaleString("id-ID")} kontribusi dalam setahun terakhir`}
                      </p>
                    </div>

                    <div className="overflow-x-auto overscroll-x-contain pb-2">
                      <div className="inline-flex gap-[4px] min-w-max">
                        {heatmapWeeks.map((week, wIdx) => (
                          <div key={wIdx} className="flex flex-col gap-[4px]">
                            {week.map((day) => (
                              <button
                                key={day.date}
                                type="button"
                                onMouseEnter={() =>
                                  setHoveredDay({
                                    date: day.date,
                                    count: day.count,
                                  })
                                }
                                onFocus={() =>
                                  setHoveredDay({
                                    date: day.date,
                                    count: day.count,
                                  })
                                }
                                onClick={() =>
                                  setHoveredDay({
                                    date: day.date,
                                    count: day.count,
                                  })
                                }
                                aria-label={`${day.count} contributions on ${day.date}`}
                                className={cn(
                                  "w-[11px] h-[11px] sm:w-[13px] sm:h-[13px] rounded-[2px] transition-transform hover:scale-125 focus:outline-none focus:ring-1 focus:ring-accent",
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
                            "w-2.5 h-2.5 rounded-[2px]",
                            levelCellClass(lvl)
                          )}
                        />
                      ))}
                      <span>More</span>
                    </div>
                  </div>
                )}

                {data.languages.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                        Language Composition
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        Top {data.languages.length}
                      </span>
                    </div>

                    <div className="h-[5px] w-full overflow-hidden flex bg-ink/10 gap-[2px]">
                      {data.languages.map((lang) => (
                        <div
                          key={lang.name}
                          title={`${lang.name}: ${lang.percent}%`}
                          style={{
                            width: `${Math.max(4, lang.percent)}%`,
                            backgroundColor: lang.color,
                          }}
                          className="h-full transition-all"
                        />
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-xs text-ink/85">
                      {data.languages.map((lang) => (
                        <span
                          key={lang.name}
                          className="inline-flex items-center gap-1.5"
                        >
                          <span
                            aria-hidden="true"
                            style={{ backgroundColor: lang.color }}
                            className="w-2 h-2 rounded-full shrink-0"
                          />
                          <span>{lang.name}</span>
                          <span className="text-muted">{lang.percent}%</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}

            {/* BAND 3: Ruled Editorial Repository Index */}
            {c.showRepos && visibleRepos.length > 0 && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                    Selected Repositories
                  </span>
                  <a
                    href={`${data.profile.htmlUrl}?tab=repositories`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted hover:text-accent transition-colors"
                  >
                    <span>All Repositories</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="border-t border-b border-ink/15 divide-y divide-ink/12">
                  {visibleRepos.map((repo, idx) => (
                    <article
                      key={repo.id}
                      className="group py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline hover:bg-paper/45 px-2 -mx-2 rounded-[4px] transition-colors"
                    >
                      <div className="md:col-span-5 flex items-baseline gap-3.5 min-w-0">
                        <span className="font-mono text-[11px] text-muted tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <a
                          href={repo.htmlUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-display text-xl sm:text-2xl text-ink group-hover:text-accent transition-colors truncate"
                        >
                          {repo.name}
                        </a>
                      </div>

                      <p className="md:col-span-4 text-sm text-muted leading-relaxed line-clamp-2 md:line-clamp-1">
                        {repo.description ||
                          "Public repository maintained on GitHub."}
                      </p>

                      <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4 font-mono text-[11px] text-muted">
                        <div className="flex items-center gap-3 min-w-0">
                          {repo.language && (
                            <span className="inline-flex items-center gap-1.5 truncate">
                              <span
                                aria-hidden="true"
                                style={{
                                  backgroundColor:
                                    repo.languageColor || "#8b8b96",
                                }}
                                className="w-2 h-2 rounded-full shrink-0"
                              />
                              <span className="truncate">{repo.language}</span>
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 shrink-0">
                            <Star className="w-3 h-3" aria-hidden="true" />
                            <span>{repo.stars}</span>
                          </span>
                          {repo.forks > 0 && (
                            <span className="inline-flex items-center gap-1 shrink-0">
                              <GitFork className="w-3 h-3" aria-hidden="true" />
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
                              className="text-muted hover:text-accent transition-colors"
                            >
                              <Globe className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <a
                            href={repo.htmlUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${repo.name} on GitHub`}
                            className="text-muted hover:text-ink transition-colors"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* BAND 4: Recent Public Activity Log */}
            {c.showActivity && data.activity.length > 0 && (
              <div className="space-y-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted block">
                  Recent Public Activity
                </span>
                <div className="border-t border-ink/15 divide-y divide-ink/10">
                  {data.activity.map((ev) => (
                    <div
                      key={ev.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GitCommitHorizontal className="w-4 h-4 text-accent shrink-0" />
                        <span className="text-ink/90 truncate">
                          {ev.summary}
                        </span>
                        <span className="font-mono text-[11px] text-muted shrink-0">
                          / {ev.repo.split("/")[1] || ev.repo}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-muted shrink-0">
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
