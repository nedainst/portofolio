"use client";

import React, { useEffect, useMemo } from "react";
import type { PortfolioData } from "@/lib/portfolio";
import { ThemeProvider } from "./layout/ThemeProvider";
import { LenisGsapProvider } from "./animations/LenisGsapProvider";
import { syncPortfolioCursorEnabled } from "./ui/GlobalSmoothCursor";
import { Navbar } from "./layout/Navbar";
import { useWelcomeIntroState } from "./layout/WelcomeIntro";
import { usePageTransition } from "./layout/PageTransition";
import { HeroSection } from "./sections/HeroSection";
import { AboutSection } from "./sections/AboutSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { PortfolioPortalSection } from "./sections/PortfolioPortalSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import { LanguagesSection } from "./sections/LanguagesSection";
import { PhotoCarouselSection } from "./sections/PhotoCarouselSection";
import { GithubSection } from "./sections/GithubSection";
import { SteamSection } from "./sections/SteamSection";
import { MusicSection } from "./sections/MusicSection";
import { WaifuParallaxSection } from "./parallax/WaifuParallaxSection";
import { ContactSection } from "./sections/ContactSection";
import { Footer } from "./layout/Footer";
import { MobileExperienceEnhancer } from "./layout/MobileExperienceEnhancer";
import { WaifuTourGuide } from "./ui/WaifuTourGuide";
import type { GlassFolderCardData } from "./sections/GlassFoldersRow";
import {
  isArchiveGalleryImage,
  isPhotographyGalleryImage,
  isShortFilmProject,
  isWaifuGalleryImage,
  resolveWaifuStageLayout,
} from "@/lib/works";

