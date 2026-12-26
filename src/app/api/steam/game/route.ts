import { NextResponse } from "next/server";
import { getPortfolioData } from "@/lib/portfolio";

interface SchemaAchievement {
  name: string;
  displayName?: string;
  description?: string;
  icon?: string;
  icongray?: string;
}

interface PlayerAchievement {
  apiname: string;
  achieved: number;
  unlocktime: number;
  name?: string;
  description?: string;
}

interface GlobalAchievement {
  name: string;
  percent: number | string;
}

interface OwnedGameRaw {
  appid: number;
  name?: string;
  playtime_forever?: number;
  playtime_2weeks?: number;
  rtime_last_played?: number;
  img_icon_url?: string;
}

interface StoreAppDetails {
  success: boolean;
  data?: {
    name?: string;
    short_description?: string;
    header_image?: string;
    developers?: string[];
    publishers?: string[];
    release_date?: { date?: string; coming_soon?: boolean };
    genres?: Array<{ id: string; description: string }>;
    metacritic?: { score: number; url?: string };
    screenshots?: Array<{
      id: number;
      path_thumbnail: string;
      path_full: string;
    }>;
  };
}

function parseSteamInput(raw: string): {
  steamId64: string | null;
  vanity: string | null;
} {
  const cleaned = raw.trim().replace(/\/+$/, "");
  if (!cleaned) return { steamId64: null, vanity: null };
  if (/^\d{17}$/.test(cleaned)) {
    return { steamId64: cleaned, vanity: null };
  }
  try {
    if (cleaned.includes("steamcommunity.com")) {
      const url = new URL(
        cleaned.startsWith("http") ? cleaned : `https://${cleaned}`
      );
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts[0] === "profiles" && parts[1] && /^\d{17}$/.test(parts[1])) {
        return { steamId64: parts[1], vanity: null };
      }
      if (parts[0] === "id" && parts[1]) {
        return { steamId64: null, vanity: parts[1] };
      }
    }
  } catch {
    // fall through
  }
  if (/^[a-zA-Z0-9_-]{2,64}$/.test(cleaned)) {
    return { steamId64: null, vanity: cleaned };
  }
  return { steamId64: null, vanity: null };
}

