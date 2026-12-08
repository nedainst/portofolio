"use client";

import React from "react";
import Image from "next/image";
import {
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from "../animations/AnimationWrappers";
import { SectionHeader } from "../ui/SectionHeader";
import { ScribbleUnderline } from "../ui/HandDrawnPrimitives";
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

const labelCls =
  "font-mono text-[11px] uppercase tracking-[0.2em] text-muted";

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

function Row({
  period,
  title,
  subtitle,
  tag,
  description,
}: {
  period: string;
  title: string;
  subtitle: string;
  tag?: string;
  description?: string;
}) {
  return (
    <ScrollStaggerItem variant="up">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-2 py-6 border-b border-ink/15">
        <div className="md:col-span-3 min-w-0">
          <span className={`${labelCls} block text-ink`}>{period}</span>
          {tag && (
            <span className={`${labelCls} block mt-1.5 text-accent`}>
              {tag}
            </span>
          )}
        </div>
        <div className="md:col-span-5 min-w-0">
          <h4 className="font-display text-xl font-bold leading-snug">
            {title}
          </h4>
          <p className="text-base text-muted mt-1">{subtitle}</p>
        </div>
        <div className="md:col-span-4 min-w-0">
          {description && (
            <p className="text-base text-ink/80 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
    </ScrollStaggerItem>
  );
}

function List({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <ScrollReveal variant="up">
        <h3 className="font-display text-2xl font-bold mb-5">{heading}</h3>
      </ScrollReveal>
      <ScrollStaggerGroup stagger={0.06} className="border-t border-ink/15">
        {children}
      </ScrollStaggerGroup>
    </div>
  );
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
  const c = copy ?? DEFAULT_SECTION_COPY.experience;
  if (experiences.length === 0 && education.length === 0) {
    return null;
  }

  const hasExplicitCurrent = education.some((e) =>
    isCurrentEducation(e.endDate)
  );

  return (
    <section id="experience" className="section-pad border-t border-ink/15">
      <div className="page-container">
        <SectionHeader
          number={c.number}
          eyebrow={c.eyebrow}
          title={c.title}
          aside={
            c.annotation ? (
              <span className="font-hand text-lg text-accent">
                {c.annotation}
              </span>
            ) : undefined
          }
        />

        <div className="space-y-20">
          {experiences.length > 0 && (
            <List heading={c.workHeading}>
              {experiences.map((exp) => (
                <Row
                  key={exp.id}
                  period={`${exp.startDate} – ${
                    exp.isCurrent ? c.presentLabel : exp.endDate || ""
                  }`}
                  title={exp.position}
                  subtitle={exp.organization}
                  tag={exp.type}
                  description={exp.description}
                />
              ))}
            </List>
          )}

          {/* Education: Asymmetric 12-Col Editorial Timeline with Institution Crests */}
          {education.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left 4 cols: Sticky Editorial Rail */}
              <ScrollReveal
                variant="up"
                className="lg:col-span-4 lg:sticky lg:top-28 space-y-2.5"
              >
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {c.educationHeading}
                </h3>
                {doodlesVisible && (
                  <ScribbleUnderline
                    className="w-24 text-orange/80"
                    animated={false}
                  />
                )}
              </ScrollReveal>

              {/* Right 8 cols: Numbered Vertical Timeline */}
              <ScrollStaggerGroup
                stagger={0.07}
                className="lg:col-span-8 relative min-w-0"
              >
                {education.map((edu, idx) => {
                  const isHighlighted = hasExplicitCurrent
                    ? isCurrentEducation(edu.endDate)
                    : idx === 0;
                  const isLast = idx === education.length - 1;
                  const period = `${edu.startDate} – ${edu.endDate || c.presentLabel}`;

                  return (
                    <ScrollStaggerItem key={edu.id} variant="up">
                      <div className="relative flex gap-3 sm:gap-6 pb-5 sm:pb-6 last:pb-0">
                        {/* Left Numbered Node + Connecting Hairline */}
                        <div className="relative flex flex-col items-center shrink-0 pt-3">
                          <span
                            className={cn(
                              "relative z-10 w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-colors",
                              isHighlighted
                                ? "bg-ink text-canvas ring-4 ring-accent/25"
                                : "bg-paper text-muted border border-ink/25"
                            )}
                          >
                            {idx + 1}
                          </span>
                          {!isLast && (
                            <span
                              aria-hidden="true"
                              className="w-px flex-1 bg-ink/20 mt-2"
                            />
                          )}
                        </div>

                        {/* Right Editorial Row */}
                        <div
                          className={cn(
                            "flex-1 min-w-0 p-4 sm:p-5 rounded-[4px] border active:scale-[0.985] transition-all",
                            isHighlighted
                              ? "border-ink/25 bg-paper/75"
                              : "border-ink/12 bg-paper/35 hover:border-ink/25 hover:bg-paper/60"
                          )}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-3">
                            <div className="flex items-start gap-3 sm:gap-3.5 min-w-0 flex-1">
                              {/* Crisp Institution Crest Emblem */}
                              <div
                                className={cn(
                                  "relative w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-[4px] border border-ink/15 overflow-hidden flex items-center justify-center mt-0.5",
                                  edu.logo ? "bg-white/95 p-1" : "bg-paper"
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
                                  <span className="font-mono text-xs font-bold tracking-wider text-ink/75">
                                    {getInstitutionMonogram(edu.institution)}
                                  </span>
                                )}
                              </div>

                              <div className="min-w-0">
                                <h4 className="font-display text-base sm:text-lg font-extrabold tracking-tight leading-snug text-ink">
                                  {edu.institution}
                                </h4>
                                {edu.degree && (
                                  <p className="text-sm sm:text-base font-medium text-ink/80 mt-0.5">
                                    {edu.degree}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Period Badge */}
                            <span
                              className={cn(
                                "inline-flex items-center self-start px-2.5 py-1 rounded-[2px] border font-mono text-[10px] sm:text-[11px] tracking-wider shrink-0",
                                isHighlighted
                                  ? "border-accent/40 bg-accent/10 text-accent font-semibold"
                                  : "border-ink/20 bg-canvas/80 text-muted"
                              )}
                            >
                              {period}
                            </span>
                          </div>

                          {/* Description + Field Tag */}
                          {(edu.description || edu.field) && (
                            <div className="mt-3 pt-3 border-t border-ink/10 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted leading-relaxed">
                              {edu.description && (
                                <span>{edu.description}</span>
                              )}
                              {edu.description && edu.field && (
                                <span aria-hidden="true" className="text-ink/30">
                                  •
                                </span>
                              )}
                              {edu.field && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-[2px] border border-ink/20 bg-canvas font-mono text-[10px] uppercase tracking-wider text-ink/80">
                                  {edu.field}
                                </span>
                              )}
                            </div>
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
