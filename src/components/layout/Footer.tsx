"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, Eye, RotateCcw } from "lucide-react";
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
      .catch(() => {
        // ignore network errors
      });

    return () => {
      active = false;
    };
  }, []);

  const sections = [
    { id: "home", label: "Home", href: "/#home" },
    { id: "about", label: "About", href: "/#about" },
    { id: "skills", label: "Capabilities", href: "/#skills" },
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
    <footer className="relative z-10 border-t border-ink/12 bg-canvas pt-14 pb-28 sm:pt-16 sm:pb-28 lg:py-16">
      <div className="page-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-ink/10">
          {/* Editorial Brand Signoff */}
          <div className="lg:col-span-5 space-y-3">
            <Link
              href="/#home"
              onClick={(e) => {
                if (pathname === "/") {
                  e.preventDefault();
                  scrollTo("#home");
                }
              }}
              className="inline-block font-display font-bold tracking-[-0.04em] text-2xl sm:text-3xl text-ink hover:text-accent transition-colors"
            >
              {logoText}
            </Link>
            <p className="text-sm text-muted max-w-sm leading-relaxed">
              Personal digital archive & creative engineering by{" "}
              <span className="font-editorial text-base text-ink">
                {ownerName}
              </span>
              .
            </p>
          </div>

          {/* Swiss Navigation Column */}
          <nav
            aria-label="Footer Navigation"
            className="lg:col-span-4 grid grid-cols-2 gap-x-6 gap-y-2.5 self-start"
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
                className="font-mono text-xs uppercase tracking-[0.16em] text-muted hover:text-ink transition-colors py-1"
              >
                {s.label}
              </Link>
            ))}
          </nav>

          {/* Socials + Back to Top */}
          <div className="lg:col-span-3 flex flex-col justify-between gap-6 lg:items-end">
            {socialLinks.length > 0 && (
              <div className="flex flex-wrap lg:justify-end gap-x-4 gap-y-2">
                {socialLinks.slice(0, 6).map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.14em] text-muted hover:text-accent transition-colors"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end">
              {pathname === "/" && !reducedMotion && (
                <button
                  type="button"
                  onClick={replayIntro}
                  className="inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-[3px] border border-ink/15 bg-transparent text-muted hover:border-accent hover:text-accent font-mono text-[11px] uppercase tracking-[0.16em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Replay Intro</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => scrollTo("#home")}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[3px] border border-ink/20 bg-paper text-ink hover:border-accent hover:text-accent font-mono text-[11px] uppercase tracking-[0.18em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>{c.backToTopLabel || "Back to top"}</span>
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Metadata Row */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-[11px] tracking-[0.14em] text-muted">
          <p>
            © {year} {ownerName}
            {c.copyrightNote ? ` · ${c.copyrightNote}` : ""}
          </p>

          {views !== null && (
            <span className="inline-flex items-center gap-2 tabular-nums">
              <Eye className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              <span>{views.toLocaleString("en-US")} visits</span>
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
