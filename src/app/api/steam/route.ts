import { NextResponse } from "next/server";

interface SteamPlayer {
  steamid: string;
  personaname: string;
  profileurl: string;
  avatarfull: string;
  personastate: number;
  timecreated?: number;
  loccountrycode?: string;
  gameextrainfo?: string;
  gameid?: string;
}

interface SteamGameRaw {
  appid: number;
  name: string;
  playtime_forever?: number;
  playtime_2weeks?: number;
  img_icon_url?: string;
}

function parseSteamInput(raw: string): { steamId64: string | null; vanity: string | null } {
  const cleaned = raw.trim().replace(/\/+$/, "");
  if (!cleaned) return { steamId64: null, vanity: null };

  // Direct 17-digit SteamID64
  if (/^\d{17}$/.test(cleaned)) {
    return { steamId64: cleaned, vanity: null };
  }

  // Full Steam URL: /profiles/<steamid64> or /id/<vanity>
  try {
    if (cleaned.includes("steamcommunity.com")) {
      const url = new URL(cleaned.startsWith("http") ? cleaned : `https://${cleaned}`);
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts[0] === "profiles" && parts[1] && /^\d{17}$/.test(parts[1])) {
        return { steamId64: parts[1], vanity: null };
      }
      if (parts[0] === "id" && parts[1]) {
        return { steamId64: null, vanity: parts[1] };
      }
    }
  } catch {
    // Fall through to vanity string
  }

  // Plain custom vanity username
  if (/^[a-zA-Z0-9_-]{2,64}$/.test(cleaned)) {
    return { steamId64: null, vanity: cleaned };
  }

  return { steamId64: null, vanity: null };
}

function mapPersonaState(
  state: number,
  gameName?: string
): { code: "ingame" | "online" | "away" | "offline"; label: string } {
  if (gameName) return { code: "ingame", label: `In-Game: ${gameName}` };
  switch (state) {
    case 1:
    case 5:
    case 6:
      return { code: "online", label: "Online" };
    case 2:
      return { code: "away", label: "Busy" };
    case 3:
      return { code: "away", label: "Away" };
    case 4:
      return { code: "away", label: "Snooze" };
    default:
      return { code: "offline", label: "Offline" };
  }
}

async function fetchSteamJson<T>(url: string, revalidate: number): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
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

function buildHeaderUrl(appid: number): string {
  return `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`;
}

function buildCommunityAssetUrl(path?: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const clean = path.replace(/^\/+/, "");
  return `https://cdn.fastly.steamstatic.com/steamcommunity/public/images/${clean}`;
}

