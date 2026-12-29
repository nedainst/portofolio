"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  Play,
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

function formatIndex(n: number): string {
  return String(n + 1).padStart(2, "0");
}

function isDirectVideoUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(url.trim());
}

function SpotlightPreviewMedia({
  item,
  isFilm,
  indexLabel,
  onOpen,
}: {
  item: ProjectItem;
  isFilm: boolean;
  indexLabel: string;
  onOpen: (rect: DOMRect) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const hasVideo = isDirectVideoUrl(item.previewVideoUrl) && !videoFailed;

  const handleMouseEnter = () => {
    if (!hasVideo || !videoRef.current) return;
    videoRef.current.play().catch(() => {});
  };

  const handleMouseLeave = () => {
    if (!hasVideo || !videoRef.current) return;
    videoRef.current.pause();
  };

  return (
    <button
      type="button"
      onClick={(e) => onOpen(e.currentTarget.getBoundingClientRect())}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={`Open ${item.title}`}
      className="group relative block w-full aspect-[16/10] rounded-2xl overflow-hidden bg-zinc-100 ring-1 ring-inset ring-zinc-950/10 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed] focus-visible:ring-offset-2"
    >
      {item.thumbnail ? (
        <Image
          src={item.thumbnail}
          alt={item.title}
          fill
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-zinc-100 to-zinc-200/80 text-zinc-400">
          {isFilm ? (
            <Film className="w-10 h-10" aria-hidden="true" />
          ) : (
            <Code2 className="w-10 h-10" aria-hidden="true" />
          )}
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500">
            {item.category || (isFilm ? "Short Film" : "Project")}
          </span>
        </div>
      )}

      {hasVideo && item.previewVideoUrl && (
        <video
          ref={videoRef}
          src={item.previewVideoUrl}
          muted
          loop
          playsInline
          preload="none"
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
      )}

      {/* Subtle framing edge vignette so light-background screenshots never bleed into the card */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-black/[0.08]"
      />

      {/* Index stamp top-left */}
      <span className="pointer-events-none absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-lg bg-zinc-950/80 backdrop-blur-sm px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-white">
        {indexLabel}
      </span>

      {/* Subtle hover open cue bottom-right */}
      <span className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 text-zinc-950 px-3.5 py-1.5 text-xs font-semibold shadow-sm ring-1 ring-zinc-950/10 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 motion-reduce:transition-none">
        {isFilm ? (
          <>
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Watch film</span>
          </>
        ) : (
          <>
            <span>Open project</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </>
        )}
      </span>
    </button>
  );
}

/**
 * Light-Zone Portfolio Showcase (#portfolio-content):
 * - Asymmetric editorial header with integrated monochrome category switcher + live counts
 * - Featured Spotlight stage (7/5 split) paired with an interactive index filmstrip rail below
 * - Crisp hairline framing so white-background screenshots remain distinct on light surfaces
 * - Zero floating arrows overlapping thumbnails; touch-friendly 44px controls & keyboard nav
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
  const [activeIndices, setActiveIndices] = useState<{
    projects: number;
    films: number;
  }>({ projects: 0, films: 0 });
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const railRef = useRef<HTMLDivElement>(null);
  const railCardRefs = useRef<Array<HTMLButtonElement | null>>([]);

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

  const activeWorkItems = activeTab === "films" ? shortFilms : codeProjects;
  const activeWorkKey: "projects" | "films" =
    activeTab === "films" ? "films" : "projects";
  const safeWorkIdx =
    activeWorkItems.length > 0
      ? Math.min(activeIndices[activeWorkKey], activeWorkItems.length - 1)
      : 0;
  const spotlightItem = activeWorkItems[safeWorkIdx] ?? null;

  const selectWorkIndex = useCallback(
    (nextIdx: number) => {
      if (activeWorkItems.length === 0) return;
      const wrapped =
        ((nextIdx % activeWorkItems.length) + activeWorkItems.length) %
        activeWorkItems.length;
      setActiveIndices((prev) => ({ ...prev, [activeWorkKey]: wrapped }));

      const cardEl = railCardRefs.current[wrapped];
      if (cardEl) {
        cardEl.scrollIntoView({
          behavior: "smooth",
          inline: "nearest",
          block: "nearest",
        });
      }
    },
    [activeWorkItems.length, activeWorkKey]
  );

  // Prefetch the currently spotlighted item route so opening feels instant
  useEffect(() => {
    if (spotlightItem) {
      prefetchRoute(`/projects/${spotlightItem.slug}`);
    }
  }, [spotlightItem, prefetchRoute]);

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
      icon: <Code2 className="w-4 h-4" aria-hidden="true" />,
      allRoute: "/works/projects",
      allTitle: "PROJECTS",
    },
    {
      key: "photography",
      label: pc.folderLabel || "Photography",
      count: galleryImages.length,
      icon: <Camera className="w-4 h-4" aria-hidden="true" />,
      allRoute: "/works/photography",
      allTitle: (pc.folderLabel || "PHOTOGRAPHY").toUpperCase(),
    },
    {
      key: "films",
      label: fc.folderLabel || "Short Films",
      count: shortFilms.length,
      icon: <Film className="w-4 h-4" aria-hidden="true" />,
      allRoute: "/works/films",
      allTitle: (fc.folderLabel || "SHORT FILMS").toUpperCase(),
    },
  ];

  const activeTabMeta = tabs.find((t) => t.key === activeTab) ?? tabs[0];

  const openItemDetail = (item: ProjectItem, rect?: DOMRect) => {
    navigateWithTransition(
      `/projects/${item.slug}`,
      item.title.toUpperCase(),
      rect
    );
  };

  return (
    <section
      id="portfolio-content"
      aria-label="Portofolio Showcase"
      className="relative z-10 pt-16 sm:pt-24 pb-16 sm:pb-24"
    >
      {/* Keep #works anchor alias for any legacy links */}
      <span id="works" className="sr-only" aria-hidden="true" />

      <div className="page-container">
        {/* Editorial Asymmetric Header + Integrated Folder Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-10 pb-8 border-b border-zinc-950/[0.08]">
          <div className="max-w-xl">
            <h2 className="font-display font-black tracking-[-0.035em] leading-[0.98] text-4xl sm:text-5xl lg:text-[3.4rem] text-zinc-950">
              Portofolio
            </h2>
            {c.subtitle && (
              <p className="mt-3 text-sm sm:text-base text-zinc-600 leading-relaxed">
                {c.subtitle}
              </p>
            )}
          </div>

          {/* Crisp Monochrome Folder Switcher with Live Item Counts */}
          <div
            role="tablist"
            aria-label="Portfolio categories"
            className="w-full lg:w-auto inline-grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-2xl bg-white p-1.5 border border-zinc-950/[0.09] shadow-[0_8px_24px_-16px_rgba(9,9,11,0.16)]"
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
                    railRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                  }}
                  className={cn(
                    "inline-flex items-center justify-center gap-1 sm:gap-2 min-h-[44px] px-2 sm:px-4 rounded-xl text-[11px] sm:text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                    selected
                      ? "bg-zinc-950 text-white shadow-sm"
                      : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80"
                  )}
                >
                  <span className="hidden sm:inline-flex shrink-0">
                    {tab.icon}
                  </span>
                  <span className="truncate">{tab.label}</span>
                  <span
                    className={cn(
                      "hidden min-[400px]:inline-block font-mono text-[10px] sm:text-[11px] tabular-nums px-1.5 py-0.5 rounded-md transition-colors shrink-0",
                      selected
                        ? "bg-white/15 text-white"
                        : "bg-zinc-100 text-zinc-500"
                    )}
                  >
                    {String(tab.count).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* PROJECTS & SHORT FILMS: Featured Spotlight Stage + Interactive Index Rail */}
        {(activeTab === "projects" || activeTab === "films") && (
          <div
            className="mt-8 sm:mt-10 space-y-6 sm:space-y-8"
            onKeyDown={(e) => {
              if (activeWorkItems.length <= 1) return;
              if (e.key === "ArrowRight") {
                e.preventDefault();
                selectWorkIndex(safeWorkIdx + 1);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                selectWorkIndex(safeWorkIdx - 1);
              }
            }}
          >
            {spotlightItem ? (
              <>
                {/* Main Spotlight Stage */}
                <article
                  key={spotlightItem.id}
                  className="rounded-3xl bg-white border border-zinc-950/[0.08] shadow-[0_24px_54px_-28px_rgba(9,9,11,0.16)] p-4 sm:p-6 lg:p-7"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                    {/* Left 7 Cols: Cinema Framed Visual Preview */}
                    <div className="lg:col-span-7">
                      <SpotlightPreviewMedia
                        item={spotlightItem}
                        isFilm={activeTab === "films"}
                        indexLabel={`${formatIndex(safeWorkIdx)} / ${String(
                          activeWorkItems.length
                        ).padStart(2, "0")}`}
                        onOpen={(rect) => openItemDetail(spotlightItem, rect)}
                      />
                    </div>

                    {/* Right 5 Cols: Editorial Project Dossier */}
                    <div className="lg:col-span-5 flex flex-col justify-between gap-6 lg:py-1">
                      <div className="space-y-4">
                        {/* Top Metadata Row */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-xs font-semibold tracking-[0.04em] uppercase text-[#2c67ed]">
                            {activeTab === "films"
                              ? "Short Film"
                              : spotlightItem.category || "Project"}
                          </span>
                          {spotlightItem.completionDate && (
                            <>
                              <span
                                aria-hidden="true"
                                className="text-zinc-300"
                              >
                                /
                              </span>
                              <span className="font-mono text-xs text-zinc-500 tabular-nums">
                                {spotlightItem.completionDate}
                              </span>
                            </>
                          )}
                          {spotlightItem.featured && (
                            <span className="ml-auto font-mono text-[10px] font-semibold uppercase tracking-[0.14em] px-2 py-0.5 rounded-md bg-zinc-950 text-white">
                              Featured
                            </span>
                          )}
                        </div>

                        {/* Unclipped Readable Display Title */}
                        <h3 className="font-display font-bold text-2xl sm:text-[1.85rem] tracking-[-0.025em] leading-[1.15] text-zinc-950">
                          {spotlightItem.title}
                        </h3>

                        {/* Description rendered cleanly only when content exists */}
                        {spotlightItem.shortDescription?.trim() && (
                          <p className="text-sm sm:text-[15px] text-zinc-600 leading-relaxed line-clamp-3">
                            {spotlightItem.shortDescription}
                          </p>
                        )}

                        {/* Real Tech Stack Chips from CMS */}
                        {spotlightItem.technologiesList?.length > 0 && (
                          <div className="pt-1">
                            <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 mb-2">
                              Built with
                            </span>
                            <ul className="flex flex-wrap gap-1.5">
                              {spotlightItem.technologiesList
                                .slice(0, 6)
                                .map((tech) => (
                                  <li
                                    key={tech}
                                    className="px-2.5 py-1 rounded-lg bg-zinc-100/90 border border-zinc-950/[0.06] text-xs font-medium text-zinc-700"
                                  >
                                    {tech}
                                  </li>
                                ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Primary + Secondary Action Bar */}
                      <div className="pt-4 border-t border-zinc-950/[0.07] flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={(e) =>
                            openItemDetail(
                              spotlightItem,
                              e.currentTarget.getBoundingClientRect()
                            )
                          }
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-sm font-semibold brand-blue-glow active:scale-[0.98] transition-all flex-1 sm:flex-initial"
                        >
                          <span>
                            {activeTab === "films"
                              ? "Watch Short Film"
                              : "View Case Study"}
                          </span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>

                        <div className="flex items-center gap-2">
                          {spotlightItem.projectUrl && (
                            <a
                              href={spotlightItem.projectUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open live demo of ${spotlightItem.title}`}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-zinc-800 text-xs font-semibold transition-colors"
                            >
                              <span>Live</span>
                              <ArrowUpRight
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                            </a>
                          )}
                          {spotlightItem.githubUrl && (
                            <a
                              href={spotlightItem.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open GitHub repository of ${spotlightItem.title}`}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-zinc-800 text-xs font-semibold transition-colors"
                            >
                              <SocialPlatformIcon
                                presetKey="github"
                                className="w-4 h-4"
                              />
                              <span className="hidden sm:inline">Code</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>

                {/* Interactive Index Filmstrip Rail (shown when > 1 item) */}
                {activeWorkItems.length > 1 && (
                  <div className="space-y-3.5">
                    {/* Dedicated Controls Header (never overlaps thumbnails) */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-semibold tracking-[0.14em] text-zinc-950 tabular-nums">
                          {formatIndex(safeWorkIdx)} /{" "}
                          {String(activeWorkItems.length).padStart(2, "0")}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-px bg-zinc-300"
                        />
                        <span className="text-xs text-zinc-500">
                          Pilih karya untuk melihat preview
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => selectWorkIndex(safeWorkIdx - 1)}
                          aria-label="Previous work"
                          className="w-11 h-11 rounded-full bg-white border border-zinc-950/12 text-zinc-800 hover:border-zinc-950 hover:bg-zinc-950 hover:text-white active:scale-95 inline-flex items-center justify-center transition-all"
                        >
                          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => selectWorkIndex(safeWorkIdx + 1)}
                          aria-label="Next work"
                          className="w-11 h-11 rounded-full bg-white border border-zinc-950/12 text-zinc-800 hover:border-zinc-950 hover:bg-zinc-950 hover:text-white active:scale-95 inline-flex items-center justify-center transition-all"
                        >
                          <ChevronRight
                            className="w-4 h-4"
                            aria-hidden="true"
                          />
                        </button>
                        <Link
                          href={activeTabMeta.allRoute}
                          onMouseEnter={() =>
                            prefetchRoute(activeTabMeta.allRoute)
                          }
                          onClick={(e) => {
                            e.preventDefault();
                            navigateWithTransition(
                              activeTabMeta.allRoute,
                              activeTabMeta.allTitle,
                              e.currentTarget.getBoundingClientRect()
                            );
                          }}
                          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-white border border-zinc-950/12 text-xs font-semibold text-zinc-800 hover:border-[#2c67ed] hover:text-[#2c67ed] transition-colors"
                        >
                          <span>All {activeTabMeta.label}</span>
                          <ArrowUpRight
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </div>

                    {/* Horizontal Tactile Filmstrip */}
                    <div
                      ref={railRef}
                      className="flex gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 pt-0.5 px-0.5 -mx-0.5"
                    >
                      {activeWorkItems.map((item, idx) => {
                        const isActive = idx === safeWorkIdx;
                        return (
                          <button
                            key={item.id}
                            ref={(el) => {
                              railCardRefs.current[idx] = el;
                            }}
                            type="button"
                            onMouseEnter={() =>
                              prefetchRoute(`/projects/${item.slug}`)
                            }
                            onClick={(e) => {
                              if (isActive) {
                                openItemDetail(
                                  item,
                                  e.currentTarget.getBoundingClientRect()
                                );
                              } else {
                                selectWorkIndex(idx);
                              }
                            }}
                            aria-pressed={isActive}
                            className={cn(
                              "group snap-start shrink-0 w-[68vw] sm:w-[248px] lg:w-[264px] rounded-2xl p-2.5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                              isActive
                                ? "bg-white ring-2 ring-[#2c67ed] shadow-[0_14px_30px_-18px_rgba(44,103,237,0.45)]"
                                : "bg-white/85 hover:bg-white border border-zinc-950/[0.08] hover:border-zinc-950/20"
                            )}
                          >
                            <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-zinc-100 ring-1 ring-inset ring-black/[0.07]">
                              {item.thumbnail ? (
                                <Image
                                  src={item.thumbnail}
                                  alt={item.title}
                                  fill
                                  loading="lazy"
                                  sizes="(max-width: 640px) 68vw, 264px"
                                  className="object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-400">
                                  {activeTab === "films" ? (
                                    <Film
                                      className="w-6 h-6"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Code2
                                      className="w-6 h-6"
                                      aria-hidden="true"
                                    />
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="pt-2.5 px-1 space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={cn(
                                    "font-mono text-[10px] font-semibold tracking-[0.12em]",
                                    isActive
                                      ? "text-[#2c67ed]"
                                      : "text-zinc-400"
                                  )}
                                >
                                  {formatIndex(idx)}
                                </span>
                                <span className="text-[11px] font-medium text-zinc-500 truncate">
                                  {activeTab === "films"
                                    ? "Short Film"
                                    : item.category}
                                </span>
                              </div>
                              <p className="font-display font-bold text-sm leading-snug text-zinc-950 line-clamp-2 min-h-[2.45rem]">
                                {item.title}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-3xl bg-white border border-zinc-950/[0.08] p-10 sm:p-14 text-center space-y-2">
                <p className="font-display font-bold text-lg text-zinc-900">
                  {activeTab === "films"
                    ? "Belum ada short film yang dipublikasikan"
                    : c.emptyMessage || "Belum ada project yang dipublikasikan"}
                </p>
                <p className="text-sm text-zinc-500">
                  Tambahkan karya baru melalui halaman /studio agar muncul di
                  sini.
                </p>
              </div>
            )}
          </div>
        )}

        {/* PHOTOGRAPHY: Asymmetric Editorial Gallery */}
        {activeTab === "photography" && (
          <div className="mt-8 sm:mt-10 space-y-6">
            {galleryImages.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
                  {galleryImages.slice(0, 5).map((photo, idx) => {
                    const isOnly = galleryImages.length === 1;
                    const isLead = idx === 0 && galleryImages.length > 1;
                    const isSecond = idx === 1 && galleryImages.length > 1;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        aria-label={`Inspect ${
                          photo.title || `photo ${idx + 1}`
                        }`}
                        className={cn(
                          "group relative rounded-2xl overflow-hidden bg-zinc-100 ring-1 ring-inset ring-zinc-950/10 text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                          isOnly
                            ? "sm:col-span-2 lg:col-span-8 lg:col-start-3 aspect-[16/10]"
                            : isLead
                              ? "sm:col-span-2 lg:col-span-7 aspect-[16/10]"
                              : isSecond
                                ? "sm:col-span-2 lg:col-span-5 aspect-[16/10] lg:aspect-auto lg:min-h-[320px]"
                                : "lg:col-span-4 aspect-[4/3]"
                        )}
                      >
                        <Image
                          src={photo.url}
                          alt={photo.title || `Photography ${idx + 1}`}
                          fill
                          loading="lazy"
                          sizes={
                            isLead
                              ? "(max-width: 1024px) 100vw, 58vw"
                              : "(max-width: 640px) 100vw, 33vw"
                          }
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-zinc-950/75 via-zinc-950/20 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
                          <span className="block font-mono text-[10px] tracking-[0.14em] uppercase text-white/75">
                            {formatIndex(idx)} · {photo.category || "Photo"}
                          </span>
                          {photo.title && (
                            <span className="block text-sm font-semibold text-white truncate mt-0.5">
                              {photo.title}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end">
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
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-white border border-zinc-950/12 text-xs font-semibold text-zinc-800 hover:border-[#2c67ed] hover:text-[#2c67ed] transition-colors"
                  >
                    <span>
                      Explore all {activeTabMeta.label} ({activeTabMeta.count})
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </>
            ) : (
              <div className="rounded-3xl bg-white border border-zinc-950/[0.08] p-10 sm:p-14 text-center space-y-2">
                <p className="font-display font-bold text-lg text-zinc-900">
                  Belum ada foto di galeri Photography
                </p>
                <p className="text-sm text-zinc-500">
                  Unggah foto melalui halaman /studio agar tampil di galeri ini.
                </p>
              </div>
            )}
          </div>
        )}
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
