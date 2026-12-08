"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import TiltedCard from "../TiltedCard";
import {
  Lanyard3DScene,
  type LanyardSettingsConfig,
} from "../3d/SceneLoader";
import { usePortfolioTheme } from "../layout/ThemeProvider";
import { useWelcomeIntroState } from "../layout/WelcomeIntro";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import {
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from "../animations/AnimationWrappers";
import { DoodleArrow, SketchFrame } from "../ui/HandDrawnPrimitives";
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
  lightAccent = "#B84416",
  darkAccent = "#F06438",
  ownerName,
  doodlesVisible,
  copy,
  showReadMoreLink = true,
}: AboutSectionProps) {
  const c = copy ?? DEFAULT_SECTION_COPY.about;
  const { theme } = usePortfolioTheme();
  const { reducedMotion } = useAnimationConfig();
  const { introActive } = useWelcomeIntroState();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const accentColor = theme === "dark" ? darkAccent : lightAccent;
  const annotationText = about.annotation || "";
  const metadataText = about.metadataLabel || "";

  return (
    <section id="about" className="section-pad border-t border-ink/15 overflow-x-clip">
      <div className="page-container">
        <SectionHeader
          number={c.number}
          eyebrow={metadataText || undefined}
          title={about.introTitle}
          aside={
            annotationText ? (
              <span className="inline-flex items-center gap-2 font-hand text-lg text-accent">
                {doodlesVisible && (
                  <DoodleArrow direction="curved" className="w-6 h-5 text-orange" />
                )}
                {annotationText}
              </span>
            ) : undefined
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 lg:gap-16 items-start">
          {/* Left sticky column: 3D Interactive Lanyard Pass (unclipped oversized WebGL stage) */}
          <div className="md:col-span-5 lg:col-span-4 md:sticky md:top-24 lg:top-28 flex flex-col items-center overflow-visible">
            {lanyard ? (
              <>
                <div className="relative z-10 w-full max-w-[320px] md:max-w-none mx-auto h-[360px] sm:h-[400px] md:h-[430px] lg:h-[470px] overflow-visible">
                  <div className="absolute -inset-x-8 sm:-inset-x-12 md:-inset-x-20 lg:-inset-x-28 top-0 -bottom-8">
                    {hydrated && !introActive && (
                      <Lanyard3DScene config={lanyard} accentColor={accentColor} />
                    )}
                  </div>
                </div>
                {lanyard.enabled && lanyardHint && (
                  <p className="relative z-20 font-hand text-lg text-muted mt-1 pointer-events-none select-none">
                    {lanyardHint}
                  </p>
                )}
              </>
            ) : (
              <SketchFrame showFrame={doodlesVisible} className="max-w-[280px] sm:max-w-xs md:max-w-none mx-auto md:mx-0 w-full">
                <div className="relative aspect-[4/5] w-full">
                  <div className="absolute inset-0">
                    <TiltedCard
                      containerHeight="100%"
                      containerWidth="100%"
                      imageWidth="100%"
                      imageHeight="100%"
                      rotateAmplitude={reducedMotion ? 0 : 10}
                      scaleOnHover={reducedMotion ? 1 : 1.03}
                      glare={reducedMotion ? 0 : 0.2}
                      shadow={0.22}
                      radius="2px"
                      showTooltip={!reducedMotion}
                      captionText={ownerName}
                      className="w-full h-full"
                    >
                      <div className="relative w-full h-full overflow-hidden bg-paper border border-ink/15 rounded-[2px]">
                        {about.profileImage ? (
                          <Image
                            src={about.profileImage}
                            alt={ownerName}
                            fill
                            sizes="(max-width: 1024px) 92vw, 30vw"
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className={labelCls}>{c.emptyPortraitLabel}</span>
                          </div>
                        )}
                      </div>
                    </TiltedCard>
                  </div>
                </div>
              </SketchFrame>
            )}
          </div>

          {/* Content (z-20 so bio text & links stay above expanded lanyard canvas bounds) */}
          <ScrollStaggerGroup stagger={0.07} className="md:col-span-7 lg:col-span-8 relative z-20 min-w-0">
            <ScrollStaggerItem variant="up">
              <p className="font-display text-xl sm:text-2xl lg:text-3xl leading-snug text-ink font-medium max-w-[34ch] sm:max-w-none">
                {about.biography}
              </p>
            </ScrollStaggerItem>

            <div className="mt-8 sm:mt-10 lg:mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ScrollStaggerItem variant="up" className="min-w-0">
                <div className="h-full p-6 rounded-[3px] border border-ink/15 bg-paper">
                  <h3 className={`${labelCls} mb-3`}>{c.philosophyTitle}</h3>
                  <p className="text-base leading-relaxed text-ink/85 max-w-[60ch]">
                    {about.workingPhilosophy}
                  </p>
                </div>
              </ScrollStaggerItem>
              <ScrollStaggerItem variant="up" className="min-w-0">
                <div className="h-full p-6 rounded-[3px] border border-ink/15 bg-paper">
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
                <p className="font-display text-lg sm:text-xl font-semibold leading-relaxed">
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
                    <div className="font-display text-2xl font-extrabold tracking-tight">
                      {stat.value}
                    </div>
                    <div className={`${labelCls} mt-1`}>{stat.label}</div>
                    {stat.annotation && (
                      <div className="text-sm text-muted mt-1">{stat.annotation}</div>
                    )}
                  </ScrollStaggerItem>
                ))}
              </div>
            )}
            {showReadMoreLink && (
              <ScrollStaggerItem variant="up" className="mt-12 pt-6 border-t border-ink/15">
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-2.5 min-h-[44px] font-display font-bold text-base text-ink hover:text-accent transition-colors"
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
