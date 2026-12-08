export type ParallaxDepth = "background" | "midground" | "foreground";

export interface ParallaxLayerConfig {
  id: string;
  depth: ParallaxDepth;
  start: string;
  end: string;
  scrub: number;
  desktop: {
    yFrom: number;
    yTo: number;
    xFrom?: number;
    xTo?: number;
    scaleFrom?: number;
    scaleTo?: number;
    rotateFrom?: number;
    rotateTo?: number;
  };
  tablet: {
    yFrom: number;
    yTo: number;
    xFrom?: number;
    xTo?: number;
    scaleFrom?: number;
    scaleTo?: number;
  };
  mobile: {
    yFrom: number;
    yTo: number;
    scaleFrom?: number;
    scaleTo?: number;
  };
}

/**
 * Explicit, art-directed motion choreography per image layer.
 * Background moves slowest, midground moderate, foreground fastest.
 * Mobile stays vertical-only with restrained travel to prevent overflow and preserve touch scroll.
 */
export const PARALLAX_LAYERS: Record<string, ParallaxLayerConfig> = {
  scene1HeroBg: {
    id: "scene1-hero-bg",
    depth: "background",
    start: "top bottom",
    end: "bottom top",
    scrub: 0.7,
    desktop: { yFrom: -45, yTo: 45, scaleFrom: 1.09, scaleTo: 1.0 },
    tablet: { yFrom: -30, yTo: 30, scaleFrom: 1.06, scaleTo: 1.0 },
    mobile: { yFrom: -18, yTo: 18, scaleFrom: 1.04, scaleTo: 1.0 },
  },
  scene2Back: {
    id: "scene2-back",
    depth: "background",
    start: "top bottom",
    end: "bottom top",
    scrub: 0.75,
    desktop: { yFrom: -28, yTo: 28, scaleFrom: 1.04, scaleTo: 1.0 },
    tablet: { yFrom: -20, yTo: 20, scaleFrom: 1.03, scaleTo: 1.0 },
    mobile: { yFrom: -14, yTo: 14, scaleFrom: 1.02, scaleTo: 1.0 },
  },
  scene2Mid: {
    id: "scene2-mid",
    depth: "midground",
    start: "top bottom",
    end: "bottom top",
    scrub: 0.65,
    desktop: {
      yFrom: 56,
      yTo: -56,
      xFrom: 18,
      xTo: -16,
      scaleFrom: 0.98,
      scaleTo: 1.02,
      rotateFrom: 1.2,
      rotateTo: -0.8,
    },
    tablet: { yFrom: 34, yTo: -34, xFrom: 8, xTo: -8 },
    mobile: { yFrom: 18, yTo: -18 },
  },
  scene2Front: {
    id: "scene2-front",
    depth: "foreground",
    start: "top bottom",
    end: "bottom top",
    scrub: 0.55,
    desktop: {
      yFrom: 96,
      yTo: -88,
      xFrom: -16,
      xTo: 16,
      rotateFrom: -1.4,
      rotateTo: 0.8,
    },
    tablet: { yFrom: 54, yTo: -50, xFrom: -6, xTo: 6 },
    mobile: { yFrom: 22, yTo: -22 },
  },
  scene3Left: {
    id: "scene3-left",
    depth: "midground",
    start: "top bottom",
    end: "bottom top",
    scrub: 0.65,
    desktop: { yFrom: 48, yTo: -48, xFrom: -12, xTo: 10 },
    tablet: { yFrom: 28, yTo: -28 },
    mobile: { yFrom: 16, yTo: -16 },
  },
  scene3Right: {
    id: "scene3-right",
    depth: "foreground",
    start: "top bottom",
    end: "bottom top",
    scrub: 0.55,
    desktop: { yFrom: -36, yTo: 64, xFrom: 12, xTo: -10 },
    tablet: { yFrom: -22, yTo: 36 },
    mobile: { yFrom: -12, yTo: 18 },
  },
  scene4Final: {
    id: "scene4-final",
    depth: "background",
    start: "top bottom",
    end: "center center",
    scrub: 0.6,
    desktop: { yFrom: 42, yTo: 0, scaleFrom: 1.04, scaleTo: 1.0 },
    tablet: { yFrom: 26, yTo: 0, scaleFrom: 1.03, scaleTo: 1.0 },
    mobile: { yFrom: 16, yTo: 0, scaleFrom: 1.02, scaleTo: 1.0 },
  },
};

export interface PlaceholderSpec {
  slot: string;
  subject: string;
  aspectRatio: string;
  recommendedResolution: string;
}

/**
 * Documented fallback specs used only when the CMS gallery has fewer than 7 images.
 * Prevents broken URLs or fabricated personal photographs.
 */
export const PARALLAX_PLACEHOLDER_SPECS: PlaceholderSpec[] = [
  {
    slot: "WAIFU LANDSCAPE 01 — OPENING BANNER",
    subject: "Upload foto anime landscape di /studio → Gallery (Category: waifu-landscape)",
    aspectRatio: "16:9",
    recommendedResolution: "1920 × 1080 px",
  },
  {
    slot: "WAIFU LANDSCAPE 02 — DEPTH BACK",
    subject: "Wide anime scene / landscape waifu art (Category: waifu-landscape)",
    aspectRatio: "16:10",
    recommendedResolution: "1920 × 1200 px",
  },
  {
    slot: "WAIFU 03 — DEPTH MID",
    subject: "Portrait waifu art (Category: waifu)",
    aspectRatio: "4:5",
    recommendedResolution: "1200 × 1500 px",
  },
  {
    slot: "WAIFU 04 — DEPTH FRONT",
    subject: "Square waifu icon / close-up character art (Category: waifu)",
    aspectRatio: "1:1",
    recommendedResolution: "1200 × 1200 px",
  },
  {
    slot: "WAIFU 05 — SPOTLIGHT LEFT",
    subject: "Waifu spotlight portrait A (Category: waifu)",
    aspectRatio: "4:5",
    recommendedResolution: "1200 × 1500 px",
  },
  {
    slot: "WAIFU 06 — SPOTLIGHT RIGHT",
    subject: "Waifu spotlight portrait B (Category: waifu)",
    aspectRatio: "3:4",
    recommendedResolution: "1200 × 1600 px",
  },
  {
    slot: "WAIFU LANDSCAPE 03 — FINALE WALLPAPER",
    subject: "Wide anime wallpaper penutup (Category: waifu-landscape)",
    aspectRatio: "21:9",
    recommendedResolution: "2400 × 1030 px",
  },
];
