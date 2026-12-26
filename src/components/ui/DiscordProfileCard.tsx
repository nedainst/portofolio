"use client";

import React, { useEffect, useState } from "react";
import {
  BadgeCheck,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Music2,
  Sparkles,
} from "lucide-react";
import { SocialPlatformIcon } from "./SocialBrandBadge";
import { cn } from "@/lib/utils";

export interface DiscordProfileProps {
  discordUserId?: string;
  displayName: string;
  username: string;
  pronouns?: string;
  status?: "online" | "idle" | "dnd" | "offline";
  customStatus?: string;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  bio?: string;
  memberSince?: string;
  activityLabel?: string;
  activityName?: string;
  activityDetail?: string;
  activityState?: string;
  roles?: string[];
  discordUrl?: string;
}

interface LiveDiscordPayload {
  connected: boolean;
  hasLivePresence?: boolean;
  user?: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
    avatarDecorationUrl: string | null;
    bannerUrl: string | null;
    bannerColor: string | null;
    themeColors: [string, string] | null;
    bio: string | null;
    pronouns: string | null;
    clanTag: string | null;
    memberSince: string | null;
    badges: Array<{
      id: string;
      description: string;
      iconUrl: string;
    }>;
    connectedAccounts: Array<{
      type: string;
      name: string;
      verified: boolean;
    }>;
  };
  status?: "online" | "idle" | "dnd" | "offline";
  customStatus?: string | null;
  spotify?: {
    trackId: string;
    song: string;
    artist: string;
    album: string;
    albumArtUrl: string;
    startMs: number | null;
    endMs: number | null;
  } | null;
  activity?: {
    label: string;
    name: string;
    details: string | null;
    state: string | null;
    startMs: number | null;
    imageUrl: string | null;
  } | null;
}

const ROLE_DOT_COLORS = [
  "#e85d32",
  "#5865f2",
  "#23a55a",
  "#f0b232",
  "#eb459e",
  "#00a8fc",
];

