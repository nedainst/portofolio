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
  { value: "auto", label: "Auto (Galeri)" },
  { value: "left", label: "Kolom Kiri" },
  { value: "center", label: "Kolom Tengah" },
  { value: "right", label: "Kolom Kanan" },
  { value: "spot-left", label: "Spotlight Kiri" },
  { value: "spot-right", label: "Spotlight Kanan" },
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

// Legacy aliases kept for backwards compatibility
export const isLandscapeWaifuImage = isLandscapeGalleryImage;
export const isPortraitWaifuImage = isWaifuGalleryImage;
