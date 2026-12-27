"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, FolderOpen, MoreHorizontal, X } from "lucide-react";
import { usePageTransition } from "../layout/PageTransition";
import { cn } from "@/lib/utils";

export interface GlassFolderCardData {
  id: string;
  label: string;
  count: number;
  route: string;
  transitionTitle: string;
  previews: Array<{
    id: string;
    url: string | null;
    title: string;
  }>;
}

const FAN_TRANSFORMS = [
  { closed: "translate(-50%, 6px) rotate(-6deg) scale(0.86)", open: "translate(-92%, -74px) rotate(-14deg) scale(0.95)" },
  { closed: "translate(-50%, 2px) rotate(-2deg) scale(0.9)", open: "translate(-64%, -96px) rotate(-5deg) scale(0.98)" },
  { closed: "translate(-50%, -2px) rotate(3deg) scale(0.93)", open: "translate(-34%, -94px) rotate(5deg) scale(0.98)" },
  { closed: "translate(-50%, -6px) rotate(6deg) scale(0.96)", open: "translate(-8%, -72px) rotate(13deg) scale(0.95)" },
];

function SingleGlassFolder({ folder }: { folder: GlassFolderCardData }) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { navigateWithTransition, prefetchRoute } = usePageTransition();

  useEffect(() => {
    if (!menuOpen && !isOpen) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setIsOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, isOpen]);

  const cards = folder.previews.slice(0, 4);

  const handleExploreAll = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setMenuOpen(false);
    navigateWithTransition(
      folder.route,
      folder.transitionTitle,
      e.currentTarget.getBoundingClientRect()
    );
  };

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => prefetchRoute(folder.route)}
      className="group relative pt-16 sm:pt-20 select-none"
    >
      {/* Interactive 3D Folder Assembly */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={`${folder.label} folder with ${folder.count} items`}
        onClick={() => {
          setMenuOpen(false);
          setIsOpen((prev) => !prev);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        style={{ perspective: "1000px" }}
        className="relative w-full h-[210px] sm:h-[225px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed] rounded-[24px]"
      >
        {/* 1. Back Dark Metallic Folder Tab + Body */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 top-5 rounded-[22px] bg-gradient-to-b from-[#172033] to-[#0b1120] border border-white/12 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.8)]"
        />
        <div
          aria-hidden="true"
          className="absolute left-0 top-0 w-[42%] h-9 rounded-t-[16px] bg-[#172033] border-t border-x border-white/14"
        />

        {/* 2. Stacked / Fanning 3D Preview Thumbnails */}
        <div className="absolute inset-x-4 top-6 bottom-12 z-10 pointer-events-none">
          {cards.length > 0 ? (
            cards.map((item, idx) => {
              const preset = FAN_TRANSFORMS[idx % FAN_TRANSFORMS.length];
              return (
                <div
                  key={item.id}
                  style={{
                    transform: isOpen ? preset.open : preset.closed,
                    zIndex: 10 + idx,
                  }}
                  className={cn(
                    "absolute left-1/2 top-2 w-[62%] aspect-[16/10] rounded-xl overflow-hidden border border-white/25 bg-[#0f172a] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.75)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    !isOpen && "group-hover:-translate-y-4"
                  )}
                >
                  {item.url ? (
                    <Image
                      src={item.url}
                      alt={item.title}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 55vw, 22vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-2 text-center bg-gradient-to-br from-[#1e293b] to-[#0f172a]">
                      <span className="text-[10px] font-semibold text-white/75 line-clamp-2">
                        {item.title}
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="absolute left-1/2 top-4 -translate-x-1/2 w-[58%] aspect-[16/10] rounded-xl border border-dashed border-white/15 bg-white/[0.03] flex items-center justify-center">
              <span className="text-[11px] text-zinc-400">Add in /studio</span>
            </div>
          )}
        </div>

        {/* 3. Translucent Frosted Front Glass Pocket */}
        <div
          style={{
            transformOrigin: "bottom center",
            transform: isOpen ? "rotateX(-18deg) translateY(4px)" : undefined,
          }}
          className={cn(
            "absolute inset-x-0 bottom-0 h-[68%] z-20 rounded-[22px] bg-gradient-to-b from-white/[0.14] via-white/[0.08] to-white/[0.05] backdrop-blur-xl border border-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_20px_40px_-18px_rgba(0,0,0,0.85)] p-5 flex items-end justify-between gap-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            !isOpen && "group-hover:[transform:rotateX(-9deg)]"
          )}
        >
          <div className="min-w-0">
            <p className="font-display font-bold text-3xl sm:text-4xl leading-none tracking-[-0.03em] text-white tabular-nums">
              {folder.count}
            </p>
            <p className="mt-1.5 text-sm font-semibold text-zinc-200 truncate">
              {folder.label}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            aria-label={`More actions for ${folder.label}`}
            aria-expanded={menuOpen}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]"
          >
            <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Floating Dark Glass Context Menu */}
      {menuOpen && (
        <div
          role="menu"
          className="absolute right-4 bottom-16 z-40 w-52 rounded-2xl border border-white/15 bg-[#0b1120]/95 backdrop-blur-2xl p-1.5 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.85)] space-y-1"
        >
          <button
            type="button"
            role="menuitem"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen((prev) => !prev);
              setMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-white hover:bg-white/10 transition-colors"
          >
            {isOpen ? (
              <>
                <X className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
                <span>Close folder</span>
              </>
            ) : (
              <>
                <FolderOpen className="w-3.5 h-3.5 text-[#2c67ed]" aria-hidden="true" />
                <span>Open folder</span>
              </>
            )}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleExploreAll}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#2c67ed] hover:bg-[#1d4ed8] transition-colors"
          >
            <span>Explore All {folder.label}</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Interactive 3D Glassmorphic Folder Row (Projects / Photography / Short Films)
 */
export function GlassFoldersRow({ folders }: { folders: GlassFolderCardData[] }) {
  if (folders.length === 0) return null;

  return (
    <div className="pt-14 sm:pt-20">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {folders.map((folder) => (
          <SingleGlassFolder key={folder.id} folder={folder} />
        ))}
      </div>
    </div>
  );
}
