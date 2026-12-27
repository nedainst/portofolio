"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Magnet from "../Magnet";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { usePageTransition } from "../layout/PageTransition";
import {
  LanguageBrandLogo,
  resolveLanguageAccent,
} from "../ui/LanguageBrandLogo";
import { SectionHeader } from "../ui/SectionHeader";
import { cn } from "@/lib/utils";

export interface ProgrammingLanguageItem {
  id: string;
  name: string;
  logoKey: string | null;
  accentColor: string | null;
  description: string;
  experienceLevel: string | null;
  relatedProject: {
    id: string;
    slug: string;
    title: string;
    thumbnail: string | null;
    category: string;
    accentColor: string | null;
  } | null;
}

/**
 * SECTION 02: WHAT I CAN DO (Technology Logo Showcase)
 * Displays official technology logos directly from CMS (`programmingLanguages`),
 * paired with interactive hover/click descriptions and subtle infinite marquee.
 * Zero generic Frontend/Backend/Database buckets or fake percentage bars.
 */
export function LanguagesSection({
  content,
  languages,
  doodlesVisible,
}: {
  content?: {
    sectionTitle: string;
    subtitle: string;
    annotation: string;
  };
  languages: ProgrammingLanguageItem[];
  doodlesVisible: boolean;
}) {
  void doodlesVisible;
  const { reducedMotion } = useAnimationConfig();
  const { navigateWithTransition } = usePageTransition();
  const [activeId, setActiveId] = useState<string | null>(
    languages[0]?.id ?? null
  );

  if (languages.length === 0) return null;

  const title = content?.sectionTitle?.trim() || "What I Can Do";
  const subtitle = content?.subtitle?.trim() || "";
  const annotation = content?.annotation?.trim() || "TECHNOLOGIES & CRAFT";

  const activeItem =
    languages.find((l) => l.id === activeId) ?? languages[0] ?? null;

  return (
    <section id="skills" className="section-pad overflow-x-clip bg-transparent">
      <div className="page-container">
        <SectionHeader
          number="02"
          eyebrow={annotation}
          title={title}
          aside={subtitle || undefined}
        />

        {/* Interactive Official Technology Logo Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 border-t border-l border-ink/12">
          {languages.map((lang, idx) => {
            const brandColor = resolveLanguageAccent(
              lang.accentColor,
              lang.logoKey,
              lang.name
            );
            const isSelected = activeItem?.id === lang.id;

            return (
              <button
                key={lang.id}
                type="button"
                onMouseEnter={() => setActiveId(lang.id)}
                onFocus={() => setActiveId(lang.id)}
                onClick={() => setActiveId(lang.id)}
                aria-pressed={isSelected}
                className={cn(
                  "group relative flex flex-col items-start justify-between gap-6 p-5 sm:p-6 min-h-[144px] border-r border-b border-ink/12 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
                  isSelected
                    ? "bg-paper"
                    : "bg-transparent hover:bg-paper/60"
                )}
              >
                <div className="w-full flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-muted tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-accent"
                    />
                  )}
                </div>

                <Magnet
                  disabled={reducedMotion}
                  padding={24}
                  magnetStrength={3.5}
                  maxOffset={6}
                  scale={1.06}
                >
                  <span
                    style={{ color: brandColor }}
                    className="inline-flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                  >
                    <LanguageBrandLogo
                      logoKey={lang.logoKey}
                      name={lang.name}
                      className="w-9 h-9 sm:w-10 sm:h-10"
                    />
                  </span>
                </Magnet>

                <span className="font-display font-medium text-sm text-ink truncate w-full">
                  {lang.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Editorial Description Strip for Active Technology */}
        {activeItem && (
          <div className="mt-6 pt-6 border-t border-ink/12 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-5 min-w-0">
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-display font-bold text-lg text-ink">
                  {activeItem.name}
                </span>
                {activeItem.experienceLevel && (
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                    {activeItem.experienceLevel}
                  </span>
                )}
              </div>
              {activeItem.description && (
                <p className="text-sm text-muted leading-relaxed max-w-2xl">
                  {activeItem.description}
                </p>
              )}
            </div>

            {activeItem.relatedProject && (
              <Link
                href={`/projects/${activeItem.relatedProject.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateWithTransition(
                    `/projects/${activeItem.relatedProject!.slug}`,
                    activeItem.relatedProject!.title.toUpperCase()
                  );
                }}
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink hover:text-accent transition-colors shrink-0"
              >
                <span>See in {activeItem.relatedProject.title}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}

        {/* Subtle Horizontal Marquee Strip (when 4+ technologies exist) */}
        {languages.length >= 4 && (
          <div
            aria-hidden="true"
            className="mt-10 overflow-hidden border-y border-ink/10 py-3.5 select-none"
          >
            <div className="flex w-max">
              {[0, 1].map((track) => (
                <div
                  key={track}
                  style={
                    {
                      "--duration": reducedMotion ? "0s" : "30s",
                      "--gap": "0rem",
                    } as React.CSSProperties
                  }
                  className="flex shrink-0 items-center animate-marquee"
                >
                  {languages.map((lang) => (
                    <span
                      key={`${track}-${lang.id}`}
                      className="inline-flex items-center gap-3 pr-10 font-mono text-xs uppercase tracking-[0.2em] text-muted"
                    >
                      <span className="w-1 h-1 rounded-full bg-accent/70" />
                      <span>{lang.name}</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
