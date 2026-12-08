import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPortfolioData } from "@/lib/portfolio";
import { SiteShell } from "@/components/layout/SiteShell";
import { isArchiveGalleryImage, isShortFilmProject } from "@/lib/works";
import { ShortFilmsFolderView } from "@/components/works/FolderCollectionClient";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData("PUBLISHED");
  return {
    title: `Short Films — ${data.siteSettings.ownerName}`,
    description: `Short films and video links by ${data.siteSettings.ownerName}.`,
  };
}

async function ShortFilmsFolderLoader() {
  const data = await getPortfolioData("PUBLISHED");
  const codeProjects = data.projects.filter((p) => !isShortFilmProject(p));
  const filmProjects = data.projects.filter((p) => isShortFilmProject(p));
  const photoGallery = data.galleryImages.filter((img) => isArchiveGalleryImage(img));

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
