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
  party?: {
    size?: [number, number];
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
        badge?: string;
        identity_guild_id?: string;
      } | null;
      primary_guild?: {
        tag?: string;
        badge?: string;
        identity_guild_id?: string;
      } | null;
    };
    discord_status: "online" | "idle" | "dnd" | "offline";
    active_on_discord_desktop?: boolean;
    active_on_discord_mobile?: boolean;
    active_on_discord_web?: boolean;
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
      badge?: string;
      identity_guild_id?: string;
    } | null;
    primary_guild?: {
      tag?: string;
      badge?: string;
      identity_guild_id?: string;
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
    id?: string;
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
      month: "short",
      day: "numeric",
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

function resolveConnectionUrl(type: string, name: string, id?: string): string | null {
  const t = type.toLowerCase();
  if (t === "github") return `https://github.com/${encodeURIComponent(name)}`;
  if (t === "instagram") return `https://instagram.com/${encodeURIComponent(name)}`;
  if (t === "tiktok") return `https://tiktok.com/@${encodeURIComponent(name)}`;
  if (t === "twitter" || t === "x") return `https://x.com/${encodeURIComponent(name)}`;
  if (t === "twitch") return `https://twitch.tv/${encodeURIComponent(name)}`;
  if (t === "reddit") return `https://reddit.com/u/${encodeURIComponent(name)}`;
  if (t === "spotify" && id) return `https://open.spotify.com/user/${encodeURIComponent(id)}`;
  if (t === "youtube" && id) return `https://youtube.com/channel/${encodeURIComponent(id)}`;
  if (t === "steam" && id) return `https://steamcommunity.com/profiles/${encodeURIComponent(id)}`;
  if (t === "domain") return name.startsWith("http") ? name : `https://${name}`;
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

  // Clan / Server Tag
  const rawClan =
    u?.primary_guild || u?.clan || dcdnUser?.primary_guild || dcdnUser?.clan || null;
  const clanTag = rawClan?.tag || null;
  const clanBadgeUrl =
    rawClan?.identity_guild_id && rawClan?.badge
      ? `https://cdn.discordapp.com/clan-badges/${rawClan.identity_guild_id}/${rawClan.badge}.png?size=32`
      : null;

  // Bio, Pronouns, Exact Member Since from Snowflake
  const bio =
    dcdnJson?.user_profile?.bio?.trim() || dcdnUser?.bio?.trim() || null;
  const pronouns = dcdnJson?.user_profile?.pronouns?.trim() || null;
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

  // Connected accounts with resolved links
  const connectedAccounts = Array.isArray(dcdnJson?.connected_accounts)
    ? dcdnJson.connected_accounts.slice(0, 8).map((acc) => ({
        type: acc.type,
        name: acc.name,
        verified: Boolean(acc.verified),
        url: resolveConnectionUrl(acc.type, acc.name, acc.id),
      }))
    : [];

  // Live Lanyard Presence
  const rawActivities = lanyardData?.activities || [];
  const customAct = rawActivities.find((a) => a.type === 4);
  const customStatusObj = customAct
    ? {
        text: customAct.state || "",
        emojiText: customAct.emoji?.id ? null : customAct.emoji?.name || null,
        emojiUrl: customAct.emoji?.id
          ? `https://cdn.discordapp.com/emojis/${customAct.emoji.id}.${
              customAct.emoji.animated ? "gif" : "webp"
            }?size=48`
          : null,
      }
    : null;

  const activityTypeLabel = (type: number): string => {
    switch (type) {
      case 1:
        return "Streaming";
      case 2:
        return "Listening to";
      case 3:
        return "Watching";
      case 5:
        return "Competing in";
      default:
        return "Playing";
    }
  };

  const richActivities = rawActivities
    .filter(
      (a) => a.type !== 4 && a.id !== "spotify:1" && a.name !== "Spotify"
    )
    .slice(0, 3)
    .map((act) => ({
      id: act.id,
      label: activityTypeLabel(act.type),
      name: act.name,
      details: act.details || null,
      state: act.state || null,
      partySize:
        Array.isArray(act.party?.size) && act.party.size.length === 2
          ? `(${act.party.size[0]} of ${act.party.size[1]})`
          : null,
      startMs: act.timestamps?.start || null,
      endMs: act.timestamps?.end || null,
      largeImageUrl: resolveActivityImage(
        act.assets?.large_image,
        act.application_id
      ),
      largeText: act.assets?.large_text || null,
      smallImageUrl: resolveActivityImage(
        act.assets?.small_image,
        act.application_id
      ),
      smallText: act.assets?.small_text || null,
    }));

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
      activeDevices: {
        desktop: Boolean(lanyardData?.active_on_discord_desktop),
        mobile: Boolean(lanyardData?.active_on_discord_mobile),
        web: Boolean(lanyardData?.active_on_discord_web),
      },
      user: {
        id,
        username,
        displayName,
        avatarUrl,
        avatarDecorationUrl,
        bannerUrl,
        bannerColor,
        themeColors:
          themeColors && themeColors.length === 2 ? themeColors : null,
        bio,
        pronouns,
        clanTag,
        clanBadgeUrl,
        memberSince,
        badges: badgeList,
        connectedAccounts,
      },
      status: lanyardData?.discord_status || "offline",
      customStatus: customStatusObj,
      spotify,
      activities: richActivities,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
      },
    }
  );
}
