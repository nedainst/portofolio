"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { type LanyardSettingsConfig } from "../3d/SceneLoader";
import {
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from "../animations/AnimationWrappers";
import { DiscordProfileCard } from "../ui/DiscordProfileCard";
import { SectionHeader } from "../ui/SectionHeader";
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

  const c = copy ?? DEFAULT_SECTION_COPY.about;
  const annotationText = about.annotation || "";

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

  return (
    <section id="about" className="section-pad overflow-x-clip bg-transparent">
      <div className="page-container">
        <SectionHeader
          title={about.introTitle}
          aside={annotationText || undefined}
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Sticky Column: Live Discord Profile */}
          <div className="md:col-span-5 lg:col-span-4 md:sticky md:top-24 flex flex-col items-center md:items-start">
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

          {/* Right Column: Pure Raw Editorial Prose */}
          <ScrollStaggerGroup
            stagger={0.07}
            className="md:col-span-7 lg:col-span-8 relative z-20 min-w-0 space-y-10 sm:space-y-12"
          >
            <ScrollStaggerItem variant="up">
              <p className="font-display font-normal tracking-[-0.02em] text-xl sm:text-2xl lg:text-[1.85rem] leading-[1.38] text-ink max-w-[38ch]">
                {about.biography}
              </p>
            </ScrollStaggerItem>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 pt-8 border-t border-ink/10">
              {about.workingPhilosophy && (
                <ScrollStaggerItem variant="up" className="min-w-0 space-y-2.5">
                  <h3 className="text-xs font-medium text-muted">
                    {c.philosophyTitle}
                  </h3>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-ink/85">
                    {about.workingPhilosophy}
                  </p>
                </ScrollStaggerItem>
              )}

              {about.currentFocus && (
                <ScrollStaggerItem variant="up" className="min-w-0 space-y-2.5">
                  <h3 className="text-xs font-medium text-muted">
                    {c.focusTitle}
                  </h3>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-ink/85">
                    {about.currentFocus}
                  </p>
                </ScrollStaggerItem>
              )}
            </div>

            {about.interestsList.length > 0 && (
              <ScrollStaggerItem
                variant="up"
                className="pt-8 border-t border-ink/10 space-y-3"
              >
                <h3 className="text-xs font-medium text-muted">
                  {c.interestsTitle}
                </h3>
                <p className="text-sm sm:text-base text-ink/90 leading-relaxed">
                  {about.interestsList.join(" · ")}
                </p>
              </ScrollStaggerItem>
            )}

            {about.statisticsList.length > 0 && (
              <ScrollStaggerItem
                variant="up"
                className="pt-8 border-t border-ink/10 grid grid-cols-2 sm:grid-cols-3 gap-6"
              >
                {about.statisticsList.map((stat, idx) => (
                  <div key={`${stat.label}-${idx}`} className="space-y-1">
                    <p className="font-display font-semibold tracking-[-0.03em] text-3xl sm:text-4xl text-ink tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-xs text-muted">{stat.label}</p>
                  </div>
                ))}
              </ScrollStaggerItem>
            )}

            {showReadMoreLink && (
              <ScrollStaggerItem variant="up">
                <Link
                  href="/#works"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:opacity-65 transition-opacity"
                >
                  <span>Selected Works</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </ScrollStaggerItem>
            )}
          </ScrollStaggerGroup>
        </div>
      </div>
    </section>
  );
}
