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
import {
  ScribbleUnderline,
  SketchFrame,
} from "../ui/HandDrawnPrimitives";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { usePortfolioTheme } from "../layout/ThemeProvider";
import { useWelcomeIntroState } from "../layout/WelcomeIntro";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import {
  SocialPlatformIcon,
  detectSocialPreset,
} from "../ui/SocialBrandBadge";
import { cn } from "@/lib/utils";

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
  const c = copy ?? DEFAULT_SECTION_COPY.hero;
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
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.78,
            delay: 0.08,
            stagger: 0.07,
            ease: "power4.out",
            clearProps: "transform,opacity",
          }
        );
      }

      const lanyardStage = root.querySelector(".hero-lanyard-stage");
      if (lanyardStage) {
        gsap.fromTo(
          lanyardStage,
          { y: 30, opacity: 0 },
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

      ScrollTrigger.create({
        trigger: root,
        start: "top 60%",
        end: "bottom 25%",
        onEnterBack: () => {
          if (!root.isConnected) return;
          const liveStaggers = root.querySelectorAll(".hero-stagger");
          if (liveStaggers.length > 0) {
            gsap.fromTo(
              liveStaggers,
              { y: -14, opacity: 0.25 },
              {
                y: 0,
                opacity: 1,
                duration: 0.48,
                stagger: 0.045,
                ease: "power2.out",
                overwrite: "auto",
                clearProps: "transform,opacity",
              }
            );
          }
          const liveStage = root.querySelector(".hero-lanyard-stage");
          if (liveStage) {
            gsap.fromTo(
              liveStage,
              { scale: 0.97, opacity: 0.4 },
              {
                scale: 1,
                opacity: 1,
                duration: 0.55,
                ease: "power2.out",
                overwrite: "auto",
                clearProps: "transform,opacity",
              }
            );
          }
        },
      });
    }, root);

    return () => ctx.revert();
  }, [gsapEnabled, introRevealed]);

  // Dedicated multi-layer Hero scroll parallax (isolated from entrance stagger & Lanyard drag physics)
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
      intensity === "subtle" ? 0.65 : intensity === "expressive" ? 1.25 : 1;

    const root = containerRef.current;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    const bindHeroParallax = (
      bgY: number,
      copyY: number,
      lanyardY: number,
      railY: number
    ) => {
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

      const lanyardEl = root.querySelector(".hero-parallax-lanyard");
      if (lanyardEl) {
        gsap.to(lanyardEl, {
          y: lanyardY * mult,
          ease: "none",
          scrollTrigger: triggerConfig,
        });
      }

      const railEl = root.querySelector(".hero-parallax-rail");
      if (railEl) {
        gsap.to(railEl, {
          y: railY * mult,
          opacity: 0.2,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "65% top",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
      }
    };

    mm.add("(min-width: 1024px)", () => {
      bindHeroParallax(88, -56, 48, -24);
    });

    mm.add("(min-width: 768px) and (max-width: 1023px)", () => {
      bindHeroParallax(52, -32, 28, -16);
    });

    mm.add("(max-width: 767px)", () => {
      bindHeroParallax(28, -18, 16, -12);
    });

    return () => mm.revert();
  }, [gsapEnabled, parallaxEnabled, intensity, reducedMotion]);

  const accentColor = theme === "dark" ? darkAccent : lightAccent;
  const heroBgPhoto = hero.profileImage || galleryImages[0]?.url || null;

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative lg:min-h-[100dvh] pt-24 pb-8 sm:pt-28 lg:pt-32 flex flex-col overflow-x-clip"
    >
      {/* Background Editorial Depth Layer (Hero Parallax Photo + Ghost Watermark) */}
      <div
        aria-hidden="true"
        className="hero-parallax-bg pointer-events-none select-none absolute -inset-y-12 inset-x-0 overflow-hidden z-0 will-change-transform"
      >
        {heroBgPhoto && (
          <div className="relative w-full h-full opacity-[0.14] dark:opacity-[0.2]">
            <Image
              src={heroBgPhoto}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
            {/* Soft editorial vignette fading cleanly into canvas so text stays razor-sharp */}
            <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/75 to-canvas/30" />
            <div className="absolute inset-0 bg-gradient-to-b from-canvas/85 via-transparent to-canvas" />
          </div>
        )}
        <span className="hidden md:block absolute -right-8 top-24 font-display font-extrabold text-[clamp(10rem,22vw,22rem)] leading-none tracking-[-0.06em] text-ink/[0.035]">
          00
        </span>
      </div>

      <div className="page-container w-full relative z-10 flex-1 flex flex-col min-w-0">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-8 lg:gap-12 items-center flex-1 min-w-0">
          {/* Left 7 columns on tablet & desktop (midground upward parallax, z-20 so buttons/links stay above canvas bounds) */}
          <div className="hero-parallax-copy md:col-span-7 relative z-20 min-w-0 space-y-5 sm:space-y-6 lg:space-y-7 will-change-transform">
            <div className="space-y-4">
              <p className="hero-stagger inline-flex items-center gap-2 font-hand text-2xl text-accent">
                <span>{hero.greeting}</span>
              </p>
              <h1 className="font-display text-[clamp(1.75rem,7.4vw,2.75rem)] sm:text-[clamp(2.75rem,5vw,3.5rem)] lg:text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold tracking-[-0.035em] leading-[1.02]">
                <MaskedTextReveal
                  text={hero.heading}
                  trigger="mount"
                  ready={introRevealed}
                  delay={0.08}
                  duration={0.9}
                  stagger={0.07}
                  highlightLastWord={doodlesVisible}
                />
              </h1>
              {doodlesVisible && (
                <ScribbleUnderline className="hero-stagger w-28 sm:w-36 text-orange/75" />
              )}
            </div>

            <div className="hero-stagger max-w-xl space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                <DecryptedText
                  text={`${ownerName} / ${mainRole}${hero.subheading ? ` · ${hero.subheading}` : ""}`}
                  animateOn="hover"
                  speed={36}
                  maxIterations={8}
                />
              </p>
              <p className="text-base lg:text-lg text-ink/85 leading-relaxed">
                {hero.description}
              </p>
            </div>

            <div className="hero-stagger flex flex-wrap items-center gap-x-6 gap-y-3">
              <Magnet
                disabled={reducedMotion}
                padding={40}
                magnetStrength={3.5}
                maxOffset={10}
                scale={1.03}
              >
                <button
                  type="button"
                  onClick={() => scrollTo(hero.primaryCtaUrl)}
                  className="inline-flex items-center gap-2 min-h-[48px] px-6 bg-ink text-canvas rounded-sm text-sm font-semibold hover:bg-accent hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                >
                  {hero.primaryCtaLabel}
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </Magnet>
              <button
                type="button"
                onClick={() => scrollTo(hero.secondaryCtaUrl)}
                className="min-h-[44px] text-sm font-semibold underline underline-offset-4 decoration-ink/30 hover:decoration-accent transition-colors"
              >
                {hero.secondaryCtaLabel}
              </button>
            </div>

            {/* Interactive React Bits TechText Specimen (Desktop) */}
            {!reducedMotion && strokeText.enabled && (strokeText.content?.trim() || ownerName) && (
              <div className="hero-stagger hidden md:block w-full max-w-lg h-[108px] overflow-hidden">
                {hydrated && !introActive && (
                  <TechText
                    key={(strokeText.content?.trim() || ownerName).toUpperCase()}
                    text={(strokeText.content?.trim() || ownerName).toUpperCase()}
                    fontFamily="Montserrat, sans-serif"
                    fontWeight={800}
                    fontSize={64}
                    color={theme === "dark" ? "#F3F0E8" : "#1A1A20"}
                    accentColor={accentColor}
                    align="left"
                    lineStyle="dashed"
                    reveal="area"
                    labels
                    guides
                    clickKick
                    draggable
                  />
                )}
              </div>
            )}

            {socialLinks.length > 0 && (
              <div className="hero-stagger flex flex-wrap items-center gap-2">
                {socialLinks.map((s) => {
                  const preset = detectSocialPreset(s);
                  return (
                    <a
                      key={s.id}
                      href={s.url}
                      target={s.url.startsWith("http") ? "_blank" : undefined}
                      rel={s.url.startsWith("http") ? "noreferrer" : undefined}
                      className={cn(
                        "group inline-flex items-center gap-2 min-h-[38px] px-3 py-1.5 rounded-full border border-ink/15 bg-paper/75 backdrop-blur-sm font-mono text-[11px] tracking-[0.08em] text-ink/85 transition-all hover:-translate-y-0.5",
                        preset.hoverBorder
                      )}
                    >
                      <span
                        className={cn(
                          "w-5 h-5 rounded-full flex items-center justify-center shrink-0",
                          preset.badgeBg
                        )}
                      >
                        <SocialPlatformIcon presetKey={preset.key} className="w-3 h-3" />
                      </span>
                      <span className={cn("font-semibold transition-colors", preset.hoverText)}>
                        {s.label}
                      </span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right 5 columns: Portrait photo from About Me in TiltedCard + SketchFrame */}
          <div className="hero-parallax-lanyard hero-lanyard-stage md:col-span-5 relative z-10 flex flex-col items-center min-w-0 will-change-transform">
            <div className="w-full max-w-[300px] sm:max-w-[340px] md:max-w-[360px] lg:max-w-[380px] mx-auto">
              <SketchFrame showFrame={doodlesVisible}>
                <div className="relative aspect-[4/5] w-full">
                  <div className="absolute inset-0">
                    <TiltedCard
                      containerHeight="100%"
                      containerWidth="100%"
                      imageWidth="100%"
                      imageHeight="100%"
                      rotateAmplitude={reducedMotion ? 0 : 10}
                      scaleOnHover={reducedMotion ? 1 : 1.03}
                      glare={reducedMotion ? 0 : 0.16}
                      shadow={0.22}
                      radius="2px"
                      showTooltip={!reducedMotion}
                      captionText={ownerName}
                      className="w-full h-full"
                    >
                      <div className="relative w-full h-full overflow-hidden bg-paper border border-ink/15 rounded-[2px]">
                        {portraitImage || hero.profileImage ? (
                          <Image
                            src={portraitImage || hero.profileImage || ""}
                            alt={ownerName}
                            fill
                            priority
                            fetchPriority="high"
                            sizes="(max-width: 768px) 300px, (max-width: 1024px) 360px, 380px"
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
              </SketchFrame>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
