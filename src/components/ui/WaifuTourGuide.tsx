"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { useWelcomeIntroState } from "../layout/WelcomeIntro";
import { cn } from "@/lib/utils";

interface TourStopMeta {
  id: string;
  side: "left" | "right";
  zone: "dark" | "light";
  label: string;
  message: string;
  isFinish?: boolean;
}

interface MeasuredSectionStop extends TourStopMeta {
  x: number;
  entryY: number;
  midY: number;
  exitY: number;
}

interface PathNode {
  x: number;
  y: number;
}

function isGifUrl(url: string): boolean {
  return /\.gif(\?|$)/i.test(url);
}

/**
 * Build a section-perimeter winding SVG path:
 * - Travels vertically down the OUTER side margin while alongside a section (with a gentle organic wiggle)
 * - Crosses horizontally from Right <-> Left ONLY in the whitespace gap BETWEEN sections
 *   so neither the trail nor the character slices diagonally through the middle of section cards
 */
function buildPerimeterWindingPath(stops: MeasuredSectionStop[]): {
  d: string;
  nodes: PathNode[];
} {
  if (stops.length === 0) return { d: "", nodes: [] };

  const nodes: PathNode[] = [];

  for (let i = 0; i < stops.length; i += 1) {
    const s = stops[i];
    if (s.isFinish) {
      nodes.push({ x: s.x, y: s.entryY });
      continue;
    }

    const sectionSpan = s.exitY - s.entryY;
    // Gentle outer-gutter curve while accompanying the section
    const wiggle = s.side === "left" ? 10 : -10;
    nodes.push({ x: s.x, y: s.entryY });
    if (sectionSpan > 260) {
      nodes.push({ x: s.x + wiggle, y: s.midY });
    }
    if (sectionSpan > 140) {
      nodes.push({ x: s.x, y: s.exitY });
    }
  }

  if (nodes.length === 1) {
    return {
      d: `M ${nodes[0].x.toFixed(1)} ${nodes[0].y.toFixed(1)}`,
      nodes,
    };
  }

  let d = `M ${nodes[0].x.toFixed(1)} ${nodes[0].y.toFixed(1)}`;
  for (let i = 0; i < nodes.length - 1; i += 1) {
    const p1 = nodes[i];
    const p2 = nodes[i + 1];
    const dy = p2.y - p1.y;
    const isCrossing = Math.abs(p2.x - p1.x) > 80;

    if (isCrossing) {
      // Smooth S-bend crossing strictly inside the gap between sections
      const c1x = p1.x;
      const c1y = p1.y + dy * 0.55;
      const c2x = p2.x;
      const c2y = p2.y - dy * 0.55;
      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    } else {
      // Soft vertical glide down the outer margin
      const c1x = p1.x;
      const c1y = p1.y + dy * 0.42;
      const c2x = p2.x;
      const c2y = p2.y - dy * 0.42;
      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
  }

  return { d, nodes };
}

/**
 * Find exact length along a monotonically-descending-Y SVG path whose point matches targetY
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
 * Improved Section-Perimeter Winding Waifu Tour Guide:
 * - Two-layer z-index separation:
 *   1. Winding SVG tour trail & waypoint pins sit at z-[3] (ABOVE topo background, STRICTLY BEHIND z-10 cards/text!)
 *   2. Waifu cutout sprite sits at z-[24], hugging the outer left/right gutters alongside each section
 *      and ONLY crossing sides inside the gaps between sections
 * - Overhead compact speech pill keeps text inside the outer margin without covering cards
 * - Politely fades out during full-screen portals (#portfolio-portal, #personal-portal) & #waifu showcase
 * - Arrives and parks permanently at #tour-guide-finish inside Upvote & Feedback (#contact)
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

  const pathRef = useRef<SVGPathElement>(null);
  const progressPathRef = useRef<SVGPathElement>(null);
  const walkerRef = useRef<HTMLDivElement>(null);
  const spriteTiltRef = useRef<HTMLDivElement>(null);

  const [docSize, setDocSize] = useState({ width: 0, height: 0 });
  const [stops, setStops] = useState<MeasuredSectionStop[]>([]);
  const [pathD, setPathD] = useState("");
  const [activeStopIdx, setActiveStopIdx] = useState(0);
  const [inQuietZone, setInQuietZone] = useState(false);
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
        zone: "dark",
        label: "About Me",
        message: `Halo! Yuk keliling web ${shortOwner}~`,
      },
      {
        id: "experience",
        side: "left",
        zone: "dark",
        label: "Journey",
        message: "Perjalanan belajar & folder karya.",
      },
      {
        id: "portfolio-content",
        side: "right",
        zone: "light",
        label: "Portofolio",
        message: "Ini showcase project pilihannya!",
      },
      {
        id: "archive",
        side: "left",
        zone: "light",
        label: "Archive",
        message: "Momen & dokumentasi visual.",
      },
      {
        id: "skills",
        side: "right",
        zone: "light",
        label: "Tech Stack",
        message: "Live bahasa kode dari GitHub!",
      },
      {
        id: "github",
        side: "left",
        zone: "light",
        label: "GitHub",
        message: "Cek kontribusi & repo di sini~",
      },
      {
        id: "steam",
        side: "right",
        zone: "light",
        label: "Steam",
        message: "Profil Steam & koleksi gamenya!",
      },
      {
        id: "music",
        side: "left",
        zone: "dark",
        label: "Songs",
        message: "Putar lagu favoritnya di sini~",
      },
      {
        id: "tour-guide-finish",
        side: "right",
        zone: "light",
        label: "Upvote & Feedback",
        message: "Tur selesai! Aku tungguin di sini ya, jangan lupa Upvote & saran~",
        isFinish: true,
      },
    ],
    [shortOwner]
  );

  // 1. Measure real section bounds & build outer-margin perimeter winding trail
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

      // Keep waypoints strictly in the outer left/right gutters OUTSIDE max-w-6xl (1152px)
      const contentWidth = Math.min(1152, width - 48);
      const outerMargin = Math.max(0, (width - contentWidth) / 2);
      const gutterX =
        outerMargin >= 96
          ? Math.round(outerMargin * 0.52)
          : width >= 1024
            ? 44
            : 28;

      const leftX = gutterX;
      const rightX = width - gutterX;

      const measured: MeasuredSectionStop[] = [];
      let lastY = -1;

      for (const def of stopDefs) {
        const el =
          document.getElementById(def.id) ||
          (def.isFinish ? document.getElementById("contact") : null);
        if (!el) continue;

        const r = el.getBoundingClientRect();
        if (r.height === 0 && !def.isFinish) continue;

        const topInMain = r.top + window.scrollY - mainTopDoc;
        const bottomInMain = topInMain + r.height;

        if (def.isFinish) {
          const finishY = Math.max(
            lastY + 90,
            Math.min(height - 72, topInMain + Math.min(54, r.height * 0.5))
          );
          // Park comfortably near the right side of the Upvote & Feedback area
          const finishX =
            width >= 1024
              ? Math.min(rightX, (width + contentWidth) / 2 - 76)
              : width - 54;

          measured.push({
            ...def,
            x: finishX,
            entryY: finishY,
            midY: finishY,
            exitY: finishY,
          });
          lastY = finishY;
          continue;
        }

        const entryY = Math.max(lastY + 110, topInMain + 88);
        const rawExitY = bottomInMain - 44;
        const exitY = Math.max(entryY + 40, Math.min(height - 160, rawExitY));
        const midY = (entryY + exitY) * 0.5;
        lastY = exitY;

        measured.push({
          ...def,
          x: def.side === "left" ? leftX : rightX,
          entryY,
          midY,
          exitY,
        });
      }

      if (measured.length < 2) return;

      const { d } = buildPerimeterWindingPath(measured);
      setDocSize({ width, height });
      setPathD(d);
      setStops(measured);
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

  // 2. Drive character along the outer-perimeter winding path synchronized with scroll
  useEffect(() => {
    if (!photoUrl || !pathD || stops.length < 2) return;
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

    const firstY = stops[0].entryY;
    const lastY = stops[stops.length - 1].entryY;

    let currentLen = 0;
    let targetLen = 0;
    let currentTilt = 0;
    let rafId = 0;
    let initialized = false;

    // Quiet full-screen zones where the walker politely steps aside so visuals stay 100% pure
    const checkQuietZones = () => {
      const quietIds = ["portfolio-portal", "personal-portal", "waifu"];
      const midY = window.innerHeight * 0.5;
      let quiet = false;
      for (const qid of quietIds) {
        const qel = document.getElementById(qid);
        if (!qel) continue;
        const r = qel.getBoundingClientRect();
        if (r.top < midY && r.bottom > midY) {
          quiet = true;
          break;
        }
      }
      setInQuietZone((prev) => (prev === quiet ? prev : quiet));
    };

    const computeTargetFromScroll = () => {
      const mainTopDoc = mainEl.getBoundingClientRect().top + window.scrollY;
      const eyeYInMain = window.scrollY + window.innerHeight * 0.48 - mainTopDoc;

      const shouldShow = eyeYInMain >= firstY - window.innerHeight * 0.3;
      setIsVisibleOnPage((prev) => (prev === shouldShow ? prev : shouldShow));

      checkQuietZones();

      const clampedY = Math.max(firstY, Math.min(lastY, eyeYInMain));
      targetLen = findLengthAtY(pathEl, totalLength, clampedY);

      // Determine active section stop cleanly by [entryY..exitY] range
      let matchedIdx = 0;
      for (let i = 0; i < stops.length; i += 1) {
        if (clampedY >= stops[i].entryY - 90) {
          matchedIdx = i;
        }
      }
      if (clampedY >= lastY - 80) {
        matchedIdx = stops.length - 1;
      }
      setActiveStopIdx((prev) => (prev === matchedIdx ? prev : matchedIdx));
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

      if (progressEl) {
        progressEl.style.strokeDashoffset = `${Math.max(0, totalLength - currentLen).toFixed(1)}`;
      }

      if (tiltEl && !reducedMotion) {
        const ahead = pathEl.getPointAtLength(
          Math.min(totalLength, currentLen + 20)
        );
        const behind = pathEl.getPointAtLength(Math.max(0, currentLen - 20));
        const dx = ahead.x - behind.x;
        const dy = Math.max(1, ahead.y - behind.y);
        const targetTilt = Math.max(-10, Math.min(10, (dx / dy) * 6.5));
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
  }, [photoUrl, pathD, stops, reducedMotion]);

  if (!photoUrl || introActive || !introRevealed) return null;

  const activeStop = stops[activeStopIdx] ?? stops[0] ?? null;
  const isDarkZone = activeStop?.zone === "dark";
  const isFinishStop = Boolean(activeStop?.isFinish);
  const showWalker = isVisibleOnPage && !inQuietZone && stops.length >= 2;
  const isWideDesktop = docSize.width >= 1220;

  // Align overhead bubble snugly toward outer screen edge so it never overlaps cards
  const alignBubbleRightEdge = activeStop?.side === "right";

  return (
    <>
      {/* LAYER A (z-[3]): Winding SVG Tour Trail & Waypoint Pins — STRICTLY BEHIND z-10 Content Cards */}
      <div
        aria-hidden="true"
        style={{
          height: docSize.height > 0 ? `${docSize.height}px` : "100%",
        }}
        className="pointer-events-none absolute inset-x-0 top-0 z-[3] overflow-x-clip"
      >
        {docSize.width > 0 && docSize.height > 0 && pathD && (
          <svg
            width={docSize.width}
            height={docSize.height}
            viewBox={`0 0 ${docSize.width} ${docSize.height}`}
            fill="none"
            style={{
              opacity: inQuietZone ? 0 : 1,
              transition: "opacity 280ms ease",
            }}
            className="absolute inset-0 w-full h-full"
          >
            {/* Subtle architectural dotted trail */}
            <path
              ref={pathRef}
              d={pathD}
              stroke="#2c67ed"
              strokeOpacity="0.18"
              strokeWidth="1.75"
              strokeDasharray="5 8"
              strokeLinecap="round"
            />

            {/* Traced glowing progress line */}
            <path
              ref={progressPathRef}
              d={pathD}
              stroke="#2c67ed"
              strokeOpacity="0.58"
              strokeWidth="2.25"
              strokeLinecap="round"
            />

            {/* Clean waypoint pins at each section edge */}
            {stops.map((st, idx) => {
              const isPassed = idx <= activeStopIdx && isVisibleOnPage;
              const isEnd = Boolean(st.isFinish);
              return (
                <g key={`wp-${st.id}`}>
                  {isEnd && (
                    <circle
                      cx={st.x}
                      cy={st.entryY}
                      r="13"
                      fill="#2c67ed"
                      fillOpacity="0.16"
                    />
                  )}
                  <circle
                    cx={st.x}
                    cy={st.entryY}
                    r={isEnd ? 5.5 : 3.75}
                    fill={isPassed ? "#2c67ed" : "#64748b"}
                    fillOpacity={isPassed ? 0.92 : 0.4}
                  />
                  <circle
                    cx={st.x}
                    cy={st.entryY}
                    r={isEnd ? 2.2 : 1.5}
                    fill="#ffffff"
                  />
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* LAYER B (z-[24]): Waifu Character Traveling Along Outer Margins & Settling at Upvote & Feedback */}
      <div
        aria-hidden="true"
        style={{
          height: docSize.height > 0 ? `${docSize.height}px` : "100%",
        }}
        className="pointer-events-none absolute inset-x-0 top-0 z-[24] overflow-x-clip"
      >
        <div
          ref={walkerRef}
          style={{
            opacity: showWalker ? 1 : 0,
            transition: "opacity 280ms ease",
          }}
          className="absolute top-0 left-0 will-change-transform"
        >
          <div className="relative -translate-x-1/2 -translate-y-1/2">
            {/* Compact Overhead Speech Bubble (stays tucked in outer margin, never cuts over cards) */}
            {activeStop && (isWideDesktop || isFinishStop) && (
              <div
                className={cn(
                  "absolute rounded-xl px-3 py-2 border backdrop-blur-md shadow-md transition-all duration-300",
                  isFinishStop
                    ? "right-[calc(100%+12px)] top-1/2 -translate-y-1/2 w-[230px] sm:w-[270px]"
                    : cn(
                        "bottom-[calc(100%+6px)] w-[144px] xl:w-[164px]",
                        alignBubbleRightEdge ? "right-0" : "left-0"
                      ),
                  isDarkZone
                    ? "bg-[#0b1222]/90 border-white/15 text-zinc-100"
                    : "bg-white/95 border-zinc-200/95 text-zinc-900"
                )}
              >
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2c67ed] shrink-0" />
                  <span
                    className={cn(
                      "font-mono text-[8.5px] uppercase tracking-[0.15em] truncate",
                      isDarkZone ? "text-blue-300" : "text-[#2c67ed]"
                    )}
                  >
                    {activeStop.label}
                  </span>
                </div>
                <p
                  key={activeStop.id}
                  className={cn(
                    "text-[10.5px] leading-snug font-medium",
                    isDarkZone ? "text-zinc-200" : "text-zinc-700"
                  )}
                >
                  {activeStop.message}
                </p>
              </div>
            )}

            {/* Clean Borderless Waifu Cutout Sprite */}
            <div ref={spriteTiltRef} className="relative will-change-transform">
              <div className={cn(!reducedMotion && "animate-tour-bob")}>
                <div
                  className={cn(
                    "relative transition-[width,height] duration-300",
                    isFinishStop
                      ? "w-[86px] h-[112px] sm:w-[104px] sm:h-[134px]"
                      : "w-[50px] h-[66px] sm:w-[66px] sm:h-[88px] xl:w-[86px] xl:h-[112px]"
                  )}
                >
                  <Image
                    src={photoUrl}
                    alt={displayName}
                    fill
                    sizes="(max-width: 640px) 64px, 112px"
                    unoptimized={isGifUrl(photoUrl)}
                    style={{
                      WebkitMaskImage:
                        "linear-gradient(to bottom, black 82%, transparent 100%)",
                      maskImage:
                        "linear-gradient(to bottom, black 82%, transparent 100%)",
                    }}
                    className="object-contain object-bottom drop-shadow-[0_12px_22px_rgba(3,7,18,0.44)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