function formatElapsed(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function DiscordProfileCard({
  discordUserId,
  displayName,
  username,
  pronouns = "FILKOM UB",
  status = "online",
  customStatus = "Ngoding & ngedit film...",
  avatarUrl,
  bannerUrl,
  bio,
  memberSince = "2022",
  activityLabel = "PLAYING",
  activityName = "Visual Studio Code",
  activityDetail = "Editing webportofolio",
  activityState = "Next.js · TypeScript",
  roles = [],
  discordUrl,
}: DiscordProfileProps) {
  const cleanUserId = (discordUserId || "").trim();
  const isValidId = /^\d{17,20}$/.test(cleanUserId);

  const [live, setLive] = useState<LiveDiscordPayload | null>(null);
  const [copied, setCopied] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [fallbackElapsed, setFallbackElapsed] = useState(2542);

  // Poll full Discord profile + live presence via /api/discord
  useEffect(() => {
    if (!isValidId) {
      setLive(null);
      return;
    }

    let active = true;
    const fetchLive = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetch(`/api/discord?userId=${encodeURIComponent(cleanUserId)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((payload: LiveDiscordPayload | null) => {
          if (active && payload?.connected) {
            setLive(payload);
          }
        })
        .catch(() => {
          // Keep fallback silently
        });
    };

    fetchLive();
    const interval = window.setInterval(fetchLive, 30000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [cleanUserId, isValidId]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
      setFallbackElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const isLiveConnected = Boolean(live?.connected && live.user);
  const liveUser = live?.user;

  const resolvedDisplayName = isLiveConnected
    ? liveUser!.displayName
    : displayName;
  const resolvedHandle = (
    isLiveConnected ? liveUser!.username : username
  ).replace(/^@+/, "");
  const resolvedStatus = isLiveConnected
    ? live!.status || "offline"
    : status;
  const resolvedAvatar = isLiveConnected
    ? liveUser!.avatarUrl || avatarUrl
    : avatarUrl;
  const resolvedDecoration = isLiveConnected
    ? liveUser!.avatarDecorationUrl
    : null;

  // Banner priority: real Discord banner image -> real Discord bannerColor -> manual Studio bannerUrl
  const resolvedBannerImage = isLiveConnected
    ? liveUser!.bannerUrl || (liveUser!.bannerColor ? null : bannerUrl)
    : bannerUrl;
  const resolvedBannerColor = isLiveConnected ? liveUser!.bannerColor : null;
  const resolvedThemeColors = isLiveConnected ? liveUser!.themeColors : null;

  const resolvedBio = isLiveConnected ? liveUser!.bio || bio : bio;
  const resolvedPronouns = isLiveConnected
    ? liveUser!.pronouns || liveUser!.clanTag || ""
    : pronouns;
  const resolvedClanTag = isLiveConnected ? liveUser!.clanTag : null;
  const resolvedMemberSince = isLiveConnected
    ? liveUser!.memberSince || memberSince
    : memberSince;
  const resolvedCustomStatus = isLiveConnected
    ? live!.customStatus || ""
    : customStatus;
  const resolvedBadges = isLiveConnected ? liveUser!.badges || [] : [];
  const resolvedConnections = isLiveConnected
    ? liveUser!.connectedAccounts || []
    : [];

  const resolvedDiscordUrl =
    discordUrl ||
    (isValidId ? `https://discord.com/users/${cleanUserId}` : undefined);

  const liveSpotify = isLiveConnected ? live!.spotify : null;
  const liveActivity = isLiveConnected ? live!.activity : null;

  const handleCopyUsername = async () => {
    try {
      await navigator.clipboard.writeText(resolvedHandle);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const statusMeta = {
    online: { color: "bg-[#23a55a]", label: "Online" },
    idle: { color: "bg-[#f0b232]", label: "Idle" },
    dnd: { color: "bg-[#f23f43]", label: "Do Not Disturb" },
    offline: { color: "bg-[#80848e]", label: "Offline" },
  }[resolvedStatus];

  const effectiveRoles =
    roles.length > 0 ? roles : ["Developer", "Filmmaker", "Student"];

  const spotifyProgress =
    liveSpotify?.startMs && liveSpotify?.endMs
      ? Math.max(
          0,
          Math.min(
            100,
            ((nowMs - liveSpotify.startMs) /
              Math.max(1, liveSpotify.endMs - liveSpotify.startMs)) *
              100
          )
        )
      : 0;

  return (
    <div
      style={
        resolvedThemeColors
          ? {
              background: `linear-gradient(180deg, ${resolvedThemeColors[0]} 0%, ${resolvedThemeColors[1]} 100%)`,
              padding: "3px",
            }
          : undefined
      }
      className="w-full max-w-[348px] mx-auto rounded-[14px] shadow-[0_18px_40px_-24px_rgba(0,0,0,0.65)] select-none"
    >
      <div
        className={cn(
          "w-full rounded-[11px] overflow-hidden bg-paper dark:bg-[#111214] text-ink",
          !resolvedThemeColors && "border border-ink/15"
        )}
      >
        {/* Top Banner */}
        <div
          className="relative h-[108px] w-full overflow-hidden"
          style={{
            backgroundColor: resolvedBannerColor || "#1e1f26",
          }}
        >
          {resolvedBannerImage ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={resolvedBannerImage}
              alt="Discord banner"
              className="w-full h-full object-cover"
            />
          ) : !resolvedBannerColor ? (
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(135deg, #1c1b20 0%, #2b1d19 52%, #18171c 100%)",
              }}
            />
          ) : null}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15"
          />

          {/* Top-Right Discord Profile Link */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            {resolvedDiscordUrl ? (
              <a
                href={resolvedDiscordUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Open Discord profile"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 hover:bg-[#5865F2] text-white font-mono text-[10px] tracking-wider transition-colors"
              >
                <SocialPlatformIcon presetKey="discord" className="w-3 h-3" />
                <span>{isLiveConnected ? "Live Discord" : "Discord"}</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 text-white/90 font-mono text-[10px] tracking-wider">
                <SocialPlatformIcon presetKey="discord" className="w-3 h-3" />
                <span>Discord</span>
              </span>
            )}
          </div>
        </div>

        {/* Avatar + Status + Badges + Body */}
        <div className="px-4 pb-4">
          <div className="relative flex items-end justify-between -mt-[44px] mb-3">
            {/* Avatar + Optional Decoration + Status Dot */}
            <div className="relative shrink-0">
              <div className="relative w-[84px] h-[84px] rounded-full border-[5px] border-paper dark:border-[#111214] bg-canvas overflow-hidden">
                {resolvedAvatar ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={resolvedAvatar}
                    alt={resolvedDisplayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#5865F2] text-white font-bold text-2xl">
                    {resolvedDisplayName.slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>

              {resolvedDecoration && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={resolvedDecoration}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1.5 w-[96px] h-[96px] object-contain"
                />
              )}

              <span
                title={statusMeta.label}
                aria-label={statusMeta.label}
                className={cn(
                  "absolute bottom-1 right-1 w-5 h-5 rounded-full border-[4px] border-paper dark:border-[#111214]",
                  statusMeta.color
                )}
              />
            </div>

            {/* Real Discord Badges Pill (or fallback badges if not live connected) */}
            {isLiveConnected ? (
              resolvedBadges.length > 0 ? (
                <div className="flex items-center gap-1 px-2 py-1 rounded-[6px] border border-ink/10 bg-canvas/90 dark:bg-[#1a1b1f] mb-1">
                  {resolvedBadges.map((b) => (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      key={b.id}
                      src={b.iconUrl}
                      alt={b.description}
                      title={b.description}
                      className="w-[18px] h-[18px] object-contain"
                    />
                  ))}
                </div>
              ) : null
            ) : (
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-[6px] border border-ink/10 bg-canvas/90 dark:bg-[#1a1b1f] mb-1">
                <span
                  title="Active Developer"
                  className="w-4 h-4 rounded-[3px] bg-[#23a55a]/15 text-[#23a55a] inline-flex items-center justify-center"
                >
                  <Code2 className="w-3 h-3" />
                </span>
                <span
                  title="Creative Builder"
                  className="w-4 h-4 rounded-[3px] bg-accent/15 text-accent inline-flex items-center justify-center"
                >
                  <Sparkles className="w-3 h-3" />
                </span>
                <span
                  title="Discord Member"
                  className="w-4 h-4 rounded-[3px] bg-[#5865F2]/15 text-[#5865F2] inline-flex items-center justify-center"
                >
                  <SocialPlatformIcon presetKey="discord" className="w-3 h-3" />
                </span>
              </div>
            )}
          </div>

          {/* Custom Status Thought Bubble */}
          {resolvedCustomStatus && (
            <div className="mb-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-[10px] border border-ink/10 bg-canvas/90 dark:bg-[#1a1b1f] text-xs text-ink/90 max-w-full">
              <span
                aria-hidden="true"
                className={cn(
                  "w-1.5 h-1.5 rounded-full shrink-0",
                  statusMeta.color
                )}
              />
              <span className="truncate">{resolvedCustomStatus}</span>
            </div>
          )}

          {/* Inner Discord Popout Body */}
          <div className="rounded-[8px] border border-ink/10 bg-canvas/75 dark:bg-[#18191d] p-3.5 space-y-3.5">
            {/* Display Name, Handle, Clan Tag & Pronouns */}
            <div className="pb-3 border-b border-ink/10">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-sans font-bold text-lg leading-tight text-ink truncate">
                  {resolvedDisplayName}
                </h3>
                {resolvedClanTag && (
                  <span className="px-1.5 py-0.5 rounded-[4px] border border-ink/15 bg-paper dark:bg-[#23242a] font-mono text-[10px] font-semibold text-ink/85 shrink-0">
                    {resolvedClanTag}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs text-muted">
                <span className="font-mono">@{resolvedHandle}</span>
                {resolvedPronouns && resolvedPronouns !== resolvedClanTag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{resolvedPronouns}</span>
                  </>
                )}
              </div>
            </div>

            {/* About Me (exact Discord bio with line breaks) */}
            {resolvedBio && (
              <div className="space-y-1">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                  About Me
                </span>
                <p className="text-xs text-ink/85 leading-relaxed whitespace-pre-line break-words">
                  {resolvedBio}
                </p>
              </div>
            )}

            {/* Exact Member Since (calculated from Discord Snowflake ID) */}
            {resolvedMemberSince && (
              <div className="space-y-1">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                  Member Since
                </span>
                <div className="inline-flex items-center gap-1.5 text-xs text-ink/85">
                  <SocialPlatformIcon
                    presetKey="discord"
                    className="w-3.5 h-3.5 text-muted"
                  />
                  <span>{resolvedMemberSince}</span>
                </div>
              </div>
            )}

            {/* LIVE SPOTIFY */}
            {liveSpotify && (
              <a
                href={`https://open.spotify.com/track/${liveSpotify.trackId}`}
                target="_blank"
                rel="noreferrer"
                className="block space-y-2 pt-2.5 border-t border-ink/10 group"
              >
                <span className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#1db954]">
                  <span>Listening to Spotify</span>
                  <Music2 className="w-3 h-3" />
                </span>
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={liveSpotify.albumArtUrl}
                    alt={liveSpotify.song}
                    className="w-12 h-12 rounded-[6px] object-cover border border-ink/15 shrink-0"
                  />
                  <div className="min-w-0 flex-1 text-xs leading-snug">
                    <p className="font-semibold text-ink group-hover:text-[#1db954] transition-colors truncate">
                      {liveSpotify.song}
                    </p>
                    <p className="text-muted truncate">
                      by {liveSpotify.artist}
                    </p>
                    <p className="text-muted/80 truncate text-[11px]">
                      on {liveSpotify.album}
                    </p>
                  </div>
                </div>
                {liveSpotify.startMs && liveSpotify.endMs && (
                  <div className="h-1 w-full rounded-full bg-ink/15 overflow-hidden">
                    <div
                      className="h-full bg-[#1db954] transition-all duration-1000"
                      style={{ width: `${spotifyProgress}%` }}
                    />
                  </div>
                )}
              </a>
            )}

            {/* LIVE RICH PRESENCE ACTIVITY */}
            {liveActivity ? (
              <div className="space-y-1.5 pt-2.5 border-t border-ink/10">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                  {liveActivity.label}
                </span>
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-[8px] bg-[#1e1f29] border border-ink/15 flex items-center justify-center text-accent overflow-hidden shrink-0">
                    {liveActivity.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={liveActivity.imageUrl}
                        alt={liveActivity.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Code2 className="w-6 h-6" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 text-xs leading-snug">
                    <p className="font-semibold text-ink truncate">
                      {liveActivity.name}
                    </p>
                    {liveActivity.details && (
                      <p className="text-muted truncate">
                        {liveActivity.details}
                      </p>
                    )}
                    {liveActivity.state && (
                      <p className="text-muted truncate">
                        {liveActivity.state}
                      </p>
                    )}
                    {liveActivity.startMs && (
                      <p className="font-mono text-[10px] text-[#23a55a] mt-0.5 tabular-nums">
                        {formatElapsed((nowMs - liveActivity.startMs) / 1000)}{" "}
                        elapsed
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : !isLiveConnected && activityName ? (
              <div className="space-y-1.5 pt-2.5 border-t border-ink/10">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                  {activityLabel}
                </span>
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-[8px] bg-[#1e1f29] border border-ink/15 flex items-center justify-center text-accent shrink-0">
                    <Code2 className="w-6 h-6" />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#23a55a] border-2 border-paper dark:border-[#18191d]"
                    />
                  </div>
                  <div className="min-w-0 flex-1 text-xs leading-snug">
                    <p className="font-semibold text-ink truncate">
                      {activityName}
                    </p>
                    {activityDetail && (
                      <p className="text-muted truncate">{activityDetail}</p>
                    )}
                    {activityState && (
                      <p className="text-muted truncate">{activityState}</p>
                    )}
                    <p className="font-mono text-[10px] text-[#23a55a] mt-0.5 tabular-nums">
                      {formatElapsed(fallbackElapsed)} elapsed
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            {/* REAL CONNECTED ACCOUNTS (when live Discord returns them) OR Fallback Roles */}
            {isLiveConnected && resolvedConnections.length > 0 ? (
              <div className="space-y-1.5 pt-2.5 border-t border-ink/10">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                  Connections
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {resolvedConnections.map((acc, idx) => (
                    <span
                      key={`${acc.type}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] border border-ink/12 bg-paper/80 dark:bg-[#23242a] text-[11px] text-ink/90"
                    >
                      <span className="capitalize text-muted font-mono text-[10px]">
                        {acc.type}
                      </span>
                      <span className="truncate max-w-[120px]">{acc.name}</span>
                      {acc.verified && (
                        <BadgeCheck className="w-3 h-3 text-[#23a55a] shrink-0" />
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ) : !isLiveConnected && effectiveRoles.length > 0 ? (
              <div className="space-y-1.5 pt-2.5 border-t border-ink/10">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                  Roles
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {effectiveRoles.slice(0, 6).map((role, idx) => (
                    <span
                      key={`${role}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] border border-ink/12 bg-paper/80 dark:bg-[#23242a] text-[11px] text-ink/90"
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundColor:
                            ROLE_DOT_COLORS[idx % ROLE_DOT_COLORS.length],
                        }}
                        className="w-2 h-2 rounded-full shrink-0"
                      />
                      <span>{role}</span>
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Copy Username Action Bar */}
            <div className="pt-2 border-t border-ink/10">
              <button
                type="button"
                onClick={handleCopyUsername}
                className="w-full min-h-[38px] px-3 rounded-[6px] border border-ink/15 bg-paper dark:bg-[#23242a] hover:border-accent/60 hover:text-accent flex items-center justify-between gap-2 text-xs text-muted transition-colors"
              >
                <span className="truncate font-mono">
                  {copied ? "Username disalin!" : `Copy @${resolvedHandle}`}
                </span>
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[#23a55a] shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
