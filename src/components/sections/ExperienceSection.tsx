"use client";

import React from "react";
import Image from "next/image";
import { SectionHeader } from "../ui/SectionHeader";
import {
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from "../animations/AnimationWrappers";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";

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
 * SECTION 04: EXPERIENCE & EDUCATION (Swiss Editorial Chronology)
 * Clean vertical timeline driven 100% by CMS Experience and Education records.
 */
export function ExperienceSection({
  experiences,
  education,
  doodlesVisible,
  copy,
  inHorizontalTrack = false,
}: {
  experiences: ExperienceItem[];
  education: EducationItem[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["experience"];
  inHorizontalTrack?: boolean;
}) {
  void doodlesVisible;
  void inHorizontalTrack;

  const c = copy ?? DEFAULT_SECTION_COPY.experience;
  if (experiences.length === 0 && education.length === 0) {
    return null;
  }

  return (
    <section
      id="experience"
      aria-label="Experience and Education Chronology"
      className="section-pad overflow-x-clip bg-transparent"
    >
      <div className="page-container">
        <SectionHeader
          number="04"
          eyebrow={c.eyebrow || "CHRONOLOGY"}
          title={c.title || "Experience & Education."}
          aside={c.annotation || undefined}
        />

        <div className="space-y-16 sm:space-y-20">
          {/* Experience Ledger */}
          {experiences.length > 0 && (
            <div>
              <div className="mb-6 flex items-center justify-between pb-3 border-b border-ink/15">
                <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-ink font-semibold">
                  {c.workHeading || "Experience"}
                </h3>
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  {String(experiences.length).padStart(2, "0")} Entries
                </span>
              </div>

              <ScrollStaggerGroup
                stagger={0.06}
                className="divide-y divide-ink/10"
              >
                {experiences.map((exp, idx) => {
                  const range = `${exp.startDate} - ${
                    exp.isCurrent || !exp.endDate
                      ? c.presentLabel || "Present"
                      : exp.endDate
                  }`;

                  return (
                    <ScrollStaggerItem
                      key={exp.id}
                      variant="up"
                      className="py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
                    >
                      <div className="md:col-span-4 space-y-1.5">
                        <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.14em] text-muted tabular-nums">
                          {exp.isCurrent && (
                            <span
                              aria-label="Current role"
                              className="w-1.5 h-1.5 rounded-full bg-accent shrink-0"
                            />
                          )}
                          <span>{range}</span>
                        </div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                          {String(idx + 1).padStart(2, "0")} · {exp.type}
                        </p>
                      </div>

                      <div className="md:col-span-8 space-y-2 min-w-0">
                        <h4 className="font-display font-bold tracking-[-0.02em] text-xl sm:text-2xl text-ink">
                          {exp.position}
                        </h4>
                        <p className="font-editorial text-lg sm:text-xl text-accent">
                          {exp.organization}
                        </p>
                        {exp.description && (
                          <p className="pt-1 text-sm sm:text-base text-muted leading-relaxed max-w-2xl">
                            {exp.description}
                          </p>
                        )}
                      </div>
                    </ScrollStaggerItem>
                  );
                })}
              </ScrollStaggerGroup>
            </div>
          )}

          {/* Education Ledger */}
          {education.length > 0 && (
            <div>
              <div className="mb-6 flex items-center justify-between pb-3 border-b border-ink/15">
                <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-ink font-semibold">
                  {c.educationHeading || "Education"}
                </h3>
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  {String(education.length).padStart(2, "0")} Entries
                </span>
              </div>

              <ScrollStaggerGroup
                stagger={0.06}
                className="divide-y divide-ink/10"
              >
                {education.map((edu, idx) => {
                  const active = isCurrentEducation(edu.endDate);
                  const range = `${edu.startDate} - ${
                    active ? c.presentLabel || "Present" : edu.endDate
                  }`;

                  return (
                    <ScrollStaggerItem
                      key={edu.id}
                      variant="up"
                      className="py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
                    >
                      <div className="md:col-span-4 space-y-1.5">
                        <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.14em] text-muted tabular-nums">
                          {active && (
                            <span
                              aria-label="Currently enrolled"
                              className="w-1.5 h-1.5 rounded-full bg-accent shrink-0"
                            />
                          )}
                          <span>{range}</span>
                        </div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                          {String(idx + 1).padStart(2, "0")} · ACADEMIC
                        </p>
                      </div>

                      <div className="md:col-span-8 flex items-start gap-4 min-w-0">
                        {edu.logo && (
                          <div className="relative w-11 h-11 rounded-[3px] overflow-hidden border border-ink/12 bg-paper shrink-0 mt-0.5">
                            <Image
                              src={edu.logo}
                              alt={edu.institution}
                              fill
                              loading="lazy"
                              sizes="44px"
                              className="object-contain p-1"
                            />
                          </div>
                        )}
                        <div className="space-y-1.5 min-w-0">
                          <h4 className="font-display font-bold tracking-[-0.02em] text-xl sm:text-2xl text-ink">
                            {edu.institution}
                          </h4>
                          <p className="font-editorial text-lg sm:text-xl text-accent">
                            {edu.degree}
                            {edu.field ? `, ${edu.field}` : ""}
                          </p>
                          {edu.description && (
                            <p className="pt-1 text-sm sm:text-base text-muted leading-relaxed max-w-2xl">
                              {edu.description}
                            </p>
                          )}
                        </div>
                      </div>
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