/**
 * ThieyyProject Two-Zone Organic Dark -> Light Portfolio:
 *
 * DARK ZONE (#030712 + dark topographic contour):
 *   Hero Parallax -> About Me (+ Discord) -> Spotlight Education & Experience Timelines
 *   -> 3D Glassmorphic Folders -> Scroll-Driven PORTOFOLIO Letter-Zoom Portal
 *
 * LIGHT ZONE (#fafafa + light topographic contour):
 *   Portfolio Segmented Carousel -> 3D Z-Axis Fly-Through Photo Gallery (Archive)
 *   -> GitHub Languages -> GitHub / Steam / Music / Showcase -> Contact Bento -> Footer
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

  const waifuImages = galleryImages.filter((img) => isWaifuGalleryImage(img));
  const tourGuidePhoto = sectionCopy.waifu.enabled
    ? resolveWaifuStageLayout(waifuImages).centerPhoto
    : null;
  const photographyImages = galleryImages.filter((img) =>
    isPhotographyGalleryImage(img)
  );
  const archiveImages = galleryImages.filter((img) =>
    isArchiveGalleryImage(img)
  );
  const hasExperience = experiences.length > 0 || education.length > 0;

  // Build live 3D Glassmorphic Folder cards strictly from THIEYY's real CMS records
  const glassFolders = useMemo<GlassFolderCardData[]>(() => {
    const codeProjects = projects.filter((p) => !isShortFilmProject(p));
    const shortFilms = projects.filter((p) => isShortFilmProject(p));

    return [
      {
        id: "projects",
        label: "Projects",
        count: codeProjects.length,
        route: "/works/projects",
        transitionTitle: "PROJECTS",
        previews: codeProjects.slice(0, 4).map((p) => ({
          id: p.id,
          url: p.thumbnail,
          title: p.title,
        })),
      },
      {
        id: "photography",
        label: sectionCopy.photography.folderLabel || "Photography",
        count: photographyImages.length,
        route: "/works/photography",
        transitionTitle: (
          sectionCopy.photography.folderLabel || "PHOTOGRAPHY"
        ).toUpperCase(),
        previews: photographyImages.slice(0, 4).map((img) => ({
          id: img.id,
          url: img.url,
          title: img.title,
        })),
      },
      {
        id: "films",
        label: sectionCopy.films.folderLabel || "Short Films",
        count: shortFilms.length,
        route: "/works/films",
        transitionTitle: (
          sectionCopy.films.folderLabel || "SHORT FILMS"
        ).toUpperCase(),
        previews: shortFilms.slice(0, 4).map((f) => ({
          id: f.id,
          url: f.thumbnail,
          title: f.title,
        })),
      },
    ];
  }, [
    projects,
    photographyImages,
    sectionCopy.photography.folderLabel,
    sectionCopy.films.folderLabel,
  ]);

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

  // Use clean native system cursor (matching reference)
  useEffect(() => {
    syncPortfolioCursorEnabled(false);
    return () => {
      syncPortfolioCursorEnabled(false);
    };
  }, []);

  const contactHighlightPhoto =
    archiveImages[0]?.url || photographyImages[0]?.url || null;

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
          showMusic={
            sectionCopy.music.enabled || sectionCopy.waifu.enabled
          }
          showArchive={
            siteSettings.showPlayground && sectionCopy.archive.enabled !== false
          }
          doodlesVisible={doodlesVisible}
          copy={sectionCopy.nav}
        />
        <main id="main-content" tabIndex={-1} className="relative z-10 flex-1 outline-none">
          {/* =================================================================
              DARK ZONE (#030712 + Dark Topographic Contour Lines)
             ================================================================= */}
          <div className="zone-dark zone-dark-topo">
            {/* 01. HERO LAYERED PARALLAX */}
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

            {/* Seamless gradient veil fading dark topographic lines in gradually above About Me */}
            <div
              aria-hidden="true"
              className="pointer-events-none relative z-[1] h-48 sm:h-56 -mb-48 sm:-mb-56 w-full bg-gradient-to-b from-[#030712] via-[#030712]/82 to-transparent"
            />

            {/* 02. ABOUT ME + LIVE DISCORD */}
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

            {/* 03. SPOTLIGHT EDUCATION & EXPERIENCE TIMELINES + 3D GLASS FOLDERS */}
            <ExperienceSection
              experiences={experiences}
              education={education}
              doodlesVisible={doodlesVisible}
              copy={sectionCopy.experience}
              folders={glassFolders}
            />

            {/* 04. SCROLL-ZOOM PORTOFOLIO LETTER PORTAL (Dark #030712 -> Light #fafafa) */}
            <PortfolioPortalSection word={sectionCopy.hero.portalWord} />
          </div>

          {/* =================================================================
              LIGHT ZONE (#fafafa + Light Topographic Contour Lines):
              PORTOFOLIO, MEMORY ARCHIVE, TECH STACK, GITHUB & STEAM
             ================================================================= */}
          <div id="light-zone-start" className="zone-light zone-light-topo">
            {/* 05. PORTFOLIO SEGMENTED CAROUSEL SHOWCASE */}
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

            {/* 06. 3D Z-AXIS FLY-THROUGH PHOTO GALLERY (MEMORY ARCHIVE) */}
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

            {/* 07. LIVE GITHUB PROGRAMMING LANGUAGES */}
            <LanguagesSection
              content={languagesContent}
              languages={programmingLanguages}
              githubUsername={sectionCopy.github.username}
              doodlesVisible={doodlesVisible}
            />

            {/* 08. DEVELOPER & GAMING PROFILES (GitHub & Steam) */}
            <GithubSection
              enabled={sectionCopy.github.enabled}
              doodlesVisible={doodlesVisible}
              copy={sectionCopy.github}
            />
            <SteamSection
              enabled={sectionCopy.steam.enabled}
              copy={sectionCopy.steam}
            />

            {/* 08B. SCROLL-ZOOM PERSONAL LETTER PORTAL (Light #fafafa -> Dark #030712) */}
            {(sectionCopy.music.enabled || sectionCopy.waifu.enabled) && (
              <PortfolioPortalSection
                id="personal-portal"
                word="PERSONAL"
                direction="light-to-dark"
                defaultLetterIndex={4}
                jumpToId="#personal-zone"
                ariaLabel="Personal Zone Portal"
              />
            )}
          </div>

          {/* =================================================================
              SEPARATE PERSONAL LOUNGE ZONE (#030712 Dark Canvas):
              FAVORITE SONGS + WAIFU SHOWCASE (Not inside Portofolio)
             ================================================================= */}
          {(sectionCopy.music.enabled || sectionCopy.waifu.enabled) && (
            <div
              id="personal-zone"
              className="zone-dark zone-dark-topo relative"
            >
              <MusicSection
                enabled={sectionCopy.music.enabled}
                doodlesVisible={doodlesVisible}
                copy={sectionCopy.music}
              />

              <WaifuParallaxSection
                enabled={sectionCopy.waifu.enabled}
                images={waifuImages}
                doodlesVisible={doodlesVisible}
                copy={sectionCopy.waifu}
                hasLandscapeBackdrop={false}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none h-20 w-full bg-gradient-to-t from-[#fafafa] to-[#030712]"
              />
            </div>
          )}

          {/* =================================================================
              CLOSING LIGHT ZONE (#fafafa): CONTACT BENTO & FOOTER
             ================================================================= */}
          <div id="contact-light-zone" className="zone-light zone-light-topo">
            {/* 09. CONTACT & FEEDBACK BENTO (Hubungi Saya) */}
            <ContactSection
              email={siteSettings.email}
              socialLinks={socialLinks}
              doodlesVisible={doodlesVisible}
              copy={sectionCopy.contact}
              featurePhotoUrl={contactHighlightPhoto}
              tourGuidePhotoUrl={tourGuidePhoto?.url ?? null}
              tourGuideName={tourGuidePhoto?.title ?? null}
              tourGuideConfig={sectionCopy.tourGuide}
            />

            {/* 10. MINIMALIST CENTERED FOOTER */}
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
          {/* Interactive Waifu Tour Guide (Roams #about -> #waifu, settles in #contact) */}
          {!isPreview && (
            <WaifuTourGuide
              photoUrl={tourGuidePhoto?.url ?? null}
              ownerName={siteSettings.ownerName}
              guideName={tourGuidePhoto?.title ?? null}
              config={sectionCopy.tourGuide}
            />
          )}
        </main>
        {!isPreview && <MobileExperienceEnhancer />}
      </LenisGsapProvider>
    </ThemeProvider>
  );
}
