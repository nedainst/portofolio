"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import {
  DEFAULT_SECTION_COPY,
  type SectionCopyConfig,
} from "@/lib/section-copy";
import { cn } from "@/lib/utils";

export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  const safeSwatch = /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#2B59FF";

  return (
    <div>
      <label className="block font-mono text-[11px] uppercase tracking-wider mb-1.5 text-ink/90">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={safeSwatch}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="w-11 h-10 rounded-lg border-2 border-ink/25 bg-canvas cursor-pointer p-0.5 shrink-0"
          aria-label={`${label} color picker`}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border-2 border-ink/25 bg-canvas font-mono text-xs uppercase focus:border-accent focus:outline-none"
        />
      </div>
    </div>
  );
}

export const THEME_COLOR_PRESETS = [
  {
    name: "Swiss Sketchbook (Default)",
    lightPrimary: "#1A1A20",
    lightAccent: "#B84416",
    lightBackground: "#F6F3EB",
    lightPaper: "#FDFBF5",
    lightMuted: "#5B5B67",
    lightSecondary: "#B84416",
    lightLavender: "#F2DDD3",
    darkPrimary: "#F3F0E8",
    darkAccent: "#F06438",
    darkBackground: "#101014",
    darkPaper: "#17171D",
    darkMuted: "#9C9CAA",
    darkSecondary: "#F06438",
    darkLavender: "#2E1C16",
  },
  {
    name: "Crimson Editorial",
    lightPrimary: "#141418",
    lightAccent: "#E11D48",
    lightBackground: "#FAF7F2",
    lightPaper: "#FFFFFF",
    lightMuted: "#5E5E68",
    lightSecondary: "#EA580C",
    lightLavender: "#FFE4E6",
    darkPrimary: "#F5F2EB",
    darkAccent: "#FB7185",
    darkBackground: "#0E0E11",
    darkPaper: "#16161B",
    darkMuted: "#A1A1AA",
    darkSecondary: "#FB923C",
    darkLavender: "#3B1823",
  },
  {
    name: "Botanical Ink",
    lightPrimary: "#13221C",
    lightAccent: "#0D9488",
    lightBackground: "#F3F6F1",
    lightPaper: "#FCFDF9",
    lightMuted: "#4E6158",
    lightSecondary: "#D97706",
    lightLavender: "#CCFBF1",
    darkPrimary: "#EAF3EE",
    darkAccent: "#2DD4BF",
    darkBackground: "#0C1310",
    darkPaper: "#131D19",
    darkMuted: "#8CA398",
    darkSecondary: "#F59E0B",
    darkLavender: "#14342F",
  },
  {
    name: "Monochrome Noir",
    lightPrimary: "#111111",
    lightAccent: "#111111",
    lightBackground: "#F4F4F5",
    lightPaper: "#FFFFFF",
    lightMuted: "#64646D",
    lightSecondary: "#52525B",
    lightLavender: "#E4E4E7",
    darkPrimary: "#FAFAFA",
    darkAccent: "#FAFAFA",
    darkBackground: "#09090B",
    darkPaper: "#141417",
    darkMuted: "#A1A1AA",
    darkSecondary: "#D4D4D8",
    darkLavender: "#27272A",
  },
];

type SectionKey = keyof SectionCopyConfig;

interface CopyFieldDef {
  field: string;
  label: string;
  multiline?: boolean;
}

