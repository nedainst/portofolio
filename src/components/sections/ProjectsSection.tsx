"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Camera, Film } from "lucide-react";
import { SectionHeader } from "../ui/SectionHeader";
import { SocialPlatformIcon } from "../ui/SocialBrandBadge";
import { usePageTransition } from "../layout/PageTransition";
import type { ProgrammingLanguageItem } from "./LanguagesSection";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { isShortFilmProject } from "@/lib/works";

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  thumbnail: string | null;
  category: string;
  technologiesList: string[];
  projectUrl: string | null;
  githubUrl: string | null;
  completionDate: string | null;
  featured: boolean;
  accentColor: string | null;
}

export interface FolderPhotoItem {
  id: string;
  url: string;
  title: string;
  description: string | null;
  category: string;
}

export { isShortFilmProject };

/**
 * SECTION 03: SELECTED WORKS (Swiss-Cinematic Editorial Showcase)
 * - Highlights flagship project in an asymmetric 12-column editorial spread
 * - Lists additional projects in a crisp numbered index with preview, stack, live/repo links
 * - Preserves direct Morph-transition portals to /works/projects, /works/photography, and /works/films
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
    // Sort featured projects first while preserving CMS sortOrder within ties
    code.sort((a, b) => Number(b.featured) - Number(a.featured));
    return { codeProjects: code, shortFilms: films };
  }, [projects]);

  const flagship = codeProjects[0] ?? null;
  const secondaryProjects = codeProjects.slice(1, 5);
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

        {/* 1. FLAGSHIP FEATURED PROJECT */}
        {flagship ? (
          <article className="pb-14 sm:pb-16 border-b border-ink/12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Preview Plate */}
              <div className="lg:col-span-7">
                <Link
                  href={`/projects/${flagship.slug}`}
                  onMouseEnter={() =>
                    prefetchRoute(`/projects/${flagship.slug}`)
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition(
                      `/projects/${flagship.slug}`,
                      flagship.title.toUpperCase(),
                      e.currentTarget.getBoundingClientRect()
                    );
                  }}
                  className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[3px] border border-ink/12 bg-paper focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {flagship.thumbnail ? (
                    <Image
                      src={flagship.thumbnail}
                      alt={flagship.title}
                      fill
                      sizes="(max-width: 1024px) 94vw, 56vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-8 bg-paper">
                      <span className="font-display font-bold text-3xl sm:text-4xl text-ink/25 tracking-[-0.03em] text-center">
                        {flagship.title}
                      </span>
                    </div>
                  )}
                  <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-[2px] bg-black/70 text-[#F1F0EC] font-mono text-[10px] tracking-[0.18em] uppercase">
                    01 · {flagship.featured ? "Featured" : flagship.category}
                  </span>
                </Link>
              </div>

              {/* Editorial Details */}
              <div className="lg:col-span-5 space-y-5 min-w-0">
                <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                  <span className="text-accent">{flagship.category}</span>
                  {flagship.completionDate && (
                    <>
                      <span aria-hidden="true">/</span>
                      <span>{flagship.completionDate}</span>
                    </>
                  )}
                </div>

                <h3 className="font-display font-bold tracking-[-0.03em] leading-[1.02] text-[clamp(1.75rem,3.4vw,2.85rem)] text-ink break-words">
                  <Link
                    href={`/projects/${flagship.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateWithTransition(
                        `/projects/${flagship.slug}`,
                        flagship.title.toUpperCase()
                      );
                    }}
                    className="hover:text-accent transition-colors"
                  >
                    {flagship.title}
                  </Link>
                </h3>

                <p className="text-sm sm:text-base text-muted leading-relaxed">
                  {flagship.shortDescription}
                </p>

                {flagship.technologiesList.length > 0 && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/75">
                    {flagship.technologiesList.slice(0, 6).map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                )}

                <div className="pt-3 flex flex-wrap items-center gap-4">
                  <Link
                    href={`/projects/${flagship.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateWithTransition(
                        `/projects/${flagship.slug}`,
                        flagship.title.toUpperCase()
                      );
                    }}
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[3px] bg-ink text-canvas hover:bg-accent hover:text-white font-mono text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors"
                  >
                    <span>{c.primaryCtaLabel || "Read Case Study"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>

                  {flagship.projectUrl && (
                    <a
                      href={flagship.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink hover:text-accent transition-colors"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}

                  {flagship.githubUrl && (
                    <a
                      href={flagship.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Source repository for ${flagship.title}`}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted hover:text-ink transition-colors"
                    >
                      <SocialPlatformIcon
                        presetKey="github"
                        className="w-3.5 h-3.5"
                      />
                      <span>Repo</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        ) : (
          <div className="py-12 border-y border-ink/12 text-sm text-muted">
            {c.emptyMessage}
          </div>
        )}

        {/* 2. EDITORIAL NUMBERED PROJECT INDEX (#02 - #05) */}
        {secondaryProjects.length > 0 && (
          <div className="divide-y divide-ink/12 border-b border-ink/12">
            {secondaryProjects.map((project, idx) => (
              <article
                key={project.id}
                className="group py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-center"
              >
                {/* Index & Title */}
                <div className="md:col-span-5 flex items-baseline gap-4 min-w-0">
                  <span className="font-mono text-xs tracking-[0.18em] text-accent shrink-0 tabular-nums">
                    {String(idx + 2).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold tracking-[-0.025em] text-xl sm:text-2xl text-ink group-hover:text-accent transition-colors truncate">
                      <Link
                        href={`/projects/${project.slug}`}
                        onMouseEnter={() =>
                          prefetchRoute(`/projects/${project.slug}`)
                        }
                        onClick={(e) => {
                          e.preventDefault();
                          navigateWithTransition(
                            `/projects/${project.slug}`,
                            project.title.toUpperCase()
                          );
                        }}
                      >
                        {project.title}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-sm text-muted line-clamp-2 leading-relaxed">
                      {project.shortDescription}
                    </p>
                  </div>
                </div>

                {/* Stack Metadata */}
                <div className="md:col-span-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  {project.technologiesList.slice(0, 4).map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                {/* Compact Preview & Direct Links */}
                <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-4">
                  {project.thumbnail && (
                    <Link
                      href={`/projects/${project.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateWithTransition(
                          `/projects/${project.slug}`,
                          project.title.toUpperCase()
                        );
                      }}
                      aria-label={`Open ${project.title}`}
                      className="relative w-28 h-18 sm:w-32 sm:h-20 rounded-[2px] overflow-hidden border border-ink/12 bg-paper shrink-0"
                    >
                      <Image
                        src={project.thumbnail}
                        alt={project.title}
                        fill
                        loading="lazy"
                        sizes="140px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                  )}

                  <div className="flex items-center gap-2 shrink-0">
                    {project.projectUrl && (
                      <a
                        href={project.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Live demo for ${project.title}`}
                        className="w-10 h-10 inline-flex items-center justify-center rounded-[3px] border border-ink/15 text-ink hover:border-accent hover:text-accent transition-colors"
                      >
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`GitHub repository for ${project.title}`}
                        className="w-10 h-10 inline-flex items-center justify-center rounded-[3px] border border-ink/15 text-muted hover:border-ink hover:text-ink transition-colors"
                      >
                        <SocialPlatformIcon
                          presetKey="github"
                          className="w-4 h-4"
                        />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* 3. VISUAL DISCIPLINES DOORS: PHOTOGRAPHY & SHORT FILMS */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* Photography Portal */}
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

          {/* Short Films Portal */}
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
