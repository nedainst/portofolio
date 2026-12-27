"use client";

import React from "react";
import Image from "next/image";
import { Code2, MessageSquare } from "lucide-react";
import { type LanyardSettingsConfig } from "../3d/SceneLoader";
import { DiscordProfileCard } from "../ui/DiscordProfileCard";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import type { StatisticItem } from "@/lib/portfolio";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";

interface AboutSectionProps {
  about: {
    introTitle: string;
    biography: string;
    workingPhilosophy: string;
    currentFocus: string;
    profileImage: string | null;
    annotation?: string;
    metadataLabel?: string;
    interestsList: string[];
    statisticsList: StatisticItem[];
  };
  ownerName: string;
  lanyard?: LanyardSettingsConfig;
  lanyardHint?: string;
  lightAccent?: string;
  darkAccent?: string;
  galleryImages: Array<{
    id: string;
    url: string;
    title: string;
    description: string | null;
  }>;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["about"];
  showReadMoreLink?: boolean;
}

/**
 * Dark-Zone About Me Section (#030712 + Topographic contour):
 * - Centered bold "About Me" heading
 * - 3-Column Editorial Intro:
 *   Left: "Hi, I'm" (#2c67ed) + bold white owner name + primary blue CTA
 *   Center: Cutout portrait melting smoothly into #030712 with interactive hover aura
 *   Right: Bio paragraph + "</> View Projects" blue CTA
 * - Live Discord Profile Card & Philosophy/Interests cleanly integrated beneath
 */
export function AboutSection({
  about,
  lanyard,
  lanyardHint,
  lightAccent,
  darkAccent,
  ownerName,
  galleryImages,
  doodlesVisible,
  copy,
  showReadMoreLink = false,
}: AboutSectionProps) {
  void lanyard;
  void lanyardHint;
  void lightAccent;
  void darkAccent;
  void doodlesVisible;
  void showReadMoreLink;

  const c = copy ?? DEFAULT_SECTION_COPY.about;
  const { scrollTo } = useAnimationConfig();

  const fallbackHandle =
    ownerName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 16) || "thieyy";

  const discordRoles = [
    ...about.interestsList,
    ...(about.currentFocus ? [about.currentFocus] : []),
  ]
    .map((r) => r.trim())
    .filter(Boolean)
    .slice(0, 5);

  const nameLines = ownerName.trim().split(/\s+/);

  return (
    <section id="about" className="relative z-10 pt-16 sm:pt-24 pb-12 sm:pb-16">
      <div className="page-container">
        {/* Centered Bold Section Label */}
        <h2 className="text-center font-display font-bold tracking-[-0.03em] leading-[1.1] text-[clamp(2.25rem,5vw,3.75rem)] text-[#f0f0ff]">
          About Me
        </h2>

        {/* 3-Column Reference Editorial Intro */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* LEFT 4 COLS: Hi, I'm + Stacked Name + CTA */}
          <div className="order-2 lg:order-1 lg:col-span-4 space-y-6 text-center lg:text-left">
            <div className="space-y-1.5">
              <p className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#2c67ed]">
                Hi, I&apos;m
              </p>
              <h3 className="font-display font-bold tracking-[-0.03em] leading-[1.0] text-[clamp(2.5rem,5vw,4.5rem)] text-white">
                {nameLines.length > 1 ? (
                  <>
                    <span className="block">{nameLines.slice(0, -1).join(" ")}</span>
                    <span className="block">{nameLines[nameLines.length - 1]}</span>
                  </>
                ) : (
                  ownerName
                )}
              </h3>
            </div>

            <div className="flex justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => scrollTo("#contact")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white font-semibold text-base brand-blue-glow hover:scale-[1.03] active:scale-[0.99] transition-all"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>Hubungi Saya</span>
              </button>
            </div>
          </div>

          {/* CENTER 4 COLS: Cutout Portrait melting smoothly into #030712 */}
          <div className="order-1 lg:order-2 lg:col-span-4 flex justify-center">
            <div className="group relative w-64 h-80 sm:w-72 sm:h-96 lg:w-80 lg:h-[430px] flex items-end justify-center">
              {/* Subtle electric blue glow aura on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-full bg-[#2c67ed]/0 group-hover:bg-[#2c67ed]/22 blur-3xl transition-colors duration-500"
              />
              {about.profileImage ? (
                <Image
                  src={about.profileImage}
                  alt={ownerName}
                  fill
                  sizes="(max-width: 1024px) 288px, 320px"
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, black 68%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to bottom, black 68%, transparent 100%)",
                  }}
                  className="object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                />
              ) : (
                <div className="w-56 h-72 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] flex items-center justify-center text-xs text-zinc-400">
                  {c.emptyPortraitLabel}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 4 COLS: Bio Paragraph + View Projects CTA */}
          <div className="order-3 lg:col-span-4 space-y-6 text-center lg:text-left">
            <p className="text-base sm:text-[17px] leading-relaxed text-zinc-300">
              {about.biography}
            </p>

            <div className="flex justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => scrollTo("#portfolio-content")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white font-semibold text-base brand-blue-glow hover:scale-[1.03] active:scale-[0.99] transition-all"
              >
                <Code2 className="w-4 h-4" aria-hidden="true" />
                <span>View Projects</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Discord Presence & Personal Philosophy Strip */}
        <div className="mt-16 sm:mt-20 pt-12 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <DiscordProfileCard
              discordUserId={c.discordUserId}
              displayName={ownerName}
              username={c.discordUsername?.trim() || fallbackHandle}
              pronouns={c.discordPronouns?.trim() || "FILKOM UB"}
              status={c.discordStatus || "online"}
              customStatus={
                c.discordCustomStatus?.trim() || "Ngoding & ngedit film..."
              }
              avatarUrl={about.profileImage}
              bannerUrl={
                c.discordBannerUrl?.trim() || galleryImages[0]?.url || null
              }
              bio={about.workingPhilosophy || about.biography}
              memberSince={c.discordMemberSince?.trim() || "2022"}
              activityName={
                c.discordActivityName?.trim() || "Visual Studio Code"
              }
              activityDetail={
                c.discordActivityDetail?.trim() || "Building webportofolio"
              }
              activityState={
                c.discordActivityState?.trim() || "Next.js · TypeScript"
              }
              roles={discordRoles}
              discordUrl={c.discordUrl?.trim() || undefined}
            />
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {about.workingPhilosophy && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-2">
                  <p className="text-xs font-semibold text-[#60a5fa]">
                    {c.philosophyTitle || "Philosophy"}
                  </p>
                  <p className="text-sm leading-relaxed text-zinc-300">
                    {about.workingPhilosophy}
                  </p>
                </div>
              )}

              {about.currentFocus && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-2">
                  <p className="text-xs font-semibold text-[#60a5fa]">
                    {c.focusTitle || "Current Focus"}
                  </p>
                  <p className="text-sm leading-relaxed text-zinc-300">
                    {about.currentFocus}
                  </p>
                </div>
              )}
            </div>

            {about.interestsList.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {about.interestsList.map((interest) => (
                  <span
                    key={interest}
                    className="px-3.5 py-1.5 rounded-full border border-white/12 bg-white/[0.04] text-xs font-medium text-zinc-200"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
