"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { cn } from "@/lib/utils";

export interface LightboxPhotoItem {
  id?: string;
  url: string;
  title?: string | null;
  description?: string | null;
  category?: string | null;
}

interface PhotoLightboxProps {
  images: LightboxPhotoItem[];
  index: number | null;
  onIndexChange: (nextIndex: number) => void;
  onClose: () => void;
}

/**
 * Unified Portal-based Photo Lightbox (Desktop & Mobile):
 * - Mounted directly into document.body at z-[9990] (never trapped behind Navbar, Dock, or sticky layers)
 * - Uses LenisGsapProvider setScrollLocked so desktop smooth scroll & page scroll lock cleanly without fighting Next.js Router history
 * - Uses intrinsic-ratio <img> sizing so photos never collapse to 0px on desktop flex containers
 * - Supports keyboard (Esc / Left / Right) on desktop and touch swipe (left/right/down + double-tap zoom) on mobile
 */
export function PhotoLightbox({
  images,
  index,
  onIndexChange,
  onClose,
}: PhotoLightboxProps) {
  const { setScrollLocked } = useAnimationConfig();
  const [mounted, setMounted] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const touchRef = useRef<{
    x: number;
    y: number;
    axis: "x" | "y" | null;
    lastTap: number;
  }>({ x: 0, y: 0, axis: null, lastTap: 0 });

  const isOpen = index !== null && images.length > 0 && Boolean(images[index]);
  const count = images.length;
  const activePhoto = isOpen && index !== null ? images[index] : null;

  const onCloseRef = useRef(onClose);
  const goPrevRef = useRef<() => void>(() => {});
  const goNextRef = useRef<() => void>(() => {});

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const goPrev = useCallback(() => {
    if (index === null || count <= 1) return;
    onIndexChange((index - 1 + count) % count);
  }, [index, count, onIndexChange]);

  const goNext = useCallback(() => {
    if (index === null || count <= 1) return;
    onIndexChange((index + 1) % count);
  }, [index, count, onIndexChange]);

  useEffect(() => {
    goPrevRef.current = goPrev;
    goNextRef.current = goNext;
  }, [goPrev, goNext]);

  // Reset zoom & drag when switching photos or closing
  useEffect(() => {
    setZoomed(false);
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
  }, [index, isOpen]);

  // Lock page/Lenis scroll and bind keyboard shortcuts only while open
  useEffect(() => {
    if (!isOpen) return;

    setScrollLocked(true);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNextRef.current();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrevRef.current();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      setScrollLocked(false);
    };
  }, [isOpen, setScrollLocked]);

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    const now = Date.now();
    if (now - touchRef.current.lastTap < 280) {
      setZoomed((z) => !z);
      touchRef.current.lastTap = 0;
      return;
    }
    touchRef.current = { x: t.clientX, y: t.clientY, axis: null, lastTap: now };
    if (!zoomed) {
      setIsDragging(true);
    }
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (zoomed || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - touchRef.current.x;
    const dy = t.clientY - touchRef.current.y;

    if (!touchRef.current.axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      touchRef.current.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
    }

    if (touchRef.current.axis === "x" && count > 1) {
      setDragOffset({ x: dx, y: 0 });
    } else if (touchRef.current.axis === "y" && dy > 0) {
      setDragOffset({ x: 0, y: dy });
    }
  };

  const onTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    if (touchRef.current.axis === "y" && dragOffset.y > 90) {
      setDragOffset({ x: 0, y: 0 });
      onClose();
      return;
    }

    if (touchRef.current.axis === "x" && count > 1) {
      if (dragOffset.x < -55) goNext();
      else if (dragOffset.x > 55) goPrev();
    }

    setDragOffset({ x: 0, y: 0 });
  };

  if (!mounted || !isOpen || !activePhoto || index === null) return null;

  const displayTitle =
    activePhoto.title && activePhoto.title !== "Untitled"
      ? activePhoto.title
      : `Frame ${String(index + 1).padStart(2, "0")}`;

  const backdropAlpha = Math.max(0.5, 0.92 - dragOffset.y / 380);
  const scaleFactor = zoomed ? 1.65 : Math.max(0.88, 1 - dragOffset.y / 900);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo preview: ${displayTitle}`}
      data-lenis-prevent
      style={{ backgroundColor: `rgba(10, 10, 14, ${backdropAlpha})` }}
      onClick={onClose}
      className="fixed inset-0 z-[9990] backdrop-blur-lg flex flex-col justify-between select-none text-white"
    >
      {/* Top Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between gap-3 px-4 sm:px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-3 border-b border-white/10 shrink-0"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="px-2.5 py-1 rounded-full bg-white/10 font-mono text-[11px] tracking-[0.16em] text-white/90 shrink-0">
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <span className="font-display font-bold text-sm sm:text-base text-white truncate">
            {displayTitle}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
            className="w-11 h-11 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-white active:scale-90 transition-all"
          >
            {zoomed ? (
              <ZoomOut className="w-4 h-4" />
            ) : (
              <ZoomIn className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup preview foto"
            className="h-11 px-4 rounded-full bg-white text-black hover:bg-accent hover:text-white font-mono text-xs uppercase tracking-[0.14em] font-semibold inline-flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <X className="w-4 h-4" />
            <span>Tutup</span>
          </button>
        </div>
      </div>

      {/* Center Stage */}
      <div
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden px-3 sm:px-20 py-4"
      >
        {/* Desktop Side Prev / Next Buttons */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Foto sebelumnya"
              className="hidden sm:inline-flex absolute left-5 z-20 w-12 h-12 rounded-full border border-white/25 bg-black/55 hover:bg-white hover:text-black items-center justify-center text-white active:scale-90 transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Foto berikutnya"
              className="hidden sm:inline-flex absolute right-5 z-20 w-12 h-12 rounded-full border border-white/25 bg-black/55 hover:bg-white hover:text-black items-center justify-center text-white active:scale-90 transition-all"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </>
        )}

        <div
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={() => setZoomed((z) => !z)}
          style={{
            transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(${scaleFactor})`,
            transition: isDragging
              ? "none"
              : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className={cn(
            "relative flex items-center justify-center max-w-full max-h-full",
            zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activePhoto.url}
            alt={displayTitle}
            draggable={false}
            className="max-w-[92vw] sm:max-w-[80vw] max-h-[68vh] sm:max-h-[76vh] w-auto h-auto object-contain rounded-lg shadow-[0_24px_70px_-15px_rgba(0,0,0,0.85)] pointer-events-none"
          />
        </div>
      </div>

      {/* Bottom Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="px-4 sm:px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-white/10 shrink-0"
      >
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="min-w-0 text-center sm:text-left">
            {activePhoto.description ? (
              <p className="text-xs sm:text-sm text-white/85 line-clamp-2">
                {activePhoto.description}
              </p>
            ) : (
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">
                Klik luar / Esc untuk tutup · Geser kiri/kanan di HP
              </p>
            )}
          </div>

          {count > 1 && (
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Foto sebelumnya"
                className="w-11 h-11 rounded-full border border-white/20 bg-white/10 hover:bg-white hover:text-black inline-flex items-center justify-center text-white active:scale-90 transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              {count <= 10 && (
                <div className="flex items-center gap-1.5">
                  {images.map((img, i) => (
                    <button
                      key={img.id || i}
                      type="button"
                      onClick={() => onIndexChange(i)}
                      aria-label={`Pilih foto ${i + 1}`}
                      className={cn(
                        "h-1.5 rounded-full transition-all",
                        i === index ? "w-5 bg-accent" : "w-1.5 bg-white/30"
                      )}
                    />
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={goNext}
                aria-label="Foto berikutnya"
                className="w-11 h-11 rounded-full border border-white/20 bg-white/10 hover:bg-white hover:text-black inline-flex items-center justify-center text-white active:scale-90 transition-all"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
