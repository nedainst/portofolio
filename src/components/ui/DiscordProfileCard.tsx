"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Code2, Copy, ExternalLink, Sparkles } from "lucide-react";
import { SocialPlatformIcon } from "./SocialBrandBadge";
import { cn } from "@/lib/utils";

export interface DiscordProfileProps {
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

const ROLE_DOT_COLORS = [
  "#e85d32",
  "#5865f2",
  "#23a55a",
  "#f0b232",
  "#eb459e",
  "#00a8fc",
];

function formatElapsed(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function DiscordProfileCard({
  displayName,
  username,
  pronouns = "FILKOM UB",
  status = "online",
  customStatus = "Ngoding & ngedit film...",
  avatarUrl,
  bannerUrl,
  bio,
  memberSince = "2022",
  activityLabel = "PLAYING A GAME",
  activityName = "Visual Studio Code",
  activityDetail = "Editing webportofolio",
  activityState = "Next.js · TypeScript",
  roles = [],
  discordUrl,
}: DiscordProfileProps) {
  const [copied, setCopied] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(2542); // 42:22 initial realistic session

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const cleanHandle = username.replace(/^@+/, "");

  const handleCopyUsername = async () => {
    try {
      await navigator.clipboard.writeText(cleanHandle);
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
  }[status];

  const effectiveRoles =
    roles.length > 0 ? roles : ["Developer", "Filmmaker", "Student"];

  return (
    <div className="w-full max-w-[348px] mx-auto rounded-[12px] overflow-hidden border border-ink/15 bg-paper dark:bg-[#111214] shadow-[0_18px_40px_-24px_rgba(0,0,0,0.65)] text-ink select-none">
      {/* Top Banner */}
      <div className="relative h-[106px] w-full bg-[#1e1f26] overflow-hidden">
        {bannerUrl ? (
          <Image
            src={bannerUrl}
            alt="Profile banner"
            fill
            sizes="348px"
            className="object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg, #1c1b20 0%, #2b1d19 52%, #18171c 100%)",
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/15"
        />

        {/* Top-Right Discord Emblem */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {discordUrl ? (
            <a
              href={discordUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Open Discord profile"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 hover:bg-[#5865F2] text-white font-mono text-[10px] tracking-wider transition-colors"
            >
              <SocialPlatformIcon presetKey="discord" className="w-3 h-3" />
              <span>Discord</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 text-white/90 font-mono text-[10px] tracking-wider">
              <SocialPlatformIcon presetKey="discord" className="w-3 h-3" />
              <span>Discord</span>
            </span>
          )}
        </div>
      </div>

      {/* Avatar + Status + Thought Bubble + Badges Row */}
      <div className="px-4 pb-4">
        <div className="relative flex items-end justify-between -mt-[44px] mb-3">
          {/* Avatar + Status Indicator */}
          <div className="relative shrink-0">
            <div className="relative w-[84px] h-[84px] rounded-full border-[5px] border-paper dark:border-[#111214] bg-canvas overflow-hidden">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={displayName}
                  fill
                  sizes="84px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#5865F2] text-white font-bold text-2xl">
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>

            {/* Live Status Dot */}
            <span
              title={statusMeta.label}
              aria-label={statusMeta.label}
              className={cn(
                "absolute bottom-1 right-1 w-5 h-5 rounded-full border-[4px] border-paper dark:border-[#111214]",
                statusMeta.color
              )}
            />
          </div>

          {/* Discord Badges Pill */}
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
        </div>

        {/* Custom Status Thought Bubble */}
        {customStatus && (
          <div className="mb-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-[10px] border border-ink/10 bg-canvas/90 dark:bg-[#1a1b1f] text-xs text-ink/90 max-w-full">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-accent shrink-0"
            />
            <span className="truncate">{customStatus}</span>
          </div>
        )}

        {/* Inner Discord Popout Body */}
        <div className="rounded-[8px] border border-ink/10 bg-canvas/75 dark:bg-[#18191d] p-3.5 space-y-3.5">
          {/* Display Name & Username */}
          <div className="pb-3 border-b border-ink/10">
            <h3 className="font-sans font-bold text-lg leading-tight text-ink truncate">
              {displayName}
            </h3>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs text-muted">
              <span className="font-mono">@{cleanHandle}</span>
              {pronouns && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{pronouns}</span>
                </>
              )}
            </div>
          </div>

          {/* About Me */}
          {bio && (
            <div className="space-y-1">
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                About Me
              </span>
              <p className="text-xs text-ink/85 leading-relaxed line-clamp-3">
                {bio}
              </p>
            </div>
          )}

          {/* Member Since */}
          {memberSince && (
            <div className="space-y-1">
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                Member Since
              </span>
              <div className="inline-flex items-center gap-1.5 text-xs text-ink/85">
                <SocialPlatformIcon
                  presetKey="discord"
                  className="w-3.5 h-3.5 text-muted"
                />
                <span>{memberSince}</span>
              </div>
            </div>
          )}

          {/* Rich Presence Activity */}
          {activityName && (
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
                    {formatElapsed(elapsedSec)} elapsed
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Roles */}
          {effectiveRoles.length > 0 && (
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
          )}

          {/* Copy Username Action Bar */}
          <div className="pt-2 border-t border-ink/10">
            <button
              type="button"
              onClick={handleCopyUsername}
              className="w-full min-h-[38px] px-3 rounded-[6px] border border-ink/15 bg-paper dark:bg-[#23242a] hover:border-accent/60 hover:text-accent flex items-center justify-between gap-2 text-xs text-muted transition-colors"
            >
              <span className="truncate font-mono">
                {copied ? "Username disalin!" : `Copy @${cleanHandle}`}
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
  );
}
