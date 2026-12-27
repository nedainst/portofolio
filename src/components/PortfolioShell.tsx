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
import { LanguagesSection } from "./sections/LanguagesSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { PhotoCarouselSection } from "./sections/PhotoCarouselSection";
import { GithubSection } from "./sections/GithubSection";
import { SteamSection } from "./sections/SteamSection";
import { MusicSection } from "./sections/MusicSection";
import { LandscapeParallaxSection } from "./parallax/LandscapeParallaxSection";
import { WaifuParallaxSection } from "./parallax/WaifuParallaxSection";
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
 * ThieyyProject Editorial Journey:
 * Opening Intro -> Hero -> About -> What I Can Do -> Selected Works -> Experience
 * -> Cinematic Memory Archive -> Personal (GitHub, Steam, Music, Showcase) -> Contact -> Footer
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
      const previewImages = Array.from(
        new Set(
          [
            ...galleryImages.map((img) => img.url),
            aboutContent.profileImage || "",
          ].filter(Boolean)
        )
      ).slice(0, 2);

      notifyPortfolioReady({
        logoText: siteSettings.logoText,
        ownerName: siteSettings.ownerName,
        mainRole: siteSettings.mainRole,
        doodlesVisible,
        previewImages,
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
    galleryImages,
    aboutContent.profileImage,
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
          showArchive={
            siteSettings.showPlayground && sectionCopy.archive.enabled !== false
          }
          doodlesVisible={doodlesVisible}
          copy={sectionCopy.nav}
        />
        <main
          id="main-content"
          tabIndex={-1}
          className="relative z-10 flex-1 outline-none"
        >
          {/* 01. HOME / HERO */}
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
            velocity={64}
          />

          {/* 02. ABOUT */}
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

          {/* 03. WHAT I CAN DO (GitHub-based Programming Languages) */}
          <LanguagesSection
            content={languagesContent}
            languages={programmingLanguages}
            githubUsername={sectionCopy.github.username}
            doodlesVisible={doodlesVisible}
          />

          {/* 04. SELECTED WORKS & VISUAL COLLECTIONS */}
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

          {/* 05. EXPERIENCE & EDUCATION CHRONOLOGY */}
          <ExperienceSection
            experiences={experiences}
            education={education}
            doodlesVisible={doodlesVisible}
            copy={sectionCopy.experience}
          />

          {/* 06. SIGNATURE CINEMATIC MEMORY ARCHIVE */}
          <PhotoCarouselSection
            enabled={
              siteSettings.showPlayground &&
              sectionCopy.archive.enabled !== false
            }
            images={archiveImages}
            doodlesVisible={doodlesVisible}
            copy={sectionCopy.archive}
            showArchiveLink={false}
          />

          {/* 07. PERSONAL: GITHUB, STEAM, MUSIC & SHOWCASE */}
          <GithubSection
            enabled={sectionCopy.github.enabled}
            doodlesVisible={doodlesVisible}
            copy={sectionCopy.github}
          />
          <SteamSection
            enabled={sectionCopy.steam.enabled}
            copy={sectionCopy.steam}
          />
          <MusicSection
            enabled={sectionCopy.music.enabled}
            doodlesVisible={doodlesVisible}
            copy={sectionCopy.music}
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

          {/* 08. CONTACT & FEEDBACK */}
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
