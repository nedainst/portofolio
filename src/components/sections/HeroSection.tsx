"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight } from "lucide-react";
import { HalftoneReveal } from "../HalftoneReveal";
import { type LanyardSettingsConfig } from "../3d/SceneLoader";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { usePortfolioTheme } from "../layout/ThemeProvider";
import { useWelcomeIntroState } from "../layout/WelcomeIntro";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";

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
  void socialLinks;
  void galleryImages;
  void doodlesVisible;
  void lightAccent;
  void darkAccent;

  const c = copy ?? DEFAULT_SECTION_COPY.hero;
  const ac = aboutCopy ?? DEFAULT_SECTION_COPY.about;
  const containerRef = useRef<HTMLElement>(null);
  const {
    gsapEnabled,
    parallaxEnabled,
    intensity,
    reducedMotion,
    scrollTo,
  } = useAnimationConfig();
  const { introRevealed } = useWelcomeIntroState();
  const { theme } = usePortfolioTheme();

  // Clean one-shot entrance on editorial HUD elements (portrait stays rock-steady)
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    if (!gsapEnabled || reducedMotion) {
      gsap.set(root.querySelectorAll(".hero-reveal"), { y: 0, opacity: 1 });
      return;
    }

    if (!introRevealed) {
      gsap.set(root.querySelectorAll(".hero-reveal"), { opacity: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      const reveals = root.querySelectorAll(".hero-reveal");
      if (reveals.length > 0) {
        gsap.fromTo(
          reveals,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            delay: 0.2,
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "transform,opacity",
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [gsapEnabled, reducedMotion, introRevealed]);

  // Smooth horizontal drift ONLY on background hollow outline typography (zero jitter on portrait)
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
            xPercent: -9 * mult,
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
    }, root);

    return () => ctx.revert();
  }, [gsapEnabled, parallaxEnabled, intensity, reducedMotion]);

  const portraitSrc = portraitImage || hero.profileImage || "";
  const giantName = (
    c.heroOutlineText?.trim() ||
    ownerName ||
    hero.heading ||
    "THIEYY"
  ).toUpperCase();

  const photoScale = Math.max(50, Math.min(220, Number(c.heroPhotoScale) || 100));
  const photoOffsetY = Math.max(
    -200,
    Math.min(200, Number(c.heroPhotoOffsetY) || 0)
  );
  const textScale = Math.max(50, Math.min(220, Number(c.heroTextScale) || 100));
  const textOffsetY = Math.max(
    -200,
    Math.min(200, Number(c.heroTextOffsetY) || 0)
  );

  const shortIntro = (hero.description || hero.subheading || "").trim();

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative h-[100dvh] min-h-[600px] max-h-[1120px] pt-16 pb-0 flex flex-col justify-end items-center overflow-hidden"
    >
      {/* Semantic H1 for SEO & accessibility */}
      <h1 className="sr-only">
        {ownerName} - {mainRole}
      </h1>

      {/* LAYER 1: WALL-TO-WALL HOLLOW OUTLINE TYPOGRAPHY */}
      <div
        aria-hidden="true"
        style={{
          top: `calc(49% + ${textOffsetY}px)`,
        }}
        className="pointer-events-none select-none absolute inset-x-0 -translate-y-1/2 z-10 overflow-hidden"
      >
        <div data-hero-stroke className="will-change-transform">
          <div className="flex w-max">
            {[0, 1].map((trackIdx) => (
              <div
                key={trackIdx}
                className="flex shrink-0 items-center animate-marquee"
                style={
                  {
                    "--duration": reducedMotion ? "0s" : "36s",
                    "--gap": "0rem",
                  } as React.CSSProperties
                }
              >
                {Array.from({ length: 6 }).map((_, i) => (
                  <span
                    key={i}
                    style={{
                      WebkitTextStroke:
                        "1.5px color-mix(in srgb, var(--fg-primary) 46%, transparent)",
                      color: "transparent",
                      fontSize: `calc(clamp(7.5rem, 22vw, 22rem) * ${textScale / 100})`,
                    }}
                    className="font-display font-bold uppercase tracking-[0.02em] leading-[0.84] whitespace-nowrap pr-14 sm:pr-24"
                  >
                    {giantName}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LAYER 2: LARGE FRAMELESS BOTTOM-ANCHORED HALFTONE CUTOUT PORTRAIT */}
      <div
        style={{
          transform: `translateY(${photoOffsetY}px) scale(${(photoScale / 100) * 1.25})`,
          transformOrigin: "bottom center",
        }}
        className="relative z-20 w-[96vw] max-w-[680px] sm:max-w-[820px] lg:max-w-[980px] h-[84vh] sm:h-[88vh] lg:h-[92vh] flex items-end justify-center pointer-events-none"
      >
        <div className="relative w-full h-full">
          {portraitSrc ? (
            <HalftoneReveal
              src={portraitSrc}
              alt={ownerName}
              theme={theme}
              fit="contain"
              cellSize={6.5}
              angle={45}
              dotScale={1.08}
              revealRadius={180}
              softness={0.62}
              reducedMotion={reducedMotion}
              sizes="(max-width: 640px) 96vw, (max-width: 1024px) 820px, 980px"
              imgClassName="drop-shadow-[0_24px_48px_rgba(0,0,0,0.35)]"
            />
          ) : (
            <div className="w-72 h-96 mx-auto mb-8 rounded-[4px] border border-dashed border-ink/20 bg-paper/40 flex items-center justify-center">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                {ac.emptyPortraitLabel}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* LAYER 3: RESTRAINED SWISS-EDITORIAL BOTTOM-LEFT SIGNATURE & DIRECT ACTIONS */}
      <div className="hero-reveal hidden md:block absolute left-6 lg:left-10 bottom-8 lg:bottom-10 z-30 max-w-xs">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
          {mainRole}
        </p>
        {shortIntro && (
          <p className="mt-2 text-xs text-muted leading-relaxed line-clamp-2">
            {shortIntro}
          </p>
        )}
        <div className="mt-4 flex items-center gap-5">
          <button
            type="button"
            onClick={() => scrollTo("#works")}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>Works</span>
            <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollTo("#archive")}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted hover:text-ink transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>Memory Archive</span>
          </button>
        </div>
      </div>

      {/* LAYER 4: VERTICAL SCROLL DOWN RAIL (Bottom-Right) */}
      <button
        type="button"
        onClick={() => scrollTo("#about")}
        aria-label="Scroll down to About Me"
        className="hero-reveal hidden sm:flex flex-col items-center gap-3 text-muted hover:text-ink transition-colors group absolute right-6 lg:right-10 bottom-8 lg:bottom-10 z-30 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span className="w-px h-14 bg-ink/25 group-hover:bg-accent transition-colors" />
        <span
          style={{ writingMode: "vertical-rl" }}
          className="font-mono text-[10px] uppercase tracking-[0.26em]"
        >
          Scroll Down
        </span>
      </button>
    </section>
  );
}
