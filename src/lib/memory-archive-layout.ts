export type RevealDirection = "bottom" | "top" | "left" | "right";

export interface MemorySlotConfig {
  /** Left position in % of stage width (0-100) */
  x: number;
  /** Top position in % of stage height (0-100) */
  y: number;
  /** Deterministic responsive CSS width */
  width: string;
  /** Deterministic aspect-ratio class (height proportional to width) */
  aspectClass: string;
  /** Controlled resting rotation in degrees */
  rotation: number;
  /** Depth stacking order */
  zIndex: number;
  /** Initial scale upon entering Scene 02 (15-35%) */
  initialScale: number;
  /** Target scale at the peak of Scene 03 Camera Push-In (35-55%) */
  finalScale: number;
  /** Layered parallax intensity multiplier */
  parallaxIntensity: number;
  /** Horizontal camera push-in travel in px */
  driftX: number;
  /** Vertical camera push-in travel in px */
  driftY: number;
  /** Deterministic entrance start (timeline units within 15..35) */
  enterStart: number;
  /** Deterministic entrance end (timeline units within 15..35) */
  enterEnd: number;
  /** Deterministic exit start (timeline units within 75..90) */
  exitStart: number;
  /** Deterministic exit end (timeline units within 75..90) */
  exitEnd: number;
  /** Direction for CSS clip-path masked reveal */
  revealDirection: RevealDirection;
}

export interface MobileMemorySlotConfig {
  align: "left" | "right" | "center";
  widthClass: string;
  aspectClass: string;
  rotation: number;
  offsetClass: string;
  revealDirection: RevealDirection;
}

/**
 * Maximum simultaneous layered photographs inside the pinned desktop/tablet cinematic stage.
 * Additional CMS images remain accessible in the Contact-Sheet Closing Sequence and PhotoLightbox.
 */
export const MAX_PINNED_SCATTERED_ITEMS = 10;

export const CLIP_OPEN = "inset(0% 0% 0% 0%)";

export function getClosedClipPath(direction: RevealDirection): string {
  switch (direction) {
    case "top":
      return "inset(0% 0% 100% 0%)";
    case "left":
      return "inset(0% 100% 0% 0%)";
    case "right":
      return "inset(0% 0% 0% 100%)";
    case "bottom":
    default:
      return "inset(100% 0% 0% 0%)";
  }
}

/**
 * Deterministic Desktop (>= 1024px) Cinematic Composition Slots.
 * Intentionally composed with asymmetric negative space, layered z-depth,
 * varied scales, controlled rotations, and directional clip-path reveals.
 */
const DESKTOP_SLOTS: readonly MemorySlotConfig[] = [
  {
    x: 6,
    y: 13,
    width: "clamp(195px, 20vw, 315px)",
    aspectClass: "aspect-[4/5]",
    rotation: -3.8,
    zIndex: 12,
    initialScale: 0.88,
    finalScale: 1.12,
    parallaxIntensity: 1.15,
    driftX: -54,
    driftY: -28,
    enterStart: 15,
    enterEnd: 24,
    exitStart: 75,
    exitEnd: 84,
    revealDirection: "bottom",
  },
  {
    x: 62,
    y: 10,
    width: "clamp(225px, 24vw, 375px)",
    aspectClass: "aspect-[16/11]",
    rotation: 2.6,
    zIndex: 14,
    initialScale: 0.86,
    finalScale: 1.15,
    parallaxIntensity: 1.25,
    driftX: 62,
    driftY: -34,
    enterStart: 16.5,
    enterEnd: 25.5,
    exitStart: 76,
    exitEnd: 85,
    revealDirection: "left",
  },
  {
    x: 35,
    y: 19,
    width: "clamp(220px, 23vw, 355px)",
    aspectClass: "aspect-[3/4]",
    rotation: -1.3,
    zIndex: 19,
    initialScale: 0.9,
    finalScale: 1.22,
    parallaxIntensity: 0.75,
    driftX: 6,
    driftY: -12,
    enterStart: 18,
    enterEnd: 27,
    exitStart: 77,
    exitEnd: 86,
    revealDirection: "bottom",
  },
  {
    x: 11,
    y: 53,
    width: "clamp(215px, 22vw, 345px)",
    aspectClass: "aspect-[4/3]",
    rotation: 2.4,
    zIndex: 16,
    initialScale: 0.87,
    finalScale: 1.14,
    parallaxIntensity: 1.1,
    driftX: -48,
    driftY: 42,
    enterStart: 19.5,
    enterEnd: 28.5,
    exitStart: 76.5,
    exitEnd: 85.5,
    revealDirection: "right",
  },
  {
    x: 66,
    y: 49,
    width: "clamp(195px, 20vw, 315px)",
    aspectClass: "aspect-[4/5]",
    rotation: -3.1,
    zIndex: 17,
    initialScale: 0.86,
    finalScale: 1.15,
    parallaxIntensity: 1.2,
    driftX: 58,
    driftY: 38,
    enterStart: 21,
    enterEnd: 30,
    exitStart: 78,
    exitEnd: 87,
    revealDirection: "top",
  },
  {
    x: 41,
    y: 57,
    width: "clamp(180px, 18vw, 280px)",
    aspectClass: "aspect-[5/4]",
    rotation: 3.4,
    zIndex: 13,
    initialScale: 0.85,
    finalScale: 1.12,
    parallaxIntensity: 1.0,
    driftX: -14,
    driftY: 46,
    enterStart: 22.5,
    enterEnd: 31.5,
    exitStart: 77.5,
    exitEnd: 86.5,
    revealDirection: "bottom",
  },
  {
    x: 23,
    y: 9,
    width: "clamp(155px, 15vw, 235px)",
    aspectClass: "aspect-[1/1]",
    rotation: 1.9,
    zIndex: 11,
    initialScale: 0.84,
    finalScale: 1.09,
    parallaxIntensity: 1.3,
    driftX: -34,
    driftY: -44,
    enterStart: 23.5,
    enterEnd: 32.5,
    exitStart: 75.5,
    exitEnd: 84.5,
    revealDirection: "top",
  },
  {
    x: 53,
    y: 28,
    width: "clamp(165px, 16.5vw, 260px)",
    aspectClass: "aspect-[3/4]",
    rotation: -2.4,
    zIndex: 18,
    initialScale: 0.87,
    finalScale: 1.13,
    parallaxIntensity: 0.95,
    driftX: 32,
    driftY: 16,
    enterStart: 24.5,
    enterEnd: 33.5,
    exitStart: 78.5,
    exitEnd: 87.5,
    revealDirection: "left",
  },
  {
    x: 4,
    y: 35,
    width: "clamp(155px, 15vw, 235px)",
    aspectClass: "aspect-[4/3]",
    rotation: -4.4,
    zIndex: 10,
    initialScale: 0.84,
    finalScale: 1.08,
    parallaxIntensity: 1.35,
    driftX: -66,
    driftY: 10,
    enterStart: 25.5,
    enterEnd: 34,
    exitStart: 75,
    exitEnd: 84,
    revealDirection: "right",
  },
  {
    x: 77,
    y: 28,
    width: "clamp(160px, 15.5vw, 240px)",
    aspectClass: "aspect-[4/5]",
    rotation: 4.1,
    zIndex: 11,
    initialScale: 0.84,
    finalScale: 1.09,
    parallaxIntensity: 1.35,
    driftX: 66,
    driftY: -12,
    enterStart: 26,
    enterEnd: 34.5,
    exitStart: 79,
    exitEnd: 88,
    revealDirection: "left",
  },
];

