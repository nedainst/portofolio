"use client";

import React from "react";
import Link from "next/link";
import BlurText from "../BlurText";
import Magnet from "../Magnet";
import {
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from "../animations/AnimationWrappers";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import {
  LanguageBrandLogo,
  resolveLanguageAccent,
} from "../ui/LanguageBrandLogo";
import {
  DoodleArrow,
  HandBracket,
  ScribbleUnderline,
  SketchStar,
} from "../ui/HandDrawnPrimitives";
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
 * SECTION 05 — PROGRAMMING LANGUAGES
 * Displays official language logos only (zero progress bars, percentages,
 * ratings, or repetitive cards). Accessible hover/focus tooltips reveal names
 * and navigate to /works filtered by that language or its linked case study.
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
  const { reducedMotion } = useAnimationConfig();
  const title = content?.sectionTitle || "Programming Languages";
  const subtitle = content?.subtitle || "";
  const annotation = content?.annotation || "technical vocabulary";

  return (
    <section
      id="skills"
      className="section-pad border-t border-ink/15 overflow-x-clip"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start lg:items-center">
          {/* Left 5 cols — Asymmetric Editorial Masthead */}
          <ScrollReveal variant="up" className="lg:col-span-5 space-y-5 min-w-0">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              <span className="text-ink">02</span>
              <span aria-hidden="true" className="h-px w-8 bg-ink/30" />
              <span className="truncate">{annotation}</span>
              {doodlesVisible && (
                <SketchStar className="w-3.5 h-3.5 text-orange shrink-0" />
              )}
            </div>

            <h2 className="font-display font-extrabold tracking-tight leading-[1.02] text-[clamp(1.4rem,3vw,2.35rem)]">
              {reducedMotion ? (
                title
              ) : (
                <BlurText
                  text={title}
                  animateBy="words"
                  effect="blur"
                  trigger="view"
                  delay={60}
                  className="inline-flex flex-wrap gap-x-[0.26em]"
                />
              )}
            </h2>

            {doodlesVisible && (
              <div className="flex items-center gap-4">
                <ScribbleUnderline
                  className="w-28 sm:w-36 text-orange/80"
                  animated={false}
                />
                <DoodleArrow
                  direction="right"
                  className="hidden lg:block w-12 h-5 text-ink/35"
                />
              </div>
            )}

            {subtitle && (
              <p className="font-hand text-xl sm:text-2xl text-muted leading-snug max-w-md">
                {subtitle}
              </p>
            )}
          </ScrollReveal>

          {/* Right 7 cols — Pure Logo Specimen Strip */}
          <div className="lg:col-span-7 min-w-0">
            {languages.length === 0 ? (
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted py-6 lg:text-right">
                No languages configured yet.
              </p>
            ) : (
              <div className="flex items-center lg:justify-end gap-4 sm:gap-6">
                {doodlesVisible && (
                  <HandBracket side="left" className="hidden sm:block" />
                )}

                <ScrollStaggerGroup
                  stagger={0.055}
                  className="flex flex-wrap items-center lg:justify-end gap-x-9 gap-y-8 sm:gap-x-12 sm:gap-y-10"
                >
                  {languages.map((lang) => {
                    const brandColor = resolveLanguageAccent(
                      lang.accentColor,
                      lang.logoKey,
                      lang.name
                    );
                    const href = lang.relatedProject
                      ? `/projects/${lang.relatedProject.slug}`
                      : "/#works";

                    return (
                      <ScrollStaggerItem key={lang.id} variant="pop">
                        <Magnet
                          disabled={reducedMotion}
                          padding={34}
                          magnetStrength={3}
                          maxOffset={10}
                          scale={1.06}
                        >
                          <Link
                            href={href}
                            aria-label={
                              lang.relatedProject
                                ? `${lang.name} — view ${lang.relatedProject.title}`
                                : `${lang.name} — filter works`
                            }
                            className="group relative inline-flex items-center justify-center min-w-[56px] min-h-[56px] p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[3px]"
                            style={{ color: brandColor }}
                          >
                            <span
                              className={cn(
                                "inline-flex items-center justify-center opacity-90 group-hover:opacity-100 group-focus-visible:opacity-100",
                                !reducedMotion &&
                                  "transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-110"
                              )}
                            >
                              <LanguageBrandLogo
                                logoKey={lang.logoKey}
                                name={lang.name}
                                className="w-10 h-10 sm:w-12 sm:h-12"
                              />
                            </span>

                            {/* Accessible Hover & Keyboard Focus Tooltip */}
                            <span
                              role="tooltip"
                              className={cn(
                                "pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 bg-ink text-canvas font-hand text-base leading-none rounded-[2px] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 z-20",
                                !reducedMotion && "transition-all duration-200"
                              )}
                            >
                              {lang.name}
                            </span>
                          </Link>
                        </Magnet>
                      </ScrollStaggerItem>
                    );
                  })}
                </ScrollStaggerGroup>

                {doodlesVisible && (
                  <HandBracket side="right" className="hidden sm:block" />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
