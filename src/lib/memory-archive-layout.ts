export interface MemorySlotConfig {
  /** Left position in % of stage width (0-100) */
  x: number;
  /** Top position in % of stage height (0-100) */
  y: number;
  /** Responsive CSS width for the scattered photograph */
  width: string;
  /** Editorial aspect-ratio class for mixed collection variety */
  aspectClass: string;
  /** Initial resting rotation in degrees (subtle editorial tilt) */
  rotation: number;
  /** Depth stacking order */
  zIndex: number;
  /** Initial scale upon entering the scattered stage */
  initialScale: number;
  /** Target scale at the peak of the 35-60% scroll-driven zoom phase */
  finalScale: number;
  /** Horizontal drift in px during the 35-60% movement phase */
  driftX: number;
  /** Vertical drift in px during the 35-60% movement phase */
  driftY: number;
  /** Normalized entrance start (0..1 within the 15-35% entrance window) */
  enterDelay: number;
}

export interface MobileMemorySlotConfig {
  /** Horizontal alignment in mobile editorial flow */
  align: "left" | "right" | "center";
  /** Percentage width class within mobile container */
  widthClass: string;
  /** Editorial aspect-ratio class */
  aspectClass: string;
  /** Minimal rotation in degrees (<= 2deg for mobile clarity) */
  rotation: number;
  /** Subtle negative vertical overlap class for asymmetric editorial layering */
  offsetClass: string;
}

/**
 * Maximum number of simultaneous scattered photographs in the pinned desktop/tablet stage.
 * Additional photos beyond this count render in a clean deterministic editorial continuation
 * so no CMS images are ever dropped and the pinned stage never becomes cluttered.
 */
export const MAX_PINNED_SCATTERED_ITEMS = 10;

/**
 * Deterministic Desktop (>= 1024px) scattered composition slots.
 * Crafted for generous negative space, varied editorial scales, gentle overlaps,
 * and inward convergence during the 35-60% scroll-driven zoom phase.
 */
const DESKTOP_SLOTS: readonly MemorySlotConfig[] = [
  {
    x: 7,
    y: 12,
    width: "clamp(185px, 19vw, 295px)",
    aspectClass: "aspect-[4/5]",
    rotation: -4.2,
    zIndex: 12,
    initialScale: 0.86,
    finalScale: 1.14,
    driftX: 38,
    driftY: 24,
    enterDelay: 0.0,
  },
  {
    x: 64,
    y: 9,
    width: "clamp(215px, 23vw, 355px)",
    aspectClass: "aspect-[4/3]",
    rotation: 3.1,
    zIndex: 14,
    initialScale: 0.84,
    finalScale: 1.16,
    driftX: -46,
    driftY: 28,
    enterDelay: 0.1,
  },
  {
    x: 36,
    y: 20,
    width: "clamp(205px, 21vw, 330px)",
    aspectClass: "aspect-[3/4]",
    rotation: -1.6,
    zIndex: 18,
    initialScale: 0.88,
    finalScale: 1.18,
    driftX: 8,
    driftY: -18,
    enterDelay: 0.2,
  },
  {
    x: 13,
    y: 52,
    width: "clamp(210px, 22vw, 340px)",
    aspectClass: "aspect-[16/11]",
    rotation: 2.8,
    zIndex: 15,
    initialScale: 0.85,
    finalScale: 1.15,
    driftX: 44,
    driftY: -36,
    enterDelay: 0.3,
  },
  {
    x: 68,
    y: 48,
    width: "clamp(190px, 19.5vw, 305px)",
    aspectClass: "aspect-[4/5]",
    rotation: -3.5,
    zIndex: 16,
    initialScale: 0.84,
    finalScale: 1.16,
    driftX: -48,
    driftY: -32,
    enterDelay: 0.4,
  },
  {
    x: 42,
    y: 56,
    width: "clamp(175px, 17.5vw, 270px)",
    aspectClass: "aspect-[5/4]",
    rotation: 4.1,
    zIndex: 13,
    initialScale: 0.83,
    finalScale: 1.13,
    driftX: -12,
    driftY: -44,
    enterDelay: 0.5,
  },
  {
    x: 24,
    y: 8,
    width: "clamp(155px, 15vw, 235px)",
    aspectClass: "aspect-[1/1]",
    rotation: 2.2,
    zIndex: 11,
    initialScale: 0.82,
    finalScale: 1.1,
    driftX: 26,
    driftY: 32,
    enterDelay: 0.6,
  },
  {
    x: 54,
    y: 28,
    width: "clamp(165px, 16vw, 250px)",
    aspectClass: "aspect-[3/4]",
    rotation: -2.9,
    zIndex: 17,
    initialScale: 0.85,
    finalScale: 1.14,
    driftX: -24,
    driftY: 16,
    enterDelay: 0.7,
  },
  {
    x: 5,
    y: 34,
    width: "clamp(150px, 14.5vw, 225px)",
    aspectClass: "aspect-[4/3]",
    rotation: -5.1,
    zIndex: 10,
    initialScale: 0.82,
    finalScale: 1.09,
    driftX: 52,
    driftY: 8,
    enterDelay: 0.8,
  },
  {
    x: 78,
    y: 27,
    width: "clamp(155px, 15vw, 230px)",
    aspectClass: "aspect-[4/5]",
    rotation: 4.6,
    zIndex: 11,
    initialScale: 0.82,
    finalScale: 1.1,
    driftX: -54,
    driftY: 12,
    enterDelay: 0.9,
  },
];

/**
 * Deterministic Tablet (768px-1023px) slots:
 * Reduced overlap and tighter drift distances while preserving editorial asymmetry.
 */