/**
 * Deterministic Tablet (768px-1023px) slots:
 * Reduced image overlap and shorter movement distances while keeping visual hierarchy.
 */
const TABLET_SLOTS: readonly MemorySlotConfig[] = DESKTOP_SLOTS.map(
  (slot, idx) => ({
    ...slot,
    x: Math.max(5, Math.min(64, slot.x * 0.86 + (idx % 2 === 0 ? 1 : 2))),
    width:
      idx % 3 === 1
        ? "clamp(180px, 30vw, 255px)"
        : "clamp(155px, 26vw, 225px)",
    rotation: Number((slot.rotation * 0.72).toFixed(2)),
    finalScale: Number(
      (slot.initialScale + (slot.finalScale - slot.initialScale) * 0.65).toFixed(
        2
      )
    ),
    parallaxIntensity: Number((slot.parallaxIntensity * 0.65).toFixed(2)),
    driftX: Math.round(slot.driftX * 0.55),
    driftY: Math.round(slot.driftY * 0.55),
  })
);

/**
 * Deterministic Mobile (< 768px) slots:
 * Asymmetric rhythm, minimal rotation, zero horizontal overflow.
 */
const MOBILE_SLOTS: readonly MobileMemorySlotConfig[] = [
  {
    align: "left",
    widthClass: "w-[82%]",
    aspectClass: "aspect-[4/5]",
    rotation: -1.3,
    offsetClass: "mt-0",
    revealDirection: "bottom",
  },
  {
    align: "right",
    widthClass: "w-[86%]",
    aspectClass: "aspect-[16/11]",
    rotation: 1.1,
    offsetClass: "-mt-3",
    revealDirection: "left",
  },
  {
    align: "center",
    widthClass: "w-[78%]",
    aspectClass: "aspect-[3/4]",
    rotation: -0.8,
    offsetClass: "mt-4",
    revealDirection: "bottom",
  },
  {
    align: "left",
    widthClass: "w-[88%]",
    aspectClass: "aspect-[4/3]",
    rotation: 1.4,
    offsetClass: "-mt-2",
    revealDirection: "right",
  },
  {
    align: "right",
    widthClass: "w-[76%]",
    aspectClass: "aspect-[4/5]",
    rotation: -1.4,
    offsetClass: "mt-4",
    revealDirection: "bottom",
  },
  {
    align: "center",
    widthClass: "w-[84%]",
    aspectClass: "aspect-[5/4]",
    rotation: 0.7,
    offsetClass: "mt-3",
    revealDirection: "left",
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
 * Deterministically picks the Featured Memory index (CMS `isCover` -> fallback index 0).
 */
export function resolveFeaturedMemoryIndex(
  images: ReadonlyArray<{ isCover?: boolean }>
): number {
  if (images.length === 0) return -1;
  const coverIdx = images.findIndex((img) => Boolean(img.isCover));
  return coverIdx >= 0 ? coverIdx : 0;
}

/**
 * Deterministically picks a companion memory for Scene 05 Cross-Dissolve Transition.
 */
export function resolveCompanionMemoryIndex(
  count: number,
  featuredIndex: number
): number {
  if (count <= 0) return -1;
  if (count === 1) return 0;
  return (featuredIndex + 1) % count;
}
