"use client";

import React from "react";
import { GallerySection, type ArchivePhotoItem } from "../archive/GallerySection";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";

export type CarouselPhoto = ArchivePhotoItem;

/**
 * Portfolio Archive Section Adapter (#archive)
 * Renders GallerySection directly without any ScrollExpand backdrop wrapper.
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

  return (
    <GallerySection
      id="archive"
      images={images}
      title={c.title}
      description={c.annotation}
      emptyTitle={c.emptyTitle}
      emptyBody={c.emptyBody}
      hasBackdrop={false}
    />
  );
}
