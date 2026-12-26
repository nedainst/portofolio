"use client";

import React, { useEffect } from "react";
import type { PortfolioData } from "@/lib/portfolio";
import { ThemeProvider } from "./layout/ThemeProvider";
import { LenisGsapProvider } from "./animations/LenisGsapProvider";
import { syncPortfolioCursorEnabled } from "./ui/GlobalSmoothCursor";
import { Navbar } from "./layout/Navbar";
import { useWelcomeIntroState } from "./layout/WelcomeIntro";
import { usePageTransition } from "./layout/PageTransition";
import { HeroSection } from "./sections/HeroSection";
import { ScrollVelocity } from "./ScrollVelocity";
import { AboutSection } from "./sections/AboutSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import { GithubSection } from "./sections/GithubSection";
import { SteamSection } from "./sections/SteamSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { MusicSection } from "./sections/MusicSection";
import {
  HorizontalShowcaseTrack,
  type HorizontalPanelItem,
} from "./layout/HorizontalShowcaseTrack";
import { LandscapeParallaxSection } from "./parallax/LandscapeParallaxSection";
import { WaifuParallaxSection } from "./parallax/WaifuParallaxSection";
import { PhotoCarouselSection } from "./sections/PhotoCarouselSection";
import { ContactSection } from "./sections/ContactSection";
import { Footer } from "./layout/Footer";
import { MobileExperienceEnhancer } from "./layout/MobileExperienceEnhancer";
import {
  isArchiveGalleryImage,
  isLandscapeGalleryImage,
  isPhotographyGalleryImage,
  isWaifuGalleryImage,
} from "@/lib/works";

/**
 * Homepage Editorial Journey (Sections 01–09):
 * 01 Welcome Intro (WelcomeHomeGate) -> 02 Navigation -> 03 Hero (React Bits Lanyard)
 * -> 04 About Me -> 05 Programming Languages -> 06 Selected Works
 * -> 07 Visual Archive -> 08 Contact -> 09 Footer.
 */
