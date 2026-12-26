import { NextResponse } from "next/server";

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  HTML: "#e34c26",
  CSS: "#663399",
  SCSS: "#c6538c",
  Java: "#b07219",
  Kotlin: "#A97BFF",
  Dart: "#00B4AB",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Go: "#00ADD8",
  Rust: "#dea584",
  PHP: "#4F5D95",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Shell: "#89e051",
  Lua: "#000080",
  Swift: "#F05138",
  Ruby: "#701516",
};

interface RawGithubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  topics?: string[];
  pushed_at: string;
  updated_at: string;
}

interface RawGithubEvent {
  id: string;
  type: string;
  repo?: { name?: string };
  created_at: string;
  payload?: {
    commits?: Array<{ message?: string }>;
    action?: string;
    ref_type?: string;
  };
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawUser = (searchParams.get("username") || "nedainst").trim();
  const username = /^[a-zA-Z0-9-]{1,39}$/.test(rawUser) ? rawUser : "nedainst";

  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "webportofolio-github-showcase",
    ...(process.env.GITHUB_TOKEN
      ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
      : {}),
  };

  try {
    const [userRes, reposRes, eventsRes, contribRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`, {
        headers,
        next: { revalidate: 1800 },
      }),
      fetch(
        `https://api.github.com/users/${username}/repos?sort=pushed&per_page=40&type=owner`,
        {
          headers,
          next: { revalidate: 1800 },
        }
      ),
      fetch(
        `https://api.github.com/users/${username}/events/public?per_page=10`,
        {
          headers,
          next: { revalidate: 900 },
        }
      ).catch(() => null),
      fetch(
        `https://github-contributions-api.jogruber.de/v4/${username}?y=last`,
        {
          next: { revalidate: 3600 },
        }
      ).catch(() => null),
    ]);

    if (!userRes.ok) {
      return NextResponse.json(
        { error: `GitHub user "${username}" tidak ditemukan atau sedang rate-limit.` },
        { status: userRes.status === 404 ? 404 : 502 }
      );
    }

    const user = await userRes.json();
    const rawRepos: RawGithubRepo[] = reposRes.ok ? await reposRes.json() : [];
    const ownRepos = rawRepos.filter((r) => !r.archived);
    const nonForkRepos = ownRepos.filter((r) => !r.fork);
    const repoPool = nonForkRepos.length > 0 ? nonForkRepos : ownRepos;

    let totalStars = 0;
    let totalForks = 0;
    const langCounts = new Map<string, number>();

    for (const repo of ownRepos) {
      totalStars += repo.stargazers_count || 0;
      totalForks += repo.forks_count || 0;
      if (repo.language) {
        langCounts.set(repo.language, (langCounts.get(repo.language) || 0) + 1);
      }
    }

    const totalLangRepos = Array.from(langCounts.values()).reduce(
      (sum, n) => sum + n,
      0
    );
    const languages = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({
        name,
        count,
        percent:
          totalLangRepos > 0 ? Math.round((count / totalLangRepos) * 100) : 0,
        color: LANGUAGE_COLORS[name] || "#8b8b96",
      }));

    // Rank featured repos by stars first, then most recently pushed
    const featuredRepos = [...repoPool]
      .sort((a, b) => {
        if (b.stargazers_count !== a.stargazers_count) {
          return b.stargazers_count - a.stargazers_count;
        }
        return (
          new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime()
        );
      })
      .slice(0, 9)
      .map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        htmlUrl: r.html_url,
        homepage: r.homepage?.trim() || null,
        language: r.language,
        languageColor: r.language
          ? LANGUAGE_COLORS[r.language] || "#8b8b96"
          : null,
        stars: r.stargazers_count,
        forks: r.forks_count,
        topics: Array.isArray(r.topics) ? r.topics.slice(0, 3) : [],
        pushedAt: r.pushed_at,
      }));

    // Parse recent public activity
    const rawEvents: RawGithubEvent[] =
      eventsRes && eventsRes.ok ? await eventsRes.json() : [];
    const activity = rawEvents
      .filter((ev) =>
        ["PushEvent", "CreateEvent", "PullRequestEvent", "ReleaseEvent", "WatchEvent"].includes(
          ev.type
        )
      )
      .slice(0, 4)
      .map((ev) => {
        const repoName = ev.repo?.name || username;
        let summary = `Activity on ${repoName}`;
        if (ev.type === "PushEvent") {
          const n = ev.payload?.commits?.length || 1;
          const firstMsg = ev.payload?.commits?.[0]?.message?.split("\n")[0];
          summary = firstMsg
            ? `Pushed "${firstMsg.slice(0, 56)}"`
            : `Pushed ${n} commit${n > 1 ? "s" : ""}`;
        } else if (ev.type === "CreateEvent") {
          summary = `Created ${ev.payload?.ref_type || "repository"}`;
        } else if (ev.type === "PullRequestEvent") {
          summary = `${ev.payload?.action || "Updated"} pull request`;
        } else if (ev.type === "ReleaseEvent") {
          summary = "Published a release";
        } else if (ev.type === "WatchEvent") {
          summary = "Starred repository";
        }
        return {
          id: ev.id,
          type: ev.type,
          repo: repoName,
          summary,
          createdAt: ev.created_at,
        };
      });

    // Parse 365-day contribution heatmap
    let contributions: ContributionDay[] = [];
    let totalContributions = 0;
    let currentStreak = 0;
    let longestStreak = 0;

    if (contribRes && contribRes.ok) {
      const contribJson = (await contribRes.json()) as {
        total?: Record<string, number>;
        contributions?: ContributionDay[];
      };
      if (Array.isArray(contribJson.contributions)) {
        contributions = contribJson.contributions.slice(-364);
        totalContributions = contributions.reduce(
          (acc, d) => acc + (d.count || 0),
          0
        );

        let running = 0;
        for (const day of contributions) {
          if (day.count > 0) {
            running += 1;
            if (running > longestStreak) longestStreak = running;
          } else {
            running = 0;
          }
        }
        // Compute current streak from latest day (allow today = 0 if yesterday > 0)
        for (let i = contributions.length - 1; i >= 0; i--) {
          if (contributions[i].count > 0) {
            currentStreak += 1;
          } else if (i === contributions.length - 1) {
            continue;
          } else {
            break;
          }
        }
      }
    }

    return NextResponse.json(
      {
        profile: {
          login: user.login,
          name: user.name || user.login,
          avatarUrl: user.avatar_url,
          bio: user.bio,
          location: user.location,
          company: user.company,
          blog: user.blog,
          htmlUrl: user.html_url,
          publicRepos: user.public_repos ?? ownRepos.length,
          followers: user.followers ?? 0,
          following: user.following ?? 0,
          createdAt: user.created_at,
        },
        stats: {
          totalStars,
          totalForks,
          totalContributions,
          currentStreak,
          longestStreak,
        },
        languages,
        repos: featuredRepos,
        contributions,
        activity,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat data GitHub saat ini." },
      { status: 500 }
    );
  }
}
