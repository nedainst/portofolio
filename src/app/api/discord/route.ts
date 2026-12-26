import { NextResponse } from "next/server";

interface LanyardActivity {
  id: string;
  name: string;
  type: number;
  state?: string;
  details?: string;
  application_id?: string;
  timestamps?: {
    start?: number;
    end?: number;
  };
  emoji?: {
    name?: string;
    id?: string;
    animated?: boolean;
  };
  assets?: {
    large_image?: string;
    large_text?: string;
    small_image?: string;
    small_text?: string;
  };
}

interface LanyardResponse {
  success: boolean;
  data?: {
    discord_user: {
      id: string;
      username: string;
      global_name?: string | null;
      display_name?: string | null;
      avatar?: string | null;
      avatar_decoration_data?: {
        asset?: string;
      } | null;
      public_flags?: number;
      clan?: {
        tag?: string;
      } | null;
    };
    discord_status: "online" | "idle" | "dnd" | "offline";
    activities?: LanyardActivity[];
    listening_to_spotify?: boolean;
    spotify?: {
      track_id: string;
      song: string;
      artist: string;
      album: string;
      album_art_url: string;
      timestamps: {
        start: number;
        end: number;
      };
    } | null;
  };
}

interface DcdnProfileResponse {
  user?: {
    id: string;
    username: string;
    global_name?: string | null;
    avatar?: string | null;
    avatar_decoration_data?: {
      asset?: string;
    } | null;
    banner?: string | null;
    banner_color?: string | null;
    accent_color?: number | null;
    bio?: string | null;
    clan?: {
      tag?: string;
    } | null;
  };
  user_profile?: {
    bio?: string | null;
    pronouns?: string | null;
    accent_color?: number | null;
    theme_colors?: [number, number] | null;
    banner?: string | null;
  };
  badges?: Array<{
    id: string;
    description: string;
    icon: string;
  }>;
  connected_accounts?: Array<{
    type: string;
    name: string;
    verified?: boolean;
  }>;
}

const DISCORD_EPOCH = BigInt(1420070400000);

function getMemberSinceFromSnowflake(userId: string): string | null {
  try {
    const ms = Number((BigInt(userId) >> BigInt(22)) + DISCORD_EPOCH);
    if (!Number.isFinite(ms) || ms <= 0) return null;
    return new Date(ms).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return null;
  }
}

function intToHexColor(color: number | null | undefined): string | null {
  if (typeof color !== "number" || !Number.isFinite(color)) return null;
  return `#${color.toString(16).padStart(6, "0")}`;
}

function resolveActivityImage(
  image: string | undefined,
  applicationId: string | undefined
): string | null {
  if (!image) return null;
  if (image.startsWith("mp:external/")) {
    const idx = image.indexOf("/https/");
    if (idx !== -1) {
      return `https://${image.slice(idx + 7)}`;
    }
    const httpIdx = image.indexOf("/http/");
    if (httpIdx !== -1) {
      return `http://${image.slice(httpIdx + 6)}`;
    }
    return null;
  }
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }
  if (applicationId) {
    return `https://cdn.discordapp.com/app-assets/${applicationId}/${image}.png`;
  }
  return null;
}

function decodeFlagBadges(
  flags: number
): Array<{ id: string; description: string; iconUrl: string }> {
  const map: Array<[number, string, string, string]> = [
    [1 << 22, "active_developer", "Active Developer", "6bdc42827a38498929a4920da12695d9"],
    [1 << 6, "hypesquad_house_1", "HypeSquad Bravery", "8a88d63823d8a71cd5e390baa45efa02"],
    [1 << 7, "hypesquad_house_2", "HypeSquad Brilliance", "011940fd013da3f7fb926e4a1cd2e618"],
    [1 << 8, "hypesquad_house_3", "HypeSquad Balance", "3aa41de486fa12454c3761e8e223442e"],
    [1 << 9, "early_supporter", "Early Supporter", "7060786766c9c840eb3019e725d2b358"],
    [1 << 17, "verified_developer", "Early Verified Bot Developer", "6df5892e0f35b051f8b61eace34f4967"],
  ];
  const out: Array<{ id: string; description: string; iconUrl: string }> = [];
  for (const [bit, id, description, hash] of map) {
    if (flags & bit) {
      out.push({
        id,
        description,
        iconUrl: `https://cdn.discordapp.com/badge-icons/${hash}.png`,
      });
    }
  }
  return out;
}

