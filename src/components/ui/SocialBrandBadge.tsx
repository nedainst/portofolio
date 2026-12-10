"use client";

import React from "react";
import {
  Camera,
  Code2,
  Disc3,
  Film,
  Globe,
  Mail,
  MessageCircle,
  Play,
  Send,
  Share2,
} from "lucide-react";

export interface SocialPreset {
  key: string;
  platform: string;
  suggestedLabel: string;
  tagline: string;
  urlPlaceholder: string;
  hoverBorder: string;
  hoverText: string;
  badgeBg: string;
}

export const SOCIAL_PLATFORM_PRESETS: SocialPreset[] = [
  {
    key: "github",
    platform: "GitHub",
    suggestedLabel: "GitHub · Code",
    tagline: "Open source & repos",
    urlPlaceholder: "https://github.com/username",
    hoverBorder: "hover:border-ink",
    hoverText: "group-hover:text-ink",
    badgeBg: "bg-ink/10 text-ink",
  },
  {
    key: "instagram",
    platform: "Instagram",
    suggestedLabel: "Instagram · Visuals",
    tagline: "Frames & daily stories",
    urlPlaceholder: "https://instagram.com/username",
    hoverBorder: "hover:border-[#E1306C]/60",
    hoverText: "group-hover:text-[#E1306C]",
    badgeBg: "bg-[#E1306C]/15 text-[#E1306C]",
  },
  {
    key: "youtube",
    platform: "YouTube",
    suggestedLabel: "YouTube · Films",
    tagline: "Short films & edits",
    urlPlaceholder: "https://youtube.com/@username",
    hoverBorder: "hover:border-[#FF0000]/60",
    hoverText: "group-hover:text-[#FF3B30]",
    badgeBg: "bg-[#FF0000]/15 text-[#FF3B30]",
  },
  {
    key: "tiktok",
    platform: "TikTok",
    suggestedLabel: "TikTok · Clips",
    tagline: "Quick reels & moments",
    urlPlaceholder: "https://tiktok.com/@username",
    hoverBorder: "hover:border-[#25F4EE]/60",
    hoverText: "group-hover:text-[#25F4EE]",
    badgeBg: "bg-[#25F4EE]/15 text-ink dark:text-[#25F4EE]",
  },
  {
    key: "linkedin",
    platform: "LinkedIn",
    suggestedLabel: "LinkedIn · Career",
    tagline: "Professional network",
    urlPlaceholder: "https://linkedin.com/in/username",
    hoverBorder: "hover:border-[#0A66C2]/65",
    hoverText: "group-hover:text-[#3B9BFF]",
    badgeBg: "bg-[#0A66C2]/15 text-[#0A66C2] dark:text-[#5EA8FF]",
  },
  {
    key: "discord",
    platform: "Discord",
    suggestedLabel: "Discord · Hangout",
    tagline: "Server & community",
    urlPlaceholder: "https://discord.gg/invite",
    hoverBorder: "hover:border-[#5865F2]/65",
    hoverText: "group-hover:text-[#7984F5]",
    badgeBg: "bg-[#5865F2]/15 text-[#5865F2] dark:text-[#8E98FF]",
  },
  {
    key: "spotify",
    platform: "Spotify",
    suggestedLabel: "Spotify · Rotation",
    tagline: "Playlists & heavy rotation",
    urlPlaceholder: "https://open.spotify.com/user/...",
    hoverBorder: "hover:border-[#1DB954]/65",
    hoverText: "group-hover:text-[#1DB954]",
    badgeBg: "bg-[#1DB954]/15 text-[#1DB954]",
  },
  {
    key: "twitter",
    platform: "X / Twitter",
    suggestedLabel: "X · Thoughts",
    tagline: "Notes & updates",
    urlPlaceholder: "https://x.com/username",
    hoverBorder: "hover:border-ink",
    hoverText: "group-hover:text-ink",
    badgeBg: "bg-ink/10 text-ink",
  },
  {
    key: "letterboxd",
    platform: "Letterboxd",
    suggestedLabel: "Letterboxd · Diary",
    tagline: "Film logs & ratings",
    urlPlaceholder: "https://letterboxd.com/username",
    hoverBorder: "hover:border-[#FF8000]/65",
    hoverText: "group-hover:text-[#FF8000]",
    badgeBg: "bg-[#FF8000]/15 text-[#FF8000]",
  },
  {
    key: "whatsapp",
    platform: "WhatsApp",
    suggestedLabel: "WhatsApp · Chat",
    tagline: "Direct message",
    urlPlaceholder: "https://wa.me/628...",
    hoverBorder: "hover:border-[#25D366]/65",
    hoverText: "group-hover:text-[#25D366]",
    badgeBg: "bg-[#25D366]/15 text-[#25D366]",
  },
  {
    key: "telegram",
    platform: "Telegram",
    suggestedLabel: "Telegram · Ping",
    tagline: "Fast reach",
    urlPlaceholder: "https://t.me/username",
    hoverBorder: "hover:border-[#26A5E4]/65",
    hoverText: "group-hover:text-[#26A5E4]",
    badgeBg: "bg-[#26A5E4]/15 text-[#26A5E4]",
  },
  {
    key: "email",
    platform: "Email",
    suggestedLabel: "Email · Say Hi",
    tagline: "Direct inbox",
    urlPlaceholder: "mailto:hello@example.com",
    hoverBorder: "hover:border-accent/70",
    hoverText: "group-hover:text-accent",
    badgeBg: "bg-accent/15 text-accent",
  },
];

