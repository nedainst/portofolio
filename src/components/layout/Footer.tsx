"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, RotateCcw } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
import { useWelcomeIntroState } from "./WelcomeIntro";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";

export function Footer({
  logoText,
  ownerName,
  socialLinks,
  hasExperience = false,
  showArchive = true,
  doodlesVisible,
  copy,
}: {
  logoText: string;
  ownerName: string;
  socialLinks: Array<{
    id: string;
    label: string;
    url: string;
  }>;
  hasExperience?: boolean;
  showArchive?: boolean;
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["footer"];
}) {
  void doodlesVisible;
  const c = copy ?? DEFAULT_SECTION_COPY.footer;
  const { scrollTo, reducedMotion } = useAnimationConfig();
  const { replayIntro } = useWelcomeIntroState();
  const pathname = usePathname();
  const year = new Date().getFullYear();
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const key = "portfolio_view_counted_v1";
    let alreadyCounted = false;
    try {
      alreadyCounted = sessionStorage.getItem(key) === "1";
    } catch {
      alreadyCounted = false;
    }

    fetch("/api/analytics/views", {
      method: alreadyCounted ? "GET" : "POST",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || typeof data.views !== "number") return;
        setViews(data.views);
        if (!alreadyCounted) {
          try {
            sessionStorage.setItem(key, "1");
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const sections = [
    { id: "about", label: "About", href: "/#about" },
    { id: "works", label: "Works", href: "/#works" },
    ...(hasExperience
      ? [{ id: "experience", label: "Experience", href: "/#experience" }]
      : []),
    ...(showArchive
      ? [{ id: "archive", label: "Archive", href: "/#archive" }]
      : []),
    { id: "contact", label: "Contact", href: "/#contact" },
  ];

  return (
    <footer className="relative z-10 border-t border-ink/10 bg-canvas py-12 sm:py-16">
      <div className="page-container space-y-10">
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-8">
          <Link
            href="/#home"
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                scrollTo("#home");
              }
            }}
            className="font-display font-semibold tracking-[-0.03em] text-xl text-ink hover:opacity-65 transition-opacity"
          >
            {logoText}
          </Link>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted"
          >
            {sections.map((s) => (
              <Link
                key={s.id}
                href={s.href}
                onClick={(e) => {
                  if (pathname === "/") {
                    e.preventDefault();
                    scrollTo(`#${s.id}`);
                  }
                }}
                className="hover:text-ink transition-colors py-1"
              >
                {s.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-5 text-sm">
            {pathname === "/" && !reducedMotion && (
              <button
                type="button"
                onClick={replayIntro}
                className="inline-flex items-center gap-1.5 min-h-[40px] text-muted hover:text-ink transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Replay Intro</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => scrollTo("#home")}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-ink hover:opacity-65 transition-opacity"
            >
              <span>{c.backToTopLabel || "Back to top"}</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-ink/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-muted">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span>
              © {year} {ownerName}
              {c.copyrightNote ? ` · ${c.copyrightNote}` : ""}
            </span>
            {views !== null && (
              <span className="font-mono tabular-nums">
                {views.toLocaleString("en-US")} visits
              </span>
            )}
          </div>

          {socialLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              {socialLinks.slice(0, 6).map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ink transition-colors"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
