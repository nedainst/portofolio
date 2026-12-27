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
  const metadataText = about.metadataLabel || "PERSONAL IDENTITY";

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
          number="01"
          eyebrow={metadataText}
          title={about.introTitle}
          aside={
            annotationText ? (
              <span className="font-editorial text-xl sm:text-2xl text-accent">
                {annotationText}
              </span>
            ) : undefined
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Sticky Column: Live Discord Identity Card */}
          <div className="md:col-span-5 lg:col-span-4 md:sticky md:top-24 lg:top-28 flex flex-col items-center md:items-start">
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

          {/* Right Column: Swiss Editorial Narrative (Zero generic card clutter) */}
          <ScrollStaggerGroup
            stagger={0.07}
            className="md:col-span-7 lg:col-span-8 relative z-20 min-w-0 space-y-10 sm:space-y-12"
          >
            {/* Oversized Editorial Lead Biography */}
            <ScrollStaggerItem variant="up">
              <p className="font-display font-medium tracking-[-0.02em] text-xl sm:text-2xl lg:text-[1.95rem] leading-[1.32] text-ink max-w-[36ch]">
                {about.biography}
              </p>
            </ScrollStaggerItem>

            {/* Hairline-Structured Philosophy & Current Focus */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10 pt-8 border-t border-ink/12">
              {about.workingPhilosophy && (
                <ScrollStaggerItem variant="up" className="min-w-0 space-y-3">
                  <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                    <span className="text-accent">01</span>
                    <span>{c.philosophyTitle}</span>
                  </div>
                  <p className="text-sm sm:text-base leading-relaxed text-ink/80">
                    {about.workingPhilosophy}
                  </p>
                </ScrollStaggerItem>
              )}

              {about.currentFocus && (
                <ScrollStaggerItem variant="up" className="min-w-0 space-y-3">
                  <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                    <span className="text-accent">02</span>
                    <span>{c.focusTitle}</span>
                  </div>
                  <p className="text-sm sm:text-base leading-relaxed text-ink/80">
                    {about.currentFocus}
                  </p>
                </ScrollStaggerItem>
              )}
            </div>

            {/* Interests & Disciplines Typographic Index */}
            {about.interestsList.length > 0 && (
              <ScrollStaggerItem
                variant="up"
                className="pt-8 border-t border-ink/12 space-y-4"
              >
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  {c.interestsTitle}
                </h3>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
                  {about.interestsList.map((interest, idx) => (
                    <span
                      key={`${interest}-${idx}`}
                      className="inline-flex items-baseline gap-2 text-sm sm:text-base text-ink/90"
                    >
                      <span className="font-mono text-[10px] text-accent">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{interest}</span>
                    </span>
                  ))}
                </div>
              </ScrollStaggerItem>
            )}

            {/* Real CMS Statistics (rendered strictly when configured in /studio) */}
            {about.statisticsList.length > 0 && (
              <ScrollStaggerItem
                variant="up"
                className="pt-8 border-t border-ink/12 grid grid-cols-2 sm:grid-cols-3 gap-6"
              >
                {about.statisticsList.map((stat, idx) => (
                  <div key={`${stat.label}-${idx}`} className="space-y-1">
                    <p className="font-display font-bold tracking-[-0.03em] text-3xl sm:text-4xl text-ink tabular-nums">
                      {stat.value}
                    </p>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </ScrollStaggerItem>
            )}

            {showReadMoreLink && (
              <ScrollStaggerItem variant="up">
                <Link
                  href="/#works"
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-ink hover:text-accent transition-colors"
                >
                  <span>Explore Selected Works</span>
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
