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

const labelCls =
  "font-mono text-[11px] uppercase tracking-[0.2em] text-muted";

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
  showReadMoreLink = true,
}: AboutSectionProps) {
  void lanyard;
  void lanyardHint;
  void lightAccent;
  void darkAccent;
  void doodlesVisible;

  const c = copy ?? DEFAULT_SECTION_COPY.about;
  const annotationText = about.annotation || "";
  const metadataText = about.metadataLabel || "";

  const fallbackHandle = ownerName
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
    <section id="about" className="section-pad border-t border-ink/15 overflow-x-clip">
      <div className="page-container">
        <SectionHeader
          number={c.number}
          eyebrow={metadataText || undefined}
          title={about.introTitle}
          aside={
            annotationText ? (
              <span className="font-hand text-lg text-accent">
                {annotationText}
              </span>
            ) : undefined
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 lg:gap-14 items-start">
          {/* Left sticky column: Authentic Discord Profile Card */}
          <div className="md:col-span-5 lg:col-span-4 md:sticky md:top-24 lg:top-28 flex flex-col items-center">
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

          {/* Right column: Biography & Highlights */}
          <ScrollStaggerGroup
            stagger={0.07}
            className="md:col-span-7 lg:col-span-8 relative z-20 min-w-0"
          >
            <ScrollStaggerItem variant="up">
              <p className="font-display text-xl sm:text-2xl lg:text-3xl leading-snug text-ink max-w-[34ch] sm:max-w-none">
                {about.biography}
              </p>
            </ScrollStaggerItem>

            <div className="mt-8 sm:mt-10 lg:mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ScrollStaggerItem variant="up" className="min-w-0">
                <div className="h-full p-6 rounded-[4px] border border-ink/15 bg-paper">
                  <h3 className={`${labelCls} mb-3`}>{c.philosophyTitle}</h3>
                  <p className="text-base leading-relaxed text-ink/85 max-w-[60ch]">
                    {about.workingPhilosophy}
                  </p>
                </div>
              </ScrollStaggerItem>
              <ScrollStaggerItem variant="up" className="min-w-0">
                <div className="h-full p-6 rounded-[4px] border border-ink/15 bg-paper">
                  <h3 className={`${labelCls} mb-3`}>{c.focusTitle}</h3>
                  <p className="text-base leading-relaxed text-ink/85 max-w-[60ch]">
                    {about.currentFocus}
                  </p>
                </div>
              </ScrollStaggerItem>
            </div>

            {about.interestsList.length > 0 && (
              <ScrollStaggerItem variant="up" className="pt-6 min-w-0">
                <h3 className={`${labelCls} mb-3`}>{c.interestsTitle}</h3>
                <p className="font-display text-lg sm:text-xl leading-relaxed">
                  {about.interestsList.map((interest, idx) => (
                    <React.Fragment key={idx}>
                      <span>{interest}</span>
                      {idx < about.interestsList.length - 1 && (
                        <span aria-hidden="true" className="mx-3 text-muted font-normal">
                          /
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </p>
              </ScrollStaggerItem>
            )}

            {about.statisticsList.length > 0 && (
              <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-8">
                {about.statisticsList.map((stat, idx) => (
                  <ScrollStaggerItem
                    key={idx}
                    variant="up"
                    className="border-t border-ink/15 pt-3 min-w-0"
                  >
                    <div className="font-display text-2xl sm:text-3xl tracking-tight">
                      {stat.value}
                    </div>
                    <div className={`${labelCls} mt-1`}>{stat.label}</div>
                    {stat.annotation && (
                      <div className="text-sm text-muted mt-1">
                        {stat.annotation}
                      </div>
                    )}
                  </ScrollStaggerItem>
                ))}
              </div>
            )}

            {showReadMoreLink && (
              <ScrollStaggerItem
                variant="up"
                className="mt-12 pt-6 border-t border-ink/15"
              >
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-2.5 min-h-[44px] font-display text-base text-ink hover:text-accent transition-colors"
                >
                  <span className="underline underline-offset-8 decoration-ink/30 group-hover:decoration-accent">
                    Full story &amp; journey
                  </span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </ScrollStaggerItem>
            )}
          </ScrollStaggerGroup>
        </div>
      </div>
    </section>
  );
}
