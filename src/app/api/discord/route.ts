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

function decodeBadges(flags: number): string[] {
  const badges: string[] = [];
  if (flags & (1 << 22)) badges.push("Active Developer");
  if (flags & (1 << 6)) badges.push("HypeSquad Bravery");
  if (flags & (1 << 7)) badges.push("HypeSquad Brilliance");
  if (flags & (1 << 8)) badges.push("HypeSquad Balance");
  if (flags & (1 << 9)) badges.push("Early Supporter");
  if (flags & (1 << 17)) badges.push("Verified Bot Dev");
  return badges;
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

  try {
    const res = await fetch(`https://api.lanyard.rest/v1/users/${userId}`, {
      next: { revalidate: 20 },
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          connected: false,
          error:
            "User belum terdeteksi di Lanyard. Pastikan sudah join server discord.gg/lanyard.",
        },
        { status: res.status === 404 ? 404 : 502 }
      );
    }

    const json = (await res.json()) as LanyardResponse;
    if (!json.success || !json.data) {
      return NextResponse.json(
        { connected: false, error: "Data Lanyard tidak tersedia." },
        { status: 404 }
      );
    }

    const { discord_user: u, discord_status, activities = [], listening_to_spotify, spotify } =
      json.data;

    let avatarUrl: string | null = null;
    if (u.avatar) {
      const ext = u.avatar.startsWith("a_") ? "gif" : "png";
      avatarUrl = `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext}?size=256`;
    }

    const decorationAsset = u.avatar_decoration_data?.asset;
    const avatarDecorationUrl = decorationAsset
      ? `https://cdn.discordapp.com/avatar-decoration-presets/${decorationAsset}.png?size=160`
      : null;

    const customAct = activities.find((a) => a.type === 4);
    const customStatus = customAct
      ? [customAct.emoji?.id ? "" : customAct.emoji?.name || "", customAct.state || ""]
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

    return NextResponse.json(
      {
        connected: true,
        user: {
          id: u.id,
          username: u.username,
          displayName: u.global_name || u.display_name || u.username,
          avatarUrl,
          avatarDecorationUrl,
          clanTag: u.clan?.tag || null,
          badges: decodeBadges(u.public_flags || 0),
        },
        status: discord_status || "offline",
        customStatus,
        spotify:
          listening_to_spotify && spotify
            ? {
                trackId: spotify.track_id,
                song: spotify.song,
                artist: spotify.artist,
                album: spotify.album,
                albumArtUrl: spotify.album_art_url,
                startMs: spotify.timestamps?.start || null,
                endMs: spotify.timestamps?.end || null,
              }
            : null,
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
  } catch {
    return NextResponse.json(
      { connected: false, error: "Gagal menghubungi Discord Lanyard API." },
      { status: 502 }
    );
  }
}