const SECTION_GROUPS: Array<{
  key: SectionKey;
  tabLabel: string;
  title: string;
  description: string;
  fields: CopyFieldDef[];
}> = [
  {
    key: "welcome",
    tabLabel: "Welcome Intro",
    title: "Welcome Loading Intro",
    description:
      "Customize the fullscreen animated opening curtain typography, greeting, annotation, and progress label.",
    fields: [
      { field: "headline", label: "Main Display Headline (e.g. WELCOME)" },
      { field: "eyebrow", label: "Top Right Edition Label" },
      { field: "greeting", label: "Short Welcome Greeting" },
      { field: "annotation", label: "Handwritten Note" },
      { field: "loadingLabel", label: "Bottom Progress Label" },
      { field: "skipLabel", label: "Skip Button Label" },
    ],
  },
  {
    key: "nav",
    tabLabel: "Header & Nav",
    title: "Navigation Bar, Brand Identity & Mobile Drawer",
    description:
      "Customize site identity texts, nav links, and mobile menu labels.",
    fields: [
      { field: "home", label: "Home Link" },
      { field: "about", label: "About Link" },
      { field: "works", label: "Works Link" },
      { field: "github", label: "GitHub Link" },
      { field: "steam", label: "Steam Link" },
      { field: "experience", label: "Experience Link" },
      { field: "music", label: "Music Link" },
      { field: "archive", label: "Archive Link" },
      { field: "contact", label: "Contact Link" },
      { field: "directoryLabel", label: "Mobile Directory Label" },
      { field: "sectionsSuffix", label: "Mobile Section Count Suffix" },
      { field: "lightLabel", label: "Light Theme Label (Mobile)" },
      { field: "darkLabel", label: "Dark Theme Label (Mobile)" },
    ],
  },
  {
    key: "hero",
    tabLabel: "Hero",
    title: "Hero Section Texts",
    description:
      "Customize greeting, headline, intro copy, buttons, 3D badge hint, and rail captions.",
    fields: [
      { field: "railLabel", label: "Top Right Rail Label" },
      { field: "primaryPrefix", label: "Primary Button Prefix" },
      { field: "passAnnotation", label: "Doodle Arrow Annotation" },
      { field: "lanyardHint", label: "3D Lanyard Interaction Hint" },
      { field: "scrollLabel", label: "Bottom Scroll Action Label" },
      { field: "scrollVelocityRow1", label: "Scroll Velocity Baris 1 (antara Hero & About)" },
      { field: "scrollVelocityRow2", label: "Scroll Velocity Baris 2 (antara Hero & About)" },
    ],
  },
  {
    key: "about",
    tabLabel: "About",
    title: "About Section Texts",
    description:
      "Customize section number, headings, portrait caption, and empty placeholder copy.",
    fields: [
      { field: "number", label: "Section Index Number" },
      { field: "portraitPrefix", label: "Portrait Caption Prefix" },
      { field: "portraitCaption", label: "Portrait Right Caption" },
      { field: "philosophyTitle", label: "Philosophy Column Title" },
      { field: "focusTitle", label: "Current Focus Title" },
      { field: "interestsTitle", label: "Interests Heading" },
      { field: "emptyPortraitLabel", label: "Empty Portrait Text" },
      { field: "discordUserId", label: "Discord User ID Live (17-20 digit, via Lanyard)" },
      { field: "discordUsername", label: "Discord Username (@handle)" },
      { field: "discordPronouns", label: "Discord Tag / Subtitle (mis. FILKOM UB)" },
      { field: "discordCustomStatus", label: "Discord Custom Status Bubble" },
      { field: "discordBannerUrl", label: "Discord Banner Image URL (Opsional)" },
      { field: "discordMemberSince", label: "Discord Member Since (mis. 2022)" },
      { field: "discordActivityName", label: "Discord Activity App (mis. Visual Studio Code)" },
      { field: "discordActivityDetail", label: "Discord Activity Detail" },
      { field: "discordActivityState", label: "Discord Activity State" },
      { field: "discordUrl", label: "Discord Profile / Invite URL (Opsional)" },
    ],
  },
  {
    key: "works",
    tabLabel: "Works (Folders)",
    title: "Works — 3 Interactive Folders",
    description:
      "Customize the masthead, subtitle, and labels for the 3-folder showcase (Projects, Photography, Short Films).",
    fields: [
      { field: "number", label: "Section Index Number" },
      { field: "eyebrow", label: "Masthead Eyebrow" },
      { field: "title", label: "Main Heading (H2)" },
      { field: "subtitle", label: "Handwritten Folder Hint (Right)" },
      { field: "primaryCtaLabel", label: "Project Case Study Button" },
      { field: "liveLabel", label: "Live URL Label" },
      { field: "sourceLabel", label: "Source URL Label" },
      { field: "featuredBadge", label: "Featured Tag Label" },
      { field: "emptyMessage", label: "Empty State Text", multiline: true },
    ],
  },
  {
    key: "experience",
    tabLabel: "Experience",
    title: "Experience & Education Ledger",
    description: "Customize curriculum headings and status labels.",
    fields: [
      { field: "number", label: "Section Index Number" },
      { field: "eyebrow", label: "Eyebrow Label" },
      { field: "title", label: "Section Title" },
      { field: "annotation", label: "Handwritten Annotation" },
      { field: "workHeading", label: "Experience List Heading" },
      { field: "educationHeading", label: "Education List Heading" },
      { field: "presentLabel", label: "Current Role Label" },
    ],
  },
  {
    key: "github",
    tabLabel: "GitHub Profile",
    title: "GitHub Showcase (#github)",
    description:
      "Atur username GitHub, judul section, subtitle, dan catatan tulisan tangan untuk section pamer profil GitHub.",
    fields: [
      { field: "username", label: "GitHub Username" },
      { field: "eyebrow", label: "Section Eyebrow" },
      { field: "title", label: "Main Heading" },
      { field: "subtitle", label: "Subtitle Description", multiline: true },
      { field: "annotation", label: "Handwritten Note" },
    ],
  },
  {
    key: "steam",
    tabLabel: "Steam Profile",
    title: "Steam Showcase (#steam)",
    description:
      "Atur SteamID64 / Custom URL (atau tempel link profil Steam lengkap), judul section, dan deskripsi untuk section Steam.",
    fields: [
      { field: "steamId", label: "SteamID64 / Custom URL / Link Profil Steam" },
      { field: "eyebrow", label: "Section Eyebrow" },
      { field: "title", label: "Main Heading" },
      { field: "subtitle", label: "Subtitle Description", multiline: true },
      { field: "annotation", label: "Handwritten Note" },
    ],
  },
  {
    key: "music",
    tabLabel: "Favorite Songs",
    title: "Favorite Songs & Vinyl Player (#music)",
    description:
      "Atur eyebrow, judul, subtitle, dan catatan tulisan tangan untuk section Favorite Songs. Daftar lagu dikelola di menu Favorite Songs.",
    fields: [
      { field: "eyebrow", label: "Section Eyebrow" },
      { field: "title", label: "Main Heading" },
      { field: "subtitle", label: "Subtitle Description", multiline: true },
      { field: "annotation", label: "Handwritten Note" },
    ],
  },
  {
    key: "landscape",
    tabLabel: "Landscape",
    title: "Landscape Parallax Gallery",
    description:
      "Customize the widescreen Landscape section eyebrow, headline, subtitle, and handwritten note.",
    fields: [
      { field: "eyebrow", label: "Section Eyebrow" },
      { field: "title", label: "Main Heading" },
      { field: "subtitle", label: "Subtitle Description", multiline: true },
      { field: "annotation", label: "Handwritten Scroll Hint" },
    ],
  },
  {
    key: "waifu",
    tabLabel: "Waifu Showcase",
    title: "Waifu Anime Parallax Showcase",
    description:
      "Customize the Anime Waifu Showcase masthead, handwritten tag, and Spotlight band copy.",
    fields: [
      { field: "eyebrow", label: "Section Eyebrow" },
      { field: "title", label: "Main Heading" },
      { field: "subtitle", label: "Right Column Subtitle", multiline: true },
      { field: "annotation", label: "Handwritten Annotation" },
      { field: "spotlightTitle", label: "Spotlight Band Headline", multiline: true },
      { field: "spotlightBody", label: "Spotlight Band Description", multiline: true },
    ],
  },
  {
    key: "archive",
    tabLabel: "Archive",
    title: "Visual Archive & Documentation Carousel",
    description: "Customize documentation carousel header, swipe hint, and empty frame copy.",
    fields: [
      { field: "eyebrow", label: "Eyebrow Left" },
      { field: "eyebrowSub", label: "Eyebrow Right" },
      { field: "title", label: "Section Title" },
      { field: "annotation", label: "Handwritten Swipe Hint" },
      { field: "activeLabel", label: "Active Exposure Label" },
      { field: "emptyTitle", label: "Empty Gallery Title" },
      { field: "emptyBody", label: "Empty Gallery Body", multiline: true },
      { field: "backdropImage", label: "Landscape 2 Photo URL (di atas My Documentation)" },
      { field: "backdropTitle", label: "Landscape 2 Overlay Title (Opsional)" },
      { field: "backdropSubtitle", label: "Landscape 2 Overlay Subtitle (Opsional)" },
    ],
  },
  {
    key: "photography",
    tabLabel: "Photography",
    title: "Photography Folder & Page (/works/photography)",
    description:
      "Atur label folder Photography di homepage dan judul, subtitle, serta pesan kosong halaman /works/photography.",
    fields: [
      { field: "folderLabel", label: "Folder Label" },
      { field: "folderTagline", label: "Folder Tagline" },
      { field: "eyebrow", label: "Page Eyebrow" },
      { field: "title", label: "Page Heading" },
      { field: "subtitle", label: "Page Subtitle" },
      { field: "emptyMessage", label: "Empty State Message", multiline: true },
    ],
  },
  {
    key: "films",
    tabLabel: "Short Films",
    title: "Short Films Folder & Page (/works/films)",
    description:
      "Atur label folder Short Films di homepage dan judul, subtitle, serta pesan kosong halaman /works/films.",
    fields: [
      { field: "folderLabel", label: "Folder Label" },
      { field: "folderTagline", label: "Folder Tagline" },
      { field: "eyebrow", label: "Page Eyebrow" },
      { field: "title", label: "Page Heading" },
      { field: "subtitle", label: "Page Subtitle" },
      { field: "emptyTitle", label: "Empty State Title" },
      { field: "emptyMessage", label: "Empty State Message", multiline: true },
    ],
  },
  {
    key: "contact",
    tabLabel: "Feedback & Upvote",
    title: "Saran, Kritik & Upvote (Contact Section)",
    description:
      "Atur judul section, kartu upvote website, label form privat (Nama & Saran/Kritik), email langsung, dan pesan konfirmasi.",
    fields: [
      { field: "eyebrow", label: "Masthead Eyebrow" },
      { field: "availabilityAnnotation", label: "Top Right Annotation" },
      { field: "heading", label: "Main Section Heading" },
      { field: "leadCopy", label: "Left Lead Copy", multiline: true },
      { field: "upvoteEyebrow", label: "Upvote Card Eyebrow" },
      { field: "upvotePrompt", label: "Upvote Card Prompt (Before Vote)" },
      { field: "upvoteThanks", label: "Upvote Card Prompt (After Vote)" },
      { field: "formHeading", label: "Form Card Heading" },
      { field: "formNote", label: "Form Privacy Note", multiline: true },
      { field: "anonymousLabel", label: "Anonymous Checkbox Label" },
      { field: "nameLabel", label: "Name Field Label" },
      { field: "namePlaceholder", label: "Name Placeholder" },
      { field: "messageLabel", label: "Feedback Field Label" },
      { field: "messagePlaceholder", label: "Feedback Placeholder" },
      { field: "submitLabel", label: "Submit Button Label" },
      { field: "submittingLabel", label: "Submitting State Label" },
      { field: "successMessage", label: "Success Notice", multiline: true },
      { field: "nameMinError", label: "Name Validation Error" },
      { field: "messageMinError", label: "Feedback Validation Error" },
      { field: "directLabel", label: "Direct Email Label" },
      { field: "copyLabel", label: "Copy Email Button" },
      { field: "copiedLabel", label: "Copied Confirmation Text" },
    ],
  },
  {
    key: "footer",
    tabLabel: "Footer",
    title: "Footer",
    description: "Customize back-to-top button and optional footer note.",
    fields: [
      { field: "backToTopLabel", label: "Back to Top Button" },
      { field: "copyrightNote", label: "Extra Copyright Note (Optional)" },
    ],
  },
  {
    key: "projectDetail",
    tabLabel: "Case Study Page",
    title: "Project Case Study Page (/projects/[slug])",
    description:
      "Customize back button, labels, section headings, and next project bar on project detail pages.",
    fields: [
      { field: "backLabel", label: "Back Button Label" },
      { field: "eyebrowPrefix", label: "Top Right Prefix" },
      { field: "liveLabel", label: "Live Project Button" },
      { field: "sourceLabel", label: "Source Repo Button" },
      { field: "plateLabel", label: "Specimen Plate Label" },
      { field: "featuresHeading", label: "Key Features Heading" },
      { field: "techHeading", label: "Technologies Heading" },
      { field: "galleryHeading", label: "Gallery Heading" },
      { field: "nextLabel", label: "Next Project Label" },
      { field: "exploreNextLabel", label: "Explore Next Button" },
    ],
  },
];