async function fetchJsonSafe<T>(url: string, revalidate: number): Promise<T | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate },
      headers: {
        "User-Agent": "webportofolio-discord-profile",
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = (searchParams.get("userId") || "").trim();

  if (!/^\d{17,20}$/.test(userId)) {
    return NextResponse.json(
      { error: "Discord User ID harus berupa angka 17-20 digit." },
      { status: 400 }
    );
  }

  const [lanyardJson, dcdnJson] = await Promise.all([
    fetchJsonSafe<LanyardResponse>(
      `https://api.lanyard.rest/v1/users/${userId}`,
      20
    ),
    fetchJsonSafe<DcdnProfileResponse>(
      `https://dcdn.dstn.to/profile/${userId}`,
      300
    ),
  ]);

  const lanyardData = lanyardJson?.success ? lanyardJson.data : null;
  const dcdnUser = dcdnJson?.user || null;

  if (!lanyardData && !dcdnUser) {
    return NextResponse.json(
      {
        connected: false,
        error:
          "Profil Discord belum terdeteksi. Pastikan sudah join server discord.gg/lanyard dan User ID benar.",
      },
      { status: 404 }
    );
  }

  const u = lanyardData?.discord_user;
  const id = u?.id || dcdnUser?.id || userId;
  const username = u?.username || dcdnUser?.username || "discord";
  const displayName =
    u?.global_name ||
    u?.display_name ||
    dcdnUser?.global_name ||
    username;

  // Avatar (supports animated .gif)
  const avatarHash = u?.avatar || dcdnUser?.avatar || null;
  const avatarUrl = avatarHash
    ? `https://cdn.discordapp.com/avatars/${id}/${avatarHash}.${
        avatarHash.startsWith("a_") ? "gif" : "png"
      }?size=256`
    : null;

  // Avatar decoration
  const decorationAsset =
    u?.avatar_decoration_data?.asset ||
    dcdnUser?.avatar_decoration_data?.asset ||
    null;
  const avatarDecorationUrl = decorationAsset
    ? `https://cdn.discordapp.com/avatar-decoration-presets/${decorationAsset}.png?size=160`
    : null;

  // Banner (supports animated .gif) + Banner / Accent Color
  const bannerHash =
    dcdnJson?.user_profile?.banner || dcdnUser?.banner || null;
  const bannerUrl = bannerHash
    ? `https://cdn.discordapp.com/banners/${id}/${bannerHash}.${
        bannerHash.startsWith("a_") ? "gif" : "png"
      }?size=600`
    : null;

  const bannerColor =
    dcdnUser?.banner_color ||
    intToHexColor(dcdnJson?.user_profile?.accent_color) ||
    intToHexColor(dcdnUser?.accent_color) ||
    null;

  const themeColors =
    Array.isArray(dcdnJson?.user_profile?.theme_colors) &&
    dcdnJson.user_profile.theme_colors.length === 2
      ? ([
          intToHexColor(dcdnJson.user_profile.theme_colors[0]),
          intToHexColor(dcdnJson.user_profile.theme_colors[1]),
        ].filter(Boolean) as string[])
      : null;

  // Bio, Pronouns, Clan Tag, Exact Member Since from Snowflake
  const bio =
    dcdnJson?.user_profile?.bio?.trim() || dcdnUser?.bio?.trim() || null;
  const pronouns = dcdnJson?.user_profile?.pronouns?.trim() || null;
  const clanTag = u?.clan?.tag || dcdnUser?.clan?.tag || null;
  const memberSince = getMemberSinceFromSnowflake(id);

  // Official Discord Badges
  const badgeList =
    Array.isArray(dcdnJson?.badges) && dcdnJson.badges.length > 0
      ? dcdnJson.badges.map((b) => ({
          id: b.id,
          description: b.description,
          iconUrl: `https://cdn.discordapp.com/badge-icons/${b.icon}.png`,
        }))
      : decodeFlagBadges(u?.public_flags || 0);

  // Connected accounts (GitHub, Spotify, Instagram, etc.)
  const connectedAccounts = Array.isArray(dcdnJson?.connected_accounts)
    ? dcdnJson.connected_accounts.slice(0, 6).map((acc) => ({
        type: acc.type,
        name: acc.name,
        verified: Boolean(acc.verified),
      }))
    : [];

  // Live Lanyard Presence (Status, Custom Status, Spotify, Rich Presence)
  const activities = lanyardData?.activities || [];
  const customAct = activities.find((a) => a.type === 4);
  const customStatus = customAct
    ? [
        customAct.emoji?.id ? "" : customAct.emoji?.name || "",
        customAct.state || "",
      ]
        .filter(Boolean)
        .join(" ")
        .trim()
    : null;

  const richAct = activities.find(
    (a) => a.type !== 4 && a.id !== "spotify:1" && a.name !== "Spotify"
  );

  const activityTypeLabel = (type: number): string => {
    switch (type) {
      case 1:
        return "STREAMING";
      case 2:
        return "LISTENING TO";
      case 3:
        return "WATCHING";
      case 5:
        return "COMPETING IN";
      default:
        return "PLAYING";
    }
  };

  const spotify =
    lanyardData?.listening_to_spotify && lanyardData.spotify
      ? {
          trackId: lanyardData.spotify.track_id,
          song: lanyardData.spotify.song,
          artist: lanyardData.spotify.artist,
          album: lanyardData.spotify.album,
          albumArtUrl: lanyardData.spotify.album_art_url,
          startMs: lanyardData.spotify.timestamps?.start || null,
          endMs: lanyardData.spotify.timestamps?.end || null,
        }
      : null;

  return NextResponse.json(
    {
      connected: true,
      hasLivePresence: Boolean(lanyardData),
      user: {
        id,
        username,
        displayName,
        avatarUrl,
        avatarDecorationUrl,
        bannerUrl,
        bannerColor,
        themeColors: themeColors && themeColors.length === 2 ? themeColors : null,
        bio,
        pronouns,
        clanTag,
        memberSince,
        badges: badgeList,
        connectedAccounts,
      },
      status: lanyardData?.discord_status || "offline",
      customStatus,
      spotify,
      activity: richAct
        ? {
            label: activityTypeLabel(richAct.type),
            name: richAct.name,
            details: richAct.details || null,
            state: richAct.state || null,
            startMs: richAct.timestamps?.start || null,
            imageUrl: resolveActivityImage(
              richAct.assets?.large_image,
              richAct.application_id
            ),
          }
        : null,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
      },
    }
  );
}
