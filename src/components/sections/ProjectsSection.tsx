"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Camera, Film } from "lucide-react";
import { SectionHeader } from "../ui/SectionHeader";
import {
  InteractiveProjectGallery,
  type GalleryProjectItem,
} from "../works/InteractiveProjectGallery";
import { usePageTransition } from "../layout/PageTransition";
import type { ProgrammingLanguageItem } from "./LanguagesSection";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { isShortFilmProject } from "@/lib/works";

export type ProjectItem = GalleryProjectItem;

export interface FolderPhotoItem {
  id: string;
  url: string;
  title: string;
  description: string | null;
  category: string;
}

export { isShortFilmProject };

/**
 * SECTION 03: SELECTED WORKS
 * Composes the reusable InteractiveProjectGallery backed strictly by CMS project data,
 * followed by direct Morph-transition portals to Photography and Short Films collections.
 */
export function ProjectsSection({
  projects,
  languages = [],
  languagesContent,
  galleryImages = [],
  doodlesVisible,
  copy,
  photographyCopy,
  filmsCopy,
}: {
  projects: ProjectItem[];
  languages?: ProgrammingLanguageItem[];
  languagesContent?: {
    sectionTitle: string;
    subtitle: string;
    annotation: string;
  };
  galleryImages?: FolderPhotoItem[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["works"];
  photographyCopy?: SectionCopyConfig["photography"];
  filmsCopy?: SectionCopyConfig["films"];
}) {
  void languages;
  void languagesContent;
  void doodlesVisible;

  const c = copy ?? DEFAULT_SECTION_COPY.works;
  const pc = photographyCopy ?? DEFAULT_SECTION_COPY.photography;
  const fc = filmsCopy ?? DEFAULT_SECTION_COPY.films;
  const { navigateWithTransition, prefetchRoute } = usePageTransition();

  const { codeProjects, shortFilms } = useMemo(() => {
    const code: ProjectItem[] = [];
    const films: ProjectItem[] = [];
    projects.forEach((p) => {
      if (isShortFilmProject(p)) films.push(p);
      else code.push(p);
    });
    code.sort((a, b) => Number(b.featured) - Number(a.featured));
    return { codeProjects: code, shortFilms: films };
  }, [projects]);

  const exhibitionProjects = useMemo(
    () => codeProjects.slice(0, 6),
    [codeProjects]
  );

  const photoCover = galleryImages[0] ?? null;
  const filmCover = shortFilms[0] ?? null;

  return (
    <section id="works" className="section-pad overflow-x-clip bg-transparent">
      <div className="page-container">
        <SectionHeader
          number="03"
          eyebrow={c.eyebrow || "SELECTED WORKS"}
          title={c.title || "Selected Works."}
          aside={
            <div className="flex flex-col lg:items-end gap-2">
              {c.subtitle && <p>{c.subtitle}</p>}
              {codeProjects.length > 0 && (
                <Link
                  href="/works/projects"
                  onMouseEnter={() => prefetchRoute("/works/projects")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition(
                      "/works/projects",
                      "PROJECTS",
                      e.currentTarget.getBoundingClientRect()
                    );
                  }}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink hover:text-accent transition-colors"
                >
                  <span>All Projects ({codeProjects.length})</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          }
        />

        {/* Reusable Horizontal Expanding Cinematic Project Gallery */}
        <InteractiveProjectGallery
          projects={exhibitionProjects}
          emptyMessage={c.emptyMessage}
          onPrefetchProject={(project) =>
            prefetchRoute(`/projects/${project.slug}`)
          }
          onOpenProject={(project, rect) =>
            navigateWithTransition(
              `/projects/${project.slug}`,
              project.title.toUpperCase(),
              rect
            )
          }
        />

        {/* Visual Disciplines Doors: Photography & Short Films */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <Link
            href="/works/photography"
            onMouseEnter={() => prefetchRoute("/works/photography")}
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition(
                "/works/photography",
                (pc.folderLabel || "Photography").toUpperCase(),
                e.currentTarget.getBoundingClientRect()
              );
            }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[3px] border border-ink/12 bg-paper hover:border-accent/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-2">
              {photoCover ? (
                <Image
                  src={photoCover.url}
                  alt={pc.folderLabel || "Photography"}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 94vw, 46vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted">
                  <Camera className="w-6 h-6" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="p-5 sm:p-6 flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                  {String(galleryImages.length).padStart(2, "0")} Frames
                </p>
                <h3 className="mt-1 font-display font-bold text-xl sm:text-2xl text-ink group-hover:text-accent transition-colors">
                  {pc.folderLabel || "Photography"}
                </h3>
                {pc.folderTagline && (
                  <p className="mt-1 text-xs sm:text-sm text-muted truncate">
                    {pc.folderTagline}
                  </p>
                )}
              </div>
              <ArrowUpRight
                className="w-5 h-5 text-muted group-hover:text-accent transition-colors shrink-0"
                aria-hidden="true"
              />
            </div>
          </Link>

          <Link
            href="/works/films"
            onMouseEnter={() => prefetchRoute("/works/films")}
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition(
                "/works/films",
                (fc.folderLabel || "Short Films").toUpperCase(),
                e.currentTarget.getBoundingClientRect()
              );
            }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[3px] border border-ink/12 bg-paper hover:border-accent/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-2">
              {filmCover?.thumbnail ? (
                <Image
                  src={filmCover.thumbnail}
                  alt={fc.folderLabel || "Short Films"}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 94vw, 46vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted">
                  <Film className="w-6 h-6" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="p-5 sm:p-6 flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                  {String(shortFilms.length).padStart(2, "0")} Reels
                </p>
                <h3 className="mt-1 font-display font-bold text-xl sm:text-2xl text-ink group-hover:text-accent transition-colors">
                  {fc.folderLabel || "Short Films"}
                </h3>
                {fc.folderTagline && (
                  <p className="mt-1 text-xs sm:text-sm text-muted truncate">
                    {fc.folderTagline}
                  </p>
                )}
              </div>
              <ArrowUpRight
                className="w-5 h-5 text-muted group-hover:text-accent transition-colors shrink-0"
                aria-hidden="true"
              />
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