function buildIconUrl(appid: number, hash?: string): string | null {
  if (!hash) return null;
  return `https://media.steampowered.com/steamcommunity/public/images/apps/${appid}/${hash}.jpg`;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawInput = (searchParams.get("steamId") || "").trim();
  const apiKey = (process.env.STEAM_API_KEY || "").trim();

  if (!rawInput) {
    return NextResponse.json(
      {
        configured: false,
        error: "Steam ID atau Custom URL belum diisi di /studio.",
      },
      { status: 400 }
    );
  }

  if (!apiKey) {
    return NextResponse.json(
      {
        configured: false,
        needsApiKey: true,
        error:
          "STEAM_API_KEY belum dipasang di Environment Variables Vercel / .env.",
      },
      { status: 503 }
    );
  }

  const parsed = parseSteamInput(rawInput);
  let steamId64 = parsed.steamId64;

  // Resolve vanity URL -> SteamID64 if needed
  if (!steamId64 && parsed.vanity) {
    const resolved = await fetchSteamJson<{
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

  if (!steamId64) {
    return NextResponse.json(
      {
        configured: true,
        error: `Steam ID / Custom URL "${rawInput}" tidak ditemukan.`,
      },
      { status: 404 }
    );
  }

  // Fetch Summary, Level, Badges, Profile Background, Avatar Frame, Recently Played, and Owned Games in parallel
  const [summaryRes, levelRes, badgesRes, bgRes, frameRes, recentRes, ownedRes] =
    await Promise.all([
      fetchSteamJson<{ response?: { players?: SteamPlayer[] } }>(
        `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${encodeURIComponent(
          apiKey
        )}&steamids=${steamId64}`,
        60
      ),
      fetchSteamJson<{ response?: { player_level?: number } }>(
        `https://api.steampowered.com/IPlayerService/GetSteamLevel/v1/?key=${encodeURIComponent(
          apiKey
        )}&steamid=${steamId64}`,
        1800
      ),
      fetchSteamJson<{
        response?: {
          player_xp?: number;
          player_level?: number;
          badges?: Array<{ badgeid: number }>;
        };
      }>(
        `https://api.steampowered.com/IPlayerService/GetBadges/v1/?key=${encodeURIComponent(
          apiKey
        )}&steamid=${steamId64}`,
        1800
      ),
      fetchSteamJson<{
        response?: {
          profile_background?: {
            image_large?: string;
            movie_webm?: string;
            movie_mp4?: string;
            name?: string;
          };
        };
      }>(
        `https://api.steampowered.com/IPlayerService/GetProfileBackground/v1/?key=${encodeURIComponent(
          apiKey
        )}&steamid=${steamId64}`,
        1800
      ),
      fetchSteamJson<{
        response?: {
          avatar_frame?: {
            image_small?: string;
            image_large?: string;
          };
        };
      }>(
        `https://api.steampowered.com/IPlayerService/GetAvatarFrame/v1/?key=${encodeURIComponent(
          apiKey
        )}&steamid=${steamId64}`,
        1800
      ),
      fetchSteamJson<{ response?: { total_count?: number; games?: SteamGameRaw[] } }>(
        `https://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v1/?key=${encodeURIComponent(
          apiKey
        )}&steamid=${steamId64}&count=4`,
        180
      ),
      fetchSteamJson<{ response?: { game_count?: number; games?: SteamGameRaw[] } }>(
        `https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key=${encodeURIComponent(
          apiKey
        )}&steamid=${steamId64}&include_appinfo=1&include_played_free_games=1`,
        600
      ),
    ]);

  const player = summaryRes?.response?.players?.[0];
  if (!player) {
    return NextResponse.json(
      {
        configured: true,
        error: "Profil Steam tidak dapat dimuat. Pastikan profil diset Public.",
      },
      { status: 404 }
    );
  }

  const level =
    levelRes?.response?.player_level ?? badgesRes?.response?.player_level ?? null;
  const xp = badgesRes?.response?.player_xp ?? null;
  const badgeCount = Array.isArray(badgesRes?.response?.badges)
    ? badgesRes.response.badges.length
    : null;
  const recentRaw = recentRes?.response?.games ?? [];
  const ownedRaw = ownedRes?.response?.games ?? [];
  const totalGames = ownedRes?.response?.game_count ?? ownedRaw.length;

  const totalMinutesAllTime = ownedRaw.reduce(
    (sum, g) => sum + (g.playtime_forever || 0),
    0
  );
  const totalMinutesTwoWeeks = recentRaw.reduce(
    (sum, g) => sum + (g.playtime_2weeks || 0),
    0
  );

  const recentGames = recentRaw.map((g) => ({
    appid: g.appid,
    name: g.name,
    headerUrl: buildHeaderUrl(g.appid),
    iconUrl: buildIconUrl(g.appid, g.img_icon_url),
    storeUrl: `https://store.steampowered.com/app/${g.appid}`,
    hours2Weeks: Number(((g.playtime_2weeks || 0) / 60).toFixed(1)),
    hoursForever: Number(((g.playtime_forever || 0) / 60).toFixed(1)),
  }));

  const libraryGames = [...ownedRaw]
    .sort((a, b) => {
      const diff = (b.playtime_forever || 0) - (a.playtime_forever || 0);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name);
    })
    .map((g) => ({
      appid: g.appid,
      name: g.name,
      headerUrl: buildHeaderUrl(g.appid),
      iconUrl: buildIconUrl(g.appid, g.img_icon_url),
      storeUrl: `https://store.steampowered.com/app/${g.appid}`,
      hoursForever: Number(((g.playtime_forever || 0) / 60).toFixed(1)),
    }));

  const status = mapPersonaState(player.personastate, player.gameextrainfo);
  const rawBg = bgRes?.response?.profile_background;
  const profileBackground =
    rawBg && (rawBg.image_large || rawBg.movie_webm || rawBg.movie_mp4)
      ? {
          imageUrl: buildCommunityAssetUrl(rawBg.image_large),
          movieWebm: buildCommunityAssetUrl(rawBg.movie_webm),
          movieMp4: buildCommunityAssetUrl(rawBg.movie_mp4),
          name: rawBg.name || null,
        }
      : null;

  const avatarFrameUrl = buildCommunityAssetUrl(
    frameRes?.response?.avatar_frame?.image_small ||
      frameRes?.response?.avatar_frame?.image_large
  );

  return NextResponse.json(
    {
      configured: true,
      profile: {
        steamId: player.steamid,
        name: player.personaname,
        avatarUrl: player.avatarfull,
        avatarFrameUrl,
        profileBackground,
        profileUrl: player.profileurl,
        country: player.loccountrycode || null,
        memberSince: player.timecreated
          ? new Date(player.timecreated * 1000).getFullYear()
          : null,
        status: status.code,
        statusLabel: status.label,
        currentGame: player.gameextrainfo
          ? {
              name: player.gameextrainfo,
              appid: player.gameid ? Number(player.gameid) : null,
              headerUrl: player.gameid
                ? buildHeaderUrl(Number(player.gameid))
                : null,
            }
          : null,
      },
      stats: {
        level,
        xp,
        badgeCount,
        totalGames,
        totalHours: Math.round(totalMinutesAllTime / 60),
        recentHours: Number((totalMinutesTwoWeeks / 60).toFixed(1)),
      },
      recentGames,
      libraryGames,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
      },
    }
  );
}
