"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface HalftoneRevealProps {
  src: string;
  alt: string;
  ready?: boolean;
  reducedMotion?: boolean;
  /** Spacing between halftone dots in CSS pixels */
  dotGrid?: number;
  /** Reveal animation duration in ms */
  durationMs?: number;
  /** Direction of the halftone wave sweep */
  direction?: "bottom-up" | "center-out" | "diagonal";
  className?: string;
  imgClassName?: string;
  sizes?: string;
}

/**
 * React Bits-inspired Halftone Reveal tailored for transparent PNG cutouts & portraits:
 * - Preserves PNG alpha transparency (zero rectangular box behind cutouts)
 * - Animates a genuine halftone dot matrix wave (dots grow & resolve into full image)
 * - Crossfades cleanly into the native crisp Next.js <Image> at completion
 * - Gracefully degrades to a crisp fade if CORS blocks canvas pixel reading or reducedMotion is active
 */
export function HalftoneReveal({
  src,
  alt,
  ready = true,
  reducedMotion = false,
  dotGrid = 11,
  durationMs = 1550,
  direction = "bottom-up",
  className,
  imgClassName,
  sizes = "(max-width: 640px) 96vw, (max-width: 1024px) 820px, 980px",
}: HalftoneRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [revealDone, setRevealDone] = useState(reducedMotion);
  const [imageOpacity, setImageOpacity] = useState(reducedMotion ? 1 : 0);
  const [canvasOpacity, setCanvasOpacity] = useState(reducedMotion ? 0 : 1);

  useEffect(() => {
    if (!src) return;

    if (reducedMotion) {
      setRevealDone(true);
      setImageOpacity(1);
      setCanvasOpacity(0);
      return;
    }

    if (!ready) {
      setRevealDone(false);
      setImageOpacity(0);
      setCanvasOpacity(0);
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let cancelled = false;
    let rafId = 0;

    const fallbackSmoothReveal = () => {
      if (cancelled) return;
      setCanvasOpacity(0);
      setImageOpacity(1);
      setRevealDone(true);
    };

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";

    img.onload = () => {
      if (cancelled) return;

      const rect = container.getBoundingClientRect();
      const cssW = Math.max(1, Math.round(rect.width));
      const cssH = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        fallbackSmoothReveal();
        return;
      }

      // Compute exact object-contain + object-bottom draw rectangle matching the <Image>
      const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const boxAspect = cssW / cssH;
      let drawW = cssW;
      let drawH = cssH;
      let offsetX = 0;
      let offsetY = 0;

      if (imgAspect > boxAspect) {
        drawW = cssW;
        drawH = cssW / imgAspect;
        offsetX = 0;
        offsetY = cssH - drawH; // object-bottom
      } else {
        drawH = cssH;
        drawW = cssH * imgAspect;
        offsetX = (cssW - drawW) / 2; // centered horizontally
        offsetY = 0;
      }

      // Sample downscaled offscreen buffer for crisp, ultra-fast 60fps halftone rendering
      const step = Math.max(8, dotGrid);
      const cols = Math.max(1, Math.ceil(drawW / step));
      const rows = Math.max(1, Math.ceil(drawH / step));

      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.width = cols;
      sampleCanvas.height = rows;
      const sCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
      if (!sCtx) {
        fallbackSmoothReveal();
        return;
      }

      sCtx.clearRect(0, 0, cols, rows);
      sCtx.drawImage(img, 0, 0, cols, rows);

      let pixels: Uint8ClampedArray;
      try {
        pixels = sCtx.getImageData(0, 0, cols, rows).data;
      } catch {
        // External image without CORS headers -> fall back cleanly
        fallbackSmoothReveal();
        return;
      }

      interface DotCell {
        cx: number;
        cy: number;
        r: number;
        g: number;
        b: number;
        a: number;
        luma: number;
        waveOrder: number;
      }

      const cells: DotCell[] = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = (row * cols + col) * 4;
          const a = pixels[i + 3];
          if (a < 24) continue; // Keep PNG cutout background 100% transparent!

          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];
          const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          const nx = col / Math.max(1, cols - 1);
          const ny = row / Math.max(1, rows - 1);

          let waveOrder = 1 - ny; // bottom-up
          if (direction === "center-out") {
            const dx = nx - 0.5;
            const dy = ny - 0.55;
            waveOrder = Math.min(1, Math.hypot(dx, dy) * 1.45);
          } else if (direction === "diagonal") {
            waveOrder = (nx * 0.45 + (1 - ny) * 0.55);
          }

          // Subtle organic halftone jitter per cell
          const jitter = ((col * 17 + row * 31) % 10) * 0.008;

          cells.push({
            cx: offsetX + (col + 0.5) * step,
            cy: offsetY + (row + 0.5) * step,
            r,
            g,
            b,
            a: a / 255,
            luma,
            waveOrder: Math.max(0, Math.min(1, waveOrder + jitter)),
          });
        }
      }

      setCanvasOpacity(1);
      setImageOpacity(0);
      setRevealDone(false);

      const startTime = performance.now();
      const maxRadius = step * 0.78;
      const spread = 0.42;

      const renderFrame = (now: number) => {
        if (cancelled) return;
        const rawT = Math.min(1, (now - startTime) / durationMs);
        // Smooth cubic ease-out for organic halftone bloom
        const easedT = 1 - Math.pow(1 - rawT, 2.6);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cssW, cssH);

        for (let i = 0; i < cells.length; i++) {
          const c = cells[i];
          const localP = Math.max(
            0,
            Math.min(1, (easedT * (1 + spread) - c.waveOrder) / spread)
          );
          if (localP <= 0.01) continue;

          // Classic halftone: dots start smaller (weighted by tonal contrast) and bloom to full coverage
          const halftoneWeight = 0.35 + (1 - c.luma) * 0.45;
          const radius =
            maxRadius * (localP * halftoneWeight + Math.pow(localP, 2.2) * (1 - halftoneWeight));

          ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${(c.a * Math.min(1, localP * 1.4)).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(c.cx, c.cy, radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crossfade smoothly into the razor-sharp native portrait during the final 30%
        if (rawT > 0.66) {
          const blend = (rawT - 0.66) / 0.34;
          setImageOpacity(Math.min(1, blend));
          setCanvasOpacity(Math.max(0, 1 - blend));
        }

        if (rawT < 1) {
          rafId = window.requestAnimationFrame(renderFrame);
        } else {
          setImageOpacity(1);
          setCanvasOpacity(0);
          setRevealDone(true);
        }
      };

      rafId = window.requestAnimationFrame(renderFrame);
    };

    img.onerror = fallbackSmoothReveal;
    img.src = src;

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [src, ready, reducedMotion, dotGrid, durationMs, direction]);

  return (
    <div ref={containerRef} className={cn("relative w-full h-full", className)}>
      {/* Native Crisp Portrait (fades in seamlessly as halftone dots resolve) */}
      <Image
        src={src}
        alt={alt}
        fill
        priority
        fetchPriority="high"
        sizes={sizes}
        style={{
          opacity: imageOpacity,
          transition: reducedMotion ? undefined : "opacity 180ms linear",
        }}
        className={cn("object-contain object-bottom", imgClassName)}
      />

      {/* Live Halftone Dot Matrix Canvas Layer */}
      {!revealDone && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            opacity: canvasOpacity,
            transition: reducedMotion ? undefined : "opacity 180ms linear",
          }}
          className="pointer-events-none absolute inset-0 w-full h-full"
        />
      )}
    </div>
  );
}