export function detectSocialPreset(input: {
  platform?: string;
  label?: string;
  icon?: string;
  url?: string;
}): SocialPreset {
  const hay = `${input.platform || ""} ${input.icon || ""} ${input.label || ""} ${input.url || ""}`.toLowerCase();

  for (const preset of SOCIAL_PLATFORM_PRESETS) {
    if (hay.includes(preset.key)) return preset;
  }
  if (hay.includes("youtu.be")) {
    return SOCIAL_PLATFORM_PRESETS.find((p) => p.key === "youtube")!;
  }
  if (hay.includes("x.com")) {
    return SOCIAL_PLATFORM_PRESETS.find((p) => p.key === "twitter")!;
  }
  if (hay.includes("wa.me")) {
    return SOCIAL_PLATFORM_PRESETS.find((p) => p.key === "whatsapp")!;
  }
  if (hay.includes("t.me")) {
    return SOCIAL_PLATFORM_PRESETS.find((p) => p.key === "telegram")!;
  }
  if (hay.includes("mailto:") || hay.includes("mail")) {
    return SOCIAL_PLATFORM_PRESETS.find((p) => p.key === "email")!;
  }

  return {
    key: "web",
    platform: input.platform || "Link",
    suggestedLabel: input.label || "Website · Link",
    tagline: "External profile",
    urlPlaceholder: "https://...",
    hoverBorder: "hover:border-accent/70",
    hoverText: "group-hover:text-accent",
    badgeBg: "bg-accent/15 text-accent",
  };
}

export function SocialPlatformIcon({
  presetKey,
  className = "w-3.5 h-3.5",
}: {
  presetKey: string;
  className?: string;
}) {
  switch (presetKey) {
    case "github":
      return <Code2 className={className} aria-hidden="true" />;
    case "instagram":
      return <Camera className={className} aria-hidden="true" />;
    case "youtube":
    case "tiktok":
      return <Play className={className} aria-hidden="true" />;
    case "spotify":
      return <Disc3 className={className} aria-hidden="true" />;
    case "letterboxd":
      return <Film className={className} aria-hidden="true" />;
    case "discord":
    case "whatsapp":
      return <MessageCircle className={className} aria-hidden="true" />;
    case "telegram":
      return <Send className={className} aria-hidden="true" />;
    case "email":
      return <Mail className={className} aria-hidden="true" />;
    case "linkedin":
    case "twitter":
      return <Share2 className={className} aria-hidden="true" />;
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}
