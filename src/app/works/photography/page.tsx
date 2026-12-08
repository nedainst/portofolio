import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPortfolioData } from "@/lib/portfolio";
import { SiteShell } from "@/components/layout/SiteShell";
import { isArchiveGalleryImage, isShortFilmProject } from "@/lib/works";
import { PhotographyFolderView } from "@/components/works/FolderCollectionClient";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData("PUBLISHED");
  return {
    title: `Photography — ${data.siteSettings.ownerName}`,
    description: `Photography showcase and visual archive by ${data.siteSettings.ownerName}.`,
  };
}

async function PhotographyFolderLoader() {
  const data = await getPortfolioData("PUBLISHED");
  const codeProjects = data.projects.filter((p) => !isShortFilmProject(p));
  const filmProjects = data.projects.filter((p) => isShortFilmProject(p));
  const photoGallery = data.galleryImages.filter((img) => isArchiveGalleryImage(img));

  return (
    <SiteShell data={data}>
      <PhotographyFolderView
        photos={photoGallery}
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

export default function PhotographyFolderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" aria-hidden="true" />}>
      <PhotographyFolderLoader />
    </Suspense>
  );
}
