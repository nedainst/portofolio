"use client";

import React, { useCallback, useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { MaskedTextReveal } from "../animations/MaskedTextReveal";
import {
  ScribbleUnderline,
  SketchDivider,
} from "../ui/HandDrawnPrimitives";
import {
  PARALLAX_LAYERS,
  PARALLAX_PLACEHOLDER_SPECS,
  type ParallaxLayerConfig,
} from "./parallaxConfig";
import {
  EditorialParallaxFrame,
  HandDrawnAnnotation,
  type ParallaxPhotoAsset,
} from "./ParallaxVisuals";
import {
  isLandscapeWaifuImage,
  isPortraitWaifuImage,
} from "@/lib/works";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ImageParallaxSectionProps {
  enabled?: boolean;
  images: ParallaxPhotoAsset[];
  ownerName: string;
  doodlesVisible: boolean;
}

/**
 * IMMERSIVE EDITORIAL IMAGE PARALLAX
 * 4-scene art-directed visual storytelling sequence driven by GSAP ScrollTrigger
 * + Lenis, powered directly by the existing Studio CMS galleryImages.
 */
export function ImageParallaxSection({
  enabled = true,
  images,
  ownerName,
  doodlesVisible,
}: ImageParallaxSectionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { parallaxEnabled, gsapEnabled, intensity, reducedMotion } =
    useAnimationConfig();

  // Separate landscape banners (waifu-landscape / landscape) from portrait waifu photos (waifu / anime)
  const landscapeWaifus = useMemo(
    () => images.filter((img) => isLandscapeWaifuImage(img)),
    [images]
  );
  const portraitWaifus = useMemo(
    () => images.filter((img) => isPortraitWaifuImage(img)),
    [images]
  );

  // Slots 0, 1, 6 = wide landscape slots; Slots 2, 3, 4, 5 = portrait/square waifu slots
  const slots = useMemo(() => {
    const pickLandscape = (idx: number): ParallaxPhotoAsset | null =>
      landscapeWaifus.length > 0
        ? landscapeWaifus[idx % landscapeWaifus.length]
        : null;
    const pickPortrait = (idx: number): ParallaxPhotoAsset | null =>
      portraitWaifus.length > 0
        ? portraitWaifus[idx % portraitWaifus.length]
        : null;

    return [
      pickLandscape(0), // Scene 01 Opening Banner (16:9)
      pickLandscape(1), // Scene 02 Back (16:10)
      pickPortrait(0),  // Scene 02 Mid (4:5)
      pickPortrait(1),  // Scene 02 Front (1:1)
      pickPortrait(2),  // Scene 03 Left (4:5)
      pickPortrait(3),  // Scene 03 Right (3:4)
      pickLandscape(2), // Scene 04 Finale (21:9)
    ];
  }, [landscapeWaifus, portraitWaifus]);

  const scheduleRefresh = useCallback(() => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 180);
  }, []);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (
      !enabled ||
      reducedMotion ||
      !gsapEnabled ||
      !parallaxEnabled ||
      !rootRef.current
    ) {
      return;
    }

    const mult =
      intensity === "subtle" ? 0.65 : intensity === "expressive" ? 1.2 : 1;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const bindLayer = (
        layer: ParallaxLayerConfig,
        mode: "desktop" | "tablet" | "mobile"
      ) => {
        const el = rootRef.current?.querySelector<HTMLElement>(
          `[data-parallax-layer="${layer.id}"]`
        );
        if (!el) return;
        const triggerEl =
          el.closest<HTMLElement>("[data-parallax-scene]") || el;

        const cfg = layer[mode];
        const fromVars: gsap.TweenVars = { y: cfg.yFrom * mult };
        const toVars: gsap.TweenVars = {
          y: cfg.yTo * mult,
          ease: "none",
          scrollTrigger: {
            trigger: triggerEl,
            start: layer.start,
            end: layer.end,
            scrub: layer.scrub,
            invalidateOnRefresh: true,
          },
        };

        if ("xFrom" in cfg && cfg.xFrom !== undefined && cfg.xTo !== undefined) {
          fromVars.x = cfg.xFrom * mult;
          toVars.x = cfg.xTo * mult;
        }
        if (cfg.scaleFrom !== undefined && cfg.scaleTo !== undefined) {
          fromVars.scale = cfg.scaleFrom;
          toVars.scale = cfg.scaleTo;
        }
        if (
          "rotateFrom" in cfg &&
          cfg.rotateFrom !== undefined &&
          cfg.rotateTo !== undefined
        ) {
          fromVars.rotate = cfg.rotateFrom;
          toVars.rotate = cfg.rotateTo;
        }

        gsap.fromTo(el, fromVars, toVars);
      };

      const bindReveals = () => {
        const reveals =
          rootRef.current?.querySelectorAll<HTMLElement>(
            "[data-parallax-reveal]"
          ) || [];
        reveals.forEach((node) => {
          gsap.fromTo(
            node,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              ease: "power3.out",
              scrollTrigger: {
                trigger: node,
                start: "top 86%",
                toggleActions: "play none none reverse",
              },
            }
          );
        });
      };

      const allLayers = Object.values(PARALLAX_LAYERS);

      mm.add("(min-width: 1024px)", () => {
        allLayers.forEach((l) => bindLayer(l, "desktop"));
        bindReveals();
      });

      mm.add("(min-width: 768px) and (max-width: 1023px)", () => {
        allLayers.forEach((l) => bindLayer(l, "tablet"));
        bindReveals();
      });

      mm.add("(max-width: 767px)", () => {
        allLayers.forEach((l) => bindLayer(l, "mobile"));
        bindReveals();
      });
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [enabled, reducedMotion, gsapEnabled, parallaxEnabled, intensity]);

  if (!enabled) return null;

  return (
    <section
      id="visual-story"
      ref={rootRef}
      aria-label="Anime Waifu Showcase"
      className="border-t border-ink/15 overflow-x-clip"
    >
      {/* ================================================================
          SCENE 01 — CINEMATIC OPENING
          Full-bleed photographic canvas with slow background parallax
      ================================================================ */}
      <div
        data-parallax-scene="opening"
        className="relative min-h-[76svh] sm:min-h-[88svh] flex items-end overflow-hidden bg-paper"
      >
        {/* Background Layer (slowest vertical drift + subtle scale settle) */}
        <div
          data-parallax-layer={PARALLAX_LAYERS.scene1HeroBg.id}
          className="absolute -inset-y-12 inset-x-0 will-change-transform"
        >
          {slots[0]?.url ? (
            <EditorialParallaxFrame
              photo={slots[0]}
              placeholder={PARALLAX_PLACEHOLDER_SPECS[0]}
              aspectClassName="h-full min-h-[92svh]"
              sizes="100vw"
              priority
              onImageLoad={scheduleRefresh}
              className="h-full"
            />
          ) : (
            <EditorialParallaxFrame
              photo={null}
              placeholder={PARALLAX_PLACEHOLDER_SPECS[0]}
              aspectClassName="h-full min-h-[82svh]"
              sizes="100vw"
              className="h-full"
            />
          )}
        </div>

        {/* Restrained bottom gradient strictly for WCAG text legibility (natural photography preserved) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/70 via-black/30 to-transparent"
        />

        {/* Foreground Editorial Opening Copy */}
        <div className="page-container relative z-10 py-12 sm:py-16 lg:py-20 text-white">
          <div data-parallax-reveal className="max-w-3xl space-y-4">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-white/80">
              <span>SCENE 01</span>
              <span aria-hidden="true" className="w-8 h-px bg-white/40" />
              <span>WAIFU ARCHIVE // {ownerName}</span>
            </div>

            <h2 className="font-display font-extrabold tracking-tight leading-[0.94] text-[clamp(2rem,6vw,4.75rem)] text-balance">
              <MaskedTextReveal
                text="My Favorite Anime Waifus"
                trigger="scroll"
                stagger={0.06}
              />
            </h2>

            <HandDrawnAnnotation
              text="scroll slowly — enter the hall of fame"
              arrow="down"
              star
              doodlesVisible={doodlesVisible}
              className="[&_div]:text-amber-200"
            />
          </div>
        </div>
      </div>

      {/* ================================================================
          SCENE 02 — LAYERED IMAGE COMPOSITION (3-Depth Parallax)
          Desktop: 3 asymmetric overlapping layers with distinct velocities
          Mobile: Clean 2-image vertical rhythm without collisions
      ================================================================ */}
      <div
        data-parallax-scene="layered"
        className="section-pad bg-canvas relative"
      >
        <div className="page-container">
          <div
            data-parallax-reveal
            className="flex flex-wrap items-baseline justify-between gap-4 mb-10 sm:mb-14 font-mono text-[11px] uppercase tracking-[0.2em] text-muted"
          >
            <span className="flex items-center gap-3">
              <span className="text-ink">SCENE 02</span>
              <span aria-hidden="true" className="w-8 h-px bg-ink/30" />
              <span>FAVORITE CHARACTERS</span>
            </span>
            <span className="font-hand text-xl normal-case tracking-normal text-accent">
              three speeds, peak aesthetics
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 items-start relative">
            {/* Layer 1 — Background (slowest, wide 16:10, left 7 cols) */}
            <div
              data-parallax-layer={PARALLAX_LAYERS.scene2Back.id}
              className="md:col-span-7 z-10 will-change-transform"
            >
              <EditorialParallaxFrame
                photo={slots[1]}
                placeholder={PARALLAX_PLACEHOLDER_SPECS[1]}
                aspectClassName="aspect-[16/10]"
                sizes="(max-width: 768px) 92vw, 56vw"
                indexLabel={slots[1]?.title || "WAIFU 02"}
                onImageLoad={scheduleRefresh}
              />
            </div>

            {/* Layer 2 — Midground (moderate vertical + gentle horizontal drift, right 5 cols, offset down) */}
            <div
              data-parallax-layer={PARALLAX_LAYERS.scene2Mid.id}
              className="md:col-span-5 md:mt-24 lg:-ml-10 z-20 will-change-transform"
            >
              <EditorialParallaxFrame
                photo={slots[2]}
                placeholder={PARALLAX_PLACEHOLDER_SPECS[2]}
                aspectClassName="aspect-[4/5]"
                sizes="(max-width: 768px) 92vw, 38vw"
                framed
                doodlesVisible={doodlesVisible}
                indexLabel={slots[2]?.title || "WAIFU 03"}
                onImageLoad={scheduleRefresh}
              />
            </div>

            {/* Layer 3 — Foreground (fastest upward drift, desktop/tablet only for clean mobile cadence) */}
            <div
              data-parallax-layer={PARALLAX_LAYERS.scene2Front.id}
              className="hidden md:block md:col-span-4 md:col-start-2 lg:-mt-40 z-30 will-change-transform"
            >
              <EditorialParallaxFrame
                photo={slots[3]}
                placeholder={PARALLAX_PLACEHOLDER_SPECS[3]}
                aspectClassName="aspect-square"
                sizes="28vw"
                framed
                doodlesVisible={doodlesVisible}
                indexLabel={slots[3]?.title || "WAIFU 04"}
                onImageLoad={scheduleRefresh}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================
          SCENE 03 — EDITORIAL TYPOGRAPHY & PHOTOGRAPHY
          Strong contrast, dedicated text lane with zero image collision
      ================================================================ */}
      <div
        data-parallax-scene="typography"
        className="section-pad border-t border-ink/10 bg-paper/45 relative"
      >
        <div className="page-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
            {/* Left Depth Photo */}
            <div
              data-parallax-layer={PARALLAX_LAYERS.scene3Left.id}
              className="lg:col-span-3 order-2 lg:order-1 will-change-transform"
            >
              <EditorialParallaxFrame
                photo={slots[4]}
                placeholder={PARALLAX_PLACEHOLDER_SPECS[4]}
                aspectClassName="aspect-[4/5]"
                sizes="(max-width: 1024px) 85vw, 24vw"
                indexLabel={slots[4]?.title || "WAIFU A"}
                onImageLoad={scheduleRefresh}
              />
            </div>

            {/* Center Editorial Statement (isolated column — never collides with images) */}
            <div
              data-parallax-reveal
              className="lg:col-span-6 order-1 lg:order-2 lg:px-4 space-y-5 text-left lg:text-center min-w-0"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
                SCENE 03 // WAIFU SPOTLIGHT
              </p>

              <h3 className="font-display font-extrabold tracking-tight leading-[1.02] text-[clamp(1.75rem,4vw,3.25rem)] text-balance">
                My{" "}
                <span className={doodlesVisible ? "marker-highlight" : undefined}>
                  all-time favorite
                </span>{" "}
                anime waifus in one frame.
              </h3>

              {doodlesVisible && (
                <div className="lg:flex lg:justify-center">
                  <ScribbleUnderline
                    className="w-32 sm:w-40 text-orange/80"
                    animated={false}
                  />
                </div>
              )}

              <p className="text-base sm:text-lg text-ink/80 leading-relaxed max-w-lg lg:mx-auto">
                A dedicated corner for favorite anime characters &amp; aesthetic
                frames — curated and pinned straight from the studio gallery.
              </p>
            </div>

            {/* Right Counter-Moving Depth Photo */}
            <div
              data-parallax-layer={PARALLAX_LAYERS.scene3Right.id}
              className="hidden sm:block lg:col-span-3 order-3 will-change-transform"
            >
              <EditorialParallaxFrame
                photo={slots[5]}
                placeholder={PARALLAX_PLACEHOLDER_SPECS[5]}
                aspectClassName="aspect-[3/4]"
                sizes="(max-width: 1024px) 60vw, 24vw"
                framed
                doodlesVisible={doodlesVisible}
                indexLabel={slots[5]?.title || "WAIFU B"}
                onImageLoad={scheduleRefresh}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================
          SCENE 04 — FINAL IMAGE COMPOSITION & TRANSITION TO ARCHIVE
          Gradually settles into final resting position
      ================================================================ */}
      <div
        data-parallax-scene="finale"
        className="section-pad bg-canvas relative"
      >
        <div className="page-container space-y-8">
          <div
            data-parallax-reveal
            className="flex flex-wrap items-end justify-between gap-4"
          >
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted block mb-2">
                SCENE 04 // FEATURED WALLPAPER
              </span>
              <HandDrawnAnnotation
                text="peak waifu energy — resting frame"
                arrow="down"
                doodlesVisible={doodlesVisible}
              />
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              END OF WAIFU ARCHIVE
            </span>
          </div>

          <div
            data-parallax-layer={PARALLAX_LAYERS.scene4Final.id}
            className="will-change-transform"
          >
            <EditorialParallaxFrame
              photo={slots[6]}
              placeholder={PARALLAX_PLACEHOLDER_SPECS[6]}
              aspectClassName="aspect-[16/9] sm:aspect-[21/9]"
              sizes="(max-width: 640px) 92vw, 90vw"
              framed
              doodlesVisible={doodlesVisible}
              indexLabel={slots[6]?.title || "WAIFU FINALE"}
              onImageLoad={scheduleRefresh}
            />
          </div>

          {doodlesVisible && <SketchDivider className="pt-4" />}
        </div>
      </div>
    </section>
  );
}
