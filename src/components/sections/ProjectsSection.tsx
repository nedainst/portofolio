"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Film, Camera, FolderCode } from "lucide-react";
import {
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from "../animations/AnimationWrappers";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { usePageTransition } from "../layout/PageTransition";
import { ScribbleUnderline } from "../ui/HandDrawnPrimitives";
import type { ProgrammingLanguageItem } from "./LanguagesSection";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { cn } from "@/lib/utils";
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

interface FolderPreviewSheet {
  id: string;
  title: string;
  image?: string | null;
  accent?: string | null;
  subtitle?: string;
}

/**
 * Tactile Folder Card modeled on the user's 3-folder reference:
 * - Sculpted folder backplate with top tab
 * - 3 peeking sheets/photos inside that fan upward smoothly on hover
 * - Translucent front folder pocket with live count + "..." pill
 * - Clicking triggers the GSAP PageTransition curtain into the folder's page
 */
function InteractiveArchiveFolder({
  href,
  label,
  count,
  tagline,
  sheets,
  icon,
  accentColor,
  reducedMotion,
  onOpen,
  onPrefetch,
}: {
  href: string;
  label: string;
  count: number;
  tagline: string;
  sheets: FolderPreviewSheet[];
  icon: React.ReactNode;
  accentColor: string;
  reducedMotion: boolean;
  onOpen: (href: string, label: string, rect?: DOMRect) => void;
  onPrefetch: (href: string) => void;
}) {
  const displaySheets = sheets.slice(0, 3);

  return (
    <motion.button
      type="button"
      onClick={(e) => onOpen(href, label, e.currentTarget.getBoundingClientRect())}
      onMouseEnter={() => onPrefetch(href)}
      onFocus={() => onPrefetch(href)}
      whileHover={reducedMotion ? undefined : { y: -6 }}
      whileTap={reducedMotion ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      aria-label={`Open ${label} folder (${count} items)`}
      className="group relative w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-2xl pt-8"
    >
      {/* Folder Stage */}
      <div className="relative w-full aspect-[1.22/1]">
        {/* 1. Folder Backplate with Classic Right Tab */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl border border-ink/20 group-hover:border-accent/60 bg-paper transition-colors duration-300 overflow-visible"
        >
          {/* Top-right sculpted tab */}
          <div className="absolute -top-6 right-0 w-[44%] h-7 rounded-t-xl border-t border-x border-ink/20 group-hover:border-accent/60 bg-paper transition-colors duration-300" />
        </div>

        {/* 2. Peeking Content Sheets Inside the Folder (Fan Upward on Hover!) */}
        <div className="absolute inset-x-4 top-2 bottom-10 pointer-events-none">
          {displaySheets.length === 0 ? (
            <div className="absolute inset-x-3 top-2 h-[72%] rounded-xl border border-dashed border-ink/25 bg-canvas/90 flex flex-col items-center justify-center gap-1.5 text-muted transition-transform duration-500 ease-out group-hover:-translate-y-4">
              {icon}
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Add in /studio
              </span>
            </div>
          ) : (
            displaySheets.map((sheet, idx) => {
              const positions = [
                "left-3 right-3 top-1 z-10 -rotate-2 group-hover:-translate-y-7 group-hover:-rotate-6",
                "left-2 right-2 top-3 z-20 rotate-1 group-hover:-translate-y-5 group-hover:rotate-3",
                "left-1 right-1 top-5 z-30 rotate-0 group-hover:-translate-y-3",
              ];
              const posCls = positions[idx % positions.length];

              return (
                <div
                  key={sheet.id}
                  className={cn(
                    "absolute h-[76%] rounded-xl overflow-hidden border border-ink/20 bg-canvas shadow-md",
                    !reducedMotion &&
                      "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    posCls
                  )}
                >
                  {sheet.image ? (
                    <Image
                      src={sheet.image}
                      alt={sheet.title}
                      fill
                      sizes="(max-width: 768px) 80vw, 28vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full p-3.5 flex flex-col justify-between bg-canvas">
                      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-muted">
                        <span className="truncate">{sheet.subtitle || label}</span>
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{
                            backgroundColor: sheet.accent || accentColor,
                          }}
                        />
                      </div>
                      <p className="font-display font-bold text-sm text-ink line-clamp-2 leading-tight">
                        {sheet.title}
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* 3. Front Frosted/Tactile Folder Pocket */}
        <div className="absolute inset-x-0 bottom-0 h-[66%] z-40 rounded-2xl border border-ink/25 bg-paper/88 dark:bg-paper/82 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] flex flex-col justify-end p-5 sm:p-6 transition-transform duration-300 group-hover:border-ink/45">
          {/* Sculpted Left Folder Lip */}
          <div
            aria-hidden="true"
            className="absolute -top-3.5 left-0 w-[44%] h-4 rounded-tl-xl rounded-tr-lg border-t border-l border-r border-ink/25 bg-paper/92 dark:bg-paper/86"
          />

          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <span className="font-display text-3xl sm:text-4xl font-extrabold leading-none tracking-tight text-ink block">
                {count}
              </span>
              <span className="font-display text-base sm:text-lg font-bold text-ink/90 block mt-1 truncate">
                {label}
              </span>
              <span className="font-hand text-base text-muted block leading-tight truncate">
                {tagline}
              </span>
            </div>

            {/* Classic "..." Open Pill */}
            <span
              aria-hidden="true"
              className="w-11 h-11 rounded-xl border border-ink/20 bg-canvas/80 group-hover:bg-ink group-hover:text-canvas group-hover:border-ink transition-colors flex items-center justify-center gap-1 shrink-0"
            >
              <span className="w-1.5 h-1.5 rounded-full border border-current" />
              <span className="w-1.5 h-1.5 rounded-full border border-current" />
              <span className="w-1.5 h-1.5 rounded-full border border-current" />
            </span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

/**
 * SECTION 06 — SELECTED WORKS (3-Folder Interactive Archive)
 * Folder 1: Projects (/works/projects)
 * Folder 2: Photography (/works/photography)
 * Folder 3: Short Films (/works/films)
 */
export function ProjectsSection({
  projects,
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
  showFilters?: boolean;
  showAllWorksLink?: boolean;
  initialLangName?: string;
}) {
  const c = copy ?? DEFAULT_SECTION_COPY.works;
  const photoCopy = photographyCopy ?? DEFAULT_SECTION_COPY.photography;
  const filmCopy = filmsCopy ?? DEFAULT_SECTION_COPY.films;
  const { reducedMotion } = useAnimationConfig();
  const { navigateWithTransition, prefetchRoute } = usePageTransition();

  const { codeProjects, filmProjects } = useMemo(() => {
    const code: ProjectItem[] = [];
    const films: ProjectItem[] = [];
    projects.forEach((p) => {
      if (isShortFilmProject(p)) films.push(p);
      else code.push(p);
    });
    return { codeProjects: code, filmProjects: films };
  }, [projects]);

  const totalItems =
    codeProjects.length + galleryImages.length + filmProjects.length;

  return (
    <section
      id="works"
      className="section-pad border-t border-ink/15 overflow-x-clip"
    >
      <div className="page-container">
        {/* Editorial Masthead */}
        <ScrollReveal
          variant="up"
          className="pb-8 sm:pb-12 border-b border-ink/15 mb-12 sm:mb-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-end">
            <div className="lg:col-span-8 min-w-0">
              <h2 className="font-display font-extrabold tracking-tight leading-[0.95] text-[clamp(1.85rem,5.5vw,4.25rem)] text-balance break-words">
                <MaskedTextReveal text={c.title} trigger="scroll" />
              </h2>
              {doodlesVisible && (
                <ScribbleUnderline className="mt-3 w-28 sm:w-36 text-orange/80" />
              )}
            </div>

            {c.subtitle && (
              <div className="lg:col-span-4 lg:text-right">
                <p className="font-hand text-xl sm:text-2xl text-muted leading-snug">
                  {c.subtitle}
                </p>
              </div>
            )}
          </div>
        </ScrollReveal>

        {/* Mobile Swipe Hint */}
        <p className="sm:hidden mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          Geser untuk melihat folder -&gt;
        </p>

        {/* 3 Interactive Archive Folders — horizontal snap deck on phone, 2-col tablet, 3-col desktop */}
        <ScrollStaggerGroup
          stagger={0.09}
          className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-9 lg:gap-12 items-end overflow-x-auto sm:overflow-visible snap-x snap-mandatory overscroll-x-contain no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 pb-4 sm:pb-0"
        >
          {/* Folder 1: Projects */}
          <ScrollStaggerItem variant="up" className="w-[80vw] max-w-[310px] shrink-0 snap-center sm:w-full sm:max-w-none sm:mx-auto">
            <InteractiveArchiveFolder
              href="/works/projects"
              label="Projects"
              count={codeProjects.length}
              tagline="web apps & interactive builds"
              accentColor="var(--accent-primary)"
              icon={<FolderCode className="w-5 h-5" />}
              reducedMotion={reducedMotion}
              onOpen={navigateWithTransition}
              onPrefetch={prefetchRoute}
              sheets={codeProjects.map((p) => ({
                id: p.id,
                title: p.title,
                image: p.thumbnail,
                accent: p.accentColor,
                subtitle: p.category,
              }))}
            />
          </ScrollStaggerItem>

          {/* Folder 2: Photography */}
          <ScrollStaggerItem variant="up" className="w-[80vw] max-w-[310px] shrink-0 snap-center sm:w-full sm:max-w-none sm:mx-auto">
            <InteractiveArchiveFolder
              href="/works/photography"
              label={photoCopy.folderLabel}
              count={galleryImages.length}
              tagline={photoCopy.folderTagline}
              accentColor="var(--accent-primary)"
              icon={<Camera className="w-5 h-5" />}
              reducedMotion={reducedMotion}
              onOpen={navigateWithTransition}
              onPrefetch={prefetchRoute}
              sheets={galleryImages.map((img) => ({
                id: img.id,
                title: img.title,
                image: img.url,
                subtitle: img.category,
              }))}
            />
          </ScrollStaggerItem>

          {/* Folder 3: Short Films */}
          <ScrollStaggerItem variant="up" className="w-[80vw] max-w-[310px] shrink-0 snap-center sm:col-span-2 sm:w-full sm:max-w-[360px] lg:col-span-1 lg:max-w-none sm:mx-auto">
            <InteractiveArchiveFolder
              href="/works/films"
              label={filmCopy.folderLabel}
              count={filmProjects.length}
              tagline={filmCopy.folderTagline}
              accentColor="var(--accent-primary)"
              icon={<Film className="w-5 h-5" />}
              reducedMotion={reducedMotion}
              onOpen={navigateWithTransition}
              onPrefetch={prefetchRoute}
              sheets={filmProjects.map((f) => ({
                id: f.id,
                title: f.title,
                image: f.thumbnail,
                accent: f.accentColor,
                subtitle: f.completionDate || "Short Film",
              }))}
            />
          </ScrollStaggerItem>
        </ScrollStaggerGroup>
      </div>
    </section>
  );
}
