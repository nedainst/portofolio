import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPortfolioData } from "@/lib/portfolio";
import { SiteShell } from "@/components/layout/SiteShell";
import { isPhotographyGalleryImage, isShortFilmProject } from "@/lib/works";
import { ShortFilmsFolderView } from "@/components/works/FolderCollectionClient";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData("PUBLISHED");
  const copy = data.siteSettings.sectionCopyConfig.films;
  return {
    title: `${copy.title} - ${data.siteSettings.ownerName}`,
    description: copy.subtitle || `Short films and video links by ${data.siteSettings.ownerName}.`,
  };
}

async function ShortFilmsFolderLoader() {
  const data = await getPortfolioData("PUBLISHED");
  const codeProjects = data.projects.filter((p) => !isShortFilmProject(p));
  const filmProjects = data.projects.filter((p) => isShortFilmProject(p));
  const photoGallery = data.galleryImages.filter((img) => isPhotographyGalleryImage(img));

  return (
    <SiteShell data={data}>
      <ShortFilmsFolderView
        films={filmProjects}
        counts={{
          projects: codeProjects.length,
          photography: photoGallery.length,
          films: filmProjects.length,
        }}
        doodlesVisible={data.themeSettings.doodleVisibility}
        copy={data.siteSettings.sectionCopyConfig.films}
      />
    </SiteShell>
  );
}

export default function ShortFilmsFolderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" aria-hidden="true" />}>
      <ShortFilmsFolderLoader />
    </Suspense>
  );
}
