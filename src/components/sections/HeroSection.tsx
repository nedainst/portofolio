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
        y: 28,
        opacity: 0,
      });
      return;
    }

    const ctx = gsap.context(() => {
      const portrait = root.querySelector(".hero-portrait-wrap");
      if (portrait) {
        gsap.fromTo(
          portrait,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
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

  // Layered scroll parallax: outline text drifts horizontally, portrait anchors cleanly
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

      const portraitLayer = root.querySelector<HTMLElement>(
        "[data-hero-portrait]"
      );
      if (portraitLayer) {
        gsap.to(portraitLayer, {
          y: 28 * mult,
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
      className="relative h-[100dvh] min-h-[580px] max-h-[1080px] pt-16 pb-0 flex flex-col justify-end items-center overflow-hidden"
    >
      {/* Semantic H1 for SEO & accessibility */}
      <h1 className="sr-only">
        {ownerName} - {mainRole}
      </h1>

      {/* LAYER 1: WALL-TO-WALL HOLLOW OUTLINE TYPOGRAPHY (Exact mid-frame behind portrait) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-[50%] -translate-y-1/2 z-10 overflow-hidden"
      >
        <div data-hero-stroke className="will-change-transform">
          <div
            className="flex items-center w-max animate-marquee"
            style={
              {
                "--duration": reducedMotion ? "0s" : "30s",
                "--gap": "0rem",
              } as React.CSSProperties
            }
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <span
                key={i}
                style={{
                  WebkitTextStroke:
                    "1.5px color-mix(in srgb, var(--fg-primary) 55%, transparent)",
                  color: "transparent",
                }}
                className="font-display font-bold uppercase tracking-[0.02em] leading-[0.86] text-[clamp(6rem,20vw,18.5rem)] whitespace-nowrap pr-14 sm:pr-20"
              >
                {giantName}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* LAYER 2: FRAMELESS BOTTOM-ANCHORED PORTRAIT (No box, no border, flush to bottom edge) */}
      <div
        data-hero-portrait
        className="hero-portrait-wrap relative z-20 w-[92vw] max-w-[460px] sm:max-w-[540px] lg:max-w-[620px] h-[78vh] sm:h-[82vh] lg:h-[85vh] flex items-end justify-center pointer-events-none will-change-transform"
      >
        {portraitSrc ? (
          <Image
            src={portraitSrc}
            alt={ownerName}
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 540px, 620px"
            className="object-contain object-bottom drop-shadow-[0_24px_48px_rgba(0,0,0,0.45)]"
          />
        ) : (
          <div className="w-72 h-96 mb-8 rounded-[10px] border border-dashed border-ink/20 bg-paper/40 flex items-center justify-center">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              {ac.emptyPortraitLabel}
            </span>
          </div>
        )}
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
