"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
import { useAnimationConfig } from "../animations/LenisGsapProvider";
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
  inHorizontalTrack = false,
}: {
  enabled?: boolean;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["github"];
  inHorizontalTrack?: boolean;
}) {
  void doodlesVisible;
  const c = copy ?? DEFAULT_SECTION_COPY.github;
  const username = (c.username || "nedainst").trim();
  const maxRepos = Math.max(1, Math.min(9, Number(c.maxRepos) || 6));
  const { reducedMotion, gsapEnabled, parallaxEnabled, intensity } =
    useAnimationConfig();
  const sectionRef = useRef<HTMLElement>(null);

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

  // Group 364 days into 52 columns of 7 days + extract month labels
  const { heatmapWeeks, monthMarkers } = useMemo(() => {
    if (!data?.contributions?.length) {
      return {
        heatmapWeeks: [] as Array<GithubPayload["contributions"]>,
        monthMarkers: [] as Array<{ weekIdx: number; label: string }>,
      };
    }
    const weeks: Array<GithubPayload["contributions"]> = [];
    const markers: Array<{ weekIdx: number; label: string }> = [];
    let lastMonth = -1;

    for (let i = 0; i < data.contributions.length; i += 7) {
      const slice = data.contributions.slice(i, i + 7);
      const weekIdx = weeks.length;
      weeks.push(slice);

      const firstDate = slice[0]?.date;
      if (firstDate) {
        const month = new Date(firstDate).getUTCMonth();
        if (
          month !== lastMonth &&
          (markers.length === 0 || weekIdx - markers[markers.length - 1].weekIdx >= 3)
        ) {
          markers.push({ weekIdx, label: MONTH_SHORT[month] });
          lastMonth = month;
        }
      }
    }
    return { heatmapWeeks: weeks, monthMarkers: markers };
  }, [data?.contributions]);

  // Fluid GSAP ScrollTrigger choreography once GitHub data mounts
  useEffect(() => {
    const root = sectionRef.current;
    if (!root || !data || reducedMotion || !gsapEnabled) return;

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
      // 1. Profile Sidebar smooth glide
      const profileEl = root.querySelector<HTMLElement>("[data-gh-profile]");
      if (profileEl) {
        gsap.fromTo(
          profileEl,
          { y: 36 * mult, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: profileEl,
              start: "top 88%",
              once: true,
            },
          }
        );
      }

      // 2. Smooth numeric roll-up counters
      const counterEls = root.querySelectorAll<HTMLElement>("[data-gh-counter]");
      counterEls.forEach((el) => {
        const target = Number(el.dataset.target || "0");
        const useLocale = el.dataset.locale === "1";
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
            const rounded = Math.round(obj.val);
            el.textContent = useLocale
              ? rounded.toLocaleString("id-ID")
              : String(rounded);
          },
        });
      });

      // 3. Language DNA bar wipe
      const langBar = root.querySelector<HTMLElement>("[data-gh-lang-bar]");
      if (langBar) {
        gsap.fromTo(
          langBar,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.95,
            ease: "expo.out",
            transformOrigin: "left center",
            clearProps: "transform",
            scrollTrigger: {
              trigger: langBar,
              start: "top 90%",
              once: true,
            },
          }
        );
      }

      // 4. Heatmap container + 52-week left-to-right wave ripple
      const heatmapEl = root.querySelector<HTMLElement>("[data-gh-heatmap]");
      if (heatmapEl) {
        gsap.fromTo(
          heatmapEl,
          { y: 30 * mult, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: heatmapEl,
              start: "top 88%",
              once: true,
            },
          }
        );

        const weekCols = heatmapEl.querySelectorAll<HTMLElement>("[data-gh-week]");
        if (weekCols.length > 0) {
          gsap.fromTo(
            weekCols,
            { opacity: 0, scaleY: 0.55 },
            {
              opacity: 1,
              scaleY: 1,
              duration: 0.45,
              stagger: 0.011,
              ease: "power2.out",
              transformOrigin: "bottom center",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: heatmapEl,
                start: "top 86%",
                once: true,
              },
            }
          );
        }
      }

      // 5. Repository cards staggered glide
      const repoGrid = root.querySelector<HTMLElement>("[data-gh-repo-grid]");
      const repoCards = root.querySelectorAll<HTMLElement>("[data-gh-repo]");
      if (repoGrid && repoCards.length > 0) {
        gsap.fromTo(
          repoCards,
          { y: 28 * mult, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.075,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: repoGrid,
              start: "top 88%",
              once: true,
            },
          }
        );
      }

      // 6. Recent activity rows smooth horizontal cascade
      const activityBox = root.querySelector<HTMLElement>("[data-gh-activity-box]");
      const activityRows = root.querySelectorAll<HTMLElement>("[data-gh-activity]");
      if (activityBox && activityRows.length > 0) {
        gsap.fromTo(
          activityRows,
          { x: -16 * mult, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: activityBox,
              start: "top 90%",
              once: true,
            },
          }
        );
      }

      // 7. Subtle fluid scroll-linked depth drift on desktop
      if (parallaxEnabled) {
        const mm = gsap.matchMedia();
        mm.add("(min-width: 1024px)", () => {
          const stage = root.querySelector<HTMLElement>("[data-gh-stage]");
          if (stage) {
            gsap.fromTo(
              stage,
              { y: 18 * mult },
              {
                y: -14 * mult,
                ease: "none",
                scrollTrigger: {
                  trigger: root,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.9,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        });
      }
    }, root);

    const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, [data, reducedMotion, gsapEnabled, parallaxEnabled, intensity, inHorizontalTrack]);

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
      ref={sectionRef}
      aria-label="GitHub Profile Showcase"
      className={cn(
        "bg-transparent overflow-x-clip w-full",
        inHorizontalTrack ? "py-10 lg:py-4" : "section-pad"
      )}
    >
      <div className="page-container">
        {/* Section Header */}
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-4 h-96 rounded-[4px] border border-ink/10 bg-paper/50" />
            <div className="lg:col-span-8 space-y-6">
              <div className="h-44 rounded-[4px] border border-ink/10 bg-paper/50" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-36 rounded-[4px] border border-ink/10 bg-paper/50" />
                <div className="h-36 rounded-[4px] border border-ink/10 bg-paper/50" />
              </div>
            </div>
          </div>
        ) : error || !data ? (
          <div className="rounded-[4px] border border-dashed border-ink/25 bg-paper/50 p-8 sm:p-12 text-center space-y-3">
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
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[4px] bg-ink text-canvas font-mono text-xs uppercase tracking-[0.14em] font-semibold hover:bg-accent hover:text-white transition-colors"
            >
              <span>Buka github.com/{username}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <div
            className={cn(
              "grid grid-cols-1 lg:grid-cols-12 items-start",
              inHorizontalTrack ? "gap-5 lg:gap-6" : "gap-8 lg:gap-10"
            )}
          >
            {/* LEFT SIDEBAR (4 cols): Authentic GitHub Profile Rail */}
            <aside data-gh-profile className="lg:col-span-4 space-y-5 will-change-transform">
              <div
                className={cn(
                  "rounded-[6px] border border-ink/15 bg-paper",
                  inHorizontalTrack ? "p-4 sm:p-5 space-y-4" : "p-6 space-y-6"
                )}
              >
                {/* Identity */}
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.profile.avatarUrl}
                    alt={data.profile.name}
                    className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full object-cover border border-ink/20 bg-canvas shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-2xl sm:text-[1.75rem] leading-tight text-ink truncate">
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
                  <p className="text-sm text-ink/85 leading-relaxed">
                    {data.profile.bio}
                  </p>
                )}

                {/* Primary Follow CTA */}
                <a
                  href={data.profile.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-[4px] bg-ink text-canvas font-mono text-xs uppercase tracking-[0.14em] font-semibold hover:bg-accent hover:text-white transition-colors"
                >
                  <SocialPlatformIcon presetKey="github" className="w-4 h-4" />
                  <span>Follow on GitHub</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                {/* Metadata List */}
                <div className="space-y-2 text-xs font-mono text-muted pt-1">
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="text-ink font-semibold">
                        {data.profile.followers}
                      </strong>{" "}
                      followers ·{" "}
                      <strong className="text-ink font-semibold">
                        {data.profile.following}
                      </strong>{" "}
                      following
                    </span>
                  </div>
                  {data.profile.location && (
                    <div className="flex items-center gap-2">
                      <MapPin
                        className="w-3.5 h-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{data.profile.location}</span>
                    </div>
                  )}
                  {joinedYear && (
                    <div className="flex items-center gap-2">
                      <Calendar
                        className="w-3.5 h-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Member since {joinedYear}</span>
                    </div>
                  )}
                </div>

                {/* Clean 2x2 Stats Grid */}
                <div className="grid grid-cols-2 border-t border-ink/15 pt-5 gap-y-4 gap-x-4">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted block">
                      Repositories
                    </span>
                    <p
                      data-gh-counter
                      data-target={data.profile.publicRepos}
                      className="font-display text-3xl text-ink tabular-nums mt-0.5"
                    >
                      {data.profile.publicRepos}
                    </p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted block">
                      Total Stars
                    </span>
                    <p
                      data-gh-counter
                      data-target={data.stats.totalStars}
                      className="font-display text-3xl text-ink tabular-nums mt-0.5"
                    >
                      {data.stats.totalStars}
                    </p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted block">
                      Contributions
                    </span>
                    <p
                      data-gh-counter
                      data-target={data.stats.totalContributions}
                      data-locale="1"
                      className="font-display text-3xl text-accent tabular-nums mt-0.5"
                    >
                      {data.stats.totalContributions.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted block">
                      Best Streak
                    </span>
                    <p className="font-display text-3xl text-ink tabular-nums mt-0.5">
                      <span
                        data-gh-counter
                        data-target={data.stats.longestStreak}
                      >
                        {data.stats.longestStreak}
                      </span>
                      <span className="text-sm font-mono text-muted ml-1">
                        d
                      </span>
                    </p>
                  </div>
                </div>

                {/* Top Languages inside Profile Rail */}
                {data.languages.length > 0 && (
                  <div className="border-t border-ink/15 pt-5 space-y-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted block">
                      Top Languages
                    </span>

                    <div
                      data-gh-lang-bar
                      className="h-[6px] w-full rounded-[2px] overflow-hidden flex bg-ink/10 gap-[2px] will-change-transform"
                    >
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

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[11px]">
                      {data.languages.map((lang) => (
                        <div
                          key={lang.name}
                          className="flex items-center justify-between gap-1.5 min-w-0"
                        >
                          <span className="inline-flex items-center gap-1.5 min-w-0 text-ink/90">
                            <span
                              aria-hidden="true"
                              style={{ backgroundColor: lang.color }}
                              className="w-2 h-2 rounded-full shrink-0"
                            />
                            <span className="truncate">{lang.name}</span>
                          </span>
                          <span className="text-muted shrink-0 tabular-nums">
                            {lang.percent}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </aside>

            {/* RIGHT MAIN STAGE (8 cols): Heatmap + Pinned Repos + Activity */}
            <div
              data-gh-stage
              className={cn(
                "lg:col-span-8 min-w-0 will-change-transform",
                inHorizontalTrack ? "space-y-4" : "space-y-8"
              )}
            >
              {/* 1. Full-Width Contribution Heatmap */}
              {c.showHeatmap && heatmapWeeks.length > 0 && (
                <div
                  data-gh-heatmap
                  className={cn(
                    "rounded-[6px] border border-ink/15 bg-paper will-change-transform",
                    inHorizontalTrack
                      ? "p-4 space-y-2.5"
                      : "p-5 sm:p-6 space-y-4"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ink">
                      {hoveredDay
                        ? `${hoveredDay.count} kontribusi pada ${formatShortDate(hoveredDay.date)}`
                        : `${data.stats.totalContributions.toLocaleString("id-ID")} kontribusi dalam 12 bulan terakhir`}
                    </p>
                    <div className="flex items-center gap-3 font-mono text-[11px] text-muted">
                      <span className="inline-flex items-center gap-1 text-ink">
                        <Flame className="w-3.5 h-3.5 text-accent" />
                        <span>{data.stats.currentStreak}d streak</span>
                      </span>
                    </div>
                  </div>

                  {/* Responsive 52-week Grid (fills 100% width on desktop, horizontal scroll on mobile) */}
                  <div className="overflow-x-auto overscroll-x-contain pb-1">
                    <div className="min-w-[620px] space-y-1.5">
                      {/* Month Axis */}
                      <div
                        className="grid gap-[3px] font-mono text-[10px] text-muted"
                        style={{
                          gridTemplateColumns: `repeat(${heatmapWeeks.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {heatmapWeeks.map((_, wIdx) => {
                          const marker = monthMarkers.find(
                            (m) => m.weekIdx === wIdx
                          );
                          return (
                            <span key={wIdx} className="truncate leading-none">
                              {marker ? marker.label : ""}
                            </span>
                          );
                        })}
                      </div>

                      {/* Cells Grid */}
                      <div
                        className="grid gap-[3px]"
                        style={{
                          gridTemplateColumns: `repeat(${heatmapWeeks.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {heatmapWeeks.map((week, wIdx) => (
                          <div
                            key={wIdx}
                            data-gh-week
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
                                  "w-full aspect-square rounded-[2px] transition-opacity hover:opacity-80 focus:outline-none focus:ring-1 focus:ring-accent",
                                  levelCellClass(day.level)
                                )}
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Heatmap Footer Legend */}
                  <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[10px] text-muted">
                    <span>Hover atau tap kotak untuk detail harian</span>
                    <div className="flex items-center gap-1 uppercase tracking-[0.1em]">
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
                </div>
              )}

              {/* 2. Pinned / Featured Repositories (Authentic 2-col GitHub Grid) */}
              {c.showRepos && visibleRepos.length > 0 && (
                <div className="space-y-4">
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
                      <span>View All ({data.profile.publicRepos})</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div
                    data-gh-repo-grid
                    className={cn(
                      "grid grid-cols-1 sm:grid-cols-2",
                      inHorizontalTrack ? "xl:grid-cols-3 gap-3" : "gap-4"
                    )}
                  >
                    {(inHorizontalTrack
                      ? visibleRepos.slice(0, 6)
                      : visibleRepos
                    ).map((repo) => (
                      <article
                        key={repo.id}
                        data-gh-repo
                        className={cn(
                          "group rounded-[6px] border border-ink/15 hover:border-ink/40 bg-paper flex flex-col justify-between transition-colors will-change-transform",
                          inHorizontalTrack ? "p-3.5 gap-2.5" : "p-5 gap-4"
                        )}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-3">
                            <a
                              href={repo.htmlUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 min-w-0 font-semibold text-[15px] text-ink group-hover:text-accent transition-colors"
                            >
                              <BookMarked className="w-4 h-4 shrink-0 text-muted group-hover:text-accent transition-colors" />
                              <span className="truncate">{repo.name}</span>
                            </a>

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

                          <p className="text-xs sm:text-[13px] text-muted leading-relaxed line-clamp-2">
                            {repo.description ||
                              "Public repository maintained on GitHub."}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-2 border-t border-ink/10 font-mono text-[11px] text-muted">
                          <div className="flex items-center gap-3 min-w-0">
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

                          <span className="text-[10px] shrink-0">
                            {formatRelativeTime(repo.pushedAt)}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Recent Public Activity (shown on vertical mobile or non-horizontal mode to keep desktop slide cleanly framed) */}
              {c.showActivity && data.activity.length > 0 && (
                <div
                  className={cn(
                    "space-y-3 pt-1",
                    inHorizontalTrack && "lg:hidden"
                  )}
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted block">
                    Recent Activity
                  </span>
                  <div
                    data-gh-activity-box
                    className="rounded-[4px] border border-ink/15 bg-paper divide-y divide-ink/10"
                  >
                    {data.activity.map((ev) => (
                      <div
                        key={ev.id}
                        data-gh-activity
                        className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <GitCommitHorizontal className="w-4 h-4 text-accent shrink-0" />
                          <span className="text-ink/90 truncate">
                            {ev.summary}
                          </span>
                          <span className="font-mono text-[11px] text-muted shrink-0">
                            {ev.repo.split("/")[1] || ev.repo}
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
          </div>
        )}
      </div>
    </section>
  );
}
