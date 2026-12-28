export function isShortFilmProject(project: { category: string }): boolean {
  return /(film|video|cinema|movie|reel|short)/i.test(project.category || "");
}

export function isLandscapeGalleryImage(image: { category: string }): boolean {
  return /(landscape|scenery|panorama|wide|banner)/i.test(
    image.category || ""
  );
}

export function isWaifuGalleryImage(image: { category: string }): boolean {
  return (
    !isLandscapeGalleryImage(image) &&
    /(waifu|anime|oshi|character)/i.test(image.category || "")
  );
}

export function isPhotographyGalleryImage(image: { category: string }): boolean {
  return /^(photography|photo-showcase|photo-folder|fotografi)/i.test(
    (image.category || "").trim()
  );
}

export function isArchiveGalleryImage(image: { category: string }): boolean {
  return (
    !isLandscapeGalleryImage(image) &&
    !isWaifuGalleryImage(image) &&
    !isPhotographyGalleryImage(image)
  );
}

export type WaifuPlacement =
  | "auto"
  | "left"
  | "center"
  | "right"
  | "spot-left"
  | "spot-right";

export const WAIFU_PLACEMENT_OPTIONS: Array<{
  value: WaifuPlacement;
  label: string;
}> = [
  { value: "auto", label: "Auto (Urutan)" },
  { value: "center", label: "Tengah (Foto Utama)" },
  { value: "left", label: "Pinggir Kiri Atas" },
  { value: "right", label: "Pinggir Kanan Atas" },
  { value: "spot-left", label: "Pinggir Kiri Bawah" },
  { value: "spot-right", label: "Pinggir Kanan Bawah" },
];

export function getWaifuPlacement(category: string): WaifuPlacement {
  const lower = (category || "").toLowerCase().trim();
  if (lower.includes("spot-left") || lower.includes("spotlight-left")) {
    return "spot-left";
  }
  if (lower.includes("spot-right") || lower.includes("spotlight-right")) {
    return "spot-right";
  }
  if (lower.endsWith(":left") || lower.includes("waifu-left")) return "left";
  if (lower.endsWith(":center") || lower.includes("waifu-center")) {
    return "center";
  }
  if (lower.endsWith(":right") || lower.includes("waifu-right")) return "right";
  return "auto";
}

export function toWaifuCategory(placement: WaifuPlacement): string {
  return placement === "auto" ? "waifu" : `waifu:${placement}`;
}

/**
 * Resolve uploaded Waifu photos into Hero-style stage slots:
 * - centerPhoto: main centerpiece photo (explicit "center" first, else first available)
 * - wingPhotos[0..3]: [Kiri Atas ("left"), Kanan Atas ("right"), Kiri Bawah ("spot-left"), Kanan Bawah ("spot-right")]
 *   explicitly assigned photos take their exact wing slot; remaining photos fill open slots in order.
 */
export function resolveWaifuStageLayout<T extends { category: string }>(
  images: T[]
): {
  centerPhoto: T | null;
  wingPhotos: Array<T | null>;
} {
  if (images.length === 0) {
    return { centerPhoto: null, wingPhotos: [null, null, null, null] };
  }

  let centerPhoto: T | null = null;
  const wingPhotos: Array<T | null> = [null, null, null, null];
  const unassigned: T[] = [];

  for (const img of images) {
    const placement = getWaifuPlacement(img.category);
    if (placement === "center" && !centerPhoto) {
      centerPhoto = img;
    } else if (placement === "left" && !wingPhotos[0]) {
      wingPhotos[0] = img;
    } else if (placement === "right" && !wingPhotos[1]) {
      wingPhotos[1] = img;
    } else if (placement === "spot-left" && !wingPhotos[2]) {
      wingPhotos[2] = img;
    } else if (placement === "spot-right" && !wingPhotos[3]) {
      wingPhotos[3] = img;
    } else {
      unassigned.push(img);
    }
  }

  if (!centerPhoto && unassigned.length > 0) {
    centerPhoto = unassigned.shift() ?? null;
  }

  for (let i = 0; i < 4 && unassigned.length > 0; i += 1) {
    if (!wingPhotos[i]) {
      wingPhotos[i] = unassigned.shift() ?? null;
    }
  }

  return { centerPhoto, wingPhotos };
}

// Legacy aliases kept for backwards compatibility
export const isLandscapeWaifuImage = isLandscapeGalleryImage;
export const isPortraitWaifuImage = isWaifuGalleryImage;