export function PortfolioShell({
  data,
  isPreview = false,
}: {
  data: PortfolioData;
  isPreview?: boolean;
}) {
  const {
    siteSettings,
    heroContent,
    lanyardSettings,
    languagesContent,
    programmingLanguages,
    aboutContent,
    projects,
    experiences,
    education,
    socialLinks,
    galleryImages,
    animationSettings,
    themeSettings,
  } = data;

  const doodlesVisible = themeSettings.doodleVisibility;
  const sectionCopy = siteSettings.sectionCopyConfig;
  const { notifyPortfolioReady } = useWelcomeIntroState();
  const { signalPageReady } = usePageTransition();

  useEffect(() => {
    signalPageReady();
  }, [signalPageReady]);
  const landscapeImages = galleryImages.filter((img) =>
    isLandscapeGalleryImage(img)
  );
  const waifuImages = galleryImages.filter((img) => isWaifuGalleryImage(img));
  const photographyImages = galleryImages.filter((img) =>
    isPhotographyGalleryImage(img)
  );
  const archiveImages = galleryImages.filter((img) =>
    isArchiveGalleryImage(img)
  );
  const hasExperience = experiences.length > 0 || education.length > 0;
  const cursorEnabled =
    !isPreview &&
    themeSettings.customCursor &&
    animationSettings.customCursorEnabled;

  useEffect(() => {
    if (!isPreview) {
      notifyPortfolioReady({
        logoText: siteSettings.logoText,
        ownerName: siteSettings.ownerName,
        mainRole: siteSettings.mainRole,
        doodlesVisible,
        copy: sectionCopy.welcome,
      });
    }
  }, [
    isPreview,
    notifyPortfolioReady,
    siteSettings.logoText,
    siteSettings.ownerName,
    siteSettings.mainRole,
    doodlesVisible,
    sectionCopy.welcome,
  ]);

  useEffect(() => {
    syncPortfolioCursorEnabled(cursorEnabled);
    return () => {
      syncPortfolioCursorEnabled(true);
    };
  }, [cursorEnabled]);

  return (
    <ThemeProvider settings={themeSettings}>
      <LenisGsapProvider settings={animationSettings}>
        {!isPreview && (
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
        )}
        <Navbar
          logoText={siteSettings.logoText}
          availabilityText={siteSettings.availabilityText}
          isAvailable={siteSettings.isAvailable}
          hasExperience={hasExperience}
          showGithub={sectionCopy.github.enabled}
          showSteam={sectionCopy.steam.enabled}
          showMusic={sectionCopy.music.enabled}
          showArchive={siteSettings.showPlayground && sectionCopy.archive.enabled !== false}
          doodlesVisible={doodlesVisible}
          copy={sectionCopy.nav}
        />
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <HeroSection
            hero={heroContent}
            lanyard={lanyardSettings}
            portraitImage={aboutContent.profileImage}
            ownerName={siteSettings.ownerName}
            mainRole={siteSettings.mainRole}
            socialLinks={socialLinks}
            galleryImages={galleryImages}
            doodlesVisible={doodlesVisible}
            lightAccent={themeSettings.lightAccent}
            darkAccent={themeSettings.darkAccent}
            copy={sectionCopy.hero}
            aboutCopy={sectionCopy.about}
          />
          <ScrollVelocity
            texts={[
              sectionCopy.hero.scrollVelocityRow1?.trim() ||
                `${siteSettings.ownerName} · ${siteSettings.mainRole} · PORTFOLIO`,
              sectionCopy.hero.scrollVelocityRow2?.trim() ||
                "WEB EXPERIENCES · VISUAL STORYTELLING · CREATIVE CODE",
            ]}
            velocity={68}
          />
          <AboutSection
            about={aboutContent}
            lanyard={lanyardSettings}
            lanyardHint={sectionCopy.hero.lanyardHint}
            lightAccent={themeSettings.lightAccent}
            darkAccent={themeSettings.darkAccent}
            ownerName={siteSettings.ownerName}
            galleryImages={galleryImages}
            doodlesVisible={doodlesVisible}
            copy={sectionCopy.about}
            showReadMoreLink={false}
          />
          <ProjectsSection
            projects={projects}
            languages={programmingLanguages}
            languagesContent={languagesContent}
            galleryImages={photographyImages}
            doodlesVisible={doodlesVisible}
            copy={sectionCopy.works}
            photographyCopy={sectionCopy.photography}
            filmsCopy={sectionCopy.films}
          />
          <HorizontalShowcaseTrack
            panels={[
              ...(sectionCopy.github.enabled
                ? [
                    {
                      id: "github",
                      label: sectionCopy.nav.github || "GitHub",
                      node: (
                        <GithubSection
                          enabled={sectionCopy.github.enabled}
                          doodlesVisible={doodlesVisible}
                          copy={sectionCopy.github}
                          inHorizontalTrack
                        />
                      ),
                    },
                  ]
                : []),
              ...(sectionCopy.steam.enabled
                ? [
                    {
                      id: "steam",
                      label: sectionCopy.nav.steam || "Steam",
                      node: (
                        <SteamSection
                          enabled={sectionCopy.steam.enabled}
                          copy={sectionCopy.steam}
                          inHorizontalTrack
                        />
                      ),
                    },
                  ]
                : []),
              ...(hasExperience
                ? [
                    {
                      id: "experience",
                      label: sectionCopy.nav.experience || "Experience",
                      node: (
                        <ExperienceSection
                          experiences={experiences}
                          education={education}
                          doodlesVisible={doodlesVisible}
                          copy={sectionCopy.experience}
                          inHorizontalTrack
                        />
                      ),
                    },
                  ]
                : []),
              ...(sectionCopy.music.enabled
                ? [
                    {
                      id: "music",
                      label: sectionCopy.nav.music || "Music",
                      node: (
                        <MusicSection
                          enabled={sectionCopy.music.enabled}
                          doodlesVisible={doodlesVisible}
                          copy={sectionCopy.music}
                          inHorizontalTrack
                        />
                      ),
                    },
                  ]
                : []),
            ] satisfies HorizontalPanelItem[]}
          />
          <LandscapeParallaxSection
            enabled={sectionCopy.landscape.enabled}
            images={landscapeImages}
            ownerName={siteSettings.ownerName}
            doodlesVisible={doodlesVisible}
            copy={sectionCopy.landscape}
            belowContent={
              <WaifuParallaxSection
                enabled={sectionCopy.waifu.enabled}
                images={waifuImages}
                doodlesVisible={doodlesVisible}
                copy={sectionCopy.waifu}
                hasLandscapeBackdrop={
                  sectionCopy.landscape.enabled && landscapeImages.length === 1
                }
              />
            }
          />
          <PhotoCarouselSection
            enabled={siteSettings.showPlayground && sectionCopy.archive.enabled !== false}
            images={archiveImages}
            doodlesVisible={doodlesVisible}
            copy={sectionCopy.archive}
            showArchiveLink={false}
          />
          <ContactSection
            email={siteSettings.email}
            socialLinks={socialLinks}
            doodlesVisible={doodlesVisible}
            copy={sectionCopy.contact}
          />
        </main>
        {!isPreview && <MobileExperienceEnhancer />}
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
