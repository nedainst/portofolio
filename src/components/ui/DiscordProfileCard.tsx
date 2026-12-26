"use client";

import React, { useEffect, useState } from "react";
import {
  BadgeCheck,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Gamepad2,
  Globe,
  Monitor,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { SocialPlatformIcon, type SocialPreset } from "./SocialBrandBadge";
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

interface LiveActivity {
  id: string;
  label: string;
  name: string;
  details: string | null;
  state: string | null;
  partySize: string | null;
  startMs: number | null;
  endMs: number | null;
  largeImageUrl: string | null;
  largeText: string | null;
  smallImageUrl: string | null;
  smallText: string | null;
}

interface LiveDiscordPayload {
  connected: boolean;
  hasLivePresence?: boolean;
  activeDevices?: {
    desktop: boolean;
    mobile: boolean;
    web: boolean;
  };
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
    clanBadgeUrl: string | null;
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
      url: string | null;
    }>;
  };
  status?: "online" | "idle" | "dnd" | "offline";
  customStatus?: {
    text: string;
    emojiText: string | null;
    emojiUrl: string | null;
  } | null;
  spotify?: {
    trackId: string;
    song: string;
    artist: string;
    album: string;
    albumArtUrl: string;
    startMs: number | null;
    endMs: number | null;
  } | null;
  activities?: LiveActivity[];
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

/** Exact Discord Status SVG indicator (Online circle, Idle moon, DND dash, Offline hollow ring) */
function DiscordStatusBadge({
  status,
  isMobileOnly,
}: {
  status: "online" | "idle" | "dnd" | "offline";
  isMobileOnly?: boolean;
}) {
  const label = {
    online: "Online",
    idle: "Idle",
    dnd: "Do Not Disturb",
    offline: "Offline",
  }[status];

  if (status === "online" && isMobileOnly) {
    return (
      <span
        title="Online on Mobile"
        aria-label="Online on Mobile"
        className="absolute bottom-0 right-0 w-[22px] h-[26px] rounded-[5px] bg-[#111214] flex items-center justify-center"
      >
        <Smartphone className="w-4 h-4 text-[#23a55a]" />
      </span>
    );
  }

  return (
    <span
      title={label}
      aria-label={label}
      className="absolute bottom-0.5 right-0.5 w-[24px] h-[24px] rounded-full bg-[#111214] flex items-center justify-center"
    >
      {status === "online" && (
        <span className="w-[14px] h-[14px] rounded-full bg-[#23a55a]" />
      )}
      {status === "idle" && (
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <defs>
            <mask id="discord-idle-mask">
              <rect width="14" height="14" fill="white" />
              <circle cx="4" cy="4" r="5" fill="black" />
            </mask>
          </defs>
          <circle
            cx="7"
            cy="7"
            r="7"
            fill="#f0b232"
            mask="url(#discord-idle-mask)"
          />
        </svg>
      )}
      {status === "dnd" && (
        <span className="w-[14px] h-[14px] rounded-full bg-[#f23f43] flex items-center justify-center">
          <span className="w-[8px] h-[2.5px] rounded-full bg-[#111214]" />
        </span>
      )}
      {status === "offline" && (
        <span className="w-[14px] h-[14px] rounded-full border-[3px] border-[#80848e] bg-[#111214]" />
      )}
    </span>
  );
}

