"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  Check,
  ChevronUp,
  Copy,
  ExternalLink,
  Mail,
  MessageSquare,
  Send,
  User,
} from "lucide-react";
import { DEFAULT_SECTION_COPY, type SectionCopyConfig } from "@/lib/section-copy";
import {
  SocialPlatformIcon,
  detectSocialPreset,
} from "../ui/SocialBrandBadge";
import { WaifuTourGuideDock } from "../ui/WaifuTourGuide";
import { cn } from "@/lib/utils";

interface SocialItem {
  id: string;
  label: string;
  url: string;
  icon: string;
}

const SITE_UPVOTE_KEY = "portfolio_site_upvoted_v1";

/**
 * Light-Zone Contact & Feedback Bento (#contact - "Hubungi Saya"):
 * - Centered bold black "Hubungi Saya" heading on #fafafa topographic canvas
 * - Asymmetric 2-column pure white rounded-2xl card bento:
 *   Left (5 cols): "Hubungi" & Upvote Card + "Find Me" Social Directory & Photo Card
 *   Right (7 cols): "Kirim Saran & Kritik" Private Feedback Card
 */
export function ContactSection({
  email,
  socialLinks,
  doodlesVisible,
  copy,
  featurePhotoUrl,
  tourGuidePhotoUrl = null,
  tourGuideName = null,
  tourGuideConfig,
}: {
  email: string;
  socialLinks: SocialItem[];
  doodlesVisible: boolean;
  copy?: SectionCopyConfig["contact"];
  featurePhotoUrl?: string | null;
  tourGuidePhotoUrl?: string | null;
  tourGuideName?: string | null;
  tourGuideConfig?: SectionCopyConfig["tourGuide"];
}) {
  void doodlesVisible;
  const c = copy ?? DEFAULT_SECTION_COPY.contact;

  const [isAnonymous, setIsAnonymous] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [submitState, setSubmitState] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const [siteUpvotes, setSiteUpvotes] = useState<number | null>(null);
  const [hasUpvotedSite, setHasUpvotedSite] = useState(false);
  const [upvoting, setUpvoting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const rafId = window.requestAnimationFrame(() => {
      if (!active) return;
      try {
        setHasUpvotedSite(localStorage.getItem(SITE_UPVOTE_KEY) === "1");
      } catch {
        // ignore storage errors
      }
    });

    fetch("/api/feedback/site-upvote", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && typeof data.upvotes === "number") {
          setSiteUpvotes(data.upvotes);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleToggleSiteUpvote = async () => {
    if (upvoting) return;
    setUpvoting(true);

    const nextVoted = !hasUpvotedSite;
    const action: "up" | "down" = nextVoted ? "up" : "down";
    const delta = nextVoted ? 1 : -1;

    setHasUpvotedSite(nextVoted);
    setSiteUpvotes((prev) => Math.max(0, (prev ?? 0) + delta));
    try {
      localStorage.setItem(SITE_UPVOTE_KEY, nextVoted ? "1" : "0");
    } catch {
      // ignore storage errors
    }

    try {
      const res = await fetch("/api/feedback/site-upvote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.upvotes === "number") {
          setSiteUpvotes(data.upvotes);
        }
      }
    } catch {
      setHasUpvotedSite(!nextVoted);
      setSiteUpvotes((prev) => Math.max(0, (prev ?? 0) - delta));
      try {
        localStorage.setItem(SITE_UPVOTE_KEY, !nextVoted ? "1" : "0");
      } catch {
        // ignore storage errors
      }
    } finally {
      setUpvoting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const finalAuthor = isAnonymous ? "Anonim" : authorName.trim();
    if (!finalAuthor || finalAuthor.length < 2) {
      setFormError(
        c.nameMinError ||
          "Isi nama minimal 2 karakter, atau centang Kirim Anonim."
      );
      return;
    }
    if (message.trim().length < 4) {
      setFormError(
        c.messageMinError || "Tulis saran atau kritik minimal 4 karakter."
      );
      return;
    }

    setSubmitState("loading");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: finalAuthor,
          category: "SARAN",
          message: message.trim(),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || "Gagal mengirim masukan.");
      }

      setAuthorName("");
      setMessage("");
      setSubmitState("success");
      window.setTimeout(() => setSubmitState("idle"), 4500);
    } catch (err) {
      setSubmitState("error");
      setFormError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat mengirim."
      );
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const inputCls =
    "w-full min-h-[46px] pl-11 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder:text-zinc-500 focus:bg-white/[0.08] focus:border-[#2c67ed] focus:ring-2 focus:ring-[#2c67ed]/25 focus:outline-none transition-all";

  const darkCardCls =
    "rounded-2xl bg-[#0b1120]/90 border border-white/10 backdrop-blur-md shadow-[0_28px_72px_-24px_rgba(0,0,0,0.88)]";

  return (
    <section
      id="contact"
      aria-label="Hubungi Saya"
      className="relative z-10 pt-16 sm:pt-24 pb-16 sm:pb-24"
    >
      <div className="page-container">
        {/* Centered Bold Section Label */}
        <h2 className="text-center font-display font-bold tracking-[-0.03em] leading-[1.1] text-[clamp(2.25rem,5vw,3.75rem)] text-white">
          Hubungi Saya
        </h2>

        {/* Asymmetric 2-Column Dark Glass Bento */}
        <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT 5 COLS: Hubungi + Upvote Card & Find Me Social Card */}
          <div className="lg:col-span-5 space-y-6">
            {/* Card 1: Hubungi & Website Upvote */}
            <div className={cn(darkCardCls, "p-6 sm:p-7 space-y-6")}>
              <div>
                <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#60a5fa]">
                  Hubungi
                </h3>
                <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">
                  {c.leadCopy ||
                    "Ada yang mau didiskusikan? Langsung kirim pesan atau dukung website ini ya!"}
                </p>
              </div>

              {/* Direct Email Pill */}
              <div className="rounded-xl bg-white/[0.05] border border-white/10 p-3.5 flex items-center justify-between gap-3">
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-2.5 min-w-0 text-sm font-medium text-zinc-100 hover:text-[#60a5fa] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#60a5fa] shrink-0" aria-hidden="true" />
                  <span className="truncate">{email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/12 text-xs font-medium text-zinc-300 hover:text-white hover:border-[#2c67ed]/60 transition-colors shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>{c.copiedLabel || "Copied"}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{c.copyLabel || "Copy"}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Interactive Website Upvote Row */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#60a5fa]">
                    {c.upvoteEyebrow || "Apresiasi Website"}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    {hasUpvotedSite
                      ? c.upvoteThanks || "Terima kasih atas upvote-nya"
                      : c.upvotePrompt || "Dukung portfolio ini"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleToggleSiteUpvote}
                  disabled={upvoting}
                  aria-pressed={hasUpvotedSite}
                  aria-label={
                    hasUpvotedSite
                      ? "Batalkan upvote website"
                      : "Upvote website ini"
                  }
                  className={cn(
                    "shrink-0 min-w-[68px] min-h-[54px] px-3 py-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2c67ed]",
                    hasUpvotedSite
                      ? "bg-[#2c67ed] text-white border-[#2c67ed] brand-blue-glow font-bold"
                      : "bg-white/[0.05] text-zinc-100 border-white/15 hover:border-[#60a5fa] hover:text-[#60a5fa]"
                  )}
                >
                  <ChevronUp
                    className={cn(
                      "w-4 h-4 transition-transform",
                      hasUpvotedSite && "-translate-y-0.5"
                    )}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs font-bold tabular-nums">
                    {siteUpvotes === null ? "..." : siteUpvotes}
                  </span>
                </button>
              </div>
            </div>

            {/* Card 2: Find Me Social Directory + Optional Feature Photo */}
            <div className={cn(darkCardCls, "p-6 sm:p-7 space-y-5")}>
              <h3 className="font-display font-bold text-xl text-white">
                Find Me
              </h3>

              {socialLinks.length > 0 && (
                <div className="divide-y divide-white/10">
                  {socialLinks.map((s) => {
                    const preset = detectSocialPreset(s);
                    return (
                      <a
                        key={s.id}
                        href={s.url}
                        target={s.url.startsWith("http") ? "_blank" : undefined}
                        rel={s.url.startsWith("http") ? "noreferrer" : undefined}
                        className="group flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 group-hover:bg-[#2c67ed]/20 group-hover:border-[#2c67ed]/40 text-zinc-300 group-hover:text-[#60a5fa] flex items-center justify-center transition-colors shrink-0">
                            <SocialPlatformIcon
                              presetKey={preset.key}
                              className="w-4 h-4"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-zinc-100 group-hover:text-[#60a5fa] truncate transition-colors">
                              {s.label}
                            </p>
                            <p className="text-xs text-zinc-400 truncate">
                              {preset.tagline}
                            </p>
                          </div>
                        </div>
                        <ExternalLink
                          className="w-4 h-4 text-zinc-500 group-hover:text-[#60a5fa] shrink-0 transition-colors"
                          aria-hidden="true"
                        />
                      </a>
                    );
                  })}
                </div>
              )}

              {featurePhotoUrl && (
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-white/[0.04] border border-white/10 mt-2">
                  <Image
                    src={featurePhotoUrl}
                    alt="Personal highlight"
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 90vw, 38vw"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 7 COLS: Kirim Saran & Kritik Private Card */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className={cn(darkCardCls, "p-6 sm:p-8 space-y-6")}
            >
              <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                <span className="w-10 h-10 rounded-xl bg-[#2c67ed]/15 border border-[#2c67ed]/30 text-[#60a5fa] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-xl text-white">
                    {c.formHeading || "Kirim Saran & Kritik"}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-400">
                    {c.formNote ||
                      "Masukan dikirim secara privat ke dashboard pemilik website."}
                  </p>
                </div>
              </div>

              {/* Field 1: Nama */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="fb-author"
                    className="text-sm font-semibold text-zinc-200"
                  >
                    {(c.nameLabel || "Nama").replace(/^\d+\s*\/\s*/, "")}
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 select-none cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="w-4 h-4 accent-[#2c67ed] rounded"
                    />
                    <span>{c.anonymousLabel || "Kirim Anonim"}</span>
                  </label>
                </div>

                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500"
                    aria-hidden="true"
                  />
                  <input
                    id="fb-author"
                    type="text"
                    disabled={isAnonymous}
                    value={isAnonymous ? "Anonim" : authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder={c.namePlaceholder || "Nama Anda"}
                    maxLength={80}
                    className={cn(inputCls, isAnonymous && "opacity-55")}
                  />
                </div>
              </div>

              {/* Field 2: Pesan / Saran & Kritik */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="fb-message"
                    className="text-sm font-semibold text-zinc-200"
                  >
                    {(c.messageLabel || "Saran & Kritik").replace(/^\d+\s*\/\s*/, "")}
                  </label>
                  <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                    {message.length}/2000
                  </span>
                </div>

                <div className="relative">
                  <MessageSquare
                    className="pointer-events-none absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500"
                    aria-hidden="true"
                  />
                  <textarea
                    id="fb-message"
                    rows={6}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      c.messagePlaceholder ||
                      "Tulis pesan, saran, atau kritik kamu di sini..."
                    }
                    maxLength={2000}
                    className={cn(inputCls, "resize-y min-h-[155px]")}
                  />
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-red-300 bg-red-500/15 border border-red-500/30 rounded-xl px-4 py-3"
                >
                  {formError}
                </p>
              )}

              {submitState === "success" && (
                <p
                  role="status"
                  className="text-xs font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 rounded-xl px-4 py-3"
                >
                  {c.successMessage ||
                    "Terima kasih! Pesan kamu sudah tersimpan untuk pemilik website."}
                </p>
              )}

              <button
                type="submit"
                disabled={submitState === "loading"}
                className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white font-semibold text-base inline-flex items-center justify-center gap-2 brand-blue-glow hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-60"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>
                  {submitState === "loading"
                    ? c.submittingLabel || "Mengirim..."
                    : c.submitLabel || "Kirim Pesan"}
                </span>
              </button>
            </form>
          </div>
        </div>

        {/* Settled Waifu Tour Guide Final Resting Spot in Upvote & Feedback */}
        <WaifuTourGuideDock
          photoUrl={tourGuidePhotoUrl}
          guideName={tourGuideName}
          config={tourGuideConfig}
        />
      </div>
    </section>
  );
}
