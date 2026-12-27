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
                  className="inline-flex items-center gap-1.5 text-sm text-ink underline underline-offset-4 decoration-ink/25 hover:decoration-ink transition-colors"
                >
                  <span>All projects ({codeProjects.length})</span>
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

        {/* Frameless Editorial Visual Doors: Photography & Short Films */}
        <div className="mt-14 sm:mt-16 grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-12">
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
            className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-2">
              {photoCover ? (
                <Image
                  src={photoCover.url}
                  alt={pc.folderLabel || "Photography"}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 94vw, 46vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted">
                  <Camera className="w-6 h-6" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="pt-4 flex items-baseline justify-between gap-4 border-b border-ink/10 pb-4">
              <div className="min-w-0">
                <h3 className="font-display font-semibold text-xl sm:text-2xl tracking-[-0.02em] text-ink group-hover:opacity-75 transition-opacity">
                  {pc.folderLabel || "Photography"}
                </h3>
                {pc.folderTagline && (
                  <p className="mt-1 text-sm text-muted truncate">
                    {pc.folderTagline}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0 text-xs text-muted">
                <span className="tabular-nums">{galleryImages.length} frames</span>
                <ArrowUpRight
                  className="w-4 h-4 text-ink transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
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
            className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-2">
              {filmCover?.thumbnail ? (
                <Image
                  src={filmCover.thumbnail}
                  alt={fc.folderLabel || "Short Films"}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 94vw, 46vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted">
                  <Film className="w-6 h-6" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="pt-4 flex items-baseline justify-between gap-4 border-b border-ink/10 pb-4">
              <div className="min-w-0">
                <h3 className="font-display font-semibold text-xl sm:text-2xl tracking-[-0.02em] text-ink group-hover:opacity-75 transition-opacity">
                  {fc.folderLabel || "Short Films"}
                </h3>
                {fc.folderTagline && (
                  <p className="mt-1 text-sm text-muted truncate">
                    {fc.folderTagline}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0 text-xs text-muted">
                <span className="tabular-nums">{shortFilms.length} reels</span>
                <ArrowUpRight
                  className="w-4 h-4 text-ink transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
