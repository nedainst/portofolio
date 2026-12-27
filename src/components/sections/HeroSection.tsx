"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type LanyardSettingsConfig } from "../3d/SceneLoader";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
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
  void copy;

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
          { y: 32, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.9,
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
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            delay: 0.22,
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
            xPercent: -8 * mult,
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
          y: 36 * mult,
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
  const giantName = (ownerName || hero.heading || "THIEYY").toUpperCase();

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-[100dvh] pt-20 pb-10 sm:pt-24 sm:pb-12 flex items-center justify-center overflow-hidden"
    >
      {/* Semantic H1 for SEO & accessibility */}
      <h1 className="sr-only">
        {ownerName} - {mainRole}
      </h1>

      {/* CENTERED STAGE: Outline Typography & Portrait share the exact same vertical center */}
      <div className="relative w-full flex items-center justify-center">
        {/* LAYER 1: MONUMENTAL HOLLOW OUTLINE NAME (Locked symmetrically behind portrait center) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-10 overflow-hidden"
        >
          <div data-hero-stroke className="will-change-transform">
            <div
              className="flex items-center w-max animate-marquee"
              style={
                {
                  "--duration": reducedMotion ? "0s" : "28s",
                  "--gap": "0rem",
                } as React.CSSProperties
              }
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    WebkitTextStroke:
                      "1.6px color-mix(in srgb, var(--fg-primary) 48%, transparent)",
                    color: "transparent",
                  }}
                  className="font-display font-bold uppercase tracking-[-0.02em] leading-[0.9] text-[clamp(4.75rem,15vw,13.5rem)] whitespace-nowrap pr-12 sm:pr-16"
                >
                  {giantName}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* LAYER 2: PROPORTIONAL CENTERED 4:5 PORTRAIT */}
        <div
          data-hero-portrait
          className="hero-portrait-wrap relative z-20 w-[74vw] max-w-[300px] sm:max-w-[350px] lg:max-w-[390px] aspect-[4/5] will-change-transform"
        >
          {portraitSrc ? (
            <div className="relative w-full h-full rounded-[12px] overflow-hidden ring-1 ring-ink/15 bg-paper shadow-[0_32px_80px_-24px_rgba(0,0,0,0.65)]">
              <Image
                src={portraitSrc}
                alt={ownerName}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 640px) 300px, (max-width: 1024px) 350px, 390px"
                className="object-cover object-center"
              />
            </div>
          ) : (
            <div className="w-full h-full rounded-[12px] border border-dashed border-ink/20 bg-paper/40 flex items-center justify-center">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                {ac.emptyPortraitLabel}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* LAYER 3: VERTICAL SCROLL DOWN RAIL (Bottom-Right) */}
      <button
        type="button"
        onClick={() => scrollTo("#about")}
        aria-label="Scroll down to About Me"
        className="hero-reveal hidden sm:flex flex-col items-center gap-3 text-muted hover:text-ink transition-colors group absolute right-6 lg:right-10 bottom-8 lg:bottom-10 z-30"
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
