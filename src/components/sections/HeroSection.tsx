"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import Magnet from "../Magnet";
import { type LanyardSettingsConfig } from "../3d/SceneLoader";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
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
  void galleryImages;
  void doodlesVisible;
  void lightAccent;
  void darkAccent;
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
  const { introRevealed } = useWelcomeIntroState();

  // Entrance choreography
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    if (!gsapEnabled) {
      gsap.set(root.querySelectorAll(".hero-reveal, .hero-portrait-wrap"), {
        y: 0,
        opacity: 1,
        scale: 1,
      });
      return;
    }

    if (!introRevealed) {
      gsap.set(root.querySelectorAll(".hero-reveal, .hero-portrait-wrap"), {
        y: 22,
        opacity: 0,
      });
      return;
    }

    const ctx = gsap.context(() => {
      const portrait = root.querySelector(".hero-portrait-wrap");
      if (portrait) {
        gsap.fromTo(
          portrait,
          { y: 38, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.95,
            delay: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
      }

      const reveals = root.querySelectorAll(".hero-reveal");
      if (reveals.length > 0) {
        gsap.fromTo(
          reveals,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.78,
            delay: 0.2,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [gsapEnabled, introRevealed]);

  // Layered scroll parallax: outline text drifts horizontally, portrait drifts smoothly vertically
  useEffect(() => {
    const root = containerRef.current;
    if (!root || !gsapEnabled || !parallaxEnabled || reducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);
    const mult =
      intensity === "subtle" ? 0.65 : intensity === "expressive" ? 1.2 : 1;

    const ctx = gsap.context(() => {
      const strokeBand = root.querySelector<HTMLElement>("[data-hero-stroke]");
      if (strokeBand) {
        gsap.fromTo(
          strokeBand,
          { xPercent: 0 },
          {
            xPercent: -10 * mult,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const portraitLayer = root.querySelector<HTMLElement>(
        "[data-hero-portrait]"
      );
      if (portraitLayer) {
        gsap.to(portraitLayer, {
          y: 44 * mult,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        });
      }
    }, root);

    return () => ctx.revert();
  }, [gsapEnabled, parallaxEnabled, intensity, reducedMotion]);

  const portraitSrc = portraitImage || hero.profileImage || "";
  const giantDisplayPhrase = (ownerName || hero.heading || "THIEYY").toUpperCase();
  const marqueeSegment = `${giantDisplayPhrase}  ·  ${mainRole.toUpperCase()}  ·  `;

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-[100dvh] pt-20 flex flex-col justify-end overflow-hidden"
    >
      {/* LAYER 1: MONUMENTAL HOLLOW OUTLINE TYPOGRAPHY BEHIND PORTRAIT */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-[36%] sm:top-[44%] lg:top-[48%] -translate-y-1/2 z-10 overflow-hidden"
      >
        <div
          data-hero-stroke
          className="will-change-transform"
        >
          <div
            className="flex items-center w-max animate-marquee"
            style={
              {
                "--duration": reducedMotion ? "0s" : "34s",
                "--gap": "0rem",
              } as React.CSSProperties
            }
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <span
                key={i}
                style={{
                  WebkitTextStroke:
                    "1.5px color-mix(in srgb, var(--fg-primary) 42%, transparent)",
                  color: "transparent",
                }}
                className="font-display font-bold uppercase tracking-[-0.03em] leading-[0.88] text-[clamp(5.25rem,18vw,16.5rem)] whitespace-nowrap pr-6"
              >
                {marqueeSegment}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* LAYER 2: CENTERED MONUMENTAL PORTRAIT (Anchored to Bottom-Center like Reference) */}
      <div className="relative z-20 flex-1 flex flex-col justify-end items-center w-full pointer-events-none">
        <div
          data-hero-portrait
          className="hero-portrait-wrap relative w-[82vw] max-w-[330px] sm:max-w-[400px] lg:max-w-[460px] h-[52vh] sm:h-[64vh] lg:h-[76vh] max-h-[680px] flex items-end justify-center will-change-transform"
        >
          {portraitSrc ? (
            <div
              className="relative w-full h-full overflow-hidden rounded-t-[180px] sm:rounded-t-[220px]"
              style={{
                maskImage:
                  "linear-gradient(to bottom, black 72%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, black 72%, transparent 100%)",
              }}
            >
              <Image
                src={portraitSrc}
                alt={ownerName}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 640px) 330px, (max-width: 1024px) 400px, 460px"
                className="object-cover object-top"
              />
            </div>
          ) : (
            <div className="w-full h-full rounded-t-[200px] border border-dashed border-ink/20 bg-paper/40 flex items-center justify-center">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                {ac.emptyPortraitLabel}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* LAYER 3: CLEAN EDITORIAL OVERLAY CORNERS (Zero Clutter) */}
      <div className="relative lg:absolute lg:inset-x-0 lg:bottom-0 z-30 pb-8 pt-4 lg:pb-10 lg:pt-0">
        <div className="page-container flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          {/* Bottom-Left: Compact Identity + Primary CTA + Socials */}
          <div className="max-w-sm space-y-3.5 text-center lg:text-left mx-auto lg:mx-0">
            <div className="hero-reveal space-y-1">
              {hero.greeting && (
                <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-accent"
                  />
                  <span>{hero.greeting}</span>
                </p>
              )}
              <h1 className="font-display text-2xl sm:text-3xl tracking-[-0.03em] leading-[1.08] text-ink">
                {hero.heading}
              </h1>
              {hero.description && (
                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  {hero.description}
                </p>
              )}
            </div>

            <div className="hero-reveal flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <Magnet
                disabled={reducedMotion}
                padding={28}
                magnetStrength={3.2}
                maxOffset={7}
                scale={1.02}
              >
                <button
                  type="button"
                  onClick={() => scrollTo(hero.primaryCtaUrl)}
                  className="inline-flex items-center gap-1.5 h-10 px-4 bg-ink text-canvas rounded-[6px] text-xs font-semibold hover:bg-accent hover:text-white transition-colors"
                >
                  <span>{hero.primaryCtaLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </Magnet>

              <button
                type="button"
                onClick={() => scrollTo(hero.secondaryCtaUrl)}
                className="inline-flex items-center justify-center h-10 px-4 rounded-[6px] border border-ink/20 bg-paper/75 backdrop-blur-sm hover:border-ink/50 text-xs font-semibold text-ink transition-colors"
              >
                {hero.secondaryCtaLabel}
              </button>
            </div>

            {socialLinks.length > 0 && (
              <div className="hero-reveal flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1.5 pt-1">
                {socialLinks.map((s) => {
                  const preset = detectSocialPreset(s);
                  return (
                    <a
                      key={s.id}
                      href={s.url}
                      target={s.url.startsWith("http") ? "_blank" : undefined}
                      rel={s.url.startsWith("http") ? "noreferrer" : undefined}
                      className="group inline-flex items-center gap-1.5 text-[11px] font-mono text-muted hover:text-ink transition-colors"
                    >
                      <SocialPlatformIcon
                        presetKey={preset.key}
                        className="w-3.5 h-3.5 group-hover:text-accent transition-colors"
                      />
                      <span>{s.label}</span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom-Right: Iconic Vertical SCROLL DOWN Indicator (Desktop, matching Reference) */}
          <button
            type="button"
            onClick={() => scrollTo("#about")}
            aria-label="Scroll down to About Me"
            className="hero-reveal hidden lg:flex flex-col items-center gap-3 text-muted hover:text-ink transition-colors group self-end pb-1"
          >
            <span className="w-px h-14 bg-ink/25 group-hover:bg-accent transition-colors" />
            <span
              style={{ writingMode: "vertical-rl" }}
              className="font-mono text-[10px] uppercase tracking-[0.26em]"
            >
              Scroll Down
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
