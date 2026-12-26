"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import Magnet from "../Magnet";
import DecryptedText from "../DecryptedText";
import TechText from "../TechText";
import TiltedCard from "../TiltedCard";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { type LanyardSettingsConfig } from "../3d/SceneLoader";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { usePortfolioTheme } from "../layout/ThemeProvider";
import { useWelcomeIntroState } from "../layout/WelcomeIntro";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import {
  SocialPlatformIcon,
  detectSocialPreset,
} from "../ui/SocialBrandBadge";

interface HeroSectionProps {
  hero: {
    greeting: string;
    heading: string;
    subheading: string;
    description: string;
    primaryCtaLabel: string;
    primaryCtaUrl: string;
    secondaryCtaLabel: string;
    secondaryCtaUrl: string;
    availabilityStatus: string;
    profileImage?: string | null;
  };
  lanyard: LanyardSettingsConfig;
  portraitImage?: string | null;
  ownerName: string;
  mainRole: string;
  socialLinks: Array<{
    id: string;
    label: string;
    url: string;
    icon: string;
  }>;
  galleryImages?: Array<{
    id: string;
    url: string;
    title: string;
  }>;
  doodlesVisible: boolean;
  lightAccent: string;
  darkAccent: string;
  copy?: SectionCopyConfig["hero"];
  aboutCopy?: SectionCopyConfig["about"];
}

