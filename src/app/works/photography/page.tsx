import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPortfolioData } from "@/lib/portfolio";
import { SiteShell } from "@/components/layout/SiteShell";
import { isPhotographyGalleryImage, isShortFilmProject } from "@/lib/works";
import { PhotographyFolderView } from "@/components/works/FolderCollectionClient";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData("PUBLISHED");
  const copy = data.siteSettings.sectionCopyConfig.photography;
  return {
    title: `${copy.title} - ${data.siteSettings.ownerName}`,
    description: copy.subtitle || `Photography showcase by ${data.siteSettings.ownerName}.`,
  };
}

async function PhotographyFolderLoader() {
  const data = await getPortfolioData("PUBLISHED");
  const codeProjects = data.projects.filter((p) => !isShortFilmProject(p));
  const filmProjects = data.projects.filter((p) => isShortFilmProject(p));
  const photoGallery = data.galleryImages.filter((img) => isPhotographyGalleryImage(img));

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
        copy={data.siteSettings.sectionCopyConfig.photography}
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
