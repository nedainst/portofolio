"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookMarked,
  BookOpen,
  Building2,
  Calendar,
  Flame,
  GitCommitHorizontal,
  GitFork,
  Link2,
  MapPin,
  Search,
  Star,
  Users,
} from "lucide-react";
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

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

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
    return new Date(isoDate).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return isoDate;
  }
}

/** Authentic GitHub Dark Contribution Graph Green Palette */
function getGithubGreenCell(level: 0 | 1 | 2 | 3 | 4): string {
  switch (level) {
    case 1:
      return "bg-[#0e4429] border border-white/[0.04]";
    case 2:
      return "bg-[#006d32] border border-white/[0.04]";
    case 3:
      return "bg-[#26a641] border border-white/[0.05]";
    case 4:
      return "bg-[#39d353] border border-white/[0.08]";
    default:
      return "bg-[#161b22] border border-white/[0.04]";
  }
}

/**
 * Authentic GitHub Primer Dark Profile UI (#github):
 * - Top GitHub Global Header (#010409) with Octocat, @username, Overview / Repositories tabs
 * - Coral-orange (#f78166) active underline tab indicator
 * - Authentic 2-column GitHub layout (#0d1117):
 *   Left (4 cols): Large circular avatar, full name, @login, Follow button, bio, followers/following, metadata, Top Languages
 *   Right (8 cols): Interactive Overview (Popular Repositories + Green 52-week Contribution Graph + Contribution Activity Timeline)
 *                   AND Repositories tab (searchable/filterable GitHub repo list)
 */
