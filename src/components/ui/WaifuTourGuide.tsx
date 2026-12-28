"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { useWelcomeIntroState } from "../layout/WelcomeIntro";
import { cn } from "@/lib/utils";

interface TourStopMeta {
  id: string;
  side: "left" | "right";
  yOffset: number;
  zone: "dark" | "light";
  label: string;
  message: string;
  isFinish?: boolean;
}

interface MeasuredWaypoint extends TourStopMeta {
  x: number;
  y: number;
  pathLength: number;
}

function isGifUrl(url: string): boolean {
  return /\.gif(\?|$)/i.test(url);
}

/**
 * Build a smooth winding C1-continuous S-curve Cubic Bezier path connecting all section edge waypoints
 */
function buildWindingPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const dy = p2.y - p1.y;
    const c1x = p1.x;
    const c1y = p1.y + dy * 0.45;
    const c2x = p2.x;
    const c2y = p2.y - dy * 0.45;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Find exact length along a monotonically-descending-Y SVG path whose point matches targetY
 * via 12 iterations of binary search (~0.01ms, sub-pixel accurate)
 */
function findLengthAtY(
  path: SVGPathElement,
  totalLength: number,
  targetY: number
): number {
  let lo = 0;
  let hi = totalLength;
  for (let i = 0; i < 12; i += 1) {
    const mid = (lo + hi) * 0.5;
    const pt = path.getPointAtLength(mid);
    if (pt.y < targetY) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) * 0.5;
}

/**
 * Winding-Path Page-Anchored Waifu Tour Guide:
 * - Mounted inside <main id="main-content"> in real document coordinates (NOT a fixed floating corner box!)
 * - Connects alternating left/right section-edge waypoints from #about all the way to #tour-guide-finish
 *   inside Upvote & Feedback (#contact) via a smooth winding S-curve SVG tour trail
 * - As you scroll down (or up), the Waifu center photo physically travels along the winding trail,
 *   leaning smoothly into each curve and greeting visitors at each section before settling permanently
 *   at the final Upvote & Feedback pin
 */
