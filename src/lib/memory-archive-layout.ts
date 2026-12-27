export interface TunnelSlotConfig {
  /** End horizontal dispersion from center in vw when flying past the camera */
  endX: number;
  /** End vertical dispersion from center in vh when flying past the camera */
  endY: number;
  /** Organic resting tilt in degrees */
  rotation: number;
  /** Responsive frame width */
  width: string;
  /** Balanced aspect ratio */
  aspectClass: string;
  /** Normalized scroll start within 0..100 timeline */
  startAt: number;
  /** Duration of flight through the 3D tunnel (timeline units) */
  duration: number;
}

export const MAX_TUNNEL_ITEMS = 10;

/**
 * Deterministic 3D Z-Axis Fly-Through Tunnel Trajectories:
 * Photographs spawn small in the distant center and fly smoothly forward & outward
 * past the viewport edges in overlapping staggered waves.
 */
const TUNNEL_SLOTS: readonly TunnelSlotConfig[] = [
  { endX: -34, endY: -22, rotation: -5.5, width: "clamp(200px, 24vw, 350px)", aspectClass: "aspect-[4/3]", startAt: 0, duration: 42 },
  { endX: 35, endY: -20, rotation: 4.8, width: "clamp(190px, 22vw, 330px)", aspectClass: "aspect-[4/5]", startAt: 7, duration: 42 },
  { endX: -31, endY: 23, rotation: 3.9, width: "clamp(210px, 24vw, 355px)", aspectClass: "aspect-[16/11]", startAt: 14, duration: 42 },
  { endX: 33, endY: 22, rotation: -4.4, width: "clamp(195px, 23vw, 340px)", aspectClass: "aspect-[4/3]", startAt: 21, duration: 42 },
  { endX: -8, endY: -28, rotation: -2.2, width: "clamp(215px, 25vw, 365px)", aspectClass: "aspect-[4/3]", startAt: 28, duration: 42 },
  { endX: 12, endY: 26, rotation: 2.8, width: "clamp(195px, 22vw, 330px)", aspectClass: "aspect-[4/5]", startAt: 35, duration: 42 },
  { endX: -36, endY: -4, rotation: -3.6, width: "clamp(210px, 24vw, 355px)", aspectClass: "aspect-[4/3]", startAt: 42, duration: 42 },
  { endX: 36, endY: 2, rotation: 4.1, width: "clamp(205px, 23vw, 345px)", aspectClass: "aspect-[5/4]", startAt: 49, duration: 42 },
  { endX: -22, endY: -24, rotation: 2.5, width: "clamp(200px, 23vw, 340px)", aspectClass: "aspect-[4/3]", startAt: 55, duration: 42 },
  { endX: 24, endY: 21, rotation: -3.2, width: "clamp(210px, 24vw, 350px)", aspectClass: "aspect-[4/3]", startAt: 58, duration: 42 },
];

export function getTunnelSlot(index: number): TunnelSlotConfig {
  return TUNNEL_SLOTS[index % TUNNEL_SLOTS.length];
}

export function resolveFeaturedMemoryIndex(
  images: ReadonlyArray<{ isCover?: boolean }>
): number {
  if (images.length === 0) return -1;
  const coverIdx = images.findIndex((img) => Boolean(img.isCover));
  return coverIdx >= 0 ? coverIdx : 0;
}
