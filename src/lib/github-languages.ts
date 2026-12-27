export interface AggregatedLanguage {
  name: string;
  bytes: number;
  percentage: number;
  repoCount: number;
  color: string;
}

export type GithubLanguagesStatus =
  | "ok"
  | "empty"
  | "rate_limited"
  | "not_found"
  | "error";

export interface GithubLanguagesResult {
  status: GithubLanguagesStatus;
  username: string;
  fetchedAt: string;
  totalBytes: number;
  eligibleRepos: number;
  scannedRepos: number;
  failedRepoRequests: number;
  partialFailure: boolean;
  languages: AggregatedLanguage[];
  message?: string;
}

interface RawGithubRepo {
  name: string;
  owner?: { login?: string };
  private?: boolean;
  archived?: boolean;
  disabled?: boolean;
  fork?: boolean;
  size?: number;
  languages_url?: string;
}

const GITHUB_LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178C6",
  JavaScript: "#D4A72C",
  Blade: "#F05340",
  PHP: "#777BB4",
  HTML: "#E34F26",
  CSS: "#264DE4",
  SCSS: "#CD6799",
  Sass: "#CD6799",
  Python: "#3776AB",
  Java: "#EA2D2E",
  Kotlin: "#7F52FF",
  Dart: "#0175C2",
  "C++": "#2574A9",
  C: "#6E7681",
  "C#": "#9B4F96",
  Go: "#00ADD8",
  Rust: "#CE422B",
  Vue: "#41B883",
  Svelte: "#FF3E00",
  Astro: "#FF5D01",
  Shell: "#4EAA25",
  Lua: "#2C2D72",
  Swift: "#F05138",
  Ruby: "#CC342D",
  SQL: "#0284C7",
  PLpgSQL: "#336791",
  Dockerfile: "#2496ED",
  GLSL: "#5586A4",
  MDX: "#F9AC00",
};

const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes server-side TTL cache
const REVALIDATE_SECONDS = 1800;
const MAX_REPO_PAGES = 5; // Up to 500 public repositories
const MAX_REPOS_FOR_LANG_FETCH = 45;
const CONCURRENCY_LIMIT = 6;

const memoryCache = new Map<
  string,
  { expiresAt: number; data: GithubLanguagesResult }
>();

export function resolveConfiguredGithubUsername(
  overrideUsername?: string | null
): string {
  const candidates = [
    overrideUsername,
    process.env.GITHUB_USERNAME,
    "nedainst",
  ];
  for (const raw of candidates) {
    const clean = (raw || "").trim().replace(/^@/, "");
    if (/^[a-zA-Z0-9-]{1,39}$/.test(clean)) {
      return clean;
    }
  }
  return "nedainst";
}

function buildGithubHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN?.trim();
  return {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "thieyyproject-portfolio-languages",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function isRateLimitedResponse(res: Response): boolean {
  if (res.status === 429) return true;
  if (res.status === 403) {
    const remaining = res.headers.get("x-ratelimit-remaining");
    if (remaining === "0") return true;
  }
  return false;
}

/**
 * Fetch all public owned repositories for a user using pagination.
 */
async function fetchPaginatedPublicRepos(
  username: string,
  headers: HeadersInit
): Promise<{
  status: "ok" | "not_found" | "rate_limited" | "error";
  repos: RawGithubRepo[];
}> {
  const collected: RawGithubRepo[] = [];

  for (let page = 1; page <= MAX_REPO_PAGES; page++) {
    const url = `https://api.github.com/users/${encodeURIComponent(
      username
    )}/repos?type=owner&sort=pushed&per_page=100&page=${page}`;

    let res: Response;
    try {
      res = await fetch(url, {
        headers,
        next: { revalidate: REVALIDATE_SECONDS },
      });
    } catch {
      if (collected.length > 0) {
        return { status: "ok", repos: collected };
      }
      return { status: "error", repos: [] };
    }

    if (res.status === 404) {
      return { status: "not_found", repos: [] };
    }
    if (isRateLimitedResponse(res)) {
      if (collected.length > 0) {
        return { status: "ok", repos: collected };
      }
      return { status: "rate_limited", repos: [] };
    }
    if (!res.ok) {
      if (collected.length > 0) {
        return { status: "ok", repos: collected };
      }
      return { status: "error", repos: [] };
    }

    const batch = (await res.json()) as RawGithubRepo[];
    if (!Array.isArray(batch) || batch.length === 0) {
      break;
    }

    collected.push(...batch);
    if (batch.length < 100) {
      break;
    }
  }

  return { status: "ok", repos: collected };
}

/**
 * Fetch per-repository language byte breakdowns (`GET /repos/{owner}/{repo}/languages`)
 * with bounded concurrency and partial-failure resilience.
 */
async function fetchRepoLanguageMaps(
  username: string,
  repos: RawGithubRepo[],
  headers: HeadersInit
): Promise<{
  maps: Array<Record<string, number>>;
  failedCount: number;
  hitRateLimit: boolean;
}> {
  const maps: Array<Record<string, number>> = [];
  let failedCount = 0;
  let hitRateLimit = false;

  for (let i = 0; i < repos.length; i += CONCURRENCY_LIMIT) {
    if (hitRateLimit) {
      failedCount += repos.length - i;
      break;
    }

    const slice = repos.slice(i, i + CONCURRENCY_LIMIT);
    const results = await Promise.all(
      slice.map(async (repo) => {
        const owner = repo.owner?.login || username;
        const url = `https://api.github.com/repos/${encodeURIComponent(
          owner
        )}/${encodeURIComponent(repo.name)}/languages`;

        try {
          const res = await fetch(url, {
            headers,
            next: { revalidate: REVALIDATE_SECONDS },
          });

          if (isRateLimitedResponse(res)) {
            return { kind: "rate_limited" as const };
          }
          if (!res.ok) {
            return { kind: "error" as const };
          }
          const json = (await res.json()) as Record<string, unknown>;
          const clean: Record<string, number> = {};
          for (const [lang, val] of Object.entries(json || {})) {
            if (typeof val === "number" && Number.isFinite(val) && val > 0) {
              clean[lang] = val;
            }
          }
          return { kind: "ok" as const, data: clean };
        } catch {
          return { kind: "error" as const };
        }
      })
    );

    for (const item of results) {
      if (item.kind === "ok") {
        maps.push(item.data);
      } else if (item.kind === "rate_limited") {
        hitRateLimit = true;
        failedCount += 1;
      } else {
        failedCount += 1;
      }
    }
  }

  return { maps, failedCount, hitRateLimit };
}

/**
 * Pure aggregation helper: sums code bytes across repositories, computes relative
 * percentages, and sorts descending by total byte volume.
 */
export function aggregateLanguageBytes(
  repoMaps: ReadonlyArray<Record<string, number>>
): { languages: AggregatedLanguage[]; totalBytes: number } {
  const byteTotals = new Map<string, number>();
  const repoCounts = new Map<string, number>();

  for (const map of repoMaps) {
    for (const [lang, bytes] of Object.entries(map)) {
      if (!Number.isFinite(bytes) || bytes <= 0) continue;
      byteTotals.set(lang, (byteTotals.get(lang) || 0) + bytes);
      repoCounts.set(lang, (repoCounts.get(lang) || 0) + 1);
    }
  }

  let totalBytes = 0;
  for (const bytes of byteTotals.values()) {
    totalBytes += bytes;
  }

  if (totalBytes <= 0) {
    return { languages: [], totalBytes: 0 };
  }

  const languages: AggregatedLanguage[] = Array.from(byteTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: Number(((bytes / totalBytes) * 100).toFixed(1)),
      repoCount: repoCounts.get(name) || 1,
      color: GITHUB_LANGUAGE_COLORS[name] || "#A58B69",
    }));

  return { languages, totalBytes };
}

/**
 * Main server-side service:
 * Single source of truth for GitHub-based programming languages with TTL caching.
 */
