"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Briefcase, GraduationCap } from "lucide-react";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import { GlassFoldersRow, type GlassFolderCardData } from "./GlassFoldersRow";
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

function isCurrentEducation(endDate: string | null): boolean {
  if (!endDate || !endDate.trim()) return true;
  return /^(now|present|sekarang|ongoing|current)$/i.test(endDate.trim());
}

/**
 * Interactive Spotlight Numbered Timelines (Education | Experience) + 3D Glass Folders:
 * - Two side-by-side vertical numbered timelines on Dark Zone (#030712)
 * - Item 1 starts illuminated with a glowing white circular badge; hovering or focusing
 *   any item smoothly transfers the bright spotlight to that row while dimming others
 */
export function ExperienceSection({
  experiences,
  education,
  doodlesVisible,
  copy,
  folders = [],
  inHorizontalTrack = false,
}: {
  experiences: ExperienceItem[];
  education: EducationItem[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["experience"];
  folders?: GlassFolderCardData[];
  inHorizontalTrack?: boolean;
}) {
  void doodlesVisible;
  void inHorizontalTrack;

  const c = copy ?? DEFAULT_SECTION_COPY.experience;
  const [activeEduIdx, setActiveEduIdx] = useState(0);
  const [activeExpIdx, setActiveExpIdx] = useState(0);

  if (experiences.length === 0 && education.length === 0 && folders.length === 0) {
    return null;
  }

  return (
    <section
      id="experience"
      aria-label="Education and Experience"
      className="relative z-10 py-10 sm:py-16"
    >
      <div className="page-container">
        {(education.length > 0 || experiences.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            {/* LEFT COLUMN: EDUCATION SPOTLIGHT TIMELINE */}
            {education.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2.5">
                  <GraduationCap
                    className="w-5 h-5 text-[#2c67ed]"
                    aria-hidden="true"
                  />
                  <h4 className="font-display font-bold text-xl text-white">
                    {c.educationHeading || "Education"}
                  </h4>
                </div>

                <ol
                  onMouseLeave={() => setActiveEduIdx(0)}
                  className="relative pl-9 space-y-6 before:content-[''] before:absolute before:left-[13px] before:top-3 before:bottom-3 before:w-px before:bg-white/15"
                >
                  {education.map((edu, idx) => {
                    const isActive = activeEduIdx === idx;
                    const activeRange = isCurrentEducation(edu.endDate);
                    const range = `${edu.startDate} - ${
                      activeRange ? c.presentLabel || "Present" : edu.endDate
                    }`;

                    return (
                      <li
                        key={edu.id}
                        tabIndex={0}
                        onClick={() => setActiveEduIdx(idx)}
                        onMouseEnter={() => setActiveEduIdx(idx)}
                        onFocus={() => setActiveEduIdx(idx)}
                        className={cn(
                          "relative rounded-2xl p-4 -mx-1 sm:-mx-2 transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                          isActive
                            ? "opacity-100 bg-white/[0.05] lg:bg-white/[0.04]"
                            : "opacity-100 bg-white/[0.025] lg:bg-transparent lg:opacity-45 lg:hover:opacity-100"
                        )}
                      >
                        {/* Circular Numbered Spotlight Badge */}
                        <span
                          className={cn(
                            "absolute -left-[29px] top-5 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums transition-all duration-300",
                            isActive
                              ? "bg-white text-[#030712] shadow-[0_0_22px_rgba(255,255,255,0.75)] scale-110"
                              : "bg-[#0b1120] text-zinc-400 border border-white/20"
                          )}
                        >
                          {idx + 1}
                        </span>

                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {edu.logo ? (
                              <div className="relative w-7 h-7 rounded-lg overflow-hidden bg-white/10 border border-white/15 shrink-0">
                                <Image
                                  src={edu.logo}
                                  alt={edu.institution}
                                  fill
                                  sizes="28px"
                                  className="object-contain p-0.5"
                                />
                              </div>
                            ) : (
                              <span className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 text-xs font-bold text-white flex items-center justify-center shrink-0">
                                {edu.institution.slice(0, 1).toUpperCase()}
                              </span>
                            )}
                            <span className="text-xs sm:text-sm font-medium text-zinc-300 truncate">
                              {edu.institution}
                            </span>
                          </div>

                          <span className="shrink-0 px-2.5 py-0.5 rounded-full border border-white/15 bg-white/[0.05] text-[11px] font-medium text-zinc-300 tabular-nums">
                            {range}
                          </span>
                        </div>

                        <h5 className="mt-2.5 font-display font-bold text-base sm:text-lg tracking-[-0.02em] text-white">
                          {edu.degree}
                        </h5>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          {edu.field && <span>{edu.field}</span>}
                          {edu.field && <span aria-hidden="true">·</span>}
                          <span className="px-2 py-0.5 rounded-full border border-white/15 bg-white/[0.04] text-[10px] font-medium text-zinc-300">
                            Education
                          </span>
                        </div>

                        {edu.description && (
                          <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                            {edu.description}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            {/* RIGHT COLUMN: EXPERIENCE SPOTLIGHT TIMELINE */}
            {experiences.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2.5">
                  <Briefcase
                    className="w-5 h-5 text-[#2c67ed]"
                    aria-hidden="true"
                  />
                  <h4 className="font-display font-bold text-xl text-white">
                    {c.workHeading || "Experience"}
                  </h4>
                </div>

                <ol
                  onMouseLeave={() => setActiveExpIdx(0)}
                  data-lenis-prevent={experiences.length > 4 ? "" : undefined}
                  className={cn(
                    "relative pl-9 space-y-5 sm:space-y-6 before:content-[''] before:absolute before:left-[13px] before:top-3 before:bottom-3 before:w-px before:bg-white/15",
                    experiences.length > 4 &&
                      "lg:max-h-[500px] lg:overflow-y-auto lg:pr-2"
                  )}
                >
                  {experiences.map((exp, idx) => {
                    const isActive = activeExpIdx === idx;
                    const range = `${exp.startDate} - ${
                      exp.isCurrent || !exp.endDate
                        ? c.presentLabel || "Present"
                        : exp.endDate
                    }`;

                    return (
                      <li
                        key={exp.id}
                        tabIndex={0}
                        onClick={() => setActiveExpIdx(idx)}
                        onMouseEnter={() => setActiveExpIdx(idx)}
                        onFocus={() => setActiveExpIdx(idx)}
                        className={cn(
                          "relative rounded-2xl p-4 -mx-1 sm:-mx-2 transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                          isActive
                            ? "opacity-100 bg-white/[0.05] lg:bg-white/[0.04]"
                            : "opacity-100 bg-white/[0.025] lg:bg-transparent lg:opacity-45 lg:hover:opacity-100"
                        )}
                      >
                        <span
                          className={cn(
                            "absolute -left-[29px] top-5 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums transition-all duration-300",
                            isActive
                              ? "bg-white text-[#030712] shadow-[0_0_22px_rgba(255,255,255,0.75)] scale-110"
                              : "bg-[#0b1120] text-zinc-400 border border-white/20"
                          )}
                        >
                          {idx + 1}
                        </span>

                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 text-xs font-bold text-white flex items-center justify-center shrink-0">
                              {exp.organization.slice(0, 1).toUpperCase()}
                            </span>
                            <span className="text-xs sm:text-sm font-medium text-zinc-300 truncate">
                              {exp.organization}
                            </span>
                          </div>

                          <span className="shrink-0 px-2.5 py-0.5 rounded-full border border-white/15 bg-white/[0.05] text-[11px] font-medium text-zinc-300 tabular-nums">
                            {range}
                          </span>
                        </div>

                        <h5 className="mt-2.5 font-display font-bold text-base sm:text-lg tracking-[-0.02em] text-white">
                          {exp.position}
                        </h5>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          <span>{exp.organization}</span>
                          <span aria-hidden="true">·</span>
                          <span className="px-2 py-0.5 rounded-full border border-white/15 bg-white/[0.04] text-[10px] font-medium text-zinc-300 capitalize">
                            {exp.type || "Experience"}
                          </span>
                        </div>

                        {exp.description && (
                          <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                            {exp.description}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>
        )}

        {/* Interactive 3D Glassmorphic Folders Row */}
        {folders.length > 0 && <GlassFoldersRow folders={folders} />}
      </div>
    </section>
  );
}