export interface CoreContentSyncProps {
  siteSettings: {
    logoText: string;
    ownerName: string;
    mainRole: string;
    availabilityText: string;
    email: string;
  };
  heroContent: {
    greeting: string;
    heading: string;
    subheading: string;
    description: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    availabilityStatus: string;
  };
  aboutContent: {
    introTitle: string;
    biography: string;
    workingPhilosophy: string;
    currentFocus: string;
    annotation?: string;
    metadataLabel?: string;
  };
  strokeTextContent: string;
  onUpdateSite: (patch: Partial<CoreContentSyncProps["siteSettings"]>) => void;
  onUpdateHero: (patch: Partial<CoreContentSyncProps["heroContent"]>) => void;
  onUpdateAbout: (patch: Partial<CoreContentSyncProps["aboutContent"]>) => void;
  onUpdateStrokeContent: (val: string) => void;
}

export function SectionCopyEditor({
  value,
  onChange,
  core,
}: {
  value: SectionCopyConfig;
  onChange: (next: SectionCopyConfig) => void;
  core: CoreContentSyncProps;
}) {
  const [activeGroup, setActiveGroup] = useState<SectionKey>("hero");
  const [searchQuery, setSearchQuery] = useState("");

  const q = searchQuery.trim().toLowerCase();

  const matchingGroups = useMemo(() => {
    if (!q) {
      return SECTION_GROUPS.filter((g) => g.key === activeGroup);
    }
    return SECTION_GROUPS.map((g) => {
      const groupData = value[g.key] as Record<string, string>;
      const fields = g.fields.filter(
        (f) =>
          f.label.toLowerCase().includes(q) ||
          f.field.toLowerCase().includes(q) ||
          (groupData[f.field] || "").toLowerCase().includes(q)
      );
      return { ...g, fields };
    }).filter((g) => g.fields.length > 0);
  }, [activeGroup, q, value]);

  const renderCoreFieldsFor = (groupKey: SectionKey) => {
    if (q) return null;
    if (groupKey === "nav") {
      return (
        <div className="border-b border-dashed border-ink/20 pb-5 mb-5 space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
            Core Brand &amp; Identity Texts
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputRow
              label="Navbar Logo Text"
              value={core.siteSettings.logoText}
              onChange={(v) => core.onUpdateSite({ logoText: v })}
            />
            <InputRow
              label="Owner Name"
              value={core.siteSettings.ownerName}
              onChange={(v) => core.onUpdateSite({ ownerName: v })}
            />
            <InputRow
              label="Main Role"
              value={core.siteSettings.mainRole}
              onChange={(v) => core.onUpdateSite({ mainRole: v })}
            />
            <InputRow
              label="Navbar Availability Badge Text"
              value={core.siteSettings.availabilityText}
              onChange={(v) => core.onUpdateSite({ availabilityText: v })}
            />
          </div>
        </div>
      );
    }

    if (groupKey === "hero") {
      return (
        <div className="border-b border-dashed border-ink/20 pb-5 mb-5 space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
            Main Hero Copy &amp; TechText Wordmark
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputRow
              label="Greeting Line"
              value={core.heroContent.greeting}
              onChange={(v) => core.onUpdateHero({ greeting: v })}
            />
            <InputRow
              label="Hero Headline"
              value={core.heroContent.heading}
              onChange={(v) => core.onUpdateHero({ heading: v })}
            />
            <InputRow
              label="Hero Subheading"
              value={core.heroContent.subheading}
              onChange={(v) => core.onUpdateHero({ subheading: v })}
            />
            <InputRow
              label="Hero TechText Wordmark"
              value={core.strokeTextContent}
              onChange={core.onUpdateStrokeContent}
            />
            <InputRow
              label="Primary Button Text"
              value={core.heroContent.primaryCtaLabel}
              onChange={(v) => core.onUpdateHero({ primaryCtaLabel: v })}
            />
            <InputRow
              label="Secondary Button Text"
              value={core.heroContent.secondaryCtaLabel}
              onChange={(v) => core.onUpdateHero({ secondaryCtaLabel: v })}
            />
            <div className="sm:col-span-2">
              <InputRow
                label="Hero Description"
                multiline
                value={core.heroContent.description}
                onChange={(v) => core.onUpdateHero({ description: v })}
              />
            </div>
          </div>
        </div>
      );
    }

    if (groupKey === "about") {
      return (
        <div className="border-b border-dashed border-ink/20 pb-5 mb-5 space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
            Main About Story &amp; Headings
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputRow
              label="Intro Title"
              value={core.aboutContent.introTitle}
              onChange={(v) => core.onUpdateAbout({ introTitle: v })}
            />
            <InputRow
              label="Metadata Eyebrow Label"
              value={core.aboutContent.metadataLabel || ""}
              onChange={(v) => core.onUpdateAbout({ metadataLabel: v })}
            />
            <InputRow
              label="Handwritten Arrow Annotation"
              value={core.aboutContent.annotation || ""}
              onChange={(v) => core.onUpdateAbout({ annotation: v })}
            />
            <InputRow
              label="Working Philosophy Copy"
              value={core.aboutContent.workingPhilosophy}
              onChange={(v) => core.onUpdateAbout({ workingPhilosophy: v })}
            />
            <InputRow
              label="Current Focus Copy"
              value={core.aboutContent.currentFocus}
              onChange={(v) => core.onUpdateAbout({ currentFocus: v })}
            />
            <div className="sm:col-span-2">
              <InputRow
                label="Biography"
                multiline
                value={core.aboutContent.biography}
                onChange={(v) => core.onUpdateAbout({ biography: v })}
              />
            </div>
          </div>
        </div>
      );
    }

    if (groupKey === "contact") {
      return (
        <div className="border-b border-dashed border-ink/20 pb-5 mb-5 space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
            Contact Email
          </p>
          <InputRow
            label="Displayed Contact Email Address"
            value={core.siteSettings.email}
            onChange={(v) => core.onUpdateSite({ email: v })}
          />
        </div>
      );
    }

    return null;
  };

  return (
    <div className="space-y-5">
      <div className="sketch-box bg-paper p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-lg">
            All Page Texts &amp; Labels
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Change any headline, description, button, placeholder, navigation
            link, validation message, or badge across every page and section.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChange(DEFAULT_SECTION_COPY)}
          className="px-3.5 py-2 rounded-xl border border-ink/25 bg-canvas text-xs font-mono uppercase inline-flex items-center gap-1.5 hover:border-ink transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Section Labels</span>
        </button>
      </div>

      {/* Quick Search Across Every Text on the Page */}
      <div className="relative">
        <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search any text or label on the page (e.g. Selected Works, Copy, Inquiry, Back to Archive)..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-ink/25 bg-paper text-sm focus:border-accent focus:outline-none"
        />
      </div>

      {/* Section Pill Selector (hidden while searching so all matches display) */}
      {!q && (
        <div className="flex flex-wrap gap-2">
          {SECTION_GROUPS.map((group) => {
            const isCurrent = group.key === activeGroup;
            return (
              <button
                key={group.key}
                type="button"
                onClick={() => setActiveGroup(group.key)}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-mono uppercase tracking-wider border transition-colors",
                  isCurrent
                    ? "bg-ink text-canvas border-ink font-semibold"
                    : "bg-paper text-muted border-ink/20 hover:text-ink hover:border-ink/40"
                )}
              >
                {group.tabLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Active / Matching Groups */}
      {matchingGroups.length === 0 ? (
        <div className="sketch-box bg-paper p-8 text-center text-sm text-muted">
          No labels matched &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        matchingGroups.map((group) => {
          const groupData = value[group.key] as Record<string, string>;
          return (
            <div key={group.key} className="sketch-box bg-paper p-6 space-y-5">
              <div className="border-b border-dashed border-ink/20 pb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-lg">
                    {group.title}
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    {group.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...value,
                      [group.key]: DEFAULT_SECTION_COPY[group.key],
                    })
                  }
                  className="text-xs font-mono uppercase text-orange hover:underline"
                >
                  Reset {group.tabLabel}
                </button>
              </div>

              {renderCoreFieldsFor(group.key)}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {group.fields.map(({ field, label, multiline }) => (
                  <div
                    key={field}
                    className={multiline ? "sm:col-span-2" : undefined}
                  >
                    <InputRow
                      label={label}
                      multiline={multiline}
                      value={groupData[field] ?? ""}
                      onChange={(nextVal) =>
                        onChange({
                          ...value,
                          [group.key]: {
                            ...groupData,
                            [field]: nextVal,
                          },
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

function InputRow({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  multiline?: boolean;
}) {
  return (
    <div>
      <label className="block font-mono text-[11px] uppercase tracking-wider mb-1.5">
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border-2 border-ink/25 bg-canvas text-sm focus:border-accent focus:outline-none"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border-2 border-ink/25 bg-canvas text-sm focus:border-accent focus:outline-none"
        />
      )}
    </div>
  );
}
