"use client";

import React, { useEffect } from "react";
import type { PortfolioData } from "@/lib/portfolio";
import { ThemeProvider } from "./ThemeProvider";
import { LenisGsapProvider } from "../animations/LenisGsapProvider";
import { syncPortfolioCursorEnabled } from "../ui/GlobalSmoothCursor";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { usePageTransition } from "./PageTransition";

/**
 * Shared chrome wrapper for dedicated subpages (/works/*, /projects/[slug], /steam/[appid])
 * Matches the main portfolio's Light Zone (#fafafa + light topographic contour lines),
 * adaptive frosted-white floating pill Navbar, native cursor, and minimalist Footer.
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
  const { signalPageReady } = usePageTransition();

  useEffect(() => {
    signalPageReady();
  }, [signalPageReady]);

  useEffect(() => {
    syncPortfolioCursorEnabled(false);
    return () => {
      syncPortfolioCursorEnabled(false);
    };
  }, []);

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
          showMusic={
            sectionCopy.music.enabled ||
            sectionCopy.landscape.enabled ||
            sectionCopy.waifu.enabled
          }
          showArchive={
            siteSettings.showPlayground && sectionCopy.archive.enabled !== false
          }
          doodlesVisible={doodlesVisible}
          copy={sectionCopy.nav}
        />
        <div
          id="light-zone-start"
          className="zone-light zone-light-topo min-h-screen flex flex-col flex-1"
        >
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
        </div>
      </LenisGsapProvider>
    </ThemeProvider>
  );
}
