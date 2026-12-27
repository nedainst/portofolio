"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import {
  LanguageBrandLogo,
  resolveLanguageAccent,
} from "../ui/LanguageBrandLogo";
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
 * Light-Zone GitHub-Based Programming Languages Showcase:
 * - GitHub REST API (/api/github/languages) is the single source of truth
 * - Clean pure white elevated rounded-2xl logo tiles on #fafafa canvas
 * - Zero fake skill bars or proficiency labels; shows real code share % & repo count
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

  const title = content?.sectionTitle?.trim() || "Tech Stack";
  const items = result?.languages ?? [];
  const resolvedUser = result?.username || queryUsername || "nedainst";

  return (
    <section
      id="skills"
      aria-label="Programming Languages from GitHub"
      className="relative z-10 py-14 sm:py-20"
    >
      <div className="page-container">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display font-black tracking-[-0.03em] text-3xl sm:text-4xl text-zinc-950">
            {title}
          </h2>
          <p className="mt-2.5 text-sm text-zinc-500">
            Live programming languages aggregated from public repositories on{" "}
            <a
              href={`https://github.com/${resolvedUser}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#2c67ed] hover:underline inline-flex items-center gap-0.5"
            >
              <span>@{resolvedUser}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </p>
        </div>

        <div className="mt-10">
          {loading ? (
            <div
              role="status"
              aria-label="Loading programming languages from GitHub"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
            >
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl light-elevated-card p-5 space-y-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-zinc-100 animate-pulse" />
                  <div className="h-4 w-24 rounded bg-zinc-100 animate-pulse" />
                  <div className="h-3 w-16 rounded bg-zinc-100 animate-pulse" />
                </div>
              ))}
            </div>
          ) : !result || result.status !== "ok" || items.length === 0 ? (
            <div className="rounded-2xl light-elevated-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-2xl mx-auto">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-zinc-900">
                  {result?.message ||
                    "GitHub language statistics are currently unavailable."}
                </p>
                <p className="text-xs text-zinc-500">
                  Data is sourced strictly from live GitHub repository bytes.
                </p>
              </div>
              <button
                type="button"
                onClick={triggerReload}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-xs font-semibold brand-blue-glow shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {items.map((lang) => {
                  const brandColor = resolveLanguageAccent(
                    lang.color,
                    lang.name,
                    lang.name
                  );
                  const isActive = activeLangName === lang.name;

                  return (
                    <div
                      key={lang.name}
                      tabIndex={0}
                      onMouseEnter={() => setActiveLangName(lang.name)}
                      onMouseLeave={() => setActiveLangName(null)}
                      onFocus={() => setActiveLangName(lang.name)}
                      onBlur={() => setActiveLangName(null)}
                      className={cn(
                        "group rounded-2xl light-elevated-card p-5 flex flex-col justify-between gap-4 transition-all duration-250 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                        isActive && "border-[#2c67ed]/40"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          style={{ color: brandColor }}
                          className="w-10 h-10 rounded-xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                        >
                          <LanguageBrandLogo
                            logoKey={lang.name}
                            name={lang.name}
                            className="w-5 h-5"
                          />
                        </span>
                        <span className="font-mono text-xs font-bold text-[#2c67ed] tabular-nums">
                          {lang.percentage}%
                        </span>
                      </div>

                      <div>
                        <p className="font-display font-bold text-base text-zinc-950 truncate">
                          {lang.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-500 font-mono tabular-nums">
                          {lang.repoCount}{" "}
                          {lang.repoCount === 1 ? "repo" : "repos"} ·{" "}
                          {formatByteVolume(lang.bytes)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="mt-5 text-center text-xs text-zinc-400 font-mono tabular-nums">
                {result.scannedRepos} repositories scanned ·{" "}
                {formatByteVolume(result.totalBytes)} total code volume
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