async function fetchJsonSafe<T>(
  url: string,
  revalidate: number
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawAppId = (searchParams.get("appid") || "").trim();
  const appid = Number(rawAppId);

  if (!Number.isInteger(appid) || appid <= 0) {
    return NextResponse.json(
      { error: "Steam App ID tidak valid." },
      { status: 400 }
    );
  }

  const apiKey = (process.env.STEAM_API_KEY || "").trim();
  let rawSteamId = (searchParams.get("steamId") || "").trim();

  if (!rawSteamId) {
    try {
      const portfolio = await getPortfolioData("PUBLISHED");
      rawSteamId = (
        portfolio.siteSettings.sectionCopyConfig.steam?.steamId || ""
      ).trim();
    } catch {
      rawSteamId = "";
    }
  }

  // Resolve SteamID64 if apiKey + steamId available
  let steamId64: string | null = null;
  if (apiKey && rawSteamId) {
    const parsed = parseSteamInput(rawSteamId);
    steamId64 = parsed.steamId64;
    if (!steamId64 && parsed.vanity) {
      const resolved = await fetchJsonSafe<{
        response?: { success?: number; steamid?: string };
      }>(
        `https://api.steampowered.com/ISteamUser/ResolveVanityURL/v1/?key=${encodeURIComponent(
          apiKey
        )}&vanityurl=${encodeURIComponent(parsed.vanity)}`,
        3600
      );
      if (resolved?.response?.success === 1 && resolved.response.steamid) {
        steamId64 = resolved.response.steamid;
      }
    }
  }

  // Fetch Store details, Global Percentages, Game Schema, Player Achievements, and Owned Playtime in parallel
  const [storeRes, globalRes, schemaRes, playerAchRes, ownedRes] =
    await Promise.all([
      fetchJsonSafe<Record<string, StoreAppDetails>>(
        `https://store.steampowered.com/api/appdetails?appids=${appid}&l=english`,
        3600
      ),
      fetchJsonSafe<{
        achievementpercentages?: { achievements?: GlobalAchievement[] };
      }>(
        `https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/?gameid=${appid}`,
        3600
      ),
      apiKey
        ? fetchJsonSafe<{
            game?: {
              gameName?: string;
              availableGameStats?: { achievements?: SchemaAchievement[] };
            };
          }>(
            `https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?key=${encodeURIComponent(
              apiKey
            )}&appid=${appid}&l=english`,
            3600
          )
        : Promise.resolve(null),
      apiKey && steamId64
        ? fetchJsonSafe<{
            playerstats?: {
              success?: boolean;
              gameName?: string;
              achievements?: PlayerAchievement[];
            };
          }>(
            `https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v1/?appid=${appid}&key=${encodeURIComponent(
              apiKey
            )}&steamid=${steamId64}&l=english`,
            180
          )
        : Promise.resolve(null),
      apiKey && steamId64
        ? fetchJsonSafe<{ response?: { games?: OwnedGameRaw[] } }>(
            `https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key=${encodeURIComponent(
              apiKey
            )}&steamid=${steamId64}&include_appinfo=1&include_played_free_games=1`,
            300
          )
        : Promise.resolve(null),
    ]);

  const storeEntry = storeRes?.[String(appid)];
  const storeData = storeEntry?.success ? storeEntry.data : null;

  const ownedGame =
    ownedRes?.response?.games?.find((g) => g.appid === appid) || null;

  const gameName =
    storeData?.name ||
    ownedGame?.name ||
    playerAchRes?.playerstats?.gameName ||
    schemaRes?.game?.gameName ||
    `Steam App #${appid}`;

  // Build maps for schema & global rarity
  const schemaList = schemaRes?.game?.availableGameStats?.achievements ?? [];
  const schemaMap = new Map<string, SchemaAchievement>();
  for (const s of schemaList) {
    schemaMap.set(s.name, s);
  }

  const globalList = globalRes?.achievementpercentages?.achievements ?? [];
  const globalMap = new Map<string, number>();
  for (const g of globalList) {
    const pct = Number(g.percent);
    if (Number.isFinite(pct)) {
      globalMap.set(g.name, Number(pct.toFixed(1)));
    }
  }

  const playerAchList = playerAchRes?.playerstats?.achievements ?? [];
  const playerMap = new Map<string, PlayerAchievement>();
  for (const p of playerAchList) {
    playerMap.set(p.apiname, p);
  }

  // Merge achievements (prefer schema keys so all icons/titles exist, fallback to player list)
  const allKeys =
    schemaList.length > 0
      ? schemaList.map((s) => s.name)
      : playerAchList.map((p) => p.apiname);

  const achievements = allKeys.map((apiName) => {
    const schema = schemaMap.get(apiName);
    const player = playerMap.get(apiName);
    const globalPercent = globalMap.get(apiName) ?? null;
    const achieved = Boolean(player?.achieved === 1);
    const unlockTime =
      achieved && player?.unlocktime && player.unlocktime > 0
        ? player.unlocktime * 1000
        : null;

    return {
      id: apiName,
      name: schema?.displayName || player?.name || apiName,
      description:
        schema?.description ||
        player?.description ||
        (achieved ? "Unlocked achievement." : "Hidden or locked achievement."),
      icon: schema?.icon || null,
      iconGray: schema?.icongray || schema?.icon || null,
      achieved,
      unlockTime,
      globalPercent,
      isRare: globalPercent !== null && globalPercent < 10,
    };
  });

  // Sort: Unlocked (newest first) -> Locked (most common first)
  achievements.sort((a, b) => {
    if (a.achieved !== b.achieved) return a.achieved ? -1 : 1;
    if (a.achieved && b.achieved) {
      return (b.unlockTime || 0) - (a.unlockTime || 0);
    }
    return (b.globalPercent ?? -1) - (a.globalPercent ?? -1);
  });

  const unlockedCount = achievements.filter((a) => a.achieved).length;
  const totalCount = achievements.length;
  const completionPercent =
    totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;
  const rareUnlockedCount = achievements.filter(
    (a) => a.achieved && a.isRare
  ).length;

  const screenshots = (storeData?.screenshots ?? []).slice(0, 8).map((s) => ({
    id: String(s.id),
    thumbnail: s.path_thumbnail,
    full: s.path_full,
  }));

  return NextResponse.json(
    {
      appid,
      name: gameName,
      shortDescription: storeData?.short_description || null,
      developers: storeData?.developers ?? [],
      publishers: storeData?.publishers ?? [],
      releaseDate: storeData?.release_date?.date || null,
      genres: (storeData?.genres ?? []).map((g) => g.description),
      metacritic: storeData?.metacritic?.score ?? null,
      storeUrl: `https://store.steampowered.com/app/${appid}`,
      heroUrl: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/library_hero.jpg`,
      headerUrl:
        storeData?.header_image ||
        `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`,
      playtime: {
        hoursForever: Number(
          (((ownedGame?.playtime_forever || 0) / 60)).toFixed(1)
        ),
        hours2Weeks: Number(
          (((ownedGame?.playtime_2weeks || 0) / 60)).toFixed(1)
        ),
        lastPlayedMs:
          ownedGame?.rtime_last_played && ownedGame.rtime_last_played > 0
            ? ownedGame.rtime_last_played * 1000
            : null,
      },
      progress: {
        unlockedCount,
        totalCount,
        completionPercent,
        rareUnlockedCount,
        isPerfect: totalCount > 0 && unlockedCount === totalCount,
      },
      achievements,
      screenshots,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=180, stale-while-revalidate=600",
      },
    }
  );
}
