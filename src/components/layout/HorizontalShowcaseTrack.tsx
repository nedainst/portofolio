"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { cn } from "@/lib/utils";

export interface HorizontalPanelItem {
  id: string;
  label: string;
  node: React.ReactNode;
}

declare global {
  interface Window {
    __getHorizontalPanelScrollY?: (id: string) => number | null;
  }
}

export function HorizontalShowcaseTrack({
  panels,
}: {
  panels: HorizontalPanelItem[];
}) {
  const { reducedMotion, gsapEnabled, scrollTo } = useAnimationConfig();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPinnedMode, setIsPinnedMode] = useState(false);

  const count = panels.length;
  const panelKey = panels.map((p) => p.id).join("|");
  const panelsRef = useRef(panels);
  panelsRef.current = panels;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track || count <= 1 || reducedMotion || !gsapEnabled) {
      setIsPinnedMode(false);
      delete document.documentElement.dataset.activeHorizontalPanel;
      window.__getHorizontalPanelScrollY = undefined;
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      setIsPinnedMode(true);

      const getDistance = () =>
        Math.max(0, track.scrollWidth - window.innerWidth);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          start: "top top",
          end: () => `+=${Math.max(getDistance(), window.innerWidth * (count - 1))}`,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const idx = Math.min(
              count - 1,
              Math.max(0, Math.round(self.progress * (count - 1)))
            );
            setActiveIdx(idx);
            if (self.isActive) {
              document.documentElement.dataset.activeHorizontalPanel =
                panelsRef.current[idx]?.id || "";
            } else {
              delete document.documentElement.dataset.activeHorizontalPanel;
            }
          },
          onLeave: () => {
            delete document.documentElement.dataset.activeHorizontalPanel;
          },
          onLeaveBack: () => {
            delete document.documentElement.dataset.activeHorizontalPanel;
          },
        },
      });

      const st = tween.scrollTrigger;

      // Expose exact vertical scroll Y for Navbar links targeting panels inside this horizontal track
      window.__getHorizontalPanelScrollY = (id: string) => {
        const idx = panelsRef.current.findIndex((p) => p.id === id);
        if (idx === -1 || !st) return null;
        const frac = count > 1 ? idx / (count - 1) : 0;
        return Math.round(st.start + frac * (st.end - st.start));
      };

      const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh());

      return () => {
        window.cancelAnimationFrame(raf);
        window.__getHorizontalPanelScrollY = undefined;
        delete document.documentElement.dataset.activeHorizontalPanel;
        setIsPinnedMode(false);
        tween.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, [count, panelKey, reducedMotion, gsapEnabled]);

  if (count === 0) return null;

  const jumpToPanel = (id: string) => {
    const targetY = window.__getHorizontalPanelScrollY?.(id);
    if (typeof targetY === "number") {
      scrollTo(targetY);
    } else {
      scrollTo(`#${id}`);
    }
  };

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "relative w-full bg-canvas",
        isPinnedMode && "lg:h-[100dvh] lg:overflow-hidden"
      )}
    >
      {/* Horizontal Track on Desktop (>= 1024px), Normal Vertical Stack on Mobile/Tablet */}
      <div
        ref={trackRef}
        className={cn(
          "flex flex-col lg:flex-row lg:flex-nowrap will-change-transform",
          isPinnedMode && "lg:h-full"
        )}
      >
        {panels.map((panel) => (
          <div
            key={panel.id}
            data-horizontal-panel={panel.id}
            className={cn(
              "w-full shrink-0",
              isPinnedMode &&
                "lg:w-screen lg:h-[100dvh] lg:flex lg:items-center lg:pt-14 lg:pb-14 lg:overflow-hidden"
            )}
          >
            {panel.node}
          </div>
        ))}
      </div>

      {/* Desktop Bottom Chapter Indicator & Horizontal Progress Bar */}
      {isPinnedMode && count > 1 && (
        <div className="hidden lg:flex fixed lg:absolute bottom-5 inset-x-0 z-30 justify-center pointer-events-none px-6">
          <div className="pointer-events-auto relative overflow-hidden flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-ink/15 bg-paper/90 dark:bg-[#141312]/90 backdrop-blur-md shadow-[0_12px_32px_-12px_rgba(0,0,0,0.5)]">
            {panels.map((panel, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={panel.id}
                  type="button"
                  onClick={() => jumpToPanel(panel.id)}
                  className={cn(
                    "px-3 py-1 rounded-full font-mono text-[11px] transition-colors whitespace-nowrap",
                    isActive
                      ? "bg-ink text-canvas font-semibold"
                      : "text-muted hover:text-ink"
                  )}
                >
                  <span className="opacity-60 mr-1.5">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{panel.label}</span>
                </button>
              );
            })}

            {/* Thin horizontal scroll progress line at bottom of indicator pill */}
            <div
              ref={progressBarRef}
              aria-hidden="true"
              style={{ transform: "scaleX(0)" }}
              className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-accent"
            />
          </div>
        </div>
      )}
    </div>
  );
}
