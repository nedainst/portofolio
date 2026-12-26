"use client";

import React from "react";
import Image from "next/image";
import { Briefcase, GraduationCap } from "lucide-react";
import {
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from "../animations/AnimationWrappers";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { cn } from "@/lib/utils";

interface ExperienceItem {
  id: string;
  organization: string;
  position: string;
  type: string;
  description: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
}

interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string | null;
  description: string;
  startDate: string;
  endDate: string | null;
  logo?: string | null;
}

function getInstitutionMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "ED";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function isCurrentEducation(endDate: string | null): boolean {
  if (!endDate || !endDate.trim()) return true;
  return /^(now|present|sekarang|ongoing|current)$/i.test(endDate.trim());
}

export function ExperienceSection({
  experiences,
  education,
  doodlesVisible,
  copy,
}: {
  experiences: ExperienceItem[];
  education: EducationItem[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["experience"];
}) {
  void doodlesVisible;
  const c = copy ?? DEFAULT_SECTION_COPY.experience;
  if (experiences.length === 0 && education.length === 0) {
    return null;
  }

  const hasExp = experiences.length > 0;
  const hasEdu = education.length > 0;
  const hasBoth = hasExp && hasEdu;

  const hasExplicitCurrentEdu = education.some((e) =>
    isCurrentEducation(e.endDate)
  );

  return (
    <section
      id="experience"
      aria-label="Backgrounds"
      className="section-pad border-t border-ink/15 bg-canvas overflow-x-clip"
    >
      <div className="page-container">
        {/* Editorial Masthead */}
        <div className="pb-8 sm:pb-10 border-b border-ink/15 mb-10 sm:mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="min-w-0">
              {(c.number || c.eyebrow) && (
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted block mb-3">
                  {[c.number, c.eyebrow].filter(Boolean).join(" / ")}
                </span>
              )}
              <h2 className="font-display tracking-[-0.02em] leading-[0.95] text-[clamp(2.1rem,5.5vw,4.5rem)] text-balance break-words">
                <MaskedTextReveal text={c.title} trigger="scroll" />
              </h2>
            </div>

            {c.annotation && (
              <p className="font-hand text-xl sm:text-2xl text-accent leading-snug md:text-right max-w-sm">
                {c.annotation}
              </p>
            )}
          </div>
        </div>

        {/* Main Editorial Spread: Side-by-Side when both exist, 2-col grid when only one exists */}
        <div
          className={cn(
            hasBoth
              ? "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
              : "space-y-8"
          )}
        >
          {/* COLUMN 1: EXPERIENCE */}
          {hasExp && (
            <div className={cn(hasBoth ? "lg:col-span-6" : "", "min-w-0")}>
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-ink/20 mb-5">
                <div className="flex items-center gap-2.5">
                  <Briefcase
                    className="w-4 h-4 text-accent shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-ink font-semibold">
                    {c.workHeading}
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  {String(experiences.length).padStart(2, "0")}
                </span>
              </div>

              <ScrollStaggerGroup
                stagger={0.06}
                className={cn(
                  hasBoth
                    ? "space-y-4"
                    : "grid grid-cols-1 md:grid-cols-2 gap-5"
                )}
              >
                {experiences.map((exp, idx) => {
                  const period = `${exp.startDate} – ${
                    exp.isCurrent ? c.presentLabel : exp.endDate || ""
                  }`;
                  const isHighlighted = exp.isCurrent || idx === 0;

                  return (
                    <ScrollStaggerItem key={exp.id} variant="up">
                      <article
                        className={cn(
                          "group h-full rounded-[4px] border p-5 sm:p-6 transition-colors flex flex-col justify-between gap-4",
                          isHighlighted
                            ? "border-ink/25 bg-paper"
                            : "border-ink/12 bg-paper/45 hover:border-ink/25 hover:bg-paper/80"
                        )}
                      >
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={cn(
                                "inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em]",
                                exp.isCurrent
                                  ? "text-accent font-semibold"
                                  : "text-muted"
                              )}
                            >
                              {exp.isCurrent && (
                                <span
                                  aria-hidden="true"
                                  className="w-1.5 h-1.5 rounded-full bg-accent"
                                />
                              )}
                              <span>{period}</span>
                            </span>

                            {exp.type && (
                              <span className="px-2 py-0.5 rounded-[2px] border border-ink/15 bg-canvas font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                {exp.type}
                              </span>
                            )}
                          </div>

                          <div>
                            <h4 className="font-display text-2xl sm:text-[1.65rem] leading-[1.15] text-ink">
                              {exp.position}
                            </h4>
                            <p className="text-sm font-medium text-ink/75 mt-1">
                              {exp.organization}
                            </p>
                          </div>
                        </div>

                        {exp.description && (
                          <p className="text-sm text-muted leading-relaxed pt-3 border-t border-ink/10">
                            {exp.description}
                          </p>
                        )}
                      </article>
                    </ScrollStaggerItem>
                  );
                })}
              </ScrollStaggerGroup>
            </div>
          )}

          {/* COLUMN 2: EDUCATION */}
          {hasEdu && (
            <div className={cn(hasBoth ? "lg:col-span-6" : "", "min-w-0")}>
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-ink/20 mb-5">
                <div className="flex items-center gap-2.5">
                  <GraduationCap
                    className="w-4 h-4 text-accent shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-ink font-semibold">
                    {c.educationHeading}
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  {String(education.length).padStart(2, "0")}
                </span>
              </div>

              <ScrollStaggerGroup
                stagger={0.06}
                className={cn(
                  hasBoth
                    ? "space-y-4"
                    : "grid grid-cols-1 md:grid-cols-2 gap-5"
                )}
              >
                {education.map((edu, idx) => {
                  const isHighlighted = hasExplicitCurrentEdu
                    ? isCurrentEducation(edu.endDate)
                    : idx === 0;
                  const period = `${edu.startDate} – ${
                    edu.endDate || c.presentLabel
                  }`;

                  return (
                    <ScrollStaggerItem key={edu.id} variant="up">
                      <article
                        className={cn(
                          "group h-full rounded-[4px] border p-5 sm:p-6 transition-colors flex flex-col justify-between gap-4",
                          isHighlighted
                            ? "border-ink/25 bg-paper"
                            : "border-ink/12 bg-paper/45 hover:border-ink/25 hover:bg-paper/80"
                        )}
                      >
                        <div className="space-y-3.5">
                          {/* Top Row: Period + Index */}
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={cn(
                                "inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em]",
                                isHighlighted
                                  ? "text-accent font-semibold"
                                  : "text-muted"
                              )}
                            >
                              {isHighlighted && (
                                <span
                                  aria-hidden="true"
                                  className="w-1.5 h-1.5 rounded-full bg-accent"
                                />
                              )}
                              <span>{period}</span>
                            </span>

                            <span className="font-mono text-[10px] text-muted tabular-nums">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                          </div>

                          {/* Crest + Institution & Degree */}
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div
                              className={cn(
                                "relative w-11 h-11 shrink-0 rounded-[4px] border border-ink/15 overflow-hidden flex items-center justify-center mt-0.5",
                                edu.logo ? "bg-white/95 p-1" : "bg-canvas"
                              )}
                            >
                              {edu.logo ? (
                                <Image
                                  src={edu.logo}
                                  alt={`${edu.institution} logo`}
                                  fill
                                  sizes="44px"
                                  className="object-contain p-1"
                                />
                              ) : (
                                <span className="font-mono text-xs font-semibold tracking-wider text-ink/75">
                                  {getInstitutionMonogram(edu.institution)}
                                </span>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <h4 className="font-display text-2xl sm:text-[1.65rem] leading-[1.15] text-ink">
                                {edu.institution}
                              </h4>
                              {edu.degree && (
                                <p className="text-sm font-medium text-ink/75 mt-1">
                                  {edu.degree}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Footer: Description + Field Tag */}
                        {(edu.description || edu.field) && (
                          <div className="pt-3 border-t border-ink/10 flex flex-wrap items-center justify-between gap-2">
                            {edu.description && (
                              <p className="text-sm text-muted leading-relaxed">
                                {edu.description}
                              </p>
                            )}
                            {edu.field && (
                              <span className="px-2 py-0.5 rounded-[2px] border border-ink/15 bg-canvas font-mono text-[10px] uppercase tracking-[0.14em] text-ink/80 shrink-0">
                                {edu.field}
                              </span>
                            )}
                          </div>
                        )}
                      </article>
                    </ScrollStaggerItem>
                  );
                })}
              </ScrollStaggerGroup>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
