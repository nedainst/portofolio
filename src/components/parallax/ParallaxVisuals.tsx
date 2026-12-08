"use client";

import React from "react";
import Image from "next/image";
import {
  DoodleArrow,
  ScribbleUnderline,
  SketchFrame,
  SketchStar,
} from "../ui/HandDrawnPrimitives";
import type { PlaceholderSpec } from "./parallaxConfig";
import { cn } from "@/lib/utils";

export interface ParallaxPhotoAsset {
  id: string;
  url: string;
  title: string;
  description: string | null;
  category: string;
}

/**
 * Renders either a real CMS photograph with intentional object-fit/position and
 * reserved dimensions (preventing CLS), or a documented editorial placeholder plate.
 */
export function EditorialParallaxFrame({
  photo,
  placeholder,
  aspectClassName,
  sizes,
  priority = false,
  framed = false,
  doodlesVisible = true,
  objectPosition = "object-center",
  caption,
  indexLabel,
  onImageLoad,
  className,
}: {
  photo?: ParallaxPhotoAsset | null;
  placeholder: PlaceholderSpec;
  aspectClassName: string;
  sizes: string;
  priority?: boolean;
  framed?: boolean;
  doodlesVisible?: boolean;
  objectPosition?: string;
  caption?: string;
  indexLabel?: string;
  onImageLoad?: () => void;
  className?: string;
}) {
  const displayCaption =
    caption ||
    (photo?.title && photo.title !== "Untitled" ? photo.title : undefined);

  const frameBody = (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-paper border border-ink/15 rounded-[2px]",
        aspectClassName
      )}
    >
      {photo?.url ? (
        <Image
          src={photo.url}
          alt={displayCaption || placeholder.subject}
          fill
          sizes={sizes}
          priority={priority}
          loading={priority ? "eager" : "lazy"}
          onLoad={onImageLoad}
          className={cn("object-cover", objectPosition)}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-7 select-none bg-paper">
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            <span>{placeholder.slot}</span>
            <span>{placeholder.aspectRatio}</span>
          </div>
          <div className="my-auto space-y-1.5">
            <p className="font-hand text-xl text-ink/80 leading-snug">
              {placeholder.subject}
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              Upload via /studio → Visual Archive ({placeholder.recommendedResolution})
            </p>
          </div>
          <div className="h-px w-full bg-ink/15" />
        </div>
      )}
    </div>
  );

  return (
    <figure className={cn("min-w-0", className)}>
      {framed ? (
        <SketchFrame showFrame={doodlesVisible}>{frameBody}</SketchFrame>
      ) : (
        frameBody
      )}
      {(displayCaption || indexLabel) && (
        <figcaption className="mt-3 flex items-baseline justify-between gap-3">
          {displayCaption ? (
            <span className="font-hand text-lg text-ink/85 truncate">
              {displayCaption}
            </span>
          ) : (
            <span />
          )}
          {indexLabel && (
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted shrink-0">
              {indexLabel}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Restrained hand-drawn annotation accent for parallax editorial scenes.
 */
export function HandDrawnAnnotation({
  text,
  arrow,
  star = false,
  underline = false,
  doodlesVisible = true,
  className,
}: {
  text: string;
  arrow?: "right" | "down" | "curved";
  star?: boolean;
  underline?: boolean;
  doodlesVisible?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex flex-col items-start gap-1", className)}>
      <div className="inline-flex items-center gap-2 font-hand text-xl sm:text-2xl text-accent leading-snug">
        {doodlesVisible && star && (
          <SketchStar className="w-4 h-4 text-orange shrink-0" />
        )}
        <span>{text}</span>
        {doodlesVisible && arrow && (
          <DoodleArrow
            direction={arrow}
            className="w-7 h-4 text-orange shrink-0"
          />
        )}
      </div>
      {doodlesVisible && underline && (
        <ScribbleUnderline
          className="w-24 sm:w-32 text-orange/75"
          animated={false}
        />
      )}
    </div>
  );
}
