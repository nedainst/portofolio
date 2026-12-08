"use client";

import React, { useEffect } from "react";
import type { PortfolioData } from "@/lib/portfolio";
import { ThemeProvider } from "./ThemeProvider";
import { LenisGsapProvider } from "../animations/LenisGsapProvider";
import { syncPortfolioCursorEnabled } from "../ui/GlobalSmoothCursor";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

/**
 * Shared chrome wrapper for dedicated subpages (/about, /works, /projects/[slug],
 * /archive, /contact) so every route shares the same ThemeProvider, Lenis + GSAP
 * runtime, multi-page Navbar, Skip Link, and editorial Footer.
 */
export function SiteShell({
  data,
  children,
}: {
  data: PortfolioData;
  children: React.ReactNode;
}) {
  const { siteSettings, socialLinks, animationSettings, themeSettings } = data;
  const doodlesVisible = themeSettings.doodleVisibility;
  const sectionCopy = siteSettings.sectionCopyConfig;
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
          showArchive={siteSettings.showPlayground}
          doodlesVisible={doodlesVisible}
          copy={sectionCopy.nav}
        />
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none pt-20 sm:pt-24">
          {children}
        </main>
        <Footer
          logoText={siteSettings.logoText}
          ownerName={siteSettings.ownerName}
          socialLinks={socialLinks}
          showArchive={siteSettings.showPlayground}
          doodlesVisible={doodlesVisible}
          copy={sectionCopy.footer}
        />
      </LenisGsapProvider>
    </ThemeProvider>
  );
}
