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

const ENTRY_CUSHION = 0.12;
const HORIZONTAL_DUR = 1.0;
const EXIT_CUSHION = 0.12;
const TOTAL_TIMELINE_DUR = ENTRY_CUSHION + HORIZONTAL_DUR + EXIT_CUSHION;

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
  const [isTrackActive, setIsTrackActive] = useState(false);

  const count = panels.length;
  const panelKey = panels.map((p) => p.id).join("|");
  const panelsRef = useRef(panels);
  panelsRef.current = panels;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track || count <= 1 || reducedMotion || !gsapEnabled) {
      setIsPinnedMode(false);
      setIsTrackActive(false);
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

      const firstPanel = track.querySelector<HTMLElement>(
        "[data-horizontal-panel]"
      );

      // 3-phase timeline:
      // 1) Entry cushion: gentle settle as vertical scroll locks in
      // 2) Horizontal glide: smooth S-curve acceleration & deceleration across all panels
      // 3) Exit cushion: brief settle on last panel before releasing smoothly back to vertical scroll
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          pin: true,
          scrub: 1.2,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          start: "top top",
          end: () =>
            `+=${Math.round(
              Math.max(getDistance(), window.innerWidth * (count - 1)) * 1.18
            )}`,
          onEnter: () => setIsTrackActive(true),
          onEnterBack: () => setIsTrackActive(true),
          onLeave: () => {
            setIsTrackActive(false);
            delete document.documentElement.dataset.activeHorizontalPanel;
          },
          onLeaveBack: () => {
            setIsTrackActive(false);
            delete document.documentElement.dataset.activeHorizontalPanel;
          },
          onUpdate: (self) => {
            // Map overall scroll progress into the horizontal glide window [0..1]
            const startFrac = ENTRY_CUSHION / TOTAL_TIMELINE_DUR;
            const spanFrac = HORIZONTAL_DUR / TOTAL_TIMELINE_DUR;
            const horizProgress = Math.max(
              0,
              Math.min(1, (self.progress - startFrac) / spanFrac)
            );

            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${horizProgress})`;
            }

            const idx = Math.min(
              count - 1,
              Math.max(0, Math.round(horizProgress * (count - 1)))
            );
            setActiveIdx(idx);

            if (self.isActive) {
              document.documentElement.dataset.activeHorizontalPanel =
                panelsRef.current[idx]?.id || "";
            } else {
              delete document.documentElement.dataset.activeHorizontalPanel;
            }
          },
        },
      });

      // Phase 1: Entry Cushion (soft settle into horizontal lock)
      if (firstPanel) {
        tl.fromTo(
          firstPanel,
          { scale: 0.985, opacity: 0.92 },
          {
            scale: 1,
            opacity: 1,
            duration: ENTRY_CUSHION,
            ease: "power2.out",
            force3D: true,
          },
          0
        );
      } else {
        tl.to({}, { duration: ENTRY_CUSHION }, 0);
      }

      // Phase 2: Smooth S-Curve Horizontal Glide
      tl.to(
        track,
        {
          x: () => -getDistance(),
          duration: HORIZONTAL_DUR,
          ease: "power1.inOut",
          force3D: true,
        },
        ENTRY_CUSHION
      );

      // Phase 3: Exit Cushion (brief breathing room on final slide before vertical release)
      tl.to({}, { duration: EXIT_CUSHION }, ENTRY_CUSHION + HORIZONTAL_DUR);

      const st = tl.scrollTrigger;

      // Exact vertical scroll Y for Navbar & chapter pill jumps (aligned with horizontal window)
      window.__getHorizontalPanelScrollY = (id: string) => {
        const idx = panelsRef.current.findIndex((p) => p.id === id);
        if (idx === -1 || !st) return null;
        const startFrac = ENTRY_CUSHION / TOTAL_TIMELINE_DUR;
        const spanFrac = HORIZONTAL_DUR / TOTAL_TIMELINE_DUR;
        const panelFrac = count > 1 ? idx / (count - 1) : 0;
        const overallFrac = startFrac + panelFrac * spanFrac;
        return Math.round(st.start + overallFrac * (st.end - st.start));
      };

      const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh());

      return () => {
        window.cancelAnimationFrame(raf);
        window.__getHorizontalPanelScrollY = undefined;
        delete document.documentElement.dataset.activeHorizontalPanel;
        setIsPinnedMode(false);
        setIsTrackActive(false);
        tl.kill();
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

      {/* Desktop Bottom Chapter Indicator (fades in smoothly only while locked in horizontal mode) */}
      {isPinnedMode && count > 1 && (
        <div
          className={cn(
            "hidden lg:flex absolute bottom-5 inset-x-0 z-30 justify-center pointer-events-none px-6 transition-all duration-500 ease-out",
            isTrackActive
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-3"
          )}
        >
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
