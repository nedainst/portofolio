"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Code2,
  Film,
} from "lucide-react";
import { type GalleryProjectItem } from "../works/InteractiveProjectGallery";
import { usePageTransition } from "../layout/PageTransition";
import { PhotoLightbox } from "../ui/PhotoLightbox";
import { SocialPlatformIcon } from "../ui/SocialBrandBadge";
import type { ProgrammingLanguageItem } from "./LanguagesSection";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { isShortFilmProject } from "@/lib/works";
import { cn } from "@/lib/utils";

export type ProjectItem = GalleryProjectItem;

export interface FolderPhotoItem {
  id: string;
  url: string;
  title: string;
  description: string | null;
  category: string;
}

export { isShortFilmProject };

type PortfolioTabKey = "projects" | "photography" | "films";

/**
 * Light-Zone Portfolio Showcase (#portfolio-content):
 * - Centered bold black "Portofolio" heading on #fafafa topographic canvas
 * - Elevated pure white segmented tab bar with solid electric blue (#2c67ed) active tab
 * - Horizontal snap carousel with floating circular electric blue < and > navigation buttons
 * - Pure white elevated rounded-2xl cards with crisp shadows & electric blue Details -> buttons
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

  const [activeTab, setActiveTab] = useState<PortfolioTabKey>("projects");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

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

  const scrollTrack = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const tabs: Array<{
    key: PortfolioTabKey;
    label: string;
    count: number;
    icon: React.ReactNode;
    allRoute: string;
    allTitle: string;
  }> = [
    {
      key: "projects",
      label: "Projects",
      count: codeProjects.length,
      icon: <Code2 className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />,
      allRoute: "/works/projects",
      allTitle: "PROJECTS",
    },
    {
      key: "photography",
      label: pc.folderLabel || "Photography",
      count: galleryImages.length,
      icon: <Camera className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />,
      allRoute: "/works/photography",
      allTitle: (pc.folderLabel || "PHOTOGRAPHY").toUpperCase(),
    },
    {
      key: "films",
      label: fc.folderLabel || "Short Films",
      count: shortFilms.length,
      icon: <Film className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />,
      allRoute: "/works/films",
      allTitle: (fc.folderLabel || "SHORT FILMS").toUpperCase(),
    },
  ];

  const activeTabMeta = tabs.find((t) => t.key === activeTab) ?? tabs[0];

  return (
    <section
      id="portfolio-content"
      aria-label="Portofolio Showcase"
      className="relative z-10 pt-16 sm:pt-24 pb-16 sm:pb-24"
    >
      {/* Keep #works anchor alias for any legacy links */}
      <span id="works" className="sr-only" aria-hidden="true" />

      <div className="page-container">
        {/* Centered Bold Black Heading */}
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display font-black tracking-[-0.03em] leading-none text-4xl sm:text-5xl text-zinc-950">
            Portofolio
          </h2>
          {c.subtitle && (
            <p className="mt-3 text-sm sm:text-base text-zinc-500">
              {c.subtitle}
            </p>
          )}
        </div>

        {/* Floating Elevated White Segmented Tab Bar */}
        <div
          role="tablist"
          aria-label="Portfolio categories"
          className="mt-8 sm:mt-10 max-w-xl mx-auto rounded-2xl light-elevated-card p-1.5 grid grid-cols-3 gap-1.5"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onMouseEnter={() => prefetchRoute(tab.allRoute)}
                onClick={() => {
                  setActiveTab(tab.key);
                  trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                }}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                  selected
                    ? "bg-[#2c67ed] text-white brand-blue-glow"
                    : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80"
                )}
              >
                {tab.icon}
                <span className="truncate max-w-full">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Horizontal Carousel Container with Floating Electric Blue Arrow Buttons */}
        <div className="relative mt-10 sm:mt-12">
          <button
            type="button"
            onClick={() => scrollTrack(-1)}
            aria-label="Scroll portfolio left"
            className="hidden md:flex absolute -left-5 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-[#2c67ed] hover:bg-[#1d4ed8] text-white items-center justify-center brand-blue-glow hover:scale-105 active:scale-95 transition-all"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => scrollTrack(1)}
            aria-label="Scroll portfolio right"
            className="hidden md:flex absolute -right-5 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-[#2c67ed] hover:bg-[#1d4ed8] text-white items-center justify-center brand-blue-glow hover:scale-105 active:scale-95 transition-all"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>

          <div
            ref={trackRef}
            className="flex gap-5 sm:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-6 pt-2 px-1 -mx-1"
          >
            {activeTab === "projects" &&
              (codeProjects.length > 0 ? (
                codeProjects.map((project) => (
                  <article
                    key={project.id}
                    onMouseEnter={() =>
                      prefetchRoute(`/projects/${project.slug}`)
                    }
                    className="snap-start shrink-0 w-[84vw] sm:w-[340px] lg:w-[365px] rounded-2xl light-elevated-card overflow-hidden flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div>
                      <div className="p-3 pb-0">
                        <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-zinc-100">
                          {project.thumbnail ? (
                            <Image
                              src={project.thumbnail}
                              alt={project.title}
                              fill
                              loading="lazy"
                              sizes="(max-width: 640px) 84vw, 365px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-200 text-zinc-400">
                              <Code2 className="w-8 h-8" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="p-5 pb-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#2c67ed]">
                            {project.category}
                          </span>
                          {project.completionDate && (
                            <span className="text-[11px] text-zinc-400 tabular-nums">
                              {project.completionDate}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-xl tracking-[-0.02em] text-zinc-950 truncate">
                          {project.title}
                        </h3>
                        <p className="text-sm text-zinc-500 leading-relaxed line-clamp-2 min-h-[42px]">
                          {project.shortDescription}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={(e) =>
                          navigateWithTransition(
                            `/projects/${project.slug}`,
                            project.title.toUpperCase(),
                            e.currentTarget.getBoundingClientRect()
                          )
                        }
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-sm font-semibold brand-blue-glow hover:scale-[1.02] active:scale-[0.98] transition-all"
                      >
                        <span>Details</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <div className="flex items-center gap-1.5">
                        {project.projectUrl && (
                          <a
                            href={project.projectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open live demo of ${project.title}`}
                            className="w-10 h-10 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center transition-colors"
                          >
                            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open GitHub repository of ${project.title}`}
                            className="w-10 h-10 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center transition-colors"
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
                ))
              ) : (
                <div className="w-full rounded-2xl light-elevated-card p-10 text-center text-sm text-zinc-500">
                  {c.emptyMessage || "No projects published yet."}
                </div>
              ))}

            {activeTab === "photography" &&
              (galleryImages.length > 0 ? (
                galleryImages.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`Inspect ${photo.title || `photo ${idx + 1}`}`}
                    className="group snap-start shrink-0 w-[84vw] sm:w-[340px] lg:w-[375px] rounded-2xl light-elevated-card p-3 text-left transition-transform duration-300 hover:-translate-y-1 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]"
                  >
                    <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-zinc-100">
                      <Image
                        src={photo.url}
                        alt={photo.title || `Photography ${idx + 1}`}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 84vw, 375px"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                  </button>
                ))
              ) : (
                <div className="w-full rounded-2xl light-elevated-card p-10 text-center text-sm text-zinc-500">
                  No photography items yet. Upload in /studio.
                </div>
              ))}

            {activeTab === "films" &&
              (shortFilms.length > 0 ? (
                shortFilms.map((film) => (
                  <article
                    key={film.id}
                    onMouseEnter={() =>
                      prefetchRoute(`/projects/${film.slug}`)
                    }
                    className="snap-start shrink-0 w-[84vw] sm:w-[340px] lg:w-[365px] rounded-2xl light-elevated-card overflow-hidden flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div>
                      <div className="p-3 pb-0">
                        <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-zinc-100">
                          {film.thumbnail ? (
                            <Image
                              src={film.thumbnail}
                              alt={film.title}
                              fill
                              loading="lazy"
                              sizes="(max-width: 640px) 84vw, 365px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-zinc-100 text-zinc-400">
                              <Film className="w-8 h-8" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="p-5 pb-4 space-y-2">
                        <span className="text-[11px] font-semibold text-[#2c67ed]">
                          Short Film
                        </span>
                        <h3 className="font-display font-bold text-xl tracking-[-0.02em] text-zinc-950 truncate">
                          {film.title}
                        </h3>
                        <p className="text-sm text-zinc-500 leading-relaxed line-clamp-2 min-h-[42px]">
                          {film.shortDescription}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2">
                      <button
                        type="button"
                        onClick={(e) =>
                          navigateWithTransition(
                            `/projects/${film.slug}`,
                            film.title.toUpperCase(),
                            e.currentTarget.getBoundingClientRect()
                          )
                        }
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-sm font-semibold brand-blue-glow hover:scale-[1.02] active:scale-[0.98] transition-all"
                      >
                        <span>Watch Reel</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <div className="w-full rounded-2xl light-elevated-card p-10 text-center text-sm text-zinc-500">
                  No short films yet. Add in /studio.
                </div>
              ))}
          </div>

          {/* Mobile Touch Carousel Controls (< md) */}
          {activeTabMeta.count > 1 && (
            <div className="mt-2 flex md:hidden items-center justify-between gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                Swipe cards · {activeTabMeta.count} items
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollTrack(-1)}
                  aria-label="Scroll portfolio left"
                  className="w-11 h-11 rounded-full bg-white border border-zinc-200 text-zinc-800 hover:border-[#2c67ed] hover:text-[#2c67ed] active:scale-95 inline-flex items-center justify-center shadow-xs transition-all"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack(1)}
                  aria-label="Scroll portfolio right"
                  className="w-11 h-11 rounded-full bg-[#2c67ed] text-white active:scale-95 inline-flex items-center justify-center brand-blue-glow transition-all"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Explore Full Collection Route Link */}
        <div className="mt-5 sm:mt-6 flex justify-center">
          <Link
            href={activeTabMeta.allRoute}
            onMouseEnter={() => prefetchRoute(activeTabMeta.allRoute)}
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition(
                activeTabMeta.allRoute,
                activeTabMeta.allTitle,
                e.currentTarget.getBoundingClientRect()
              );
            }}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold text-zinc-600 hover:text-[#2c67ed] transition-colors"
          >
            <span>
              Explore all {activeTabMeta.label} ({activeTabMeta.count})
            </span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <PhotoLightbox
        images={galleryImages}
        index={lightboxIdx}
        onIndexChange={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
      />
    </section>
  );
}
