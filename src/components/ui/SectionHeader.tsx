import React from "react";
import { ScrollReveal } from "../animations/AnimationWrappers";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { ScribbleUnderline } from "./HandDrawnPrimitives";
import { cn } from "@/lib/utils";

/**
 * Shared section header — every section opens with the same Swiss pattern:
 *   [ 02 — LABEL ]                               [ aside ]
 *   Large display heading (+ one hand-drawn underline)
 *   ───────────────────────────────────────────────────── hairline
 * Keeping this identical across sections is what makes the page feel tidy.
 */
export function SectionHeader({
  number,
  eyebrow,
  title,
  aside,
  underline = true,
  className,
}: {
  number?: string;
  eyebrow?: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  underline?: boolean;
  className?: string;
}) {
  void number;
  void eyebrow;
  void aside;

  return (
    <ScrollReveal
      variant="up"
      className={cn("mb-8 sm:mb-12 lg:mb-14", className)}
    >
      <h2 className="font-display font-extrabold tracking-tight leading-[0.98] sm:leading-[0.95] text-[clamp(1.75rem,7vw,4.25rem)] max-w-4xl text-balance break-words">
        {typeof title === "string" ? (
          <MaskedTextReveal text={title} trigger="scroll" />
        ) : (
          title
        )}
      </h2>

      {underline && (
        <ScribbleUnderline className="mt-2.5 sm:mt-3 w-24 sm:w-32 text-ink/60" />
      )}

      <div className="mt-6 sm:mt-8 h-px w-full bg-ink/15" />
    </ScrollReveal>
  );
}
