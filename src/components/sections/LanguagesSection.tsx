"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import {
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from "../animations/AnimationWrappers";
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
 * Raw Minimal Editorial GitHub Programming Languages Index
 * - GitHub REST API (/api/github/languages) is the single source of truth
 * - Zero spreadsheet box grids, zero progress bars, zero proficiency claims
 * - Open typographic rows with official Simple Icons logos, byte volume, repo count, and code share %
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
  const items = result?.languages ?? [];
  const resolvedUser = result?.username || queryUsername || "nedainst";

  return (
    <section
      id="skills"
      aria-label="Programming Languages from GitHub"
      className="section-pad overflow-x-clip bg-transparent"
    >
      <div className="page-container">
        <SectionHeader
          title={title}
          aside={
            <div className="space-y-1.5">
              <p>Code share across public repositories on GitHub.</p>
              <a
                href={`https://github.com/${resolvedUser}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-ink hover:opacity-65 transition-opacity font-mono text-xs"
              >
                <span>
                  @{resolvedUser}
                  {result?.status === "ok" && result.scannedRepos > 0
                    ? ` · ${result.scannedRepos} repos`
                    : ""}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          }
        />

        {loading ? (
          <div
            role="status"
            aria-label="Loading programming languages from GitHub"
            className="divide-y divide-ink/10 border-y border-ink/10"
          >
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="py-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-7 h-7 rounded-[2px] bg-ink/10 animate-pulse" />
                  <div className="h-5 w-32 rounded-[2px] bg-ink/10 animate-pulse" />
                </div>
                <div className="h-4 w-16 rounded-[2px] bg-ink/10 animate-pulse" />
              </div>
            ))}
          </div>
        ) : !result || result.status !== "ok" || items.length === 0 ? (
          <div className="py-10 border-y border-ink/12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-base font-medium text-ink">
                {result?.message ||
                  "GitHub language statistics are currently unavailable."}
              </p>
              <p className="text-sm text-muted">
                This list is derived strictly from live GitHub repository byte
                counts and never uses static placeholder data.
              </p>
            </div>

            <div className="flex items-center gap-5 shrink-0 text-sm">
              <button
                type="button"
                onClick={triggerReload}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-ink hover:opacity-65 transition-opacity"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
              <a
                href={`https://github.com/${resolvedUser}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[44px] text-muted hover:text-ink transition-colors"
              >
                <span>GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : (
          <div>
            <ScrollStaggerGroup
              stagger={0.04}
              className="divide-y divide-ink/10 border-y border-ink/10"
            >
              {items.map((lang) => {
                const brandColor = resolveLanguageAccent(
                  lang.color,
                  lang.name,
                  lang.name
                );
                const isActive = activeLangName === lang.name;

                return (
                  <ScrollStaggerItem key={lang.name} variant="up">
                    <div
                      tabIndex={0}
                      onMouseEnter={() => setActiveLangName(lang.name)}
                      onMouseLeave={() => setActiveLangName(null)}
                      onFocus={() => setActiveLangName(lang.name)}
                      onBlur={() => setActiveLangName(null)}
                      onClick={() =>
                        setActiveLangName((prev) =>
                          prev === lang.name ? null : lang.name
                        )
                      }
                      className="group py-5 sm:py-6 flex items-center justify-between gap-4 transition-colors focus:outline-none focus-visible:bg-ink/[0.03]"
                    >
                      <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                        <span
                          style={{
                            color: isActive ? brandColor : undefined,
                          }}
                          className={cn(
                            "inline-flex items-center justify-center transition-all duration-300 shrink-0",
                            isActive
                              ? "scale-110"
                              : "text-ink/80 group-hover:scale-110"
                          )}
                        >
                          <LanguageBrandLogo
                            logoKey={lang.name}
                            name={lang.name}
                            className="w-7 h-7 sm:w-8 sm:h-8"
                          />
                        </span>
                        <span className="font-display font-medium text-xl sm:text-2xl tracking-[-0.025em] text-ink truncate">
                          {lang.name}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-4 sm:gap-8 shrink-0 font-mono tabular-nums">
                        <span className="text-xs text-muted">
                          {lang.repoCount}{" "}
                          {lang.repoCount === 1 ? "repo" : "repos"}
                          <span className="hidden sm:inline">
                            {" "}
                            · {formatByteVolume(lang.bytes)}
                          </span>
                        </span>
                        <span className="text-sm sm:text-base font-medium text-ink w-14 text-right">
                          {lang.percentage}%
                        </span>
                      </div>
                    </div>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStaggerGroup>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted font-mono tabular-nums">
              <span>
                Total code volume: {formatByteVolume(result.totalBytes)}
              </span>
              {result.partialFailure && (
                <span>
                  Sampled {result.scannedRepos} of {result.eligibleRepos} public
                  repos
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