const TABLET_SLOTS: readonly MemorySlotConfig[] = [
  {
    x: 6,
    y: 12,
    width: "clamp(165px, 27vw, 235px)",
    aspectClass: "aspect-[4/5]",
    rotation: -3.2,
    zIndex: 12,
    initialScale: 0.88,
    finalScale: 1.08,
    driftX: 20,
    driftY: 16,
    enterDelay: 0.0,
  },
  {
    x: 58,
    y: 10,
    width: "clamp(185px, 31vw, 265px)",
    aspectClass: "aspect-[4/3]",
    rotation: 2.4,
    zIndex: 14,
    initialScale: 0.88,
    finalScale: 1.1,
    driftX: -22,
    driftY: 18,
    enterDelay: 0.12,
  },
  {
    x: 33,
    y: 27,
    width: "clamp(175px, 28vw, 245px)",
    aspectClass: "aspect-[3/4]",
    rotation: -1.4,
    zIndex: 16,
    initialScale: 0.9,
    finalScale: 1.12,
    driftX: 6,
    driftY: -12,
    enterDelay: 0.24,
  },
  {
    x: 10,
    y: 54,
    width: "clamp(180px, 30vw, 255px)",
    aspectClass: "aspect-[16/11]",
    rotation: 2.1,
    zIndex: 15,
    initialScale: 0.88,
    finalScale: 1.09,
    driftX: 22,
    driftY: -20,
    enterDelay: 0.36,
  },
  {
    x: 60,
    y: 52,
    width: "clamp(170px, 28vw, 240px)",
    aspectClass: "aspect-[4/5]",
    rotation: -2.6,
    zIndex: 15,
    initialScale: 0.88,
    finalScale: 1.1,
    driftX: -24,
    driftY: -18,
    enterDelay: 0.48,
  },
  {
    x: 36,
    y: 62,
    width: "clamp(160px, 25vw, 220px)",
    aspectClass: "aspect-[5/4]",
    rotation: 3.0,
    zIndex: 13,
    initialScale: 0.86,
    finalScale: 1.08,
    driftX: -8,
    driftY: -24,
    enterDelay: 0.6,
  },
  {
    x: 18,
    y: 24,
    width: "clamp(145px, 23vw, 200px)",
    aspectClass: "aspect-[1/1]",
    rotation: 1.8,
    zIndex: 11,
    initialScale: 0.86,
    finalScale: 1.06,
    driftX: 16,
    driftY: 16,
    enterDelay: 0.72,
  },
  {
    x: 62,
    y: 32,
    width: "clamp(150px, 24vw, 205px)",
    aspectClass: "aspect-[3/4]",
    rotation: -2.0,
    zIndex: 13,
    initialScale: 0.87,
    finalScale: 1.07,
    driftX: -16,
    driftY: 10,
    enterDelay: 0.82,
  },
  {
    x: 7,
    y: 38,
    width: "clamp(145px, 22vw, 195px)",
    aspectClass: "aspect-[4/3]",
    rotation: -3.5,
    zIndex: 10,
    initialScale: 0.86,
    finalScale: 1.05,
    driftX: 20,
    driftY: 6,
    enterDelay: 0.9,
  },
  {
    x: 68,
    y: 20,
    width: "clamp(145px, 22vw, 195px)",
    aspectClass: "aspect-[4/5]",
    rotation: 3.2,
    zIndex: 11,
    initialScale: 0.86,
    finalScale: 1.06,
    driftX: -20,
    driftY: 10,
    enterDelay: 0.96,
  },
];

/**
 * Deterministic Mobile (< 768px) asymmetric editorial stack slots:
 * Clean alternating rhythm, gentle rotation (<= 1.8deg), zero horizontal overflow.
 */
const MOBILE_SLOTS: readonly MobileMemorySlotConfig[] = [
  {
    align: "left",
    widthClass: "w-[82%]",
    aspectClass: "aspect-[4/5]",
    rotation: -1.4,
    offsetClass: "mt-0",
  },
  {
    align: "right",
    widthClass: "w-[86%]",
    aspectClass: "aspect-[4/3]",
    rotation: 1.2,
    offsetClass: "-mt-4",
  },
  {
    align: "center",
    widthClass: "w-[78%]",
    aspectClass: "aspect-[3/4]",
    rotation: -0.9,
    offsetClass: "mt-4",
  },
  {
    align: "left",
    widthClass: "w-[88%]",
    aspectClass: "aspect-[16/11]",
    rotation: 1.5,
    offsetClass: "-mt-3",
  },
  {
    align: "right",
    widthClass: "w-[76%]",
    aspectClass: "aspect-[4/5]",
    rotation: -1.6,
    offsetClass: "mt-4",
  },
  {
    align: "center",
    widthClass: "w-[84%]",
    aspectClass: "aspect-[5/4]",
    rotation: 0.8,
    offsetClass: "mt-3",
  },
];

export function getDesktopMemorySlot(index: number): MemorySlotConfig {
  return DESKTOP_SLOTS[index % DESKTOP_SLOTS.length];
}

export function getTabletMemorySlot(index: number): MemorySlotConfig {
  return TABLET_SLOTS[index % TABLET_SLOTS.length];
}

export function getMobileMemorySlot(index: number): MobileMemorySlotConfig {
  return MOBILE_SLOTS[index % MOBILE_SLOTS.length];
}

/**
 * Deterministically picks the Featured Memory index:
 * Respects `isCover` set in /studio Gallery Manager, falling back to the first photograph.
 */
export function resolveFeaturedMemoryIndex(
  images: ReadonlyArray<{ isCover?: boolean }>
): number {
  if (images.length === 0) return -1;
  const coverIdx = images.findIndex((img) => Boolean(img.isCover));
  return coverIdx >= 0 ? coverIdx : 0;
}
