import React from "react";
import { ScrollReveal } from "../animations/AnimationWrappers";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { cn } from "@/lib/utils";

/**
 * Swiss-Cinematic Editorial Section Heading
 * Asymmetric grid header with quiet index numbering, bold grotesk display title,
 * optional restrained serif italic accent, and right-aligned editorial note.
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
  void underline;

  return (
    <ScrollReveal
      variant="up"
      className={cn("mb-10 sm:mb-14 lg:mb-16", className)}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-end">
        <div className="lg:col-span-8 min-w-0">
          {(number || eyebrow) && (
            <div className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
              {number && (
                <span className="text-accent tabular-nums">{number}</span>
              )}
              {number && eyebrow && (
                <span aria-hidden="true" className="w-6 h-px bg-ink/20" />
              )}
              {eyebrow && <span className="truncate">{eyebrow}</span>}
            </div>
          )}

          <h2 className="font-display font-bold tracking-[-0.035em] leading-[0.94] text-[clamp(2.15rem,5.4vw,4.5rem)] text-ink text-balance break-words">
            {typeof title === "string" ? (
              <MaskedTextReveal text={title} trigger="scroll" />
            ) : (
              title
            )}
            {italicAccent && (
              <>
                {" "}
                <span className="font-editorial text-accent font-normal tracking-[-0.01em]">
                  {italicAccent}
                </span>
              </>
            )}
          </h2>
        </div>

        {aside && (
          <div className="lg:col-span-4 lg:text-right text-sm sm:text-base text-muted leading-relaxed">
            {aside}
          </div>
        )}
      </div>
    </ScrollReveal>
  );
}
