"use client";

import React from "react";
import Image from "next/image";
import { ScrollExpand } from "../ScrollExpand";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import { GallerySection, type ArchivePhotoItem } from "../archive/GallerySection";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";

export type CarouselPhoto = ArchivePhotoItem;

/**
 * Portfolio Archive Section Adapter (#archive)
 * Preserves existing CMS section copy, enabled toggle, and optional Landscape 2 ScrollExpand backdrop,
 * delegating the Memory Archive presentation to the reusable GallerySection component.
 */
export function PhotoCarouselSection({
  enabled,
  images,
  doodlesVisible,
  copy,
}: {
  enabled: boolean;
  images: CarouselPhoto[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["archive"];
  showArchiveLink?: boolean;
  enableFiltersAndLightbox?: boolean;
}) {
  void doodlesVisible;
  const c = copy ?? DEFAULT_SECTION_COPY.archive;

  if (!enabled || c.enabled === false) return null;

  const backdropUrl = c.backdropImage?.trim() || "";
  const hasBackdrop = Boolean(backdropUrl);

  const archiveSection = (
    <GallerySection
      id="archive"
      images={images}
      title={c.title}
      description={c.annotation}
      emptyTitle={c.emptyTitle}
      emptyBody={c.emptyBody}
      hasBackdrop={hasBackdrop}
    />
  );

  if (!hasBackdrop) {
    return archiveSection;
  }

  return (
    <div id="documentation-landscape" className="overflow-x-clip">
      <ScrollExpand
        initialRadius={24}
        belowContent={archiveSection}
        overlay={
          c.backdropTitle || c.backdropSubtitle ? (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-black/75 via-black/25 to-transparent"
              />
              <div className="page-container relative z-10 py-10 sm:py-14 lg:py-16 text-white">
                <div className="max-w-3xl space-y-3">
                  {c.backdropTitle && (
                    <h2 className="font-display font-bold tracking-[-0.03em] leading-[0.96] text-[clamp(1.85rem,6.5vw,4.25rem)] text-balance">
                      <MaskedTextReveal
                        text={c.backdropTitle}
                        trigger="scroll"
                        stagger={0.05}
                      />
                    </h2>
                  )}
                  {c.backdropSubtitle && (
                    <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
                      {c.backdropSubtitle}
                    </p>
                  )}
                </div>
              </div>
            </>
          ) : undefined
        }
      >
        <Image
          src={backdropUrl}
          alt={c.backdropTitle || c.title || "Documentation landscape"}
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
      </ScrollExpand>
    </div>
  );
}