export function HeroSection({
  hero,
  lanyard,
  portraitImage,
  ownerName,
  mainRole,
  socialLinks,
  galleryImages = [],
  doodlesVisible,
  lightAccent,
  darkAccent,
  copy,
  aboutCopy,
}: HeroSectionProps) {
  void lanyard;
  void doodlesVisible;
  void copy;

  const ac = aboutCopy ?? DEFAULT_SECTION_COPY.about;
  const containerRef = useRef<HTMLElement>(null);
  const {
    gsapEnabled,
    parallaxEnabled,
    intensity,
    reducedMotion,
    scrollTo,
    strokeText,
  } = useAnimationConfig();
  const { introActive, introRevealed } = useWelcomeIntroState();
  const { theme } = usePortfolioTheme();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    if (!gsapEnabled) {
      gsap.set(containerRef.current.querySelectorAll(".hero-stagger"), {
        y: 0,
        opacity: 1,
      });
      return;
    }

    if (!introRevealed) {
      gsap.set(containerRef.current.querySelectorAll(".hero-stagger"), {
        y: 18,
        opacity: 0,
      });
      return;
    }

    const root = containerRef.current;
    const ctx = gsap.context(() => {
      gsap.registerPlugin(ScrollTrigger);

      const staggers = root.querySelectorAll(".hero-stagger");
      if (staggers.length > 0) {
        gsap.fromTo(
          staggers,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.78,
            delay: 0.06,
            stagger: 0.065,
            ease: "power4.out",
            clearProps: "transform,opacity",
          }
        );
      }

      const portraitStage = root.querySelector(".hero-portrait-stage");
      if (portraitStage) {
        gsap.fromTo(
          portraitStage,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            delay: 0.14,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [gsapEnabled, introRevealed]);

  // Subtle multi-layer Hero scroll parallax
  useEffect(() => {
    if (
      !containerRef.current ||
      !gsapEnabled ||
      !parallaxEnabled ||
      reducedMotion
    ) {
      return;
    }

    const mult =
      intensity === "subtle" ? 0.65 : intensity === "expressive" ? 1.2 : 1;

    const root = containerRef.current;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    const bindHeroParallax = (bgY: number, copyY: number, mediaY: number) => {
      if (!root.isConnected) return;
      const triggerConfig: ScrollTrigger.Vars = {
        trigger: root,
        start: "top top",
        end: "bottom top",
        scrub: 0.65,
        invalidateOnRefresh: true,
      };

      const bgEl = root.querySelector(".hero-parallax-bg");
      if (bgEl) {
        gsap.to(bgEl, {
          y: bgY * mult,
          scale: 1.04,
          ease: "none",
          scrollTrigger: triggerConfig,
        });
      }

      const copyEl = root.querySelector(".hero-parallax-copy");
      if (copyEl) {
        gsap.to(copyEl, {
          y: copyY * mult,
          ease: "none",
          scrollTrigger: triggerConfig,
        });
      }

      const mediaEl = root.querySelector(".hero-parallax-media");
      if (mediaEl) {
        gsap.to(mediaEl, {
          y: mediaY * mult,
          ease: "none",
          scrollTrigger: triggerConfig,
        });
      }
    };

    mm.add("(min-width: 1024px)", () => bindHeroParallax(72, -36, 32));
    mm.add("(min-width: 768px) and (max-width: 1023px)", () =>
      bindHeroParallax(44, -22, 20)
    );
    mm.add("(max-width: 767px)", () => bindHeroParallax(24, -12, 12));

    return () => mm.revert();
  }, [gsapEnabled, parallaxEnabled, intensity, reducedMotion]);

  const accentColor = theme === "dark" ? darkAccent : lightAccent;
  const heroBgPhoto = hero.profileImage || galleryImages[0]?.url || null;
  const techSpecimenText = (strokeText.content?.trim() || ownerName).toUpperCase();

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative lg:min-h-[100dvh] pt-24 pb-10 sm:pt-28 lg:pt-32 lg:pb-12 flex flex-col justify-between overflow-x-clip"
    >
      {/* Subtle Background Depth Layer */}
      <div
        aria-hidden="true"
        className="hero-parallax-bg pointer-events-none select-none absolute -inset-y-12 inset-x-0 overflow-hidden z-0 will-change-transform"
      >
        {heroBgPhoto && (
          <div className="relative w-full h-full opacity-[0.1] dark:opacity-[0.14]">
            <Image
              src={heroBgPhoto}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/80 to-canvas/45" />
            <div className="absolute inset-0 bg-gradient-to-b from-canvas/90 via-transparent to-canvas" />
          </div>
        )}
      </div>

      {/* Main Centered 2-Column Hero Grid */}
      <div className="page-container w-full relative z-10 flex-1 flex flex-col justify-center min-w-0">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-10 lg:gap-14 items-center min-w-0 my-auto py-4 lg:py-6">
          {/* LEFT 7 COLUMNS: Clean Typographic Hierarchy */}
          <div className="hero-parallax-copy md:col-span-7 relative z-20 min-w-0 space-y-6 will-change-transform">
            {/* Compact Top Meta Row: Greeting + Role */}
            <div className="hero-stagger flex flex-wrap items-center gap-x-3 gap-y-1.5">
              {hero.greeting && (
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-accent"
                  />
                  <span>{hero.greeting}</span>
                </span>
              )}
              {hero.greeting && (
                <span aria-hidden="true" className="text-ink/25 font-mono text-xs">
                  /
                </span>
              )}
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                <DecryptedText
                  text={`${ownerName} · ${mainRole}`}
                  animateOn="hover"
                  speed={36}
                  maxIterations={8}
                />
              </span>
            </div>

            {/* Primary Display Heading */}
            <h1 className="font-display text-[clamp(2.45rem,8.5vw,4.35rem)] sm:text-[clamp(3.1rem,5.8vw,4.6rem)] lg:text-[clamp(3.35rem,4.9vw,5rem)] tracking-[-0.035em] leading-[0.98] text-balance">
              <MaskedTextReveal
                text={hero.heading}
                trigger="mount"
                ready={introRevealed}
                delay={0.08}
                duration={0.85}
                stagger={0.06}
                highlightLastWord={false}
              />
            </h1>

            {/* Concise Subheading & Description */}
            <div className="hero-stagger max-w-lg space-y-2.5">
              {hero.subheading && (
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
                  {hero.subheading}
                </p>
              )}
              {hero.description && (
                <p className="text-base sm:text-lg text-ink/80 leading-relaxed">
                  {hero.description}
                </p>
              )}
            </div>

            {/* Clean Primary & Secondary Action Buttons */}
            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
              <Magnet
                disabled={reducedMotion}
                padding={36}
                magnetStrength={3.5}
                maxOffset={8}
                scale={1.02}
              >
                <button
                  type="button"
                  onClick={() => scrollTo(hero.primaryCtaUrl)}
                  className="inline-flex items-center gap-2 min-h-[46px] px-6 bg-ink text-canvas rounded-[6px] text-sm font-semibold hover:bg-accent hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                >
                  <span>{hero.primaryCtaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </Magnet>

              <button
                type="button"
                onClick={() => scrollTo(hero.secondaryCtaUrl)}
                className="inline-flex items-center justify-center min-h-[46px] px-5 rounded-[6px] border border-ink/20 bg-paper/60 hover:border-ink/50 hover:bg-paper text-sm font-semibold text-ink transition-colors"
              >
                {hero.secondaryCtaLabel}
              </button>
            </div>
          </div>

          {/* RIGHT 5 COLUMNS: Clean Architectural Portrait Card */}
          <div className="hero-parallax-media hero-portrait-stage md:col-span-5 relative z-10 flex flex-col items-center md:items-end min-w-0 will-change-transform">
            <div className="w-full max-w-[320px] sm:max-w-[350px] lg:max-w-[370px] rounded-[8px] border border-ink/15 bg-paper/80 p-2.5 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.55)]">
              <div className="relative aspect-[4/5] w-full">
                <div className="absolute inset-0">
                  <TiltedCard
                    containerHeight="100%"
                    containerWidth="100%"
                    imageWidth="100%"
                    imageHeight="100%"
                    rotateAmplitude={reducedMotion ? 0 : 8}
                    scaleOnHover={reducedMotion ? 1 : 1.02}
                    glare={reducedMotion ? 0 : 0.12}
                    shadow={0.18}
                    radius="5px"
                    showTooltip={false}
                    captionText={ownerName}
                    className="w-full h-full"
                  >
                    <div className="relative w-full h-full overflow-hidden bg-canvas rounded-[5px]">
                      {portraitImage || hero.profileImage ? (
                        <Image
                          src={portraitImage || hero.profileImage || ""}
                          alt={ownerName}
                          fill
                          priority
                          fetchPriority="high"
                          sizes="(max-width: 768px) 320px, (max-width: 1024px) 350px, 370px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                            {ac.emptyPortraitLabel}
                          </span>
                        </div>
                      )}
                    </div>
                  </TiltedCard>
                </div>
              </div>

              {/* Grounded Portrait Footer Strip */}
              <div className="pt-2.5 px-1 flex items-center justify-between gap-2 font-mono text-[11px] text-muted">
                <span className="truncate text-ink/90 font-medium">
                  {ownerName}
                </span>
                <span className="truncate text-[10px] uppercase tracking-[0.14em]">
                  {mainRole}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* FULL-WIDTH BOTTOM BAR: Social Links (Left) + Clean TechText Specimen (Right) */}
        <div className="hero-stagger mt-10 lg:mt-12 pt-5 border-t border-ink/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {socialLinks.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {socialLinks.map((s) => {
                const preset = detectSocialPreset(s);
                return (
                  <a
                    key={s.id}
                    href={s.url}
                    target={s.url.startsWith("http") ? "_blank" : undefined}
                    rel={s.url.startsWith("http") ? "noreferrer" : undefined}
                    className="group inline-flex items-center gap-2 min-h-[38px] text-xs font-medium text-muted hover:text-ink transition-colors"
                  >
                    <SocialPlatformIcon
                      presetKey={preset.key}
                      className="w-3.5 h-3.5 text-muted group-hover:text-accent transition-colors"
                    />
                    <span className="underline-offset-4 group-hover:underline decoration-accent">
                      {s.label}
                    </span>
                  </a>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {!reducedMotion && strokeText.enabled && techSpecimenText && (
            <div className="hidden md:block w-[240px] h-[54px] overflow-hidden shrink-0">
              {hydrated && !introActive && (
                <TechText
                  key={techSpecimenText}
                  text={techSpecimenText}
                  fontFamily="Geist, system-ui, sans-serif"
                  fontWeight={700}
                  fontSize={42}
                  color={theme === "dark" ? "#F2ECE1" : "#161513"}
                  accentColor={accentColor}
                  align="right"
                  lineStyle="dashed"
                  reveal="area"
                  labels={false}
                  guides={false}
                  clickKick
                  draggable
                />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
