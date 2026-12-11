"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, X, ZoomIn, ZoomOut } from "lucide-react";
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
 * Unified Portal-based Photo Lightbox:
 * - Mounted directly into document.body at z-[9990] (never trapped behind Navbar, Dock, or sticky sections)
 * - Supports mobile hardware/gesture Back button via history.pushState + popstate
 * - Supports touch swipe left/right (prev/next), swipe down to dismiss, and double-tap/button zoom
 * - Locks body & Lenis scroll while open and respects safe-area insets
 */
export function PhotoLightbox({
  images,
  index,
  onIndexChange,
  onClose,
}: PhotoLightboxProps) {
  const [mounted, setMounted] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const historyPushedRef = useRef(false);
  const closedByPopstateRef = useRef(false);
  const touchRef = useRef<{
    x: number;
    y: number;
    axis: "x" | "y" | null;
    lastTap: number;
  }>({ x: 0, y: 0, axis: null, lastTap: 0 });

  const isOpen = index !== null && images.length > 0 && Boolean(images[index]);
  const count = images.length;
  const activePhoto = isOpen && index !== null ? images[index] : null;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset zoom & drag whenever active photo changes
  useEffect(() => {
    setZoomed(false);
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
  }, [index]);

  const handleClose = useCallback(() => {
    if (historyPushedRef.current && !closedByPopstateRef.current) {
      historyPushedRef.current = false;
      try {
        window.history.back();
      } catch {
        // ignore
      }
    }
    onClose();
  }, [onClose]);

  const goPrev = useCallback(() => {
    if (index === null || count <= 1) return;
    onIndexChange((index - 1 + count) % count);
  }, [index, count, onIndexChange]);

  const goNext = useCallback(() => {
    if (index === null || count <= 1) return;
    onIndexChange((index + 1) % count);
  }, [index, count, onIndexChange]);

  // Lock background scroll + bind mobile Back button (popstate) + keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";

    closedByPopstateRef.current = false;
    try {
      window.history.pushState({ photoLightbox: true }, "");
      historyPushedRef.current = true;
    } catch {
      historyPushedRef.current = false;
    }

    const onPopState = () => {
      if (historyPushedRef.current) {
        historyPushedRef.current = false;
        closedByPopstateRef.current = true;
        onClose();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    };

    window.addEventListener("popstate", onPopState);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overscrollBehavior = prevOverscroll;
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("keydown", onKeyDown);
      if (historyPushedRef.current && !closedByPopstateRef.current) {
        historyPushedRef.current = false;
        try {
          window.history.back();
        } catch {
          // ignore
        }
      }
    };
  }, [isOpen, onClose, handleClose, goNext, goPrev]);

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
      handleClose();
      return;
    }

    if (touchRef.current.axis === "x" && count > 1) {
      if (dragOffset.x < -55) goNext();
      else if (dragOffset.x > 55) goPrev();
    }

    setDragOffset({ x: 0, y: 0 });
  };

  if (!mounted) return null;

  const displayTitle =
    activePhoto?.title && activePhoto.title !== "Untitled"
      ? activePhoto.title
      : index !== null
        ? `Frame ${String(index + 1).padStart(2, "0")}`
        : "Photo";

  const backdropAlpha = Math.max(0.45, 0.94 - dragOffset.y / 380);

  return createPortal(
    <AnimatePresence>
      {isOpen && activePhoto && index !== null && (
        <motion.div
          key="photo-lightbox-root"
          role="dialog"
          aria-modal="true"
          aria-label={`Photo preview: ${displayTitle}`}
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          style={{ backgroundColor: `rgba(10, 10, 14, ${backdropAlpha})` }}
          onClick={handleClose}
          className="fixed inset-0 z-[9990] backdrop-blur-xl flex flex-col justify-between select-none touch-none text-white"
        >
          {/* Top Bar (with safe-area inset for notch / mobile status bar) */}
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
                onClick={handleClose}
                aria-label="Tutup preview foto"
                className="h-11 px-4 rounded-full bg-white text-black hover:bg-accent hover:text-white font-mono text-xs uppercase tracking-[0.14em] font-semibold inline-flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <X className="w-4 h-4" />
                <span>Tutup</span>
              </button>
            </div>
          </div>

          {/* Center Photo Stage (Swipe Left/Right to Navigate, Swipe Down to Close) */}
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            className="relative flex-1 flex items-center justify-center overflow-hidden px-3 sm:px-14 py-4"
          >
            {/* Desktop Side Prev / Next Arrows */}
            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Foto sebelumnya"
                  className="hidden sm:inline-flex absolute left-4 z-20 w-12 h-12 rounded-full border border-white/20 bg-black/50 hover:bg-white hover:text-black items-center justify-center text-white active:scale-90 transition-all"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Foto berikutnya"
                  className="hidden sm:inline-flex absolute right-4 z-20 w-12 h-12 rounded-full border border-white/20 bg-black/50 hover:bg-white hover:text-black items-center justify-center text-white active:scale-90 transition-all"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </>
            )}

            <motion.div
              key={activePhoto.id || `${index}-${activePhoto.url}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{
                opacity: 1,
                x: dragOffset.x,
                y: dragOffset.y,
                scale: zoomed ? 1.85 : Math.max(0.86, 1 - dragOffset.y / 900),
              }}
              transition={
                isDragging
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 320, damping: 30 }
              }
              onDoubleClick={() => setZoomed((z) => !z)}
              className={cn(
                "relative w-full h-full max-w-5xl max-h-[76vh]",
                zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
              )}
            >
              <Image
                src={activePhoto.url}
                alt={displayTitle}
                fill
                priority
                sizes="96vw"
                className="object-contain pointer-events-none"
              />
            </motion.div>
          </div>

          {/* Bottom Bar (Caption + Mobile Prev/Next + Swipe Hint) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="px-4 sm:px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-white/10 shrink-0"
          >
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="min-w-0 text-center sm:text-left">
                {activePhoto.description ? (
                  <p className="text-xs sm:text-sm text-white/80 line-clamp-2">
                    {activePhoto.description}
                  </p>
                ) : (
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">
                    Geser kiri/kanan ganti foto · Geser bawah untuk tutup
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
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      {images.map((img, i) => (
                        <button
                          key={img.id || i}
                          type="button"
                          onClick={() => onIndexChange(i)}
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
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