export async function getGithubAggregatedLanguages(
  overrideUsername?: string | null
): Promise<GithubLanguagesResult> {
  const username = resolveConfiguredGithubUsername(overrideUsername);
  const cacheKey = username.toLowerCase();
  const now = Date.now();

  const cached = memoryCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const headers = buildGithubHeaders();
  const fetchedAt = new Date().toISOString();

  const repoResult = await fetchPaginatedPublicRepos(username, headers);

  if (repoResult.status === "not_found") {
    return {
      status: "not_found",
      username,
      fetchedAt,
      totalBytes: 0,
      eligibleRepos: 0,
      scannedRepos: 0,
      failedRepoRequests: 0,
      partialFailure: false,
      languages: [],
      message: `GitHub account "@${username}" was not found.`,
    };
  }

  if (repoResult.status === "rate_limited") {
    return {
      status: "rate_limited",
      username,
      fetchedAt,
      totalBytes: 0,
      eligibleRepos: 0,
      scannedRepos: 0,
      failedRepoRequests: 0,
      partialFailure: false,
      languages: [],
      message:
        "GitHub API rate limit reached. Language statistics will refresh automatically once the limit resets.",
    };
  }

  if (repoResult.status === "error") {
    return {
      status: "error",
      username,
      fetchedAt,
      totalBytes: 0,
      eligibleRepos: 0,
      scannedRepos: 0,
      failedRepoRequests: 0,
      partialFailure: false,
      languages: [],
      message: "GitHub API is temporarily unavailable.",
    };
  }

  // Filter strictly to public, non-archived, non-disabled, non-empty repositories
  const activePublic = repoResult.repos.filter(
    (r) => !r.private && !r.archived && !r.disabled
  );
  // Prioritize original (non-fork) repositories; fall back only if account holds exclusively forks
  const nonForks = activePublic.filter((r) => !r.fork);
  const eligible = (nonForks.length > 0 ? nonForks : activePublic).slice(
    0,
    MAX_REPOS_FOR_LANG_FETCH
  );

  if (eligible.length === 0) {
    const emptyResult: GithubLanguagesResult = {
      status: "empty",
      username,
      fetchedAt,
      totalBytes: 0,
      eligibleRepos: 0,
      scannedRepos: 0,
      failedRepoRequests: 0,
      partialFailure: false,
      languages: [],
      message: `No eligible public repositories found for "@${username}".`,
    };
    memoryCache.set(cacheKey, {
      expiresAt: now + CACHE_TTL_MS,
      data: emptyResult,
    });
    return emptyResult;
  }

  const { maps, failedCount, hitRateLimit } = await fetchRepoLanguageMaps(
    username,
    eligible,
    headers
  );

  const { languages, totalBytes } = aggregateLanguageBytes(maps);

  // All per-repo requests failed due to rate limit
  if (languages.length === 0 && hitRateLimit) {
    return {
      status: "rate_limited",
      username,
      fetchedAt,
      totalBytes: 0,
      eligibleRepos: eligible.length,
      scannedRepos: maps.length,
      failedRepoRequests: failedCount,
      partialFailure: true,
      languages: [],
      message:
        "GitHub API rate limit reached while aggregating repository language bytes.",
    };
  }

  // All per-repo requests failed due to network/upstream errors
  if (languages.length === 0 && failedCount === eligible.length) {
    return {
      status: "error",
      username,
      fetchedAt,
      totalBytes: 0,
      eligibleRepos: eligible.length,
      scannedRepos: 0,
      failedRepoRequests: failedCount,
      partialFailure: true,
      languages: [],
      message: "Unable to load language breakdown from GitHub repositories.",
    };
  }

  if (languages.length === 0) {
    const emptyLangs: GithubLanguagesResult = {
      status: "empty",
      username,
      fetchedAt,
      totalBytes: 0,
      eligibleRepos: eligible.length,
      scannedRepos: maps.length,
      failedRepoRequests: failedCount,
      partialFailure: failedCount > 0,
      languages: [],
      message: "No programming language data detected in public repositories.",
    };
    memoryCache.set(cacheKey, {
      expiresAt: now + CACHE_TTL_MS,
      data: emptyLangs,
    });
    return emptyLangs;
  }

  const finalResult: GithubLanguagesResult = {
    status: "ok",
    username,
    fetchedAt,
    totalBytes,
    eligibleRepos: eligible.length,
    scannedRepos: maps.length,
    failedRepoRequests: failedCount,
    partialFailure: failedCount > 0,
    languages,
  };

  // Cache successful result (shorter TTL if partially failed so recovery happens sooner)
  memoryCache.set(cacheKey, {
    expiresAt: now + (failedCount > 0 ? 5 * 60 * 1000 : CACHE_TTL_MS),
    data: finalResult,
  });

  return finalResult;
}
