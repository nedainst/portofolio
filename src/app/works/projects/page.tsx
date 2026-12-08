import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getPortfolioData } from "@/lib/portfolio";
import { SiteShell } from "@/components/layout/SiteShell";
import { isPhotographyGalleryImage, isShortFilmProject } from "@/lib/works";
import { ProjectsFolderView } from "@/components/works/FolderCollectionClient";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData("PUBLISHED");
  return {
    title: `Projects - ${data.siteSettings.ownerName}`,
    description: `Selected software & interactive projects by ${data.siteSettings.ownerName}.`,
  };
}

async function ProjectsFolderLoader() {
  const data = await getPortfolioData("PUBLISHED");
  const codeProjects = data.projects.filter((p) => !isShortFilmProject(p));
  const filmProjects = data.projects.filter((p) => isShortFilmProject(p));
  const photoGallery = data.galleryImages.filter((img) => isPhotographyGalleryImage(img));

  return (
    <SiteShell data={data}>
      <ProjectsFolderView
        projects={codeProjects}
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

export default function ProjectsFolderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" aria-hidden="true" />}>
      <ProjectsFolderLoader />
    </Suspense>
  );
}
