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

/** Vertical directional flow arrow connecting two diagram nodes */
function FlowArrow({
  active = false,
  heightClass = "h-8 sm:h-10",
}: {
  active?: boolean;
  heightClass?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex flex-col items-center justify-center select-none",
        heightClass
      )}
    >
      <span
        className={cn(
          "w-[1.5px] flex-1",
          active ? "bg-accent/70" : "bg-ink/25"
        )}
      />
      <svg
        width="10"
        height="7"
        viewBox="0 0 10 7"
        fill="none"
        className={cn(
          "-mt-[1px] shrink-0",
          active ? "text-accent" : "text-ink/40"
        )}
      >
        <path d="M5 7L0.5 0.5H9.5L5 7Z" fill="currentColor" />
      </svg>
    </div>
  );
}

/** Top / Bottom connection port dot on a schematic node */
function NodePort({
  position,
  active = false,
}: {
  position: "top" | "bottom";
  active?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border-2 bg-canvas z-10",
        position === "top" ? "-top-[5px]" : "-bottom-[5px]",
        active ? "border-accent" : "border-ink/35"
      )}
    />
  );
}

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
      aria-label="Backgrounds Flow Diagram"
      className={cn(
        "bg-transparent overflow-x-clip w-full",
        inHorizontalTrack ? "py-10 lg:py-4" : "section-pad"
      )}
    >
      <div className="page-container">
        {/* Editorial Masthead */}
        <div
          className={cn(
            inHorizontalTrack ? "mb-5 lg:mb-6" : "mb-10 sm:mb-12"
          )}
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="min-w-0">
              <h2
                className={cn(
                  "font-display tracking-[-0.02em] leading-[0.95] text-balance break-words",
                  inHorizontalTrack
                    ? "text-[clamp(1.85rem,3.4vw,2.85rem)]"
                    : "text-[clamp(2.1rem,5.5vw,4.5rem)]"
                )}
              >
                <MaskedTextReveal text={c.title} trigger="scroll" />
              </h2>
            </div>

            {c.annotation && (
              <p className="font-hand text-sm sm:text-base text-accent leading-snug md:text-right max-w-sm">
                {c.annotation}
              </p>
            )}
          </div>
        </div>

        {/* Architectural Dot-Grid Flow Diagram Canvas */}
        <div
          data-lenis-prevent={inHorizontalTrack ? "" : undefined}
          className={cn(
            "relative rounded-[6px] border border-ink/15 bg-paper/35",
            inHorizontalTrack
              ? "p-4 sm:p-6 lg:max-h-[calc(100dvh-13.5rem)] lg:overflow-y-auto lg:overscroll-y-contain"
              : "p-5 sm:p-8 lg:p-10"
          )}
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in srgb, var(--fg-primary) 13%, transparent) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        >
          {/* ROOT / ORIGIN NODE */}
          <div className="flex flex-col items-center">
            <div className="relative inline-flex items-center gap-2.5 px-4 py-2 rounded-[4px] border border-ink/30 bg-canvas font-mono text-[11px] uppercase tracking-[0.18em] text-ink font-semibold">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-accent"
              />
              <span>{c.title || "Background Flow"}</span>
              <NodePort position="bottom" active />
            </div>

            {/* Orthogonal Branch Splitter (Desktop when both tracks exist) */}
            {hasBoth ? (
              <>
                <div
                  aria-hidden="true"
                  className="hidden lg:flex flex-col items-center w-full"
                >
                  <span className="w-[1.5px] h-7 bg-ink/30" />
                  <div className="relative w-1/2 h-7 border-t-[1.5px] border-x-[1.5px] border-ink/30 rounded-t-[2px]">
                    {/* Left branch arrowhead */}
                    <svg
                      width="10"
                      height="7"
                      viewBox="0 0 10 7"
                      fill="none"
                      className="absolute -bottom-[6px] -left-[5.5px] text-ink/45"
                    >
                      <path d="M5 7L0.5 0.5H9.5L5 7Z" fill="currentColor" />
                    </svg>
                    {/* Right branch arrowhead */}
                    <svg
                      width="10"
                      height="7"
                      viewBox="0 0 10 7"
                      fill="none"
                      className="absolute -bottom-[6px] -right-[5.5px] text-ink/45"
                    >
                      <path d="M5 7L0.5 0.5H9.5L5 7Z" fill="currentColor" />
                    </svg>
                  </div>
                </div>
                {/* Mobile vertical stem into first branch */}
                <div className="lg:hidden">
                  <FlowArrow active heightClass="h-8" />
                </div>
              </>
            ) : (
              <FlowArrow active heightClass="h-8 sm:h-10" />
            )}
          </div>

          {/* FLOW TRACKS */}
          <div
            className={cn(
              hasBoth
                ? "grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-10 items-start"
                : "max-w-2xl mx-auto"
            )}
          >
            {/* BRANCH A: EXPERIENCE FLOW */}
            {hasExp && (
              <div className="flex flex-col items-center min-w-0">
                {/* Track Header Node */}
                <div className="relative inline-flex items-center gap-2 px-4 py-2 rounded-[4px] border border-ink/25 bg-paper font-mono text-[11px] uppercase tracking-[0.18em] text-ink font-semibold">
                  <NodePort position="top" />
                  <Briefcase
                    className="w-3.5 h-3.5 text-accent"
                    aria-hidden="true"
                  />
                  <span>{c.workHeading}</span>
                  <span className="text-muted">
                    ({String(experiences.length).padStart(2, "0")})
                  </span>
                  <NodePort position="bottom" />
                </div>

                <FlowArrow heightClass="h-7 sm:h-8" />

                <ScrollStaggerGroup stagger={0.06} className="w-full">
                  {experiences.map((exp, idx) => {
                    const period = `${exp.startDate} – ${
                      exp.isCurrent ? c.presentLabel : exp.endDate || ""
                    }`;
                    const isHighlighted = exp.isCurrent || idx === 0;
                    const isLast = idx === experiences.length - 1;

                    return (
                      <ScrollStaggerItem
                        key={exp.id}
                        variant="up"
                        className="flex flex-col items-center"
                      >
                        <article
                          className={cn(
                            "relative w-full rounded-[4px] border bg-paper transition-colors",
                            isHighlighted
                              ? "border-accent/55"
                              : "border-ink/20 hover:border-ink/40"
                          )}
                        >
                          <NodePort position="top" active={isHighlighted} />
                          <NodePort position="bottom" active={isHighlighted} />

                          {/* Node Top Schematic Bar */}
                          <div className="px-4 py-2.5 border-b border-ink/10 bg-canvas/60 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px]">
                              <span className="px-1.5 py-0.5 rounded-[2px] bg-ink text-canvas font-semibold tracking-wider">
                                EXP-{String(idx + 1).padStart(2, "0")}
                              </span>
                              <span
                                className={cn(
                                  "tracking-[0.08em]",
                                  exp.isCurrent
                                    ? "text-accent font-semibold"
                                    : "text-muted"
                                )}
                              >
                                {period}
                              </span>
                            </div>

                            {exp.type && (
                              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                {exp.type}
                              </span>
                            )}
                          </div>

                          {/* Node Body */}
                          <div className="p-4 sm:p-5 space-y-2">
                            <h4 className="font-display text-xl sm:text-2xl leading-snug text-ink">
                              {exp.position}
                            </h4>
                            <p className="text-sm font-medium text-ink/75">
                              {exp.organization}
                            </p>
                            {exp.description && (
                              <p className="text-xs sm:text-sm text-muted leading-relaxed pt-1">
                                {exp.description}
                              </p>
                            )}
                          </div>
                        </article>

                        {!isLast && (
                          <FlowArrow
                            active={isHighlighted}
                            heightClass="h-7 sm:h-8"
                          />
                        )}
                      </ScrollStaggerItem>
                    );
                  })}
                </ScrollStaggerGroup>

                {/* Terminal End Cap */}
                <div className="flex flex-col items-center">
                  <span className="w-[1.5px] h-5 bg-ink/25" aria-hidden="true" />
                  <span className="px-2.5 py-1 rounded-[2px] border border-ink/20 bg-canvas font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    End · {c.workHeading}
                  </span>
                </div>
              </div>
            )}

            {/* BRANCH B: EDUCATION FLOW */}
            {hasEdu && (
              <div className="flex flex-col items-center min-w-0">
                {/* Track Header Node */}
                <div className="relative inline-flex items-center gap-2 px-4 py-2 rounded-[4px] border border-ink/25 bg-paper font-mono text-[11px] uppercase tracking-[0.18em] text-ink font-semibold">
                  <NodePort position="top" />
                  <GraduationCap
                    className="w-3.5 h-3.5 text-accent"
                    aria-hidden="true"
                  />
                  <span>{c.educationHeading}</span>
                  <span className="text-muted">
                    ({String(education.length).padStart(2, "0")})
                  </span>
                  <NodePort position="bottom" />
                </div>

                <FlowArrow heightClass="h-7 sm:h-8" />

                <ScrollStaggerGroup stagger={0.06} className="w-full">
                  {education.map((edu, idx) => {
                    const isHighlighted = hasExplicitCurrentEdu
                      ? isCurrentEducation(edu.endDate)
                      : idx === 0;
                    const period = `${edu.startDate} – ${
                      edu.endDate || c.presentLabel
                    }`;
                    const isLast = idx === education.length - 1;

                    return (
                      <ScrollStaggerItem
                        key={edu.id}
                        variant="up"
                        className="flex flex-col items-center"
                      >
                        <article
                          className={cn(
                            "relative w-full rounded-[4px] border bg-paper transition-colors",
                            isHighlighted
                              ? "border-accent/55"
                              : "border-ink/20 hover:border-ink/40"
                          )}
                        >
                          <NodePort position="top" active={isHighlighted} />
                          <NodePort position="bottom" active={isHighlighted} />

                          {/* Node Top Schematic Bar */}
                          <div className="px-4 py-2.5 border-b border-ink/10 bg-canvas/60 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px]">
                              <span
                                className={cn(
                                  "px-1.5 py-0.5 rounded-[2px] font-semibold tracking-wider",
                                  isHighlighted
                                    ? "bg-accent text-white"
                                    : "bg-ink text-canvas"
                                )}
                              >
                                EDU-{String(idx + 1).padStart(2, "0")}
                              </span>
                              <span
                                className={cn(
                                  "tracking-[0.08em]",
                                  isHighlighted
                                    ? "text-accent font-semibold"
                                    : "text-muted"
                                )}
                              >
                                {period}
                              </span>
                            </div>

                            {edu.field && (
                              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                {edu.field}
                              </span>
                            )}
                          </div>

                          {/* Node Body */}
                          <div className="p-4 sm:p-5 flex items-start gap-3.5 min-w-0">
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

                            <div className="min-w-0 flex-1 space-y-1">
                              <h4 className="font-display text-xl sm:text-2xl leading-snug text-ink">
                                {edu.institution}
                              </h4>
                              {edu.degree && (
                                <p className="text-sm font-medium text-ink/75">
                                  {edu.degree}
                                </p>
                              )}
                              {edu.description && (
                                <p className="text-xs sm:text-sm text-muted leading-relaxed pt-1">
                                  {edu.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </article>

                        {!isLast && (
                          <FlowArrow
                            active={isHighlighted}
                            heightClass="h-7 sm:h-8"
                          />
                        )}
                      </ScrollStaggerItem>
                    );
                  })}
                </ScrollStaggerGroup>

                {/* Terminal End Cap */}
                <div className="flex flex-col items-center">
                  <span className="w-[1.5px] h-5 bg-ink/25" aria-hidden="true" />
                  <span className="px-2.5 py-1 rounded-[2px] border border-ink/20 bg-canvas font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    End · {c.educationHeading}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
