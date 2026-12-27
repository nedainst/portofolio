"use client";

import React, { useEffect } from "react";
import type { PortfolioData } from "@/lib/portfolio";
import { ThemeProvider } from "./ThemeProvider";
import { LenisGsapProvider } from "../animations/LenisGsapProvider";
import { syncPortfolioCursorEnabled } from "../ui/GlobalSmoothCursor";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

/**
 * Shared chrome wrapper for dedicated subpages (/works/*, /projects/[slug], /steam/[appid])
 * so every route shares the exact same ThemeProvider, Lenis + GSAP runtime, Navbar links,
 * Skip Link, and Swiss-Cinematic editorial Footer.
 */
export function SiteShell({
  data,
  children,
}: {
  data: PortfolioData;
  children: React.ReactNode;
}) {
  const {
    siteSettings,
    experiences,
    education,
    socialLinks,
    animationSettings,
    themeSettings,
  } = data;
  const doodlesVisible = themeSettings.doodleVisibility;
  const sectionCopy = siteSettings.sectionCopyConfig;
  const hasExperience = experiences.length > 0 || education.length > 0;
  const cursorEnabled =
    themeSettings.customCursor && animationSettings.customCursorEnabled;

  useEffect(() => {
    syncPortfolioCursorEnabled(cursorEnabled);
    return () => {
      syncPortfolioCursorEnabled(true);
    };
  }, [cursorEnabled]);

  return (
    <ThemeProvider settings={themeSettings}>
      <LenisGsapProvider settings={animationSettings}>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Navbar
          logoText={siteSettings.logoText}
          availabilityText={siteSettings.availabilityText}
          isAvailable={siteSettings.isAvailable}
          hasExperience={hasExperience}
          showGithub={sectionCopy.github.enabled}
          showSteam={sectionCopy.steam.enabled}
          showMusic={sectionCopy.music.enabled}
          showArchive={
            siteSettings.showPlayground && sectionCopy.archive.enabled !== false
          }
          doodlesVisible={doodlesVisible}
          copy={sectionCopy.nav}
        />
        <main
          id="main-content"
          tabIndex={-1}
          className="relative z-10 flex-1 outline-none pt-20 sm:pt-24"
        >
          {children}
        </main>
        <Footer
          logoText={siteSettings.logoText}
          ownerName={siteSettings.ownerName}
          socialLinks={socialLinks}
          hasExperience={hasExperience}
          showArchive={siteSettings.showPlayground}
          doodlesVisible={doodlesVisible}
          copy={sectionCopy.footer}
        />
      </LenisGsapProvider>
    </ThemeProvider>
  );
}