export function WaifuTourGuide({
  photoUrl,
  ownerName,
  guideName,
}: {
  photoUrl: string | null;
  ownerName: string;
  guideName?: string | null;
}) {
  const { reducedMotion } = useAnimationConfig();
  const { introActive, introRevealed } = useWelcomeIntroState();

  const overlayRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const progressPathRef = useRef<SVGPathElement>(null);
  const walkerRef = useRef<HTMLDivElement>(null);
  const spriteTiltRef = useRef<HTMLDivElement>(null);

  const [docSize, setDocSize] = useState({ width: 0, height: 0 });
  const [waypoints, setWaypoints] = useState<MeasuredWaypoint[]>([]);
  const [pathD, setPathD] = useState("");
  const [activeStopIdx, setActiveStopIdx] = useState(0);
  const [inPortal, setInPortal] = useState(false);
  const [isVisibleOnPage, setIsVisibleOnPage] = useState(false);

  const shortOwner = (ownerName || "Thieyy").trim().split(/\s+/)[0] || "Thieyy";
  const displayName =
    guideName &&
    guideName.trim() &&
    guideName.trim().toLowerCase() !== "untitled"
      ? guideName.trim()
      : "Tour Guide";

  const stopDefs = useMemo<TourStopMeta[]>(
    () => [
      {
        id: "about",
        side: "right",
        yOffset: 150,
        zone: "dark",
        label: "About Me",
        message: `Halo! Ikutin aku keliling web ${shortOwner} yuk~`,
      },
      {
        id: "experience",
        side: "left",
        yOffset: 180,
        zone: "dark",
        label: "Journey",
        message: "Di sini perjalanan pendidikan, pengalaman & folder karya.",
      },
      {
        id: "portfolio-content",
        side: "right",
        yOffset: 170,
        zone: "light",
        label: "Portofolio",
        message: "Masuk zona terang! Ini kumpulan project & karya pilihan.",
      },
      {
        id: "archive",
        side: "left",
        yOffset: 160,
        zone: "light",
        label: "Archive",
        message: "Memory Archive, dokumentasi dan momen personal.",
      },
      {
        id: "skills",
        side: "right",
        yOffset: 150,
        zone: "light",
        label: "Tech Stack",
        message: "Bahasa pemrograman di sini live langsung dari GitHub!",
      },
      {
        id: "github",
        side: "left",
        yOffset: 180,
        zone: "light",
        label: "GitHub",
        message: "Cek kontribusi dan repository open-source di sini~",
      },
      {
        id: "steam",
        side: "right",
        yOffset: 180,
        zone: "light",
        label: "Steam",
        message: "Profil Steam dan daftar game favorit kalau lagi santai!",
      },
      {
        id: "music",
        side: "left",
        yOffset: 180,
        zone: "dark",
        label: "Favorite Songs",
        message: "Personal Zone! Cobain putar lagu favoritnya di sini~",
      },
      {
        id: "waifu",
        side: "right",
        yOffset: 160,
        zone: "dark",
        label: "Waifu Showcase",
        message: "Eh... kok ada aku gede banget di sini?! Lanjut ke bawah~",
      },
      {
        id: "tour-guide-finish",
        side: "right",
        yOffset: 44,
        zone: "light",
        label: "Upvote & Feedback",
        message: "Tur selesai! Aku menetap di sini ya, jangan lupa Upvote & saran~",
        isFinish: true,
      },
    ],
    [shortOwner]
  );

  // 1. Measure real section-edge coordinates inside <main id="main-content"> & build winding path
  useEffect(() => {
    if (!photoUrl) return;
    const mainEl = document.getElementById("main-content");
    if (!mainEl) return;

    let debounceTimer: number | null = null;

    const measure = () => {
      const mainRect = mainEl.getBoundingClientRect();
      const mainTopDoc = mainRect.top + window.scrollY;
      const width = mainEl.clientWidth;
      const height = mainEl.scrollHeight;
      if (width <= 0 || height <= 0) return;

      // Place waypoints cleanly in the outer left/right edges beside the max-w-6xl content
      const gutter =
        width >= 1360
          ? Math.max(64, (width - 1152) / 2 - 22)
          : width >= 1024
            ? 54
            : width >= 768
              ? 44
              : 32;

      const leftX = gutter;
      const rightX = width - gutter;

      const measured: MeasuredWaypoint[] = [];
      let lastY = -1;

      for (const stop of stopDefs) {
        const el =
          document.getElementById(stop.id) ||
          (stop.isFinish ? document.getElementById("contact") : null);
        if (!el) continue;

        const r = el.getBoundingClientRect();
        if (r.height === 0 && !stop.isFinish) continue;

        const rawY = r.top + window.scrollY - mainTopDoc + stop.yOffset;
        // Guarantee strictly monotonic Y so the winding trail never doubles back upward
        const y = Math.max(lastY + 120, Math.min(height - 90, rawY));
        lastY = y;

        // If finish anchor exists, align X cleanly to right edge of contact container
        let x = stop.side === "left" ? leftX : rightX;
        if (stop.isFinish && width >= 1024) {
          x = Math.min(rightX, (width + 1152) / 2 - 84);
        }

        measured.push({
          ...stop,
          x,
          y,
          pathLength: 0,
        });
      }

      if (measured.length < 2) return;

      const d = buildWindingPath(measured);
      setDocSize({ width, height });
      setPathD(d);
      setWaypoints(measured);
    };

    const scheduleMeasure = () => {
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(measure, 180);
    };

    const initRaf = window.requestAnimationFrame(measure);
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleMeasure)
        : null;
    ro?.observe(mainEl);
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    window.addEventListener("load", scheduleMeasure);

    return () => {
      window.cancelAnimationFrame(initRaf);
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      ro?.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("load", scheduleMeasure);
    };
  }, [photoUrl, stopDefs]);

  // 2. Drive the Waifu character smoothly along the winding SVG path synchronized with scroll
  useEffect(() => {
    if (!photoUrl || !pathD || waypoints.length < 2) return;
    const pathEl = pathRef.current;
    const progressEl = progressPathRef.current;
    const walkerEl = walkerRef.current;
    const tiltEl = spriteTiltRef.current;
    const mainEl = document.getElementById("main-content");
    if (!pathEl || !walkerEl || !mainEl) return;

    const totalLength = pathEl.getTotalLength();
    if (!totalLength || !Number.isFinite(totalLength)) return;

    if (progressEl) {
      progressEl.style.strokeDasharray = `${totalLength}`;
      progressEl.style.strokeDashoffset = `${totalLength}`;
    }

    const firstY = waypoints[0].y;
    const lastY = waypoints[waypoints.length - 1].y;

    let currentLen = 0;
    let targetLen = 0;
    let currentTilt = 0;
    let rafId = 0;
    let initialized = false;

    const checkPortalOverlap = () => {
      const portalIds = ["portfolio-portal", "personal-portal"];
      const midY = window.innerHeight * 0.5;
      let inside = false;
      for (const pid of portalIds) {
        const pel = document.getElementById(pid);
        if (!pel) continue;
        const r = pel.getBoundingClientRect();
        if (r.top < midY && r.bottom > midY) {
          inside = true;
          break;
        }
      }
      setInPortal((prev) => (prev === inside ? prev : inside));
    };

    const computeTargetFromScroll = () => {
      const mainTopDoc = mainEl.getBoundingClientRect().top + window.scrollY;
      const eyeYInMain = window.scrollY + window.innerHeight * 0.48 - mainTopDoc;

      // Stay hidden on Hero until user approaches About Me
      const shouldShow = eyeYInMain >= firstY - window.innerHeight * 0.32;
      setIsVisibleOnPage((prev) => (prev === shouldShow ? prev : shouldShow));

      checkPortalOverlap();

      const clampedY = Math.max(firstY, Math.min(lastY, eyeYInMain));
      targetLen = findLengthAtY(pathEl, totalLength, clampedY);

      // Pick nearest waypoint for the current section speech line
      let nearestIdx = 0;
      let minDist = Infinity;
      for (let i = 0; i < waypoints.length; i += 1) {
        const dist = Math.abs(waypoints[i].y - clampedY);
        if (dist < minDist) {
          minDist = dist;
          nearestIdx = i;
        }
      }
      // Once close to the finish anchor in Upvote & Feedback, lock to finish message
      if (clampedY >= lastY - 90) {
        nearestIdx = waypoints.length - 1;
      }
      setActiveStopIdx((prev) => (prev === nearestIdx ? prev : nearestIdx));
    };

    const renderFrame = () => {
      rafId = 0;

      if (!initialized || reducedMotion) {
        currentLen = targetLen;
        initialized = true;
      } else {
        const diff = targetLen - currentLen;
        if (Math.abs(diff) > 0.35) {
          currentLen += diff * 0.14;
          rafId = window.requestAnimationFrame(renderFrame);
        } else {
          currentLen = targetLen;
        }
      }

      const pt = pathEl.getPointAtLength(currentLen);
      walkerEl.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0px)`;

      // Trace the glowing winding tour trail right up to the character's feet
      if (progressEl) {
        progressEl.style.strokeDashoffset = `${Math.max(0, totalLength - currentLen).toFixed(1)}`;
      }

      // Compute subtle natural curve lean from path tangent
      if (tiltEl && !reducedMotion) {
        const ahead = pathEl.getPointAtLength(Math.min(totalLength, currentLen + 18));
        const behind = pathEl.getPointAtLength(Math.max(0, currentLen - 18));
        const dx = ahead.x - behind.x;
        const dy = Math.max(1, ahead.y - behind.y);
        const targetTilt = Math.max(-11, Math.min(11, (dx / dy) * 7.5));
        const isSettled = currentLen >= totalLength - 6;
        currentTilt += ((isSettled ? 0 : targetTilt) - currentTilt) * 0.18;
        tiltEl.style.transform = `rotate(${currentTilt.toFixed(2)}deg)`;
      }
    };

    const onScroll = () => {
      computeTargetFromScroll();
      if (!rafId) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    computeTargetFromScroll();
    renderFrame();

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [photoUrl, pathD, waypoints, reducedMotion]);

  if (!photoUrl || introActive || !introRevealed) return null;

  const activeStop = waypoints[activeStopIdx] ?? waypoints[0] ?? null;
  const isDarkZone = activeStop?.zone === "dark";
  const bubbleOnLeft =
    activeStop && docSize.width > 0
      ? activeStop.x > docSize.width * 0.5
      : true;
  const showWalker = isVisibleOnPage && !inPortal && waypoints.length >= 2;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      style={{
        height: docSize.height > 0 ? `${docSize.height}px` : "100%",
      }}
      className="pointer-events-none absolute inset-x-0 top-0 z-[28] overflow-x-clip"
    >
      {/* 1. Winding S-Curve SVG Tour Trail + Waypoint Pins along Section Edges */}
      {docSize.width > 0 && docSize.height > 0 && pathD && (
        <svg
          width={docSize.width}
          height={docSize.height}
          viewBox={`0 0 ${docSize.width} ${docSize.height}`}
          fill="none"
          style={{
            opacity: inPortal ? 0 : 1,
            transition: "opacity 280ms ease",
          }}
          className="absolute inset-0 w-full h-full"
        >
          {/* Base winding dotted tour path */}
          <path
            ref={pathRef}
            d={pathD}
            stroke="#2c67ed"
            strokeOpacity="0.2"
            strokeWidth="2"
            strokeDasharray="6 9"
            strokeLinecap="round"
          />

          {/* Traced progress line following the Waifu character along the winding route */}
          <path
            ref={progressPathRef}
            d={pathD}
            stroke="#2c67ed"
            strokeOpacity="0.68"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Small glowing waypoint pins at each section edge */}
          {waypoints.map((wp, idx) => {
            const isPassed = idx <= activeStopIdx && isVisibleOnPage;
            const isEnd = Boolean(wp.isFinish);
            return (
              <g key={`wp-${wp.id}`}>
                {isEnd && (
                  <circle
                    cx={wp.x}
                    cy={wp.y}
                    r="12"
                    fill="#2c67ed"
                    fillOpacity="0.16"
                  />
                )}
                <circle
                  cx={wp.x}
                  cy={wp.y}
                  r={isEnd ? 5.5 : 4}
                  fill={isPassed ? "#2c67ed" : "#64748b"}
                  fillOpacity={isPassed ? 0.95 : 0.45}
                />
                <circle
                  cx={wp.x}
                  cy={wp.y}
                  r={isEnd ? 2.2 : 1.6}
                  fill="#ffffff"
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* 2. Waifu Character Physically Traveling Point-to-Point Along the Winding Trail */}
      <div
        ref={walkerRef}
        style={{
          opacity: showWalker ? 1 : 0,
          transition: "opacity 280ms ease",
        }}
        className="absolute top-0 left-0 will-change-transform"
      >
        <div className="relative -translate-x-1/2 -translate-y-1/2 flex items-center">
          {/* Clean Borderless Waifu Cutout Portrait Sprite (leans smoothly into each curve) */}
          <div ref={spriteTiltRef} className="relative will-change-transform">
            <div className={cn(!reducedMotion && "animate-tour-bob")}>
              <div className="relative w-[66px] h-[88px] sm:w-[94px] sm:h-[124px] lg:w-[114px] lg:h-[150px]">
                <Image
                  src={photoUrl}
                  alt={displayName}
                  fill
                  sizes="(max-width: 640px) 72px, 120px"
                  unoptimized={isGifUrl(photoUrl)}
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, black 82%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to bottom, black 82%, transparent 100%)",
                  }}
                  className="object-contain object-bottom drop-shadow-[0_14px_26px_rgba(3,7,18,0.48)]"
                />
              </div>
            </div>
          </div>

          {/* Contextual Tour Speech Bubble tucked cleanly inward beside the character */}
          {activeStop && (
            <div
              className={cn(
                "hidden sm:block absolute top-1/2 -translate-y-1/2 w-[196px] lg:w-[224px] rounded-2xl px-3.5 py-2.5 border backdrop-blur-md shadow-lg transition-all duration-300",
                bubbleOnLeft
                  ? "right-[calc(100%+8px)]"
                  : "left-[calc(100%+8px)]",
                isDarkZone
                  ? "bg-[#0b1222]/90 border-white/15 text-zinc-100"
                  : "bg-white/95 border-zinc-200/95 text-zinc-900"
              )}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2c67ed] shrink-0" />
                <span
                  className={cn(
                    "font-mono text-[9px] uppercase tracking-[0.16em] truncate",
                    isDarkZone ? "text-blue-300" : "text-[#2c67ed]"
                  )}
                >
                  {activeStop.label}
                </span>
              </div>
              <p
                key={activeStop.id}
                className={cn(
                  "text-[11px] leading-relaxed font-medium",
                  isDarkZone ? "text-zinc-200" : "text-zinc-700"
                )}
              >
                {activeStop.message}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
