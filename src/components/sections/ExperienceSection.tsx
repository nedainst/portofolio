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
 * Raw Minimal Editorial Chronology (Experience & Education)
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
      aria-label="Experience and Education"
      className="section-pad overflow-x-clip bg-transparent"
    >
      <div className="page-container">
        <SectionHeader
          title={c.title || "Experience & Education."}
          aside={c.annotation || undefined}
        />

        <div className="space-y-16 sm:space-y-20">
          {experiences.length > 0 && (
            <div>
              <h3 className="mb-4 text-xs font-medium text-muted">
                {c.workHeading || "Experience"}
              </h3>

              <ScrollStaggerGroup
                stagger={0.05}
                className="divide-y divide-ink/10 border-t border-b border-ink/10"
              >
                {experiences.map((exp) => {
                  const range = `${exp.startDate} - ${
                    exp.isCurrent || !exp.endDate
                      ? c.presentLabel || "Present"
                      : exp.endDate
                  }`;

                  return (
                    <ScrollStaggerItem
                      key={exp.id}
                      variant="up"
                      className="py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
                    >
                      <div className="md:col-span-4 font-mono text-xs text-muted tabular-nums">
                        {range}
                      </div>

                      <div className="md:col-span-8 space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="font-display font-semibold tracking-[-0.02em] text-xl sm:text-2xl text-ink">
                            {exp.position}
                          </h4>
                          <span className="text-sm text-muted">
                            {exp.organization}
                          </span>
                        </div>
                        {exp.description && (
                          <p className="pt-1 text-sm sm:text-[15px] text-muted leading-relaxed max-w-2xl">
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

          {education.length > 0 && (
            <div>
              <h3 className="mb-4 text-xs font-medium text-muted">
                {c.educationHeading || "Education"}
              </h3>

              <ScrollStaggerGroup
                stagger={0.05}
                className="divide-y divide-ink/10 border-t border-b border-ink/10"
              >
                {education.map((edu) => {
                  const active = isCurrentEducation(edu.endDate);
                  const range = `${edu.startDate} - ${
                    active ? c.presentLabel || "Present" : edu.endDate
                  }`;

                  return (
                    <ScrollStaggerItem
                      key={edu.id}
                      variant="up"
                      className="py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-start"
                    >
                      <div className="md:col-span-4 font-mono text-xs text-muted tabular-nums pt-1">
                        {range}
                      </div>

                      <div className="md:col-span-8 flex items-start gap-4 min-w-0">
                        {edu.logo && (
                          <div className="relative w-10 h-10 overflow-hidden shrink-0 mt-0.5">
                            <Image
                              src={edu.logo}
                              alt={edu.institution}
                              fill
                              loading="lazy"
                              sizes="40px"
                              className="object-contain"
                            />
                          </div>
                        )}
                        <div className="space-y-1 min-w-0">
                          <h4 className="font-display font-semibold tracking-[-0.02em] text-xl sm:text-2xl text-ink">
                            {edu.institution}
                          </h4>
                          <p className="text-sm text-ink/80">
                            {edu.degree}
                            {edu.field ? `, ${edu.field}` : ""}
                          </p>
                          {edu.description && (
                            <p className="pt-1 text-sm sm:text-[15px] text-muted leading-relaxed max-w-2xl">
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