function ConnectionIcon({ type }: { type: string }) {
  const t = type.toLowerCase();
  const known: Array<SocialPreset["key"]> = [
    "github",
    "instagram",
    "youtube",
    "linkedin",
    "tiktok",
    "x",
    "spotify",
    "discord",
  ];
  const mapped = (t === "twitter" ? "x" : t) as SocialPreset["key"];
  if (known.includes(mapped)) {
    return <SocialPlatformIcon presetKey={mapped} className="w-4 h-4 shrink-0" />;
  }
  return <Globe className="w-4 h-4 shrink-0 text-[#b5bac1]" />;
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
  activityLabel = "Playing",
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

  const resolvedBannerImage = isLiveConnected
    ? liveUser!.bannerUrl || (liveUser!.bannerColor ? null : bannerUrl)
    : bannerUrl;
  const resolvedBannerColor = isLiveConnected ? liveUser!.bannerColor : null;
  const resolvedThemeColors = isLiveConnected ? liveUser!.themeColors : null;

  const resolvedBio = isLiveConnected ? liveUser!.bio || bio : bio;
  const resolvedPronouns = isLiveConnected
    ? liveUser!.pronouns || ""
    : pronouns;
  const resolvedClanTag = isLiveConnected ? liveUser!.clanTag : null;
  const resolvedClanBadge = isLiveConnected ? liveUser!.clanBadgeUrl : null;
  const resolvedMemberSince = isLiveConnected
    ? liveUser!.memberSince || memberSince
    : memberSince;

  const resolvedCustomStatus = isLiveConnected
    ? live!.customStatus
    : customStatus
      ? { text: customStatus, emojiText: null, emojiUrl: null }
      : null;

  const hasCustomStatus = Boolean(
    resolvedCustomStatus &&
      (resolvedCustomStatus.text ||
        resolvedCustomStatus.emojiText ||
        resolvedCustomStatus.emojiUrl)
  );

  const resolvedBadges = isLiveConnected ? liveUser!.badges || [] : [];
  const resolvedConnections = isLiveConnected
    ? liveUser!.connectedAccounts || []
    : [];

  const resolvedDiscordUrl =
    discordUrl ||
    (isValidId ? `https://discord.com/users/${cleanUserId}` : undefined);

  const liveSpotify = isLiveConnected ? live!.spotify : null;
  const liveActivities = isLiveConnected ? live!.activities || [] : [];
  const isMobileOnly = Boolean(
    live?.activeDevices?.mobile &&
      !live?.activeDevices?.desktop &&
      !live?.activeDevices?.web
  );

  const handleCopyUsername = async () => {
    try {
      await navigator.clipboard.writeText(resolvedHandle);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const effectiveRoles =
    roles.length > 0 ? roles : ["Developer", "Filmmaker", "Student"];

  // Spotify live timestamps
  const spotifyElapsedSec =
    liveSpotify?.startMs ? (nowMs - liveSpotify.startMs) / 1000 : 0;
  const spotifyTotalSec =
    liveSpotify?.startMs && liveSpotify?.endMs
      ? (liveSpotify.endMs - liveSpotify.startMs) / 1000
      : 0;
  const spotifyProgress =
    spotifyTotalSec > 0
      ? Math.max(0, Math.min(100, (spotifyElapsedSec / spotifyTotalSec) * 100))
      : 0;

  return (
    <div
      style={
        resolvedThemeColors
          ? {
              background: `linear-gradient(180deg, ${resolvedThemeColors[0]} 0%, ${resolvedThemeColors[1]} 100%)`,
              padding: "4px",
            }
          : undefined
      }
      className="w-full max-w-[340px] mx-auto rounded-[16px] shadow-[0_12px_32px_rgba(0,0,0,0.45)] select-none font-sans"
    >
      <div
        className={cn(
          "w-full rounded-[12px] overflow-hidden bg-[#111214] text-[#f2f3f5]",
          !resolvedThemeColors && "ring-1 ring-white/[0.08]"
        )}
      >
        {/* 1. EXACT DISCORD BANNER */}
        <div
          className="relative h-[105px] w-full overflow-hidden"
          style={{
            backgroundColor: resolvedBannerColor || "#5865f2",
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
                  "linear-gradient(135deg, #2b2d31 0%, #3b2620 55%, #1e1f22 100%)",
              }}
            />
          ) : null}

          {/* Top-right Discord Popout Action Circles */}
          <div className="absolute top-3 right-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyUsername}
              title={copied ? "Copied!" : `Copy @${resolvedHandle}`}
              aria-label={`Copy @${resolvedHandle}`}
              className="w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 text-white/90 inline-flex items-center justify-center transition-colors"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#23a55a]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>

            {resolvedDiscordUrl && (
              <a
                href={resolvedDiscordUrl}
                target="_blank"
                rel="noreferrer"
                title="Open Discord Profile"
                aria-label="Open Discord Profile"
                className="w-8 h-8 rounded-full bg-black/55 hover:bg-[#5865F2] text-white inline-flex items-center justify-center transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* 2. AVATAR + STATUS + THOUGHT BUBBLE ROW */}
        <div className="px-4 pb-4">
          <div className="relative flex items-end gap-3 -mt-[42px] mb-3">
            {/* Avatar + Decoration + Exact Status Icon */}
            <div className="relative shrink-0">
              <div className="relative w-[84px] h-[84px] rounded-full border-[6px] border-[#111214] bg-[#1e1f22] overflow-hidden">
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

              <DiscordStatusBadge
                status={resolvedStatus}
                isMobileOnly={isMobileOnly}
              />
            </div>

            {/* Iconic Discord Custom Status Thought Bubble (with trailing dots!) */}
            {hasCustomStatus && resolvedCustomStatus && (
              <div className="relative flex-1 min-w-0 mb-2">
                {/* Thought bubble trail dots */}
                <span
                  aria-hidden="true"
                  className="absolute -left-2.5 bottom-2 w-2 h-2 rounded-full bg-[#232428] ring-1 ring-white/[0.06]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -left-4 bottom-0.5 w-1.5 h-1.5 rounded-full bg-[#232428] ring-1 ring-white/[0.06]"
                />
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[14px] bg-[#232428] ring-1 ring-white/[0.08] shadow-md text-[12px] text-[#f2f3f5] max-w-full">
                  {resolvedCustomStatus.emojiUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={resolvedCustomStatus.emojiUrl}
                      alt=""
                      className="w-4 h-4 object-contain shrink-0"
                    />
                  ) : resolvedCustomStatus.emojiText ? (
                    <span className="shrink-0 leading-none">
                      {resolvedCustomStatus.emojiText}
                    </span>
                  ) : null}
                  {resolvedCustomStatus.text && (
                    <span className="truncate">{resolvedCustomStatus.text}</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 3. DISPLAY NAME, USERNAME, PRONOUNS, CLAN TAG & BADGES (Discord 2025 Layout) */}
          <div className="space-y-1.5 mb-3.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-[20px] leading-[1.2] text-[#f2f3f5] tracking-[-0.01em]">
                {resolvedDisplayName}
              </h3>
              {resolvedClanTag && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] bg-[#232428] ring-1 ring-white/[0.08] text-[11px] font-semibold text-[#dbdee1]">
                  {resolvedClanBadge && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={resolvedClanBadge}
                      alt=""
                      className="w-3 h-3 object-contain"
                    />
                  )}
                  <span>{resolvedClanTag}</span>
                </span>
              )}
            </div>

            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-[13px] text-[#dbdee1]">
              <span>{resolvedHandle}</span>
              {resolvedPronouns && (
                <>
                  <span aria-hidden="true" className="text-[#80848e]">
                    ·
                  </span>
                  <span className="text-[#b5bac1]">{resolvedPronouns}</span>
                </>
              )}

              {/* Badges Inline Pill */}
              {isLiveConnected ? (
                resolvedBadges.length > 0 && (
                  <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[6px] bg-[#1e1f22] ring-1 ring-white/[0.06]">
                    {resolvedBadges.map((b) => (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        key={b.id}
                        src={b.iconUrl}
                        alt={b.description}
                        title={b.description}
                        className="w-[16px] h-[16px] object-contain"
                      />
                    ))}
                  </div>
                )
              ) : (
                <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[6px] bg-[#1e1f22] ring-1 ring-white/[0.06]">
                  <Code2 className="w-3.5 h-3.5 text-[#23a55a]" />
                  <Sparkles className="w-3.5 h-3.5 text-[#f0b232]" />
                  <SocialPlatformIcon
                    presetKey="discord"
                    className="w-3.5 h-3.5 text-[#5865f2]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* 4. DISCORD POPOUT CONTENT BLOCKS */}
          <div className="space-y-3">
            {/* ABOUT ME + MEMBER SINCE */}
            {(resolvedBio || resolvedMemberSince) && (
              <div className="rounded-[8px] bg-[#1e1f22] p-3 space-y-3">
                {resolvedBio && (
                  <div className="space-y-1">
                    <span className="block text-[11px] font-bold text-[#b5bac1]">
                      About Me
                    </span>
                    <p className="text-[13px] text-[#dbdee1] leading-[1.4] whitespace-pre-line break-words">
                      {resolvedBio}
                    </p>
                  </div>
                )}

                {resolvedMemberSince && (
                  <div className="space-y-1">
                    <span className="block text-[11px] font-bold text-[#b5bac1]">
                      Member Since
                    </span>
                    <div className="flex items-center justify-between gap-2 text-[13px] text-[#dbdee1]">
                      <span className="inline-flex items-center gap-1.5">
                        <SocialPlatformIcon
                          presetKey="discord"
                          className="w-3.5 h-3.5 text-[#b5bac1]"
                        />
                        <span>{resolvedMemberSince}</span>
                      </span>

                      {isLiveConnected &&
                        live?.activeDevices &&
                        (live.activeDevices.desktop ||
                          live.activeDevices.mobile ||
                          live.activeDevices.web) && (
                          <span className="inline-flex items-center gap-1.5 text-[#949ba4]">
                            {live.activeDevices.desktop && (
                              <span title="Active on Desktop">
                                <Monitor className="w-3.5 h-3.5" />
                              </span>
                            )}
                            {live.activeDevices.mobile && (
                              <span title="Active on Mobile">
                                <Smartphone className="w-3.5 h-3.5" />
                              </span>
                            )}
                            {live.activeDevices.web && (
                              <span title="Active on Web">
                                <Globe className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </span>
                        )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* LIVE SPOTIFY CARD (Exact Discord Spotify Rich Presence) */}
            {liveSpotify && (
              <a
                href={`https://open.spotify.com/track/${liveSpotify.trackId}`}
                target="_blank"
                rel="noreferrer"
                className="block rounded-[8px] bg-[#1e1f22] hover:bg-[#232428] p-3 space-y-2.5 transition-colors group"
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[#f2f3f5]">
                  <span>Listening to Spotify</span>
                  <SocialPlatformIcon
                    presetKey="spotify"
                    className="w-4 h-4 text-[#1db954]"
                  />
                </div>
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={liveSpotify.albumArtUrl}
                    alt={liveSpotify.song}
                    className="w-[60px] h-[60px] rounded-[8px] object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1 text-[13px] leading-[1.35]">
                    <p className="font-semibold text-[#f2f3f5] group-hover:underline truncate">
                      {liveSpotify.song}
                    </p>
                    <p className="text-[#dbdee1] text-[12px] truncate">
                      by {liveSpotify.artist}
                    </p>
                    <p className="text-[#b5bac1] text-[12px] truncate">
                      on {liveSpotify.album}
                    </p>
                  </div>
                </div>
                {spotifyTotalSec > 0 && (
                  <div className="space-y-1">
                    <div className="h-[4px] w-full rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full bg-[#f2f3f5] rounded-full transition-all duration-1000"
                        style={{ width: `${spotifyProgress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#b5bac1] tabular-nums">
                      <span>{formatElapsed(spotifyElapsedSec)}</span>
                      <span>{formatElapsed(spotifyTotalSec)}</span>
                    </div>
                  </div>
                )}
              </a>
            )}

            {/* ALL LIVE RICH PRESENCE ACTIVITIES */}
            {liveActivities.length > 0 ? (
              liveActivities.map((act) => (
                <div
                  key={act.id}
                  className="rounded-[8px] bg-[#1e1f22] p-3 space-y-2"
                >
                  <span className="block text-[11px] font-bold text-[#f2f3f5]">
                    {act.label}
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="relative w-[60px] h-[60px] rounded-[8px] bg-[#2b2d31] flex items-center justify-center text-[#b5bac1] shrink-0">
                      {act.largeImageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={act.largeImageUrl}
                          alt={act.largeText || act.name}
                          title={act.largeText || act.name}
                          className="w-full h-full object-cover rounded-[8px]"
                        />
                      ) : (
                        <Gamepad2 className="w-7 h-7" />
                      )}
                      {act.smallImageUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={act.smallImageUrl}
                          alt={act.smallText || ""}
                          title={act.smallText || ""}
                          className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-[#1e1f22] object-cover bg-[#1e1f22]"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 text-[12px] leading-[1.35]">
                      <p className="font-semibold text-[13px] text-[#f2f3f5] truncate">
                        {act.name}
                      </p>
                      {act.details && (
                        <p className="text-[#dbdee1] truncate">{act.details}</p>
                      )}
                      {(act.state || act.partySize) && (
                        <p className="text-[#dbdee1] truncate">
                          {[act.state, act.partySize].filter(Boolean).join(" ")}
                        </p>
                      )}
                      {act.startMs && (
                        <p className="text-[#23a55a] font-mono text-[11px] mt-0.5 tabular-nums">
                          {formatElapsed((nowMs - act.startMs) / 1000)} elapsed
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : !isLiveConnected && activityName ? (
              <div className="rounded-[8px] bg-[#1e1f22] p-3 space-y-2">
                <span className="block text-[11px] font-bold text-[#f2f3f5]">
                  {activityLabel}
                </span>
                <div className="flex items-center gap-3">
                  <div className="relative w-[56px] h-[56px] rounded-[8px] bg-[#2b2d31] flex items-center justify-center text-[#5865f2] shrink-0">
                    <Code2 className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1 text-[12px] leading-[1.35]">
                    <p className="font-semibold text-[13px] text-[#f2f3f5] truncate">
                      {activityName}
                    </p>
                    {activityDetail && (
                      <p className="text-[#dbdee1] truncate">{activityDetail}</p>
                    )}
                    {activityState && (
                      <p className="text-[#b5bac1] truncate">{activityState}</p>
                    )}
                    <p className="text-[#23a55a] font-mono text-[11px] mt-0.5 tabular-nums">
                      {formatElapsed(fallbackElapsed)} elapsed
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            {/* CONNECTIONS (Exact Discord 2-column Connection Cards) */}
            {isLiveConnected && resolvedConnections.length > 0 && (
              <div className="rounded-[8px] bg-[#1e1f22] p-3 space-y-2">
                <span className="block text-[11px] font-bold text-[#b5bac1]">
                  Connections
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {resolvedConnections.map((acc, idx) => {
                    const inner = (
                      <>
                        <ConnectionIcon type={acc.type} />
                        <span className="truncate text-[12px] font-medium text-[#f2f3f5] flex-1">
                          {acc.name}
                        </span>
                        {acc.verified && (
                          <BadgeCheck className="w-3.5 h-3.5 text-[#b5bac1] shrink-0" />
                        )}
                      </>
                    );

                    return acc.url ? (
                      <a
                        key={`${acc.type}-${idx}`}
                        href={acc.url}
                        target="_blank"
                        rel="noreferrer"
                        title={`${acc.type}: ${acc.name}`}
                        className="flex items-center gap-1.5 px-2.5 py-2 rounded-[6px] bg-[#2b2d31]/80 hover:bg-[#35373c] transition-colors min-w-0"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div
                        key={`${acc.type}-${idx}`}
                        title={`${acc.type}: ${acc.name}`}
                        className="flex items-center gap-1.5 px-2.5 py-2 rounded-[6px] bg-[#2b2d31]/80 min-w-0"
                      >
                        {inner}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ROLES (Only when not live-connected or no connections returned) */}
            {(!isLiveConnected || resolvedConnections.length === 0) &&
              effectiveRoles.length > 0 && (
                <div className="rounded-[8px] bg-[#1e1f22] p-3 space-y-2">
                  <span className="block text-[11px] font-bold text-[#b5bac1]">
                    Roles
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {effectiveRoles.slice(0, 6).map((role, idx) => (
                      <span
                        key={`${role}-${idx}`}
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] bg-[#2b2d31] text-[12px] text-[#dbdee1]"
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            backgroundColor:
                              ROLE_DOT_COLORS[idx % ROLE_DOT_COLORS.length],
                          }}
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                        />
                        <span>{role}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

            {/* MESSAGE @HANDLE INPUT BAR (Exact Discord Popout Footer) */}
            <div className="pt-0.5">
              {resolvedDiscordUrl ? (
                <a
                  href={resolvedDiscordUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full min-h-[40px] px-3 rounded-[8px] bg-[#1e1f22] hover:bg-[#2b2d31] ring-1 ring-white/[0.06] flex items-center justify-between gap-2 text-[13px] text-[#949ba4] hover:text-[#f2f3f5] transition-colors"
                >
                  <span className="truncate">Message @{resolvedHandle}</span>
                  <SocialPlatformIcon
                    presetKey="discord"
                    className="w-4 h-4 shrink-0 text-[#5865f2]"
                  />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleCopyUsername}
                  className="w-full min-h-[40px] px-3 rounded-[8px] bg-[#1e1f22] hover:bg-[#2b2d31] ring-1 ring-white/[0.06] flex items-center justify-between gap-2 text-[13px] text-[#949ba4] hover:text-[#f2f3f5] transition-colors"
                >
                  <span className="truncate">
                    {copied
                      ? `Copied @${resolvedHandle}`
                      : `Message @${resolvedHandle}`}
                  </span>
                  {copied ? (
                    <Check className="w-4 h-4 text-[#23a55a] shrink-0" />
                  ) : (
                    <Copy className="w-4 h-4 shrink-0" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