export function GithubSection({
  enabled = true,
  doodlesVisible,
  copy,
  inHorizontalTrack = false,
}: {
  enabled?: boolean;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["github"];
  inHorizontalTrack?: boolean;
}) {
  void doodlesVisible;
  void inHorizontalTrack;

  const c = copy ?? DEFAULT_SECTION_COPY.github;
  const username = (c.username || "nedainst").trim();
  const maxRepos = Math.max(1, Math.min(9, Number(c.maxRepos) || 6));
  const sectionRef = useRef<HTMLElement>(null);

  const [data, setData] = useState<GithubPayload | null>(null);
  const [loading, setLoading] = useState(Boolean(username));
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"overview" | "repositories">(
    "overview"
  );
  const [repoQuery, setRepoQuery] = useState("");
  const [hoveredDay, setHoveredDay] = useState<{
    date: string;
    count: number;
  } | null>(null);

  useEffect(() => {
    if (!enabled || !c.enabled || !username) return;
    const controller = new AbortController();

    fetch(`/api/github?username=${encodeURIComponent(username)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to fetch GitHub");
        return json as GithubPayload;
      })
      .then((payload) => {
        if (controller.signal.aborted) return;
        setData(payload);
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Gagal memuat profil GitHub."
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [enabled, c.enabled, username]);

  const contributions = useMemo(
    () => data?.contributions ?? [],
    [data?.contributions]
  );

  // Group 364 days into 52 columns of 7 days + extract month labels
  const { heatmapWeeks, monthMarkers } = useMemo(() => {
    if (!contributions.length) {
      return {
        heatmapWeeks: [] as Array<GithubPayload["contributions"]>,
        monthMarkers: [] as Array<{ weekIdx: number; label: string }>,
      };
    }
    const weeks: Array<GithubPayload["contributions"]> = [];
    const markers: Array<{ weekIdx: number; label: string }> = [];
    let lastMonth = -1;

    for (let i = 0; i < contributions.length; i += 7) {
      const slice = contributions.slice(i, i + 7);
      const weekIdx = weeks.length;
      weeks.push(slice);

      const firstDate = slice[0]?.date;
      if (firstDate) {
        const month = new Date(firstDate).getUTCMonth();
        if (
          month !== lastMonth &&
          (markers.length === 0 ||
            weekIdx - markers[markers.length - 1].weekIdx >= 3)
        ) {
          markers.push({ weekIdx, label: MONTH_SHORT[month] });
          lastMonth = month;
        }
      }
    }
    return { heatmapWeeks: weeks, monthMarkers: markers };
  }, [contributions]);

  const allRepos = useMemo(() => data?.repos ?? [], [data?.repos]);

  const filteredRepos = useMemo(() => {
    const q = repoQuery.trim().toLowerCase();
    if (!q) return allRepos;
    return allRepos.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.description || "").toLowerCase().includes(q) ||
        (r.language || "").toLowerCase().includes(q)
    );
  }, [allRepos, repoQuery]);

  if (!enabled || !c.enabled) return null;

  const pinnedRepos = allRepos.slice(0, maxRepos);
  const joinedYear = data?.profile?.createdAt
    ? new Date(data.profile.createdAt).getFullYear()
    : null;

  return (
    <section
      id="github"
      ref={sectionRef}
      aria-label="GitHub Profile"
      className="relative z-10 py-14 sm:py-20"
    >
      <div className="page-container">
        {/* Clean Light-Zone Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2 className="font-display font-black tracking-[-0.03em] text-3xl sm:text-4xl text-zinc-950">
            {c.title || "GitHub Profile"}
          </h2>
          {c.subtitle && (
            <p className="mt-2.5 text-sm sm:text-base text-zinc-500 leading-relaxed">
              {c.subtitle}
            </p>
          )}
        </div>

        {/* Loading Skeleton in Authentic GitHub Dark */}
        {loading && username ? (
          <div className="rounded-2xl overflow-hidden bg-[#0d1117] border border-[#30363d] shadow-[0_28px_70px_-24px_rgba(9,9,11,0.45)] animate-pulse">
            <div className="h-14 bg-[#010409] border-b border-[#30363d]" />
            <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4 space-y-4">
                <div className="w-44 h-44 rounded-full bg-[#161b22] mx-auto lg:mx-0" />
                <div className="h-6 w-40 bg-[#161b22] rounded" />
                <div className="h-9 w-full bg-[#21262d] rounded-md" />
              </div>
              <div className="lg:col-span-8 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="h-28 bg-[#161b22] rounded-md" />
                  <div className="h-28 bg-[#161b22] rounded-md" />
                </div>
                <div className="h-40 bg-[#161b22] rounded-md" />
              </div>
            </div>
          </div>
        ) : error || !data ? (
          <div className="rounded-2xl bg-[#0d1117] border border-[#30363d] text-[#e6edf3] p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-4 shadow-2xl">
            <SocialPlatformIcon
              presetKey="github"
              className="w-8 h-8 mx-auto text-[#8b949e]"
            />
            <p className="font-display font-bold text-xl text-white">
              {error || "Profil GitHub belum dapat dimuat"}
            </p>
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[6px] bg-[#238636] hover:bg-[#2ea043] text-white text-xs font-semibold transition-colors"
            >
              <span>Open github.com/{username}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        ) : (
          /* ===================================================================
             AUTHENTIC GITHUB PRIMER DARK PROFILE SHELL (#010409 / #0d1117)
             =================================================================== */
          <div className="rounded-2xl overflow-hidden bg-[#0d1117] text-[#e6edf3] border border-[#30363d] shadow-[0_32px_80px_-24px_rgba(9,9,11,0.5)]">
            {/* 1. AUTHENTIC GITHUB GLOBAL HEADER + PROFILE TABS (#010409) */}
            <div className="bg-[#010409] border-b border-[#30363d] px-4 sm:px-6 pt-3.5">
              {/* Top Row: Octocat + Username Breadcrumb + Open GitHub */}
              <div className="flex items-center justify-between gap-3 pb-3">
                <a
                  href={data.profile.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 text-[#e6edf3] hover:text-white transition-colors min-w-0"
                >
                  <SocialPlatformIcon
                    presetKey="github"
                    className="w-7 h-7 text-white shrink-0"
                  />
                  <span className="text-sm font-semibold truncate">
                    {data.profile.login}
                  </span>
                </a>

                <a
                  href={data.profile.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-xs font-medium text-[#e6edf3] transition-colors shrink-0"
                >
                  <span>github.com/{data.profile.login}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#8b949e]" aria-hidden="true" />
                </a>
              </div>

              {/* Authentic GitHub Underline Nav Tabs */}
              <div
                role="tablist"
                aria-label="GitHub profile views"
                className="flex items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar -mb-px"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "overview"}
                  onClick={() => setActiveTab("overview")}
                  className={cn(
                    "inline-flex items-center gap-2 px-2.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                    activeTab === "overview"
                      ? "border-[#f78166] text-[#e6edf3] font-semibold"
                      : "border-transparent text-[#8b949e] hover:text-[#e6edf3]"
                  )}
                >
                  <BookOpen className="w-4 h-4 text-[#8b949e]" aria-hidden="true" />
                  <span>Overview</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "repositories"}
                  onClick={() => setActiveTab("repositories")}
                  className={cn(
                    "inline-flex items-center gap-2 px-2.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                    activeTab === "repositories"
                      ? "border-[#f78166] text-[#e6edf3] font-semibold"
                      : "border-transparent text-[#8b949e] hover:text-[#e6edf3]"
                  )}
                >
                  <BookMarked className="w-4 h-4 text-[#8b949e]" aria-hidden="true" />
                  <span>Repositories</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#6e7681]/40 text-[11px] font-medium text-[#e6edf3] tabular-nums">
                    {data.profile.publicRepos}
                  </span>
                </button>

                <a
                  href={`${data.profile.htmlUrl}?tab=stars`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-2.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 border-transparent text-[#8b949e] hover:text-[#e6edf3] transition-colors whitespace-nowrap"
                >
                  <Star className="w-4 h-4 text-[#8b949e]" aria-hidden="true" />
                  <span>Stars</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#6e7681]/40 text-[11px] font-medium text-[#e6edf3] tabular-nums">
                    {data.stats.totalStars}
                  </span>
                </a>
              </div>
            </div>

            {/* 2. AUTHENTIC GITHUB 2-COLUMN PROFILE BODY (#0d1117) */}
            <div className="p-5 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT SIDEBAR (4 cols): Authentic GitHub Profile Column */}
              <aside className="lg:col-span-4 space-y-4">
                <div className="flex flex-row lg:flex-col items-center lg:items-start gap-4 lg:gap-4">
                  {/* Large Circular GitHub Avatar */}
                  <div className="relative w-20 h-20 sm:w-28 sm:h-28 lg:w-56 lg:h-56 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.profile.avatarUrl}
                      alt={data.profile.name}
                      className="w-full h-full rounded-full object-cover border-2 border-[#30363d] bg-[#161b22]"
                    />
                    <span
                      title="Active on GitHub"
                      aria-hidden="true"
                      className="hidden lg:flex absolute bottom-3 right-3 w-9 h-9 rounded-full bg-[#0d1117] border border-[#30363d] items-center justify-center text-sm shadow-md"
                    >
                      💻
                    </span>
                  </div>

                  {/* Full Name + @username */}
                  <div className="min-w-0">
                    <h3 className="text-xl sm:text-2xl font-semibold leading-tight text-[#e6edf3] truncate">
                      {data.profile.name}
                    </h3>
                    <p className="text-base sm:text-lg font-light text-[#8b949e] truncate">
                      {data.profile.login}
                    </p>
                  </div>
                </div>

                {/* Classic GitHub Follow Button */}
                <a
                  href={data.profile.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-1.5 px-4 rounded-[6px] bg-[#21262d] hover:bg-[#30363d] border border-[#363b42] text-sm font-medium text-[#e6edf3] transition-colors"
                >
                  <span>Follow</span>
                </a>

                {/* Bio */}
                {data.profile.bio && (
                  <p className="text-sm text-[#e6edf3] leading-relaxed">
                    {data.profile.bio}
                  </p>
                )}

                {/* Followers · Following */}
                <div className="flex items-center gap-1.5 text-xs text-[#8b949e]">
                  <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <a
                    href={`${data.profile.htmlUrl}?tab=followers`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#4493f8] transition-colors"
                  >
                    <strong className="text-[#e6edf3] font-semibold">
                      {data.profile.followers}
                    </strong>{" "}
                    followers
                  </a>
                  <span>·</span>
                  <a
                    href={`${data.profile.htmlUrl}?tab=following`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#4493f8] transition-colors"
                  >
                    <strong className="text-[#e6edf3] font-semibold">
                      {data.profile.following}
                    </strong>{" "}
                    following
                  </a>
                </div>

                {/* Profile Metadata List */}
                <div className="space-y-1.5 text-xs text-[#e6edf3] pt-1">
                  {data.profile.company && (
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#8b949e] shrink-0" aria-hidden="true" />
                      <span className="truncate">{data.profile.company}</span>
                    </div>
                  )}
                  {data.profile.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#8b949e] shrink-0" aria-hidden="true" />
                      <span>{data.profile.location}</span>
                    </div>
                  )}
                  {data.profile.blog && (
                    <div className="flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-[#8b949e] shrink-0" aria-hidden="true" />
                      <a
                        href={
                          data.profile.blog.startsWith("http")
                            ? data.profile.blog
                            : `https://${data.profile.blog}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#4493f8] hover:underline truncate"
                      >
                        {data.profile.blog.replace(/^https?:\/\//, "")}
                      </a>
                    </div>
                  )}
                  {joinedYear && (
                    <div className="flex items-center gap-2 text-[#8b949e]">
                      <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Joined GitHub in {joinedYear}</span>
                    </div>
                  )}
                </div>

                {/* Divider + Languages Breakdown */}
                {data.languages.length > 0 && (
                  <div className="pt-4 border-t border-[#21262d] space-y-2.5">
                    <h4 className="text-xs font-semibold text-[#e6edf3]">
                      Top Languages
                    </h4>
                    <div className="h-2 w-full rounded-full overflow-hidden flex bg-[#161b22] gap-[1.5px]">
                      {data.languages.map((lang) => (
                        <div
                          key={lang.name}
                          title={`${lang.name}: ${lang.percent}%`}
                          style={{
                            width: `${Math.max(4, lang.percent)}%`,
                            backgroundColor: lang.color,
                          }}
                          className="h-full"
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11px]">
                      {data.languages.map((lang) => (
                        <span
                          key={lang.name}
                          className="inline-flex items-center gap-1.5 text-[#e6edf3]"
                        >
                          <span
                            aria-hidden="true"
                            style={{ backgroundColor: lang.color }}
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                          />
                          <span>{lang.name}</span>
                          <span className="text-[#8b949e] tabular-nums">
                            {lang.percent}%
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </aside>

              {/* RIGHT MAIN COLUMN (8 cols): Overview OR Repositories Tab */}
              <div className="lg:col-span-8 min-w-0 space-y-6">
                {activeTab === "overview" ? (
                  <>
                    {/* 1. POPULAR / PINNED REPOSITORIES (Authentic 2-col GitHub Grid) */}
                    {c.showRepos && pinnedRepos.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <h4 className="text-sm font-normal text-[#e6edf3]">
                            Popular repositories
                          </h4>
                          <button
                            type="button"
                            onClick={() => setActiveTab("repositories")}
                            className="text-xs text-[#4493f8] hover:underline"
                          >
                            View all {data.profile.publicRepos}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {pinnedRepos.map((repo) => (
                            <article
                              key={repo.id}
                              className="rounded-[6px] border border-[#30363d] bg-[#0d1117] p-4 flex flex-col justify-between gap-3 hover:border-[#8b949e]/60 transition-colors"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <a
                                    href={repo.htmlUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 min-w-0 text-sm font-semibold text-[#4493f8] hover:underline"
                                  >
                                    <BookMarked
                                      className="w-4 h-4 text-[#8b949e] shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span className="truncate">{repo.name}</span>
                                  </a>
                                  <span className="px-2 py-0.5 rounded-full border border-[#30363d] text-[11px] font-medium text-[#8b949e] shrink-0">
                                    Public
                                  </span>
                                </div>

                                <p className="text-xs text-[#8b949e] leading-relaxed line-clamp-2">
                                  {repo.description ||
                                    "Public repository on GitHub."}
                                </p>
                              </div>

                              <div className="flex items-center gap-4 text-xs text-[#8b949e]">
                                {repo.language && (
                                  <span className="inline-flex items-center gap-1.5 truncate">
                                    <span
                                      aria-hidden="true"
                                      style={{
                                        backgroundColor:
                                          repo.languageColor || "#8b949e",
                                      }}
                                      className="w-3 h-3 rounded-full shrink-0"
                                    />
                                    <span className="truncate">
                                      {repo.language}
                                    </span>
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-1 shrink-0">
                                  <Star className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span className="tabular-nums">{repo.stars}</span>
                                </span>
                                {repo.forks > 0 && (
                                  <span className="inline-flex items-center gap-1 shrink-0">
                                    <GitFork className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span className="tabular-nums">{repo.forks}</span>
                                  </span>
                                )}
                              </div>
                            </article>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 2. AUTHENTIC GITHUB GREEN CONTRIBUTION GRAPH */}
                    {c.showHeatmap && heatmapWeeks.length > 0 && (
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-normal text-[#e6edf3]">
                            {hoveredDay
                              ? `${hoveredDay.count} contributions on ${formatShortDate(hoveredDay.date)}`
                              : `${data.stats.totalContributions.toLocaleString("en-US")} contributions in the last year`}
                          </h4>
                          <div className="flex items-center gap-3 text-xs text-[#8b949e]">
                            <span className="inline-flex items-center gap-1 text-[#39d353]">
                              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                              <span className="tabular-nums">
                                {data.stats.longestStreak}d best streak
                              </span>
                            </span>
                          </div>
                        </div>

                        <div className="rounded-[6px] border border-[#30363d] bg-[#0d1117] p-4 space-y-3">
                          <div className="overflow-x-auto overscroll-x-contain pb-1">
                            <div className="min-w-[600px] flex gap-2">
                              {/* Weekday Labels (Mon / Wed / Fri) */}
                              <div className="flex flex-col justify-between pt-4 pb-0.5 text-[10px] text-[#8b949e] leading-none shrink-0 w-6">
                                <span>Mon</span>
                                <span>Wed</span>
                                <span>Fri</span>
                              </div>

                              {/* Month Axis + 52x7 Green Grid */}
                              <div className="flex-1 space-y-1.5">
                                <div
                                  className="grid gap-[3px] text-[10px] text-[#8b949e]"
                                  style={{
                                    gridTemplateColumns: `repeat(${heatmapWeeks.length}, minmax(0, 1fr))`,
                                  }}
                                >
                                  {heatmapWeeks.map((_, wIdx) => {
                                    const marker = monthMarkers.find(
                                      (m) => m.weekIdx === wIdx
                                    );
                                    return (
                                      <span
                                        key={wIdx}
                                        className="truncate leading-none"
                                      >
                                        {marker ? marker.label : ""}
                                      </span>
                                    );
                                  })}
                                </div>

                                <div
                                  className="grid gap-[3px]"
                                  style={{
                                    gridTemplateColumns: `repeat(${heatmapWeeks.length}, minmax(0, 1fr))`,
                                  }}
                                >
                                  {heatmapWeeks.map((week, wIdx) => (
                                    <div
                                      key={wIdx}
                                      className="flex flex-col gap-[3px]"
                                    >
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
                                            "w-full aspect-square rounded-[2px] transition-transform hover:scale-125 focus:outline-none focus:ring-1 focus:ring-[#39d353]",
                                            getGithubGreenCell(day.level)
                                          )}
                                        />
                                      ))}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Authentic GitHub Less -> More Legend */}
                          <div className="flex items-center justify-between gap-2 text-[11px] text-[#8b949e]">
                            <span>Hover any square for daily breakdown</span>
                            <div className="flex items-center gap-1">
                              <span>Less</span>
                              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                                <span
                                  key={lvl}
                                  className={cn(
                                    "w-2.5 h-2.5 rounded-[2px]",
                                    getGithubGreenCell(lvl)
                                  )}
                                />
                              ))}
                              <span>More</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 3. AUTHENTIC GITHUB CONTRIBUTION ACTIVITY TIMELINE */}
                    {c.showActivity && data.activity.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-normal text-[#e6edf3]">
                          Contribution activity
                        </h4>

                        <ol className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[#21262d]">
                          {data.activity.slice(0, 6).map((ev) => {
                            const repoShort = ev.repo.split("/")[1] || ev.repo;
                            return (
                              <li
                                key={ev.id}
                                className="relative flex flex-wrap items-center justify-between gap-2 text-xs"
                              >
                                <span
                                  aria-hidden="true"
                                  className="absolute -left-6 w-6 h-6 rounded-full bg-[#21262d] border-2 border-[#0d1117] text-[#8b949e] flex items-center justify-center"
                                >
                                  <GitCommitHorizontal className="w-3.5 h-3.5" />
                                </span>

                                <div className="min-w-0 flex-1 pl-2">
                                  <span className="text-[#e6edf3]">
                                    {ev.summary}
                                  </span>{" "}
                                  <a
                                    href={`https://github.com/${ev.repo}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-medium text-[#4493f8] hover:underline"
                                  >
                                    {repoShort}
                                  </a>
                                </div>

                                <span className="text-[11px] text-[#8b949e] shrink-0">
                                  {formatRelativeTime(ev.createdAt)}
                                </span>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    )}
                  </>
                ) : (
                  /* REPOSITORIES TAB: Authentic Searchable GitHub Repo Directory */
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pb-4 border-b border-[#21262d]">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#8b949e] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="search"
                          value={repoQuery}
                          onChange={(e) => setRepoQuery(e.target.value)}
                          placeholder="Find a repository..."
                          className="w-full h-10 sm:h-9 pl-9 pr-3 rounded-[6px] bg-[#0d1117] border border-[#30363d] text-sm text-[#e6edf3] placeholder:text-[#8b949e] focus:border-[#4493f8] focus:outline-none"
                        />
                      </div>
                      <a
                        href={`${data.profile.htmlUrl}?tab=repositories`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-[6px] bg-[#238636] hover:bg-[#2ea043] text-white text-xs font-semibold shrink-0 transition-colors"
                      >
                        <span>All on GitHub</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>

                    <div
                      data-lenis-prevent
                      className="divide-y divide-[#21262d] max-h-[520px] overflow-y-auto overscroll-y-contain pr-1"
                    >
                      {filteredRepos.length === 0 ? (
                        <p className="py-12 text-center text-sm text-[#8b949e]">
                          {data.profile.login} doesn&apos;t have any repositories matching &ldquo;{repoQuery}&rdquo;.
                        </p>
                      ) : (
                        filteredRepos.map((repo) => (
                          <article
                            key={`list-${repo.id}`}
                            className="py-5 first:pt-1 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                          >
                            <div className="space-y-2 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <a
                                  href={repo.htmlUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-base font-semibold text-[#4493f8] hover:underline"
                                >
                                  {repo.name}
                                </a>
                                <span className="px-2 py-0.5 rounded-full border border-[#30363d] text-[11px] font-medium text-[#8b949e]">
                                  Public
                                </span>
                              </div>

                              {repo.description && (
                                <p className="text-xs sm:text-sm text-[#8b949e] leading-relaxed max-w-xl">
                                  {repo.description}
                                </p>
                              )}

                              {repo.topics.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  {repo.topics.slice(0, 5).map((topic) => (
                                    <span
                                      key={topic}
                                      className="px-2.5 py-0.5 rounded-full bg-[#388bfd]/15 text-[#4493f8] text-[11px] font-medium"
                                    >
                                      {topic}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#8b949e]">
                                {repo.language && (
                                  <span className="inline-flex items-center gap-1.5">
                                    <span
                                      aria-hidden="true"
                                      style={{
                                        backgroundColor:
                                          repo.languageColor || "#8b949e",
                                      }}
                                      className="w-3 h-3 rounded-full"
                                    />
                                    <span>{repo.language}</span>
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-1">
                                  <Star className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span className="tabular-nums">{repo.stars}</span>
                                </span>
                                {repo.forks > 0 && (
                                  <span className="inline-flex items-center gap-1">
                                    <GitFork className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span className="tabular-nums">{repo.forks}</span>
                                  </span>
                                )}
                                <span>
                                  Updated {formatRelativeTime(repo.pushedAt)}
                                </span>
                              </div>
                            </div>

                            <a
                              href={repo.htmlUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-xs font-medium text-[#e6edf3] shrink-0 self-start transition-colors"
                            >
                              <Star className="w-3.5 h-3.5 text-[#8b949e]" aria-hidden="true" />
                              <span>Star</span>
                            </a>
                          </article>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
