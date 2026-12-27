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
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            delay: 0.25,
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
      {/* Semantic H1 for SEO & accessibility without visual clutter */}
      <h1 className="sr-only">
        {ownerName} - {mainRole}
      </h1>

      {/* LAYER 1: MONUMENTAL HOLLOW OUTLINE TYPOGRAPHY BEHIND PORTRAIT */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-10 overflow-hidden"
      >
        <div data-hero-stroke className="will-change-transform">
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
                className="font-display font-bold uppercase tracking-[-0.03em] leading-[0.88] text-[clamp(5.5rem,18vw,17rem)] whitespace-nowrap pr-6"
              >
                {marqueeSegment}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* LAYER 2: CENTERED MONUMENTAL PORTRAIT */}
      <div className="relative z-20 flex-1 flex flex-col justify-end items-center w-full pointer-events-none">
        <div
          data-hero-portrait
          className="hero-portrait-wrap relative w-[86vw] max-w-[360px] sm:max-w-[430px] lg:max-w-[500px] h-[68vh] sm:h-[74vh] lg:h-[82vh] max-h-[760px] flex items-end justify-center will-change-transform"
        >
          {portraitSrc ? (
            <div
              className="relative w-full h-full overflow-hidden rounded-t-[200px] sm:rounded-t-[240px]"
              style={{
                maskImage:
                  "linear-gradient(to bottom, black 74%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, black 74%, transparent 100%)",
              }}
            >
              <Image
                src={portraitSrc}
                alt={ownerName}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 640px) 360px, (max-width: 1024px) 430px, 500px"
                className="object-cover object-top"
              />
            </div>
          ) : (
            <div className="w-full h-full rounded-t-[220px] border border-dashed border-ink/20 bg-paper/40 flex items-center justify-center">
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
