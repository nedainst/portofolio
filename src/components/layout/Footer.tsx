"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Eye } from "lucide-react";
import { useAnimationConfig } from "../animations/LenisGsapProvider";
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
  const { scrollTo } = useAnimationConfig();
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
    <footer className="border-t border-ink/15 bg-paper/40 pt-10 pb-28 sm:pt-12 sm:pb-28 lg:py-12">
      <div className="page-container flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Brand & Owner */}
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <Link
              href="/#home"
              onClick={(e) => {
                if (pathname === "/") {
                  e.preventDefault();
                  scrollTo("#home");
                }
              }}
              className="font-display font-extrabold text-sm tracking-tight"
            >
              {logoText}
            </Link>
            <span aria-hidden="true" className="text-ink/25">
              /
            </span>
            <span className="font-hand text-lg text-muted">{ownerName}</span>
          </div>

          {/* Section Scroll Links */}
          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted"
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
                className="hover:text-ink transition-colors"
              >
                {s.label}
              </Link>
            ))}
          </nav>

          {/* Back to Top */}
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="inline-flex items-center gap-1.5 self-start md:self-auto font-mono text-[11px] uppercase tracking-[0.18em] text-muted hover:text-ink transition-colors min-h-[36px]"
          >
            <span>{c.backToTopLabel}</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="pt-5 border-t border-ink/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            {socialLinks.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target={s.url.startsWith("http") ? "_blank" : undefined}
                rel={s.url.startsWith("http") ? "noreferrer" : undefined}
                className="hover:text-ink underline underline-offset-4 decoration-ink/20 hover:decoration-accent transition-colors"
              >
                {s.label}
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {views !== null && (
              <span
                title="Total kunjungan website"
                className="inline-flex items-center gap-1.5 text-muted"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{views.toLocaleString("id-ID")} views</span>
              </span>
            )}
            <span>
              © {year} {ownerName}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
