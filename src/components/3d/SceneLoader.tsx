"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import {
  generateHandDrawnCardBackDataUrl,
  generateHandDrawnCardFrontDataUrl,
} from "./cardArtwork";

const ReactBitsLanyard = dynamic(() => import("../Lanyard"), {
  ssr: false,
  loading: () => <SceneSkeleton label="Loading React Bits Lanyard..." />,
});

export interface LanyardSettingsConfig {
  enabled: boolean;
  frontImage: string | null;
  backImage: string | null;
  strapImage: string | null;
  imageFit: string;
  cardColor: string;
  strapColor: string;
  orientation: string;
  finish: string;
  metal: string;
  anchor: string;
  size: number;
  strapLength: number;
  strapWidth: number;
  gravity: number;
  damping: number;
  elasticity: number;
  breeze: number;
  interactive: boolean;
  intro: boolean;
  profilePhoto: string | null;
  personalLogo: string | null;
  cardName: string;
  cardRole: string;
}

function SceneSkeleton({ label }: { label: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
      <div className="w-10 h-10 rounded-full border-2 border-accent border-t-transparent animate-spin mb-3" />
      <p className="font-hand text-lg text-muted">{label}</p>
    </div>
  );
}

function StaticLanyardFallback({ config }: { config: LanyardSettingsConfig }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4">
      <div
        className="w-8 h-16 rounded-t-full border-2 border-ink -mb-2"
        style={{ backgroundColor: config.strapColor }}
      />
      <div className="w-6 h-5 rounded-md border-2 border-ink bg-zinc-300 z-10 -mb-2" />
      <div
        className="sketch-box p-5 w-64 text-left"
        style={{ backgroundColor: config.cardColor }}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
            ID // DIGITAL
          </span>
          <span className="font-hand text-lg text-accent">✦</span>
        </div>
        <div className="aspect-square rounded-xl border-2 border-ink overflow-hidden bg-lavender/40 mb-4 flex items-center justify-center">
          {config.frontImage || config.profilePhoto ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={config.frontImage || config.profilePhoto || ""}
              alt={config.cardName}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-hand text-2xl text-muted">Portrait</span>
          )}
        </div>
        <p className="font-display font-bold text-xl leading-tight">
          {config.cardName}
        </p>
        <p className="text-xs text-muted mt-1">{config.cardRole}</p>
      </div>
    </div>
  );
}

function WebGLFallback({ title }: { title: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center sketch-box bg-paper p-8 text-center">
      <p className="font-display font-bold text-lg">{title}</p>
      <p className="font-hand text-lg text-muted">
        Lightweight 2D sketch mode active
      </p>
    </div>
  );
}

function useWebGLSupport() {
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      setSupported(Boolean(gl));
    } catch {
      setSupported(false);
    }
  }, []);
  return supported;
}

export function Lanyard3DScene({
  config,
  accentColor,
}: {
  config: LanyardSettingsConfig;
  accentColor: string;
}) {
  const { scenes3dEnabled, reducedMotion } = useAnimationConfig();
  const webglSupported = useWebGLSupport();
  const [generatedFront, setGeneratedFront] = useState<string | undefined>();
  const [generatedBack, setGeneratedBack] = useState<string | undefined>();
  const [responsiveScale, setResponsiveScale] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const updateScale = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (window.innerWidth < 640) setResponsiveScale(1.18);
      else if (window.innerWidth < 1024) setResponsiveScale(1.08);
      else setResponsiveScale(1);
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  useEffect(() => {
    if (config.frontImage) {
      setGeneratedFront(config.frontImage);
      return;
    }
    let cancelled = false;
    generateHandDrawnCardFrontDataUrl({
      cardColor: config.cardColor,
      cardName: config.cardName,
      cardRole: config.cardRole,
      accentColor,
      profilePhoto: config.profilePhoto,
      personalLogo: config.personalLogo,
    }).then((url) => {
      if (!cancelled) setGeneratedFront(url);
    });
    return () => {
      cancelled = true;
    };
  }, [
    config.frontImage,
    config.cardColor,
    config.cardName,
    config.cardRole,
    config.profilePhoto,
    config.personalLogo,
    accentColor,
  ]);

  useEffect(() => {
    if (config.backImage) {
      setGeneratedBack(config.backImage);
      return;
    }
    setGeneratedBack(
      generateHandDrawnCardBackDataUrl({
        cardColor: config.cardColor,
        cardName: config.cardName,
        accentColor,
      })
    );
  }, [config.backImage, config.cardColor, config.cardName, accentColor]);

  if (!config.enabled || !scenes3dEnabled || reducedMotion || !webglSupported) {
    return <StaticLanyardFallback config={config} />;
  }

  const effectiveSize = Math.min(
    0.98,
    Math.max(0.42, config.size * 0.62 * responsiveScale)
  );
  const effectiveStrapLength = Math.min(
    0.95,
    Math.max(0.15, config.strapLength * (isMobile ? 0.4 : 0.56))
  );

  return (
    <ReactBitsLanyard
      frontImage={generatedFront}
      backImage={generatedBack}
      strapImage={config.strapImage || undefined}
      imageFit={config.imageFit === "contain" ? "contain" : "cover"}
      cardColor={config.cardColor}
      strapColor={config.strapColor}
      orientation={
        config.orientation === "landscape" ? "landscape" : "portrait"
      }
      finish={
        config.finish === "matte" ||
        config.finish === "holographic" ||
        config.finish === "metallic"
          ? config.finish
          : "glossy"
      }
      metal={
        config.metal === "gold" || config.metal === "graphite"
          ? config.metal
          : "silver"
      }
      anchor="center"
      size={effectiveSize}
      strapLength={effectiveStrapLength}
      strapWidth={config.strapWidth}
      gravity={config.gravity}
      damping={config.damping}
      elasticity={config.elasticity}
      breeze={config.breeze}
      interactive={config.interactive}
      intro={isMobile ? false : config.intro}
    />
  );
}
