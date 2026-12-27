import React from "react";
import { ScrollReveal } from "../animations/AnimationWrappers";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { cn } from "@/lib/utils";

/**
 * Raw Minimal Editorial Section Heading
 * Zero numbered eyebrows, zero uppercase mono badges, zero decorative underlines.
 * Pure bold grotesk typography paired with optional quiet supporting text.
 */
export function SectionHeader({
  number,
  eyebrow,
  title,
  italicAccent,
  aside,
  underline,
  className,
}: {
  number?: string;
  eyebrow?: string;
  title: React.ReactNode;
  italicAccent?: string;
  aside?: React.ReactNode;
  underline?: boolean;
  className?: string;
}) {
  void number;
  void eyebrow;
  void italicAccent;
  void underline;

  return (
    <ScrollReveal
      variant="up"
      className={cn("mb-10 sm:mb-14 lg:mb-16", className)}
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-10">
        <h2 className="font-display font-semibold tracking-[-0.035em] leading-[1.02] text-[clamp(2rem,4.6vw,3.75rem)] text-ink max-w-3xl text-balance break-words">
          {typeof title === "string" ? (
            <MaskedTextReveal text={title} trigger="scroll" />
          ) : (
            title
          )}
        </h2>

        {aside && (
          <div className="lg:text-right text-sm text-muted leading-relaxed max-w-sm lg:shrink-0">
            {aside}
          </div>
        )}
      </div>
    </ScrollReveal>
  );
}
