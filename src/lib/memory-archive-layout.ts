export interface SatelliteSlotConfig {
  /** Center X position in % of viewport width (anchored via -translate-x-1/2) */
  cx: number;
  /** Center Y position in % of viewport height (anchored via -translate-y-1/2) */
  cy: number;
  /** Responsive CSS width */
  width: string;
  /** Balanced aspect ratio class (never crops portraits into extreme slits) */
  aspectClass: string;
  /** Subtle resting rotation in degrees */
  rotation: number;
  /** Depth stacking order */
  zIndex: number;
  /** Outward radial camera drift X in vw when zooming in */
  outX: number;
  /** Outward radial camera drift Y in vh when zooming in */
  outY: number;
  /** Slight depth scale change as camera pushes past this frame */
  outScale: number;
}

/**
 * Maximum simultaneous satellite frames orbiting the center Featured Memory
 * on the sticky desktop/tablet camera stage (total 9 frames on stage including featured).
 * All CMS photos remain accessible in the clean editorial index below and in PhotoLightbox.
 */
export const MAX_STAGE_SATELLITES = 8;

/**
 * Deterministic Desktop (>= 1024px) Perimeter Constellation.
 * Every coordinate is center-anchored (`left: cx%`, `top: cy%`, `-translate-x-1/2 -translate-y-1/2`)
 * and carefully bounded inside the safe viewport area (below navbar, above bottom bar)
 * so no photograph is clipped off-screen and the center remains open for the Featured Memory.
 */
const DESKTOP_SATELLITES: readonly SatelliteSlotConfig[] = [
  // Top-left
  {
    cx: 16,
    cy: 27,
    width: "clamp(155px, 14.5vw, 225px)",
    aspectClass: "aspect-[4/5]",
    rotation: -2.4,
    zIndex: 12,
    outX: -18,
    outY: -14,
    outScale: 1.08,
  },
  // Top-right
  {
    cx: 83,
    cy: 26,
    width: "clamp(175px, 16.5vw, 255px)",
    aspectClass: "aspect-[4/3]",
    rotation: 2.1,
    zIndex: 13,
    outX: 20,
    outY: -15,
    outScale: 1.09,
  },
  // Bottom-left
  {
    cx: 19,
    cy: 73,
    width: "clamp(175px, 16.5vw, 255px)",
    aspectClass: "aspect-[4/3]",
    rotation: 1.8,
    zIndex: 14,
    outX: -19,
    outY: 16,
    outScale: 1.08,
  },
  // Bottom-right
  {
    cx: 82,
    cy: 72,
    width: "clamp(155px, 14.5vw, 225px)",
    aspectClass: "aspect-[4/5]",
    rotation: -2.2,
    zIndex: 14,
    outX: 19,
    outY: 15,
    outScale: 1.09,
  },
  // Upper-center-left
  {
    cx: 35,
    cy: 21,
    width: "clamp(135px, 12vw, 185px)",
    aspectClass: "aspect-[5/4]",
    rotation: 1.4,
    zIndex: 11,
    outX: -11,
    outY: -18,
    outScale: 1.06,
  },
  // Upper-center-right
  {
    cx: 66,
    cy: 21,
    width: "clamp(130px, 11.5vw, 178px)",
    aspectClass: "aspect-[4/5]",
    rotation: -1.6,
    zIndex: 11,
    outX: 12,
    outY: -18,
    outScale: 1.06,
  },
  // Lower-center-left
  {
    cx: 36,
    cy: 78,
    width: "clamp(130px, 11.5vw, 180px)",
    aspectClass: "aspect-[1/1]",
    rotation: -1.5,
    zIndex: 11,
    outX: -10,
    outY: 18,
    outScale: 1.05,
  },
  // Lower-center-right
  {
    cx: 65,
    cy: 77,
    width: "clamp(145px, 13vw, 200px)",
    aspectClass: "aspect-[5/4]",
    rotation: 1.7,
    zIndex: 11,
    outX: 11,
    outY: 18,
    outScale: 1.06,
  },
];

/**
 * Deterministic Tablet (768px-1023px) Perimeter Constellation:
 * Slightly wider spacing and fewer visual overlaps for narrower viewports.
 */
const TABLET_SATELLITES: readonly SatelliteSlotConfig[] =
  DESKTOP_SATELLITES.map((slot) => ({
    ...slot,
    cx: slot.cx < 50 ? Math.max(15, slot.cx - 1) : Math.min(85, slot.cx + 1),
    width: "clamp(120px, 18vw, 175px)",
    rotation: Number((slot.rotation * 0.7).toFixed(2)),
    outX: Math.round(slot.outX * 0.75),
    outY: Math.round(slot.outY * 0.75),
  }));

export function getDesktopSatelliteSlot(index: number): SatelliteSlotConfig {
  return DESKTOP_SATELLITES[index % DESKTOP_SATELLITES.length];
}

export function getTabletSatelliteSlot(index: number): SatelliteSlotConfig {
  return TABLET_SATELLITES[index % TABLET_SATELLITES.length];
}

/**
 * Deterministically picks the Featured Memory index (CMS `isCover` -> fallback index 0).
 */
export function resolveFeaturedMemoryIndex(
  images: ReadonlyArray<{ isCover?: boolean }>
): number {
  if (images.length === 0) return -1;
  const coverIdx = images.findIndex((img) => Boolean(img.isCover));
  return coverIdx >= 0 ? coverIdx : 0;
}
