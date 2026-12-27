"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, ArrowUpRight, RefreshCw } from "lucide-react";
import Magnet from "../Magnet";
import {
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from "../animations/AnimationWrappers";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import {
  LanguageBrandLogo,
  resolveLanguageAccent,
} from "../ui/LanguageBrandLogo";
import { SectionHeader } from "../ui/SectionHeader";
import type { GithubLanguagesResult } from "@/lib/github-languages";
import { cn } from "@/lib/utils";

export interface ProgrammingLanguageItem {
  id: string;
  name: string;
  logoKey: string | null;
  accentColor: string | null;
  description: string;
  experienceLevel: string | null;
  relatedProject: {
    id: string;
    slug: string;
    title: string;
    thumbnail: string | null;
    category: string;
    accentColor: string | null;
  } | null;
}

function formatByteVolume(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(2)} MB`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
  return `${bytes} B`;
}

/**
 * SECTION 02: WHAT I CAN DO (GITHUB-BASED PROGRAMMING LANGUAGES)
 * - GitHub REST API (`/api/github/languages`) is the single source of truth
 * - Aggregates actual code bytes across public, non-archived repositories
 * - Editorial interactive logo gallery with hover telemetry (Desktop) and always-readable layout (Mobile)
 * - Zero proficiency bars, star ratings, fake labels, or forced Frontend/Backend buckets
 */
export function LanguagesSection({
  content,
  languages,
  githubUsername,
  doodlesVisible,
}: {
  content?: {
    sectionTitle: string;
    subtitle: string;
    annotation: string;
  };
  languages?: ProgrammingLanguageItem[];
  githubUsername?: string;
  doodlesVisible: boolean;
}) {
  void languages;
  void doodlesVisible;

  const { reducedMotion } = useAnimationConfig();
  const [result, setResult] = useState<GithubLanguagesResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeLangName, setActiveLangName] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const queryUsername = (githubUsername || "").trim();

  const triggerReload = useCallback(() => {
    setLoading(true);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const qs = queryUsername
      ? `?username=${encodeURIComponent(queryUsername)}`
      : "";

    fetch(`/api/github/languages${qs}`, { signal: controller.signal })
      .then(async (res) => {
        const body = (await res.json().catch(() => null)) as
          | GithubLanguagesResult
          | null;
        if (body && body.status) {
          return body;
        }
        return {
          status: "error" as const,
          username: queryUsername || "nedainst",
          fetchedAt: new Date().toISOString(),
          totalBytes: 0,
          eligibleRepos: 0,
          scannedRepos: 0,
          failedRepoRequests: 0,
          partialFailure: false,
          languages: [],
          message: "Unable to load GitHub language statistics right now.",
        };
      })
      .then((payload) => {
        if (controller.signal.aborted) return;
        setResult(payload);
        setActiveLangName((prev) => {
          if (
            prev &&
            payload.languages.some((item) => item.name === prev)
          ) {
            return prev;
          }
          return payload.languages[0]?.name ?? null;
        });
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === "AbortError") return;
        setResult({
          status: "error",
          username: queryUsername || "nedainst",
          fetchedAt: new Date().toISOString(),
          totalBytes: 0,
          eligibleRepos: 0,
          scannedRepos: 0,
          failedRepoRequests: 0,
          partialFailure: false,
          languages: [],
          message: "GitHub API request could not be reached.",
        });
        setLoading(false);
      });

    return () => controller.abort();
  }, [queryUsername, reloadTick]);

  const title = content?.sectionTitle?.trim() || "What I Can Do";
  const subtitle = content?.subtitle?.trim() || "";
  const annotation =
    content?.annotation?.trim() || "GITHUB REPOSITORY FOOTPRINT";

  const items = result?.languages ?? [];
  const activeItem =
    items.find((lang) => lang.name === activeLangName) ?? items[0] ?? null;
  const resolvedUser = result?.username || queryUsername || "nedainst";

  return (
    <section
      id="skills"
      aria-label="Programming Languages from GitHub"
      className="section-pad overflow-x-clip bg-transparent"
    >
      <div className="page-container">
        <SectionHeader
          number="02"
          eyebrow={annotation}
          title={title}
          aside={
            <div className="flex flex-col lg:items-end gap-2">
              {subtitle && <p>{subtitle}</p>}
              <a
                href={`https://github.com/${resolvedUser}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink hover:text-accent transition-colors"
              >
                <span>
                  @{resolvedUser}
                  {result?.status === "ok" && result.eligibleRepos > 0
                    ? ` · ${result.scannedRepos} Public Repos`
                    : " · GitHub Source"}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          }
        />

        {/* 1. LOADING STATE */}
        {loading ? (
          <div
            role="status"
            aria-label="Loading programming languages from GitHub"
            className="space-y-6"
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 border-t border-l border-ink/12">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="p-6 min-h-[152px] border-r border-b border-ink/12 flex flex-col justify-between bg-paper/40"
                >
                  <div className="h-3 w-8 rounded-[2px] bg-ink/10 animate-pulse" />
                  <div className="w-10 h-10 rounded-[4px] bg-ink/10 animate-pulse" />
                  <div className="h-3.5 w-20 rounded-[2px] bg-ink/10 animate-pulse" />
                </div>
              ))}
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              Aggregating language bytes from GitHub repositories...
            </p>
          </div>
        ) : !result || result.status !== "ok" || items.length === 0 ? (
          /* 2. ERROR / RATE-LIMIT / EMPTY FALLBACK (NEVER FAKE DATA) */
          <div className="rounded-[3px] border border-ink/12 bg-paper p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-xl">
              <AlertCircle
                className="w-5 h-5 text-accent shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                  {result?.status === "rate_limited"
                    ? "GITHUB API RATE LIMIT"
                    : result?.status === "empty"
                      ? "NO LANGUAGE DATA"
                      : result?.status === "not_found"
                        ? "ACCOUNT NOT FOUND"
                        : "GITHUB DATA UNAVAILABLE"}
                </p>
                <p className="font-display font-semibold text-lg text-ink">
                  {result?.message ||
                    "GitHub language statistics are currently unavailable."}
                </p>
                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  Languages are sourced exclusively from live public repository
                  byte counts on GitHub and are never substituted with static
                  placeholders.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={triggerReload}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-[3px] border border-ink/20 bg-canvas text-ink hover:border-accent hover:text-accent font-mono text-[11px] uppercase tracking-[0.18em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
              <a
                href={`https://github.com/${resolvedUser}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-[3px] bg-ink text-canvas hover:bg-accent hover:text-white font-mono text-[11px] uppercase tracking-[0.18em] transition-colors"
              >
                <span>Open GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : (
          /* 3. LIVE GITHUB INTERACTIVE LOGO GALLERY */
          <div className="space-y-6">
            {/* Desktop Editorial Interactive Logo Gallery (hover reveals name & share, stagger on view) */}
            <ScrollStaggerGroup
              stagger={0.05}
              className="hidden md:grid md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 border-t border-l border-ink/12"
            >
              {items.map((lang, idx) => {
                const brandColor = resolveLanguageAccent(
                  lang.color,
                  lang.name,
                  lang.name
                );
                const isSelected = activeItem?.name === lang.name;

                return (
                  <ScrollStaggerItem key={lang.name} variant="up">
                    <button
                      type="button"
                      onMouseEnter={() => setActiveLangName(lang.name)}
                      onFocus={() => setActiveLangName(lang.name)}
                      onClick={() => setActiveLangName(lang.name)}
                      aria-pressed={isSelected}
                      aria-label={`${lang.name}: ${lang.percentage}% of public repository code bytes across ${lang.repoCount} repositories`}
                      className={cn(
                        "group relative w-full min-h-[168px] p-6 border-r border-b border-ink/12 flex flex-col justify-between text-left transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
                        isSelected
                          ? "bg-paper"
                          : "bg-transparent hover:bg-paper/75"
                      )}
                    >
                      {/* Top index & subtle percentage on hover/active */}
                      <div className="w-full flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] tracking-[0.18em] text-muted tabular-nums">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={cn(
                            "font-mono text-xs font-semibold tabular-nums transition-all duration-300",
                            isSelected
                              ? "opacity-100 translate-y-0 text-accent"
                              : "opacity-0 -translate-y-1 text-ink group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0"
                          )}
                        >
                          {lang.percentage}%
                        </span>
                      </div>

                      {/* Centered Brand Logo with subtle scale + movement */}
                      <div className="my-2 flex items-center justify-center">
                        <Magnet
                          disabled={reducedMotion}
                          padding={24}
                          magnetStrength={3.5}
                          maxOffset={6}
                          scale={1.06}
                        >
                          <span
                            style={{ color: brandColor }}
                            className={cn(
                              "inline-flex items-center justify-center transition-all duration-300",
                              isSelected
                                ? "opacity-100 scale-110 -translate-y-0.5"
                                : "opacity-80 group-hover:opacity-100 group-hover:scale-110 group-hover:-translate-y-1"
                            )}
                          >
                            <LanguageBrandLogo
                              logoKey={lang.name}
                              name={lang.name}
                              className="w-10 h-10 lg:w-11 lg:h-11"
                            />
                          </span>
                        </Magnet>
                      </div>

                      {/* Bottom editorial label reveal on hover/active */}
                      <div className="w-full flex items-baseline justify-between gap-2">
                        <span
                          className={cn(
                            "font-display font-semibold text-sm truncate transition-all duration-300",
                            isSelected
                              ? "text-ink opacity-100 translate-y-0"
                              : "text-muted opacity-75 group-hover:text-ink group-hover:opacity-100 group-hover:translate-y-0"
                          )}
                        >
                          {lang.name}
                        </span>
                        <span className="font-mono text-[10px] text-muted shrink-0 tabular-nums">
                          {lang.repoCount}r
                        </span>
                      </div>
                    </button>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStaggerGroup>

            {/* Mobile Touch-Friendly Always-Readable Layout (Zero hover dependency, zero heavy animation) */}
            <div className="grid grid-cols-2 gap-3 md:hidden">
              {items.map((lang) => {
                const brandColor = resolveLanguageAccent(
                  lang.color,
                  lang.name,
                  lang.name
                );
                const isSelected = activeItem?.name === lang.name;

                return (
                  <button
                    key={`mob-${lang.name}`}
                    type="button"
                    onClick={() => setActiveLangName(lang.name)}
                    aria-pressed={isSelected}
                    className={cn(
                      "min-h-[112px] p-4 rounded-[3px] border text-left flex flex-col justify-between gap-3 transition-colors active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                      isSelected
                        ? "border-accent bg-paper"
                        : "border-ink/12 bg-paper/65"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{ color: brandColor }}
                        className="inline-flex items-center justify-center"
                      >
                        <LanguageBrandLogo
                          logoKey={lang.name}
                          name={lang.name}
                          className="w-7 h-7"
                        />
                      </span>
                      <span className="font-mono text-xs font-semibold text-accent tabular-nums">
                        {lang.percentage}%
                      </span>
                    </div>

                    <div>
                      <p className="font-display font-semibold text-sm text-ink truncate">
                        {lang.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-muted tabular-nums">
                        {lang.repoCount}{" "}
                        {lang.repoCount === 1 ? "repo" : "repos"} ·{" "}
                        {formatByteVolume(lang.bytes)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Editorial Telemetry Readout Footer (Honest byte-share attribution, never proficiency) */}
            {activeItem && (
              <div className="pt-5 border-t border-ink/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1.5 min-w-0">
                  <span className="font-display font-bold text-lg sm:text-xl text-ink">
                    {activeItem.name}
                  </span>
                  <span className="font-mono text-xs text-accent tabular-nums">
                    {activeItem.percentage}% of public repository code bytes
                  </span>
                  <span className="font-mono text-xs text-muted tabular-nums">
                    {formatByteVolume(activeItem.bytes)} across{" "}
                    {activeItem.repoCount}{" "}
                    {activeItem.repoCount === 1 ? "repository" : "repositories"}
                  </span>
                </div>

                <div className="font-mono text-[11px] text-muted tabular-nums shrink-0">
                  Total sampled: {formatByteVolume(result.totalBytes)}
                  {result.partialFailure
                    ? ` (${result.scannedRepos}/${result.eligibleRepos} repos)`
                    : ` (${result.scannedRepos} repos)`}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
