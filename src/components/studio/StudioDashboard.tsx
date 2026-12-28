"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Settings,
  Sparkles,
  User,
  FolderKanban,
  Briefcase,
  GraduationCap,
  Image as ImageIcon,
  Share2,
  Sliders,
  Globe,
  Eye,
  Monitor,
  Smartphone,
  Save,
  RotateCcw,
  Rocket,
  LogOut,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
  Type,
  Search,
  CheckCircle2,
  Zap,
  ExternalLink,
  Mountain,
  Camera,
  Film,
  Music,
  Gamepad2,
  Menu,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import type { PortfolioData } from "@/lib/portfolio";
import { DEFAULT_SECTION_COPY } from "@/lib/section-copy";
import {
  WAIFU_PLACEMENT_OPTIONS,
  getWaifuPlacement,
  isArchiveGalleryImage,
  isLandscapeGalleryImage,
  isPhotographyGalleryImage,
  isShortFilmProject,
  isWaifuGalleryImage,
  toWaifuCategory,
  type WaifuPlacement,
} from "@/lib/works";
import { PortfolioShell } from "../PortfolioShell";
import { ImageUploader } from "./ImageUploader";
import { MusicStudioPanel } from "./MusicStudioPanel";
import {
  ColorField,
  SectionCopyEditor,
  THEME_COLOR_PRESETS,
} from "./SectionCopyEditor";
import {
  LANGUAGE_BRAND_PRESETS,
  LanguageBrandLogo,
} from "../ui/LanguageBrandLogo";
import {
  SOCIAL_PLATFORM_PRESETS,
  SocialPlatformIcon,
  detectSocialPreset,
} from "../ui/SocialBrandBadge";
import { cn } from "@/lib/utils";

type TabId =
  | "overview"
  | "general"
  | "sections"
  | "intro"
  | "hero"
  | "lanyard"
  | "about"
  | "languages"
  | "projects"
  | "github"
  | "steam"
  | "photography"
  | "films"
  | "experience"
  | "education"
  | "music"
  | "landscape"
  | "waifu"
  | "tourGuide"
  | "gallery"
  | "socials"
  | "theme"
  | "animation"
  | "seo"
  | "feedback"
  | "messages";

interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: string;
  createdAt: string | Date;
}

interface SidebarItem {
  id: TabId;
  label: string;
  description: string;
  saveMode: "draft" | "instant" | "none";
  icon: React.ComponentType<{ className?: string }>;
  keywords: string;
}

const SIDEBAR_GROUPS: Array<{
  group: string;
  items: SidebarItem[];
}> = [
  {
    group: "Dashboard",
    items: [
      {
        id: "overview",
        label: "Overview",
        description: "Ringkasan statistik website dan peta cepat untuk mengedit tiap section Two-Zone homepage.",
        saveMode: "none",
        icon: LayoutDashboard,
        keywords: "dashboard home ringkasan cepat",
      },
      {
        id: "feedback",
        label: "Saran & Kritik",
        description: "Kelola saran, kritik privat, dan upvote website dari pengunjung.",
        saveMode: "instant",
        icon: Sparkles,
        keywords: "saran kritik feedback upvote balasan komentar",
      },
    ],
  },
  {
    group: "Dark Zone (Atas)",
    items: [
      {
        id: "hero",
        label: "Hero & Portal",
        description: "Atur teks raksasa Hero Parallax, ukuran foto portrait, dan kata zoom portal PORTOFOLIO.",
        saveMode: "draft",
        icon: Sparkles,
        keywords: "hero banner atas parallax gunung bulan portal portofolio zoom",
      },
      {
        id: "about",
        label: "About & Discord",
        description: "Edit bio, foto portrait, filosofi, minat, dan kartu profil Discord live di Dark Zone.",
        saveMode: "draft",
        icon: User,
        keywords: "tentang saya bio profil foto discord",
      },
      {
        id: "education",
        label: "Education",
        description: "Kelola riwayat pendidikan, logo institusi, jurusan, dan tahun pada Spotlight Timeline.",
        saveMode: "instant",
        icon: GraduationCap,
        keywords: "pendidikan kuliah sekolah timeline spotlight",
      },
      {
        id: "experience",
        label: "Experience",
        description: "Kelola riwayat pengalaman kerja, peran, dan organisasi pada Spotlight Timeline.",
        saveMode: "instant",
        icon: Briefcase,
        keywords: "pengalaman kerja karir timeline spotlight",
      },
    ],
  },
  {
    group: "Light Zone (Showcase)",
    items: [
      {
        id: "projects",
        label: "Projects",
        description: "Kelola proyek web/aplikasi untuk 3D Glass Folder & carousel Portofolio.",
        saveMode: "instant",
        icon: FolderKanban,
        keywords: "proyek karya portfolio works web app folder carousel",
      },
      {
        id: "photography",
        label: "Photography",
        description: "Kelola foto untuk 3D Glass Folder, tab Photography, dan halaman /works/photography.",
        saveMode: "instant",
        icon: Camera,
        keywords: "photography fotografi foto galeri folder",
      },
      {
        id: "films",
        label: "Short Films",
        description: "Kelola poster, detail, dan video embed untuk 3D Glass Folder & tab Short Films.",
        saveMode: "instant",
        icon: Film,
        keywords: "short film video cinema reel youtube vimeo",
      },
      {
        id: "gallery",
        label: "Memory Archive",
        description: "Kelola foto untuk terowongan 3D Z-Axis Fly-Through & mosaik Memory Archive.",
        saveMode: "instant",
        icon: ImageIcon,
        keywords: "galeri foto archive 3d tunnel memory documentation",
      },
      {
        id: "github",
        label: "GitHub & Tech Stack",
        description: "Atur username GitHub untuk Tech Stack otomatis (byte API), heatmap, dan repositori.",
        saveMode: "draft",
        icon: Globe,
        keywords: "github profile repo commit heatmap tech stack bahasa pemrograman",
      },
      {
        id: "steam",
        label: "Steam Profile",
        description: "Atur SteamID64 / Custom URL, background profil Steam, Recently Played, dan My Games.",
        saveMode: "draft",
        icon: Gamepad2,
        keywords: "steam game profile library achievement gaming",
      },
      {
        id: "music",
        label: "Favorite Songs",
        description: "Kelola lagu favorit, cover album, file MP3, atau link Spotify/YouTube.",
        saveMode: "draft",
        icon: Music,
        keywords: "lagu musik favorite songs spotify youtube mp3 vinyl audio",
      },
      {
        id: "landscape",
        label: "Landscape",
        description: "Kelola foto landscape widescreen (ScrollExpand) di atas Waifu Showcase.",
        saveMode: "instant",
        icon: Mountain,
        keywords: "landscape scenery panorama wide banner parallax",
      },
      {
        id: "waifu",
        label: "Waifu Showcase",
        description: "Atur foto utama tengah, foto pinggir kiri-kanan, skala, posisi, dan teks parallax Waifu.",
        saveMode: "instant",
        icon: Sparkles,
        keywords: "waifu anime character portrait showcase parallax tengah pinggir",
      },
      {
        id: "tourGuide",
        label: "Tour Guide",
        description: "Atur foto profil khusus, nama, dan pesan tour guide untuk setiap section sampai Upvote & Feedback.",
        saveMode: "draft",
        icon: MessageCircle,
        keywords: "tour guide maskot companion waifu pesan bubble avatar profil",
      },
      {
        id: "socials",
        label: "Social Links",
        description: "Kelola daftar tautan sosial media pada kartu Find Me di Hubungi Saya.",
        saveMode: "instant",
        icon: Share2,
        keywords: "sosial media github linkedin instagram discord link find me",
      },
    ],
  },
  {
    group: "Settings",
    items: [
      {
        id: "sections",
        label: "All Page Texts",
        description: "Edit seluruh teks halaman, Discord live ID, label navbar pill, dan copywriting tiap section.",
        saveMode: "draft",
        icon: Type,
        keywords: "teks text copywriting tulisan label discord navbar",
      },
      {
        id: "general",
        label: "General & Branding",
        description: "Atur nama brand, nama pemilik, role utama, dan email kontak.",
        saveMode: "draft",
        icon: Settings,
        keywords: "umum brand logo email owner",
      },
      {
        id: "animation",
        label: "Motion & Scroll",
        description: "Atur intensitas animasi GSAP ScrollTrigger, Lenis smooth scroll, parallax, dan page transition.",
        saveMode: "draft",
        icon: Sliders,
        keywords: "animasi gsap scroll motion lenis parallax",
      },
      {
        id: "seo",
        label: "SEO & Favicon",
        description: "Atur judul tab browser, deskripsi Google, ikon favicon, dan preview OG.",
        saveMode: "draft",
        icon: Globe,
        keywords: "seo meta title description google favicon icon",
      },
    ],
  },
];

const SIDEBAR_ITEMS: SidebarItem[] = SIDEBAR_GROUPS.flatMap((g) => g.items);

export function StudioDashboard({
  initialDraft,
  initialMessages,
  adminEmail,
}: {
  initialDraft: PortfolioData;
  initialMessages: ContactMessageItem[];
  adminEmail: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [draft, setDraft] = useState<PortfolioData>(initialDraft);
  const [messages, setMessages] = useState<ContactMessageItem[]>(initialMessages);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [menuQuery, setMenuQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Unsaved changes browser warning
  const [siteStats, setSiteStats] = useState<{ views: number; upvotes: number }>({
    views: 0,
    upvotes: 0,
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/analytics/views")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch("/api/feedback/site-upvote")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([v, u]) => {
      setSiteStats({
        views: typeof v?.views === "number" ? v.views : 0,
        upvotes: typeof u?.upvotes === "number" ? u.upvotes : 0,
      });
    });
  }, []);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const refreshData = async () => {
    const res = await fetch("/api/studio/data");
    if (res.ok) {
      const json = await res.json();
      setDraft(json.draft);
      setMessages(json.messages);
      setDirty(false);
    }
  };

  const handleSaveOrPublish = async (action: "save" | "publish" | "discard") => {
    setSaving(true);
    try {
      const res = await fetch("/api/studio/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          siteSettings: draft.siteSettings,
          heroContent: draft.heroContent,
          lanyardSettings: draft.lanyardSettings,
          aboutContent: draft.aboutContent,
          languagesContent: draft.languagesContent,
          animationSettings: draft.animationSettings,
          themeSettings: draft.themeSettings,
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      if (action === "discard") {
        await refreshData();
        showToast("Draft reverted to published version.");
      } else if (action === "publish") {
        setDirty(false);
        showToast("Changes published live!");
      } else {
        setDirty(false);
        showToast("Draft saved.");
      }
    } catch {
      showToast("Error saving changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/studio/login");
    router.refresh();
  };

  // --- Programming Languages CRUD helpers ---
  const [newLang, setNewLang] = useState({
    name: "",
    logoKey: "",
    accentColor: "",
    description: "",
    experienceLevel: "",
    relatedProjectId: "",
  });

  const [editingLangId, setEditingLangId] = useState<string | null>(null);
  const [editingLangForm, setEditingLangForm] = useState({
    name: "",
    logoKey: "",
    accentColor: "",
    description: "",
    experienceLevel: "",
    relatedProjectId: "",
  });

  const addLanguage = async () => {
    if (!newLang.name) return;
    const res = await fetch("/api/studio/languages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newLang),
    });
    if (res.ok) {
      setNewLang({
        name: "",
        logoKey: "",
        accentColor: "",
        description: "",
        experienceLevel: "",
        relatedProjectId: "",
      });
      await refreshData();
      showToast("Language added.");
    }
  };

  const updateLanguage = async (id: string, patch: Record<string, unknown>) => {
    const res = await fetch("/api/studio/languages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      await refreshData();
      showToast("Language updated.");
    }
  };

  const moveLanguage = async (idx: number, dir: -1 | 1) => {
    const list = [...draft.programmingLanguages];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= list.length) return;
    [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];
    const reorder = list.map((l, i) => ({ id: l.id, sortOrder: i }));
    await fetch("/api/studio/languages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reorder }),
    });
    await refreshData();
  };

  const deleteLanguage = async (id: string) => {
    if (!confirm("Delete this programming language?")) return;
    const res = await fetch(`/api/studio/languages?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refreshData();
      showToast("Language deleted.");
    }
  };

  const [editingProject, setEditingProject] = useState<{
    id?: string;
    title: string;
    slug: string;
    shortDescription: string;
    overview: string;
    challenge: string;
    solution: string;
    category: string;
    technologiesText: string;
    featuresText: string;
    thumbnail: string | null;
    projectUrl: string;
    githubUrl: string;
    completionDate: string;
    featured: boolean;
    status: string;
    accentColor: string;
  } | null>(null);

  const saveProject = async () => {
    if (!editingProject) return;
    const payload = {
      ...editingProject,
      technologiesList: editingProject.technologiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      featuresList: editingProject.featuresText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const res = await fetch("/api/studio/projects", {
      method: editingProject.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditingProject(null);
      await refreshData();
      showToast("Project saved.");
    }
  };

  const deleteProject = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    const res = await fetch(`/api/studio/projects?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refreshData();
      showToast("Project deleted.");
    }
  };

  const moveProject = async (idx: number, dir: -1 | 1) => {
    const list = [...draft.projects];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= list.length) return;
    [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];
    const reorder = list.map((p, i) => ({ id: p.id, sortOrder: i }));
    await fetch("/api/studio/projects", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reorder }),
    });
    await refreshData();
  };

  const [newExp, setNewExp] = useState({
    organization: "",
    position: "",
    type: "WORK",
    description: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
  });

  const addExperience = async () => {
    if (!newExp.organization || !newExp.position || !newExp.startDate) return;
    const res = await fetch("/api/studio/experience", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newExp),
    });
    if (res.ok) {
      setNewExp({
        organization: "",
        position: "",
        type: "WORK",
        description: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
      });
      await refreshData();
      showToast("Experience added.");
    }
  };

  const deleteExperience = async (id: string) => {
    if (!confirm("Delete this experience entry?")) return;
    await fetch(`/api/studio/experience?id=${id}`, { method: "DELETE" });
    await refreshData();
    showToast("Experience deleted.");
  };

  const [newEdu, setNewEdu] = useState({
    institution: "",
    degree: "",
    field: "",
    description: "",
    startDate: "",
    endDate: "",
    logo: "",
  });

  const [editingEduId, setEditingEduId] = useState<string | null>(null);
  const [editingEduForm, setEditingEduForm] = useState({
    institution: "",
    degree: "",
    field: "",
    description: "",
    startDate: "",
    endDate: "",
    logo: "",
    sortOrder: 0,
    isPublished: true,
  });

  const addEducation = async () => {
    if (!newEdu.institution || !newEdu.degree || !newEdu.startDate) return;
    const res = await fetch("/api/studio/education", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEdu),
    });
    if (res.ok) {
      setNewEdu({
        institution: "",
        degree: "",
        field: "",
        description: "",
        startDate: "",
        endDate: "",
        logo: "",
      });
      await refreshData();
      showToast("Education added.");
    }
  };

  const updateEducation = async (id: string) => {
    const res = await fetch("/api/studio/education", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...editingEduForm }),
    });
    if (res.ok) {
      setEditingEduId(null);
      await refreshData();
      showToast("Education updated.");
    }
  };

  const deleteEducation = async (id: string) => {
    if (!confirm("Delete this education entry?")) return;
    await fetch(`/api/studio/education?id=${id}`, { method: "DELETE" });
    await refreshData();
    showToast("Education deleted.");
  };

  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);
  const [newSocial, setNewSocial] = useState({
    platform: "",
    label: "",
    url: "",
    icon: "Globe",
  });

  const saveSocial = async () => {
    if (!newSocial.platform.trim() || !newSocial.url.trim()) return;
    const isEditing = Boolean(editingSocialId);
    const res = await fetch("/api/studio/socials", {
      method: isEditing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        isEditing
          ? { id: editingSocialId, ...newSocial, isPublished: true }
          : newSocial
      ),
    });
    if (res.ok) {
      setEditingSocialId(null);
      setNewSocial({ platform: "", label: "", url: "", icon: "Globe" });
      await refreshData();
      showToast(isEditing ? "Social link updated." : "Social link added.");
    }
  };

  const deleteSocial = async (id: string) => {
    if (!confirm("Delete this social link?")) return;
    await fetch(`/api/studio/socials?id=${id}`, { method: "DELETE" });
    if (editingSocialId === id) {
      setEditingSocialId(null);
      setNewSocial({ platform: "", label: "", url: "", icon: "Globe" });
    }
    await refreshData();
  };

  const [newGallery, setNewGallery] = useState<{
    url: string | null;
    title: string;
    description: string;
    category: string;
    isCover: boolean;
  }>({ url: null, title: "", description: "", category: "archive", isCover: false });
  const [waifuUploadPlacement, setWaifuUploadPlacement] =
    useState<WaifuPlacement>("auto");

  // Feedback moderation state (Saran & Kritik + Upvote)
  const [feedbackList, setFeedbackList] = useState<
    Array<{
      id: string;
      authorName: string;
      category: string;
      title: string;
      message: string;
      upvotes: number;
      status: string;
      ownerReply: string | null;
      createdAt: string;
    }>
  >([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const loadStudioFeedback = async () => {
    setFeedbackLoading(true);
    try {
      const res = await fetch("/api/studio/feedback", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data.items) ? data.items : [];
        setFeedbackList(list);
        const nextDrafts: Record<string, string> = {};
        list.forEach((it: { id: string; ownerReply: string | null }) => {
          nextDrafts[it.id] = it.ownerReply || "";
        });
        setReplyDrafts(nextDrafts);
      }
    } finally {
      setFeedbackLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab !== "feedback") return;
    const raf = window.requestAnimationFrame(() => {
      void loadStudioFeedback();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeTab]);

  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [editingGalleryForm, setEditingGalleryForm] = useState<{
    title: string;
    description: string;
    category: string;
  }>({ title: "", description: "", category: "archive" });

  const addGalleryImage = async (forcedCategory?: string) => {
    if (!newGallery.url) return;
    const payload = {
      ...newGallery,
      category: forcedCategory || newGallery.category || "photography",
    };
    const res = await fetch("/api/studio/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setNewGallery({
        url: null,
        title: "",
        description: "",
        category: forcedCategory || "photography",
        isCover: false,
      });
      await refreshData();
      showToast("Photo added.");
    }
  };

  const updateGalleryImage = async (id: string, patch: Record<string, unknown>) => {
    const res = await fetch("/api/studio/gallery", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      await refreshData();
      showToast("Gallery updated.");
    }
  };

  const moveGalleryImage = async (idx: number, dir: -1 | 1) => {
    const list = [...draft.galleryImages];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= list.length) return;
    [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];
    const reorder = list.map((img, i) => ({ id: img.id, sortOrder: i }));
    await fetch("/api/studio/gallery", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reorder }),
    });
    await refreshData();
  };

  const deleteGalleryImage = async (id: string) => {
    if (!confirm("Delete this photo from the archive?")) return;
    await fetch(`/api/studio/gallery?id=${id}`, { method: "DELETE" });
    await refreshData();
    showToast("Photo deleted.");
  };

  const unreadCount = messages.filter((m) => m.status === "UNREAD").length;
  const activeItem = SIDEBAR_ITEMS.find((i) => i.id === activeTab) || SIDEBAR_ITEMS[0];
  const filteredGroups = SIDEBAR_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((item) => {
      const q = menuQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
      );
    }),
  })).filter((g) => g.items.length > 0);

  // Ctrl+S / Cmd+S shortcut to save draft
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!saving && dirty) {
          handleSaveOrPublish("save");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const activeGroup =
    SIDEBAR_GROUPS.find((g) => g.items.some((i) => i.id === activeTab))?.group ||
    "Dashboard";

  const selectTab = (id: TabId) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="studio-workspace relative z-10 min-h-screen flex bg-canvas text-ink">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Clean Linear/Vercel Sidebar (Fixed Left on Desktop, Slide-Over Drawer on Mobile) */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[264px] border-r border-ink/12 bg-paper flex flex-col justify-between transition-transform duration-200 ease-out lg:static lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen shrink-0",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col min-h-0 flex-1 p-3.5">
          {/* Brand Header */}
          <div className="flex items-center justify-between gap-2 px-2 pb-3 mb-3 border-b border-ink/10">
            <button
              type="button"
              onClick={() => selectTab("overview")}
              className="flex items-center gap-2.5 min-w-0 text-left"
            >
              <span className="w-7 h-7 rounded-[6px] bg-[#2c67ed] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                S
              </span>
              <div className="min-w-0">
                <span className="font-display text-sm font-bold tracking-tight block leading-tight text-ink">
                  Studio CMS
                </span>
                <span className="font-mono text-[10px] text-muted truncate block">
                  {adminEmail}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden w-8 h-8 rounded-[6px] inline-flex items-center justify-center text-muted hover:text-ink hover:bg-canvas"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Menu Search */}
          <div className="relative mb-3">
            <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={menuQuery}
              onChange={(e) => setMenuQuery(e.target.value)}
              placeholder="Cari menu..."
              className="w-full h-8 pl-8 pr-2.5 rounded-[6px] border border-ink/12 bg-canvas/80 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>

          {/* Grouped Navigation */}
          <nav
            data-lenis-prevent
            className="flex-1 overflow-y-auto overscroll-y-contain space-y-5 pr-0.5 pb-4"
          >
            {filteredGroups.map((group) => (
              <div key={group.group} className="space-y-0.5">
                <span className="block px-2.5 pb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted/75">
                  {group.group}
                </span>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[6px] text-[13px] transition-colors text-left",
                        active
                          ? "bg-[#2c67ed] text-white font-medium"
                          : "text-muted hover:text-ink hover:bg-canvas/70"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate flex-1">{item.label}</span>
                      {item.id === "messages" && unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-ink text-canvas font-mono text-[10px] leading-none">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-ink/10 grid grid-cols-2 gap-2 shrink-0">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="h-8 px-2.5 rounded-[6px] border border-ink/15 bg-canvas/70 hover:border-ink/35 text-[11px] font-mono flex items-center justify-center gap-1.5 text-ink transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Live Site</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="h-8 px-2.5 rounded-[6px] border border-ink/15 hover:border-red-500/40 hover:bg-red-500/10 text-[11px] font-mono flex items-center justify-center gap-1.5 text-muted hover:text-red-500 transition-colors"
          >
            <LogOut className="w-3 h-3" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Minimal Sticky Top Bar */}
        <header className="sticky top-0 z-30 h-14 border-b border-ink/12 bg-canvas/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-8 h-8 rounded-[6px] border border-ink/15 bg-paper inline-flex items-center justify-center text-ink shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
              <span className="hidden sm:inline text-muted truncate">
                {activeGroup}
              </span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-muted/60 shrink-0" />
              <h1 className="font-semibold text-ink truncate">
                {activeItem.label}
              </h1>
            </div>

            {dirty ? (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 font-mono text-[10px] shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Unsaved</span>
              </span>
            ) : (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-paper border border-ink/10 font-mono text-[10px] text-muted shrink-0">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                <span>Synced</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="h-8 px-3 rounded-[6px] border border-ink/15 bg-paper hover:border-ink/35 text-xs font-medium inline-flex items-center gap-1.5 text-ink transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-muted" />
              <span className="hidden sm:inline">Preview</span>
            </button>

            {dirty && (
              <>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveOrPublish("discard")}
                  className="h-8 px-2.5 rounded-[6px] border border-ink/15 hover:border-ink/35 text-xs font-medium inline-flex items-center gap-1.5 text-muted hover:text-ink disabled:opacity-40 transition-colors"
                  title="Batalkan perubahan draft"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Discard</span>
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveOrPublish("save")}
                  className="h-8 px-3 rounded-[6px] border border-ink/20 bg-paper hover:border-ink/45 text-xs font-medium inline-flex items-center gap-1.5 text-ink disabled:opacity-40 transition-colors"
                  title="Simpan sebagai draft (Ctrl+S)"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Save Draft</span>
                </button>
              </>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveOrPublish("publish")}
              className="h-8 px-3.5 rounded-[6px] bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 transition-all"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{saving ? "Publishing..." : "Publish Live"}</span>
            </button>
          </div>
        </header>

        {/* Clean Toast Notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 rounded-[8px] border border-ink/20 bg-ink text-canvas px-4 py-2.5 text-xs font-medium shadow-xl">
            {toast}
          </div>
        )}

        {/* Tab Workspace Body */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-5xl w-full mx-auto space-y-6">
          {/* Contextual Description Bar */}
          {activeTab !== "overview" && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-ink/10">
              <p className="text-sm text-muted leading-relaxed">
                {activeItem.description}
              </p>
              {activeItem.saveMode === "draft" ? (
                <span className="inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 px-2.5 py-1 rounded-[6px] bg-amber-500/10 border border-amber-500/25 font-mono text-[10px] text-amber-600 dark:text-amber-300">
                  <Save className="w-3 h-3" />
                  <span>Perlu Publish Live</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 px-2.5 py-1 rounded-[6px] bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] text-emerald-600 dark:text-emerald-300">
                  <Zap className="w-3 h-3" />
                  <span>Tersimpan otomatis</span>
                </span>
              )}
            </div>
          )}

          {activeTab === "overview" && (
            <div className="space-y-8">
              {/* Top 4 KPI Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="rounded-[8px] border border-ink/12 bg-paper p-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted block">
                    Total Views
                  </span>
                  <p className="font-display text-2xl sm:text-3xl text-ink tabular-nums mt-1.5">
                    {siteStats.views.toLocaleString("id-ID")}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => selectTab("feedback")}
                  className="rounded-[8px] border border-ink/12 hover:border-ink/35 bg-paper p-4 text-left transition-colors"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted block">
                    Upvotes
                  </span>
                  <p className="font-display text-2xl sm:text-3xl text-accent tabular-nums mt-1.5">
                    {siteStats.upvotes.toLocaleString("id-ID")}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectTab("projects")}
                  className="rounded-[8px] border border-ink/12 hover:border-ink/35 bg-paper p-4 text-left transition-colors"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted block">
                    Projects &amp; Films
                  </span>
                  <p className="font-display text-2xl sm:text-3xl text-ink tabular-nums mt-1.5">
                    {draft.projects.length}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectTab("gallery")}
                  className="rounded-[8px] border border-ink/12 hover:border-ink/35 bg-paper p-4 text-left transition-colors"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted block">
                    Gallery Photos
                  </span>
                  <p className="font-display text-2xl sm:text-3xl text-ink tabular-nums mt-1.5">
                    {draft.galleryImages.length}
                  </p>
                </button>
              </div>

              {/* Exact Homepage Section Map */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg text-ink">
                      Peta Section Homepage
                    </h2>
                    <p className="text-xs text-muted mt-0.5">
                      Urutan section dari atas ke bawah di website kamu — klik untuk langsung edit.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab("sections")}
                    className="font-mono text-[11px] text-accent hover:underline shrink-0"
                  >
                    Semua Teks →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    {
                      num: "01",
                      title: "Hero Parallax & Portal",
                      desc: "Langit malam, gunung, foto portrait, teks Hero & kata zoom PORTOFOLIO.",
                      actions: [
                        { label: "Hero & Portal", tab: "hero" as TabId },
                        { label: "Motion", tab: "animation" as TabId },
                      ],
                    },
                    {
                      num: "02",
                      title: "About Me & Discord",
                      desc: "3 kolom intro, foto portrait, bio, filosofi & kartu Discord live.",
                      actions: [
                        { label: "About", tab: "about" as TabId },
                        { label: "Discord ID", tab: "sections" as TabId },
                      ],
                    },
                    {
                      num: "03",
                      title: "Timelines & 3D Folders",
                      desc: "Spotlight Education & Experience + 3 Folder Kaca 3D interaktif.",
                      actions: [
                        { label: "Education", tab: "education" as TabId },
                        { label: "Experience", tab: "experience" as TabId },
                      ],
                    },
                    {
                      num: "04",
                      title: "Portofolio Showcase",
                      desc: "Carousel kartu putih Light Zone: Projects, Photography & Short Films.",
                      actions: [
                        { label: "Projects", tab: "projects" as TabId },
                        { label: "Photos", tab: "photography" as TabId },
                        { label: "Films", tab: "films" as TabId },
                      ],
                    },
                    {
                      num: "05",
                      title: "3D Memory Archive",
                      desc: "Terowongan foto 3D fly-through & mosaik bingkai putih + Lightbox.",
                      actions: [
                        { label: "Memory Archive", tab: "gallery" as TabId },
                      ],
                    },
                    {
                      num: "06",
                      title: "Tech Stack, GitHub & Steam",
                      desc: "Bahasa pemrograman live GitHub API, heatmap, repo & Steam library.",
                      actions: [
                        { label: "GitHub", tab: "github" as TabId },
                        { label: "Steam", tab: "steam" as TabId },
                      ],
                    },
                    {
                      num: "07",
                      title: "Personal Zone (Songs & Waifu)",
                      desc: "Pemutar Favorite Songs ala Spotify/Apple Music, Waifu parallax & Tour Guide.",
                      actions: [
                        { label: "Songs", tab: "music" as TabId },
                        { label: "Waifu", tab: "waifu" as TabId },
                        { label: "Tour Guide", tab: "tourGuide" as TabId },
                      ],
                    },
                    {
                      num: "08",
                      title: "Hubungi Saya & Upvote",
                      desc: "Bento kontak putih, Find Me sosmed, upvote & kotak saran privat.",
                      actions: [
                        { label: "Saran & Kritik", tab: "feedback" as TabId },
                        { label: "Social Links", tab: "socials" as TabId },
                      ],
                    },
                    {
                      num: "09",
                      title: "Branding & SEO",
                      desc: "Nama pemilik, email, teks halaman, judul tab & favicon browser.",
                      actions: [
                        { label: "Branding", tab: "general" as TabId },
                        { label: "SEO", tab: "seo" as TabId },
                      ],
                    },
                  ].map((card) => (
                    <div
                      key={card.num}
                      className="rounded-[8px] border border-ink/12 bg-paper p-4 flex flex-col justify-between gap-3.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold text-sm text-ink">
                            {card.title}
                          </h3>
                          <span className="font-mono text-[10px] text-muted">
                            {card.num}
                          </span>
                        </div>
                        <p className="text-xs text-muted mt-1 leading-relaxed">
                          {card.desc}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-ink/10">
                        {card.actions.map((act) => (
                          <button
                            key={act.label}
                            type="button"
                            onClick={() => selectTab(act.tab)}
                            className="px-2.5 py-1 rounded-[5px] border border-ink/15 bg-canvas/80 text-[11px] font-medium text-ink hover:bg-ink hover:text-canvas transition-colors"
                          >
                            {act.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "general" && (
            <div className="sketch-box bg-paper p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Website Title"
                  value={draft.siteSettings.websiteTitle}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      siteSettings: { ...draft.siteSettings, websiteTitle: v },
                    });
                  }}
                />
                <Field
                  label="Logo Text"
                  value={draft.siteSettings.logoText}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      siteSettings: { ...draft.siteSettings, logoText: v },
                    });
                  }}
                />
                <Field
                  label="Owner Name"
                  value={draft.siteSettings.ownerName}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      siteSettings: { ...draft.siteSettings, ownerName: v },
                    });
                  }}
                />
                <Field
                  label="Main Role"
                  value={draft.siteSettings.mainRole}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      siteSettings: { ...draft.siteSettings, mainRole: v },
                    });
                  }}
                />
                <Field
                  label="Contact Email"
                  value={draft.siteSettings.email}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      siteSettings: { ...draft.siteSettings, email: v },
                    });
                  }}
                />
                <Field
                  label="Availability Text"
                  value={draft.siteSettings.availabilityText}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      siteSettings: { ...draft.siteSettings, availabilityText: v },
                    });
                  }}
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <Toggle
                  label="Available for work"
                  checked={draft.siteSettings.isAvailable}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      siteSettings: { ...draft.siteSettings, isAvailable: v },
                    });
                  }}
                />
                <Toggle
                  label="Show Visual Archive Carousel"
                  checked={draft.siteSettings.showPlayground}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      siteSettings: { ...draft.siteSettings, showPlayground: v },
                    });
                  }}
                />
              </div>
            </div>
          )}

          {activeTab === "sections" && (
            <SectionCopyEditor
              value={draft.siteSettings.sectionCopyConfig}
              onChange={(nextCopy) => {
                setDirty(true);
                setDraft({
                  ...draft,
                  siteSettings: {
                    ...draft.siteSettings,
                    sectionCopyConfig: nextCopy,
                    sectionCopy: JSON.stringify(nextCopy),
                  },
                });
              }}
              core={{
                siteSettings: draft.siteSettings,
                heroContent: draft.heroContent,
                aboutContent: draft.aboutContent,
                strokeTextContent: draft.animationSettings.strokeTextContent,
                onUpdateSite: (patch) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    siteSettings: { ...draft.siteSettings, ...patch },
                  });
                },
                onUpdateHero: (patch) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    heroContent: { ...draft.heroContent, ...patch },
                  });
                },
                onUpdateAbout: (patch) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    aboutContent: { ...draft.aboutContent, ...patch },
                  });
                },
                onUpdateStrokeContent: (val) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    animationSettings: {
                      ...draft.animationSettings,
                      strokeTextContent: val,
                    },
                  });
                },
              }}
            />
          )}

          {activeTab === "intro" && (() => {
            const copyCfg = draft.siteSettings.sectionCopyConfig;
            const welcome = copyCfg.welcome;
            const patchWelcome = (patch: Partial<typeof welcome>) => {
              const nextCopy = {
                ...copyCfg,
                welcome: { ...welcome, ...patch },
              };
              setDirty(true);
              setDraft({
                ...draft,
                siteSettings: {
                  ...draft.siteSettings,
                  sectionCopyConfig: nextCopy,
                  sectionCopy: JSON.stringify(nextCopy),
                },
              });
            };

            return (
              <div className="space-y-6">
                <div className="sketch-box bg-paper p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-lg">
                        Welcome Intro Settings
                      </h3>
                      <p className="text-xs text-muted">
                        Secara default, warna intro mengikuti tema Dark/Light Mode homepage. Klik <strong>Save Draft / Publish</strong> untuk menyimpan.
                      </p>
                    </div>
                    <a
                      href="/?intro=1"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl border border-ink/25 bg-canvas hover:border-accent text-xs font-mono uppercase tracking-wider inline-flex items-center gap-1.5"
                    >
                      <span>Preview Intro</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-ink/10">
                    <Toggle
                      label="Aktifkan Welcome Intro"
                      checked={welcome.enabled !== false}
                      onChange={(v) => patchWelcome({ enabled: v })}
                    />
                    <Toggle
                      label="Tampilkan Tombol Skip"
                      checked={welcome.showSkip !== false}
                      onChange={(v) => patchWelcome({ showSkip: v })}
                    />
                  </div>

                  {/* Theme Mode */}
                  <div className="space-y-2">
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                      Mode Warna Intro
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        {
                          value: "match" as const,
                          label: "Ikuti Dark / Light Mode Homepage (Recommended)",
                        },
                        {
                          value: "inverted" as const,
                          label: "Kontras Terbalik (Inverted)",
                        },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => patchWelcome({ themeMode: opt.value })}
                          className={`px-3 py-2 rounded-xl border text-xs font-mono transition-colors ${
                            (welcome.themeMode || "match") === opt.value
                              ? "bg-ink text-canvas border-accent"
                              : "bg-canvas text-muted border-ink/20 hover:text-ink"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Duration */}
                  <div className="space-y-2">
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                      Durasi Intro ({((welcome.durationMs || 1350) / 1000).toFixed(2)}s)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: "Cepat (0.9s)", ms: 900 },
                        { label: "Normal (1.35s)", ms: 1350 },
                        { label: "Sinematik (2.0s)", ms: 2000 },
                      ].map((opt) => (
                        <button
                          key={opt.ms}
                          type="button"
                          onClick={() => patchWelcome({ durationMs: opt.ms })}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-mono transition-colors ${
                            (welcome.durationMs || 1350) === opt.ms
                              ? "bg-ink text-canvas border-accent"
                              : "bg-canvas text-muted border-ink/20 hover:text-ink"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* All Welcome Text Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-ink/10">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-muted mb-1">
                        Main Headline
                      </label>
                      <input
                        value={welcome.headline}
                        onChange={(e) =>
                          patchWelcome({ headline: e.target.value })
                        }
                        placeholder="WELCOME"
                        className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-muted mb-1">
                        Top Eyebrow / Edition Label
                      </label>
                      <input
                        value={welcome.eyebrow}
                        onChange={(e) =>
                          patchWelcome({ eyebrow: e.target.value })
                        }
                        placeholder="FOLIO // EDITION 2026"
                        className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-muted mb-1">
                        Handwritten Annotation
                      </label>
                      <input
                        value={welcome.annotation}
                        onChange={(e) =>
                          patchWelcome({ annotation: e.target.value })
                        }
                        placeholder="hand-drawn playground × spatial 3d"
                        className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-muted mb-1">
                        Skip Button Label
                      </label>
                      <input
                        value={welcome.skipLabel}
                        onChange={(e) =>
                          patchWelcome({ skipLabel: e.target.value })
                        }
                        placeholder="Skip ↗"
                        className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-muted mb-1">
                        Short Greeting
                      </label>
                      <input
                        value={welcome.greeting}
                        onChange={(e) =>
                          patchWelcome({ greeting: e.target.value })
                        }
                        placeholder="Welcome to my digital space."
                        className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {activeTab === "hero" && (() => {
            const hc = draft.siteSettings.sectionCopyConfig.hero;
            const patchHeroCopy = (patch: Partial<typeof hc>) => {
              const nextCopy = {
                ...draft.siteSettings.sectionCopyConfig,
                hero: { ...hc, ...patch },
              };
              setDirty(true);
              setDraft({
                ...draft,
                siteSettings: {
                  ...draft.siteSettings,
                  sectionCopyConfig: nextCopy,
                  sectionCopy: JSON.stringify(nextCopy),
                },
              });
            };
            const photoScale = Number(hc.heroPhotoScale) || 100;
            const photoOffsetY = Number(hc.heroPhotoOffsetY) || 0;

            return (
              <div className="space-y-6">
                {/* Hero Parallax Heading & Portal Zoom Controls */}
                <div className="rounded-[8px] border border-ink/12 bg-paper p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-base">
                        Hero Parallax &amp; Portal Zoom
                      </h3>
                      <p className="text-xs text-muted mt-0.5">
                        Atur teks raksasa di belakang foto Hero, kata portal transisi Dark ke Light Zone, serta posisi foto portrait.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        patchHeroCopy({
                          heroOutlineText: "WELCOME TO MY PORTOFOLIO",
                          portalWord: "PORTOFOLIO",
                          heroPhotoScale: 100,
                          heroPhotoOffsetY: 0,
                        })
                      }
                      className="h-8 px-3 rounded-[6px] border border-ink/15 bg-canvas hover:border-ink/40 font-mono text-[11px] text-muted hover:text-ink transition-colors"
                    >
                      Reset Default
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Judul Raksasa Hero Parallax"
                      value={hc.heroOutlineText ?? "WELCOME TO MY PORTOFOLIO"}
                      onChange={(v) => patchHeroCopy({ heroOutlineText: v })}
                    />
                    <Field
                      label="Kata Portal Zoom (Dark -> Light)"
                      value={hc.portalWord ?? "PORTOFOLIO"}
                      onChange={(v) => patchHeroCopy({ portalWord: v })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-ink/10">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-muted uppercase tracking-wider">
                          Ukuran Foto Hero
                        </span>
                        <span className="text-ink font-semibold tabular-nums">
                          {photoScale}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={60}
                        max={220}
                        step={2}
                        value={photoScale}
                        onChange={(e) =>
                          patchHeroCopy({ heroPhotoScale: Number(e.target.value) })
                        }
                        className="w-full accent-[#2c67ed] cursor-pointer"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-muted uppercase tracking-wider">
                          Posisi Naik/Turun Foto
                        </span>
                        <span className="text-ink font-semibold tabular-nums">
                          {photoOffsetY > 0 ? `+${photoOffsetY}px` : `${photoOffsetY}px`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-120}
                        max={120}
                        step={4}
                        value={photoOffsetY}
                        onChange={(e) =>
                          patchHeroCopy({ heroPhotoOffsetY: Number(e.target.value) })
                        }
                        className="w-full accent-[#2c67ed] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Optional Fallback Cutout Portrait */}
                <div className="sketch-box bg-paper p-6 space-y-2">
                  <ImageUploader
                    label="Foto Cutout Hero (Opsional / Fallback)"
                    value={draft.heroContent.profileImage || ""}
                    onChange={(url) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        heroContent: {
                          ...draft.heroContent,
                          profileImage: url || null,
                        },
                      });
                    }}
                  />
                  <p className="text-xs text-muted">
                    Hero otomatis memakai foto portrait dari tab <strong>About &amp; Discord</strong>. Upload di sini hanya jika ingin foto fallback terpisah.
                  </p>
                </div>
              </div>
            );
          })()}

          {activeTab === "lanyard" && (
            <div className="sketch-box bg-paper p-6 space-y-6">
              <div className="flex flex-wrap gap-6">
                <Toggle
                  label="Enable React Bits Lanyard"
                  checked={draft.lanyardSettings.enabled}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      lanyardSettings: { ...draft.lanyardSettings, enabled: v },
                    });
                  }}
                />
                <Toggle
                  label="Interactive (Drag / Throw / Flip)"
                  checked={draft.lanyardSettings.interactive}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      lanyardSettings: { ...draft.lanyardSettings, interactive: v },
                    });
                  }}
                />
                <Toggle
                  label="Drop-In Intro"
                  checked={draft.lanyardSettings.intro}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      lanyardSettings: { ...draft.lanyardSettings, intro: v },
                    });
                  }}
                />
              </div>

              {/* Official React Bits Image Overrides */}
              <div className="p-4 rounded-xl border border-ink/20 bg-canvas space-y-4">
                <p className="font-mono text-xs uppercase tracking-wider text-muted">
                  Custom Card & Strap Textures (Optional — auto-generates hand-drawn card if Front Image is empty)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ImageUploader
                    label="ID Card Front Image (frontImage)"
                    value={draft.lanyardSettings.frontImage}
                    onChange={(url) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, frontImage: url },
                      });
                    }}
                  />
                  <ImageUploader
                    label="ID Card Back Image (backImage)"
                    value={draft.lanyardSettings.backImage}
                    onChange={(url) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, backImage: url },
                      });
                    }}
                  />
                </div>
                <ImageUploader
                  label="Lanyard Strap Band Image (strapImage)"
                  value={draft.lanyardSettings.strapImage}
                  onChange={(url) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      lanyardSettings: { ...draft.lanyardSettings, strapImage: url },
                    });
                  }}
                />
              </div>

              {/* Auto-generated Card Branding */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Card Owner Name"
                  value={draft.lanyardSettings.cardName}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      lanyardSettings: { ...draft.lanyardSettings, cardName: v },
                    });
                  }}
                />
                <Field
                  label="Card Role"
                  value={draft.lanyardSettings.cardRole}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      lanyardSettings: { ...draft.lanyardSettings, cardRole: v },
                    });
                  }}
                />
                <ImageUploader
                  label="Profile Photo (for auto card)"
                  value={draft.lanyardSettings.profilePhoto}
                  onChange={(url) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      lanyardSettings: { ...draft.lanyardSettings, profilePhoto: url },
                    });
                  }}
                />
                <ImageUploader
                  label="Personal Logo (for auto card)"
                  value={draft.lanyardSettings.personalLogo}
                  onChange={(url) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      lanyardSettings: { ...draft.lanyardSettings, personalLogo: url },
                    });
                  }}
                />
              </div>

              {/* React Bits Appearance Props */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider mb-1.5">
                    Position (anchor)
                  </label>
                  <select
                    value={draft.lanyardSettings.anchor}
                    onChange={(e) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, anchor: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-ink/25 bg-canvas text-sm"
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider mb-1.5">
                    Orientation
                  </label>
                  <select
                    value={draft.lanyardSettings.orientation}
                    onChange={(e) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, orientation: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-ink/25 bg-canvas text-sm"
                  >
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider mb-1.5">
                    Card Finish
                  </label>
                  <select
                    value={draft.lanyardSettings.finish}
                    onChange={(e) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, finish: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-ink/25 bg-canvas text-sm"
                  >
                    <option value="glossy">Glossy</option>
                    <option value="matte">Matte</option>
                    <option value="holographic">Holographic</option>
                    <option value="metallic">Metallic</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider mb-1.5">
                    Metal Hardware
                  </label>
                  <select
                    value={draft.lanyardSettings.metal}
                    onChange={(e) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, metal: e.target.value },
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-ink/25 bg-canvas text-sm"
                  >
                    <option value="silver">Silver</option>
                    <option value="gold">Gold</option>
                    <option value="graphite">Graphite</option>
                  </select>
                </div>

                <Field
                  label="Strap Color"
                  value={draft.lanyardSettings.strapColor}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      lanyardSettings: { ...draft.lanyardSettings, strapColor: v },
                    });
                  }}
                />
                <Field
                  label="Card Color"
                  value={draft.lanyardSettings.cardColor}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      lanyardSettings: { ...draft.lanyardSettings, cardColor: v },
                    });
                  }}
                />
              </div>

              {/* React Bits Scale & Physics Props */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider mb-1">
                    Scale (size: {draft.lanyardSettings.size.toFixed(2)})
                  </label>
                  <input
                    type="range"
                    min={0.6}
                    max={1.5}
                    step={0.05}
                    value={draft.lanyardSettings.size}
                    onChange={(e) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, size: Number(e.target.value) },
                      });
                    }}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider mb-1">
                    Gravity ({draft.lanyardSettings.gravity.toFixed(2)})
                  </label>
                  <input
                    type="range"
                    min={0.3}
                    max={2.0}
                    step={0.05}
                    value={draft.lanyardSettings.gravity}
                    onChange={(e) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, gravity: Number(e.target.value) },
                      });
                    }}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider mb-1">
                    Damping ({draft.lanyardSettings.damping.toFixed(2)})
                  </label>
                  <input
                    type="range"
                    min={0.2}
                    max={2.0}
                    step={0.05}
                    value={draft.lanyardSettings.damping}
                    onChange={(e) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, damping: Number(e.target.value) },
                      });
                    }}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider mb-1">
                    Elasticity ({draft.lanyardSettings.elasticity.toFixed(2)})
                  </label>
                  <input
                    type="range"
                    min={0.2}
                    max={2.0}
                    step={0.05}
                    value={draft.lanyardSettings.elasticity}
                    onChange={(e) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, elasticity: Number(e.target.value) },
                      });
                    }}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider mb-1">
                    Breeze ({draft.lanyardSettings.breeze.toFixed(2)})
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={2.0}
                    step={0.05}
                    value={draft.lanyardSettings.breeze}
                    onChange={(e) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, breeze: Number(e.target.value) },
                      });
                    }}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider mb-1">
                    Strap Length ({draft.lanyardSettings.strapLength.toFixed(2)})
                  </label>
                  <input
                    type="range"
                    min={0.6}
                    max={1.5}
                    step={0.05}
                    value={draft.lanyardSettings.strapLength}
                    onChange={(e) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        lanyardSettings: { ...draft.lanyardSettings, strapLength: Number(e.target.value) },
                      });
                    }}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "about" && (
            <div className="sketch-box bg-paper p-6 space-y-5">
              <Field
                label="Intro Title"
                value={draft.aboutContent.introTitle}
                onChange={(v) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    aboutContent: { ...draft.aboutContent, introTitle: v },
                  });
                }}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Decorative Handwritten Annotation"
                  value={draft.aboutContent.annotation || ""}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      aboutContent: { ...draft.aboutContent, annotation: v },
                    });
                  }}
                />
                <Field
                  label="Profile Metadata Label"
                  value={draft.aboutContent.metadataLabel || ""}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      aboutContent: { ...draft.aboutContent, metadataLabel: v },
                    });
                  }}
                />
              </div>
              <TextArea
                label="Biography"
                value={draft.aboutContent.biography}
                onChange={(v) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    aboutContent: { ...draft.aboutContent, biography: v },
                  });
                }}
              />
              <TextArea
                label="Working Philosophy"
                value={draft.aboutContent.workingPhilosophy}
                onChange={(v) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    aboutContent: { ...draft.aboutContent, workingPhilosophy: v },
                  });
                }}
              />
              <TextArea
                label="Current Focus"
                value={draft.aboutContent.currentFocus}
                onChange={(v) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    aboutContent: { ...draft.aboutContent, currentFocus: v },
                  });
                }}
              />
              <ImageUploader
                label="Profile Image"
                value={draft.aboutContent.profileImage}
                onChange={(url) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    aboutContent: { ...draft.aboutContent, profileImage: url },
                  });
                }}
              />
              <Field
                label="Development Interests (comma separated)"
                value={draft.aboutContent.interestsList.join(", ")}
                onChange={(v) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    aboutContent: {
                      ...draft.aboutContent,
                      interestsList: v
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  });
                }}
              />

              {/* Optional Profile Facts / Statistics */}
              <div className="pt-2 space-y-3 border-t border-ink/15">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider">
                    Profile Facts / Metadata Items
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        aboutContent: {
                          ...draft.aboutContent,
                          statisticsList: [
                            ...draft.aboutContent.statisticsList,
                            { label: "Location", value: "Remote", annotation: "open" },
                          ],
                        },
                      });
                    }}
                    className="px-3 py-1 rounded-lg border border-ink/30 text-xs font-mono hover:bg-lavender inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {draft.aboutContent.statisticsList.map((stat, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center"
                    >
                      <input
                        placeholder="Value (e.g. 3D + Web)"
                        value={stat.value}
                        onChange={(e) => {
                          setDirty(true);
                          const next = [...draft.aboutContent.statisticsList];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setDraft({
                            ...draft,
                            aboutContent: {
                              ...draft.aboutContent,
                              statisticsList: next,
                            },
                          });
                        }}
                        className="px-3 py-2 rounded-lg border border-ink/25 bg-canvas text-xs"
                      />
                      <input
                        placeholder="Label (e.g. Focus)"
                        value={stat.label}
                        onChange={(e) => {
                          setDirty(true);
                          const next = [...draft.aboutContent.statisticsList];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setDraft({
                            ...draft,
                            aboutContent: {
                              ...draft.aboutContent,
                              statisticsList: next,
                            },
                          });
                        }}
                        className="px-3 py-2 rounded-lg border border-ink/25 bg-canvas text-xs"
                      />
                      <input
                        placeholder="Annotation (optional)"
                        value={stat.annotation || ""}
                        onChange={(e) => {
                          setDirty(true);
                          const next = [...draft.aboutContent.statisticsList];
                          next[idx] = {
                            ...next[idx],
                            annotation: e.target.value,
                          };
                          setDraft({
                            ...draft,
                            aboutContent: {
                              ...draft.aboutContent,
                              statisticsList: next,
                            },
                          });
                        }}
                        className="px-3 py-2 rounded-lg border border-ink/25 bg-canvas text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setDirty(true);
                          setDraft({
                            ...draft,
                            aboutContent: {
                              ...draft.aboutContent,
                              statisticsList:
                                draft.aboutContent.statisticsList.filter(
                                  (_, i) => i !== idx
                                ),
                            },
                          });
                        }}
                        className="p-2 text-red-600 justify-self-start hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "languages" && (
            <div className="space-y-6">
              {/* Section Heading & Subtitle */}
              <div className="sketch-box bg-paper p-6 space-y-4">
                <h2 className="font-display font-bold text-lg">
                  Programming Languages Section Header
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Section Title"
                    value={draft.languagesContent.sectionTitle}
                    onChange={(v) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        languagesContent: {
                          ...draft.languagesContent,
                          sectionTitle: v,
                        },
                      });
                    }}
                  />
                  <Field
                    label="Decorative Annotation"
                    value={draft.languagesContent.annotation}
                    onChange={(v) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        languagesContent: {
                          ...draft.languagesContent,
                          annotation: v,
                        },
                      });
                    }}
                  />
                </div>
                <Field
                  label="Subtitle"
                  value={draft.languagesContent.subtitle}
                  onChange={(v) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      languagesContent: {
                        ...draft.languagesContent,
                        subtitle: v,
                      },
                    });
                  }}
                />
              </div>

              {/* Add Programming Language */}
              <div className="sketch-box bg-paper p-6 space-y-4">
                <h2 className="font-display font-bold text-lg">
                  Add Programming Language
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Language name (e.g. TypeScript)"
                    value={newLang.name}
                    onChange={(e) =>
                      setNewLang({ ...newLang, name: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <select
                    value={
                      LANGUAGE_BRAND_PRESETS.some((p) => p.key === newLang.logoKey)
                        ? newLang.logoKey
                        : ""
                    }
                    onChange={(e) =>
                      setNewLang({ ...newLang, logoKey: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  >
                    <option value="">Auto-detect Brand Logo</option>
                    {LANGUAGE_BRAND_PRESETS.map((p) => (
                      <option key={p.key} value={p.key}>
                        Logo: {p.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Or custom logoKey / URL"
                    value={newLang.logoKey}
                    onChange={(e) =>
                      setNewLang({ ...newLang, logoKey: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Optional experience level"
                    value={newLang.experienceLevel}
                    onChange={(e) =>
                      setNewLang({ ...newLang, experienceLevel: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                </div>
                <ImageUploader
                  label="Or Upload Custom Logo Image (optional)"
                  value={
                    newLang.logoKey.startsWith("/") || newLang.logoKey.startsWith("http")
                      ? newLang.logoKey
                      : null
                  }
                  onChange={(url) =>
                    setNewLang({ ...newLang, logoKey: url || "" })
                  }
                />
                <textarea
                  rows={2}
                  placeholder="Short practical description"
                  value={newLang.description}
                  onChange={(e) =>
                    setNewLang({ ...newLang, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={newLang.relatedProjectId}
                    onChange={(e) =>
                      setNewLang({ ...newLang, relatedProjectId: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  >
                    <option value="">No related project</option>
                    {draft.projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        Used in: {p.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={addLanguage}
                    className="px-4 py-2 rounded-xl bg-ink text-canvas text-xs font-mono uppercase tracking-wider inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Language</span>
                  </button>
                </div>
              </div>

              {/* Language List */}
              <div className="space-y-3">
                {draft.programmingLanguages.map((lang, idx) => {
                  const isEditing = editingLangId === lang.id;
                  return (
                    <div
                      key={lang.id}
                      className="sketch-box-sm bg-paper p-4 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          {isEditing ? (
                            <div className="space-y-2">
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                                <input
                                  value={editingLangForm.name}
                                  onChange={(e) =>
                                    setEditingLangForm({
                                      ...editingLangForm,
                                      name: e.target.value,
                                    })
                                  }
                                  placeholder="Language name"
                                  className="px-3 py-1.5 rounded-lg border border-ink/30 bg-canvas text-xs"
                                />
                                <input
                                  value={editingLangForm.logoKey}
                                  onChange={(e) =>
                                    setEditingLangForm({
                                      ...editingLangForm,
                                      logoKey: e.target.value,
                                    })
                                  }
                                  placeholder="Logo key or /uploads/..."
                                  className="px-3 py-1.5 rounded-lg border border-ink/30 bg-canvas text-xs"
                                />
                                <input
                                  value={editingLangForm.accentColor}
                                  onChange={(e) =>
                                    setEditingLangForm({
                                      ...editingLangForm,
                                      accentColor: e.target.value,
                                    })
                                  }
                                  placeholder="Accent hex (optional)"
                                  className="px-3 py-1.5 rounded-lg border border-ink/30 bg-canvas text-xs"
                                />
                                <input
                                  value={editingLangForm.experienceLevel}
                                  onChange={(e) =>
                                    setEditingLangForm({
                                      ...editingLangForm,
                                      experienceLevel: e.target.value,
                                    })
                                  }
                                  placeholder="Experience level (optional)"
                                  className="px-3 py-1.5 rounded-lg border border-ink/30 bg-canvas text-xs"
                                />
                              </div>
                              <textarea
                                rows={2}
                                value={editingLangForm.description}
                                onChange={(e) =>
                                  setEditingLangForm({
                                    ...editingLangForm,
                                    description: e.target.value,
                                  })
                                }
                                placeholder="Description"
                                className="w-full px-3 py-1.5 rounded-lg border border-ink/30 bg-canvas text-xs"
                              />
                              <select
                                value={editingLangForm.relatedProjectId}
                                onChange={(e) =>
                                  setEditingLangForm({
                                    ...editingLangForm,
                                    relatedProjectId: e.target.value,
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-ink/30 bg-canvas text-xs"
                              >
                                <option value="">No related project</option>
                                {draft.projects.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    Used in: {p.title}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            <div>
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="font-mono text-xs text-muted">
                                  {String(idx + 1).padStart(2, "0")}
                                </span>
                                <LanguageBrandLogo
                                  logoKey={lang.logoKey}
                                  name={lang.name}
                                  className="w-5 h-5"
                                />
                                <h4 className="font-display font-bold text-base">
                                  {lang.name}
                                </h4>
                                {lang.experienceLevel && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border border-ink/25">
                                    {lang.experienceLevel}
                                  </span>
                                )}
                                {!lang.isPublished && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-zinc-200 text-zinc-700">
                                    HIDDEN
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted mt-1">
                                {lang.description}
                              </p>
                              {lang.relatedProject && (
                                <p className="text-[11px] font-mono text-accent mt-1">
                                  Used in: {lang.relatedProject.title}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveLanguage(idx, -1)}
                            className="p-1.5 rounded-lg border border-ink/20 hover:bg-canvas"
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLanguage(idx, 1)}
                            className="p-1.5 rounded-lg border border-ink/20 hover:bg-canvas"
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateLanguage(lang.id, {
                                isPublished: !lang.isPublished,
                              })
                            }
                            className="px-2.5 py-1 rounded-lg border border-ink/25 text-[11px] font-mono"
                          >
                            {lang.isPublished ? "Hide" : "Show"}
                          </button>
                          {isEditing ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await updateLanguage(lang.id, editingLangForm);
                                setEditingLangId(null);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-ink text-canvas text-[11px] font-mono"
                            >
                              Save
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingLangId(lang.id);
                                setEditingLangForm({
                                  name: lang.name,
                                  logoKey: lang.logoKey || "",
                                  accentColor: lang.accentColor || "",
                                  description: lang.description,
                                  experienceLevel: lang.experienceLevel || "",
                                  relatedProjectId: lang.relatedProjectId || "",
                                });
                              }}
                              className="px-2.5 py-1 rounded-lg border border-ink/25 text-[11px] font-mono"
                            >
                              Edit
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteLanguage(lang.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "projects" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted">
                  Manage portfolio projects, order, and published status.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProject({
                      title: "",
                      slug: "",
                      shortDescription: "",
                      overview: "",
                      challenge: "",
                      solution: "",
                      category: "Web App",
                      technologiesText: "Next.js, TypeScript",
                      featuresText: "",
                      thumbnail: null,
                      projectUrl: "",
                      githubUrl: "",
                      completionDate: "",
                      featured: true,
                      status: "PUBLISHED",
                      accentColor: "#2B59FF",
                    })
                  }
                  className="sketch-box-sm bg-ink text-canvas px-4 py-2 text-xs font-mono uppercase tracking-wider inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Project</span>
                </button>
              </div>

              {editingProject && (
                <div className="sketch-box bg-paper p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-lg">
                      {editingProject.id ? "Edit Project" : "Create Project"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="p-1.5 rounded-lg hover:bg-canvas"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Title"
                      value={editingProject.title}
                      onChange={(v) =>
                        setEditingProject({ ...editingProject, title: v })
                      }
                    />
                    <Field
                      label="Slug (URL path, e.g. my-project)"
                      value={editingProject.slug}
                      onChange={(v) =>
                        setEditingProject({ ...editingProject, slug: v })
                      }
                    />
                    <Field
                      label="Category"
                      value={editingProject.category}
                      onChange={(v) =>
                        setEditingProject({ ...editingProject, category: v })
                      }
                    />
                    <Field
                      label="Live URL"
                      value={editingProject.projectUrl}
                      onChange={(v) =>
                        setEditingProject({ ...editingProject, projectUrl: v })
                      }
                    />
                    <Field
                      label="GitHub URL"
                      value={editingProject.githubUrl}
                      onChange={(v) =>
                        setEditingProject({ ...editingProject, githubUrl: v })
                      }
                    />
                    <Field
                      label="Completion Date"
                      value={editingProject.completionDate}
                      onChange={(v) =>
                        setEditingProject({ ...editingProject, completionDate: v })
                      }
                    />
                    <Field
                      label="Accent Color"
                      value={editingProject.accentColor}
                      onChange={(v) =>
                        setEditingProject({ ...editingProject, accentColor: v })
                      }
                    />
                  </div>

                  <ImageUploader
                    label="Project Thumbnail"
                    value={editingProject.thumbnail}
                    onChange={(url) =>
                      setEditingProject({ ...editingProject, thumbnail: url })
                    }
                  />

                  <TextArea
                    label="Short Description"
                    value={editingProject.shortDescription}
                    onChange={(v) =>
                      setEditingProject({ ...editingProject, shortDescription: v })
                    }
                  />
                  <TextArea
                    label="Overview"
                    value={editingProject.overview}
                    onChange={(v) =>
                      setEditingProject({ ...editingProject, overview: v })
                    }
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextArea
                      label="Challenge"
                      value={editingProject.challenge}
                      onChange={(v) =>
                        setEditingProject({ ...editingProject, challenge: v })
                      }
                    />
                    <TextArea
                      label="Solution"
                      value={editingProject.solution}
                      onChange={(v) =>
                        setEditingProject({ ...editingProject, solution: v })
                      }
                    />
                  </div>
                  <Field
                    label="Technologies (comma separated)"
                    value={editingProject.technologiesText}
                    onChange={(v) =>
                      setEditingProject({ ...editingProject, technologiesText: v })
                    }
                  />
                  <TextArea
                    label="Features (one per line)"
                    value={editingProject.featuresText}
                    onChange={(v) =>
                      setEditingProject({ ...editingProject, featuresText: v })
                    }
                  />

                  <div className="flex flex-wrap items-center gap-6">
                    <Toggle
                      label="Featured"
                      checked={editingProject.featured}
                      onChange={(v) =>
                        setEditingProject({ ...editingProject, featured: v })
                      }
                    />
                    <select
                      value={editingProject.status}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, status: e.target.value })
                      }
                      className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-xs font-mono"
                    >
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="DRAFT">DRAFT</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={saveProject}
                    className="px-5 py-2.5 rounded-xl bg-ink text-canvas text-xs font-mono uppercase tracking-wider"
                  >
                    Save Project
                  </button>
                </div>
              )}

              <div className="space-y-3">
                {draft.projects
                  .map((p, idx) => ({ p, idx }))
                  .filter(({ p }) => !isShortFilmProject(p))
                  .map(({ p, idx }) => (
                  <div
                    key={p.id}
                    className="sketch-box-sm bg-paper p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-display font-bold">{p.title}</h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border border-ink/25">
                          {p.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted">{p.category}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => moveProject(idx, -1)}
                        className="p-2 rounded-lg border border-ink/20 hover:bg-canvas"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveProject(idx, 1)}
                        className="p-2 rounded-lg border border-ink/20 hover:bg-canvas"
                        title="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProject({
                            id: p.id,
                            title: p.title,
                            slug: p.slug,
                            shortDescription: p.shortDescription,
                            overview: p.overview,
                            challenge: p.challenge,
                            solution: p.solution,
                            category: p.category,
                            technologiesText: p.technologiesList.join(", "),
                            featuresText: p.featuresList.join("\n"),
                            thumbnail: p.thumbnail,
                            projectUrl: p.projectUrl || "",
                            githubUrl: p.githubUrl || "",
                            completionDate: p.completionDate || "",
                            featured: p.featured,
                            status: p.status,
                            accentColor: p.accentColor || "#2B59FF",
                          })
                        }
                        className="px-3 py-1.5 rounded-lg border border-ink/30 text-xs font-mono"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProject(p.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "films" && (() => {
            const copyCfg = draft.siteSettings.sectionCopyConfig;
            const patchFilmsCopy = (patch: Record<string, unknown>) => {
              const nextCopy = {
                ...copyCfg,
                films: {
                  ...copyCfg.films,
                  ...patch,
                },
              };
              setDirty(true);
              setDraft({
                ...draft,
                siteSettings: {
                  ...draft.siteSettings,
                  sectionCopyConfig: nextCopy,
                  sectionCopy: JSON.stringify(nextCopy),
                },
              });
            };

            const filmList = draft.projects
              .map((p, idx) => ({ p, idx }))
              .filter(({ p }) => isShortFilmProject(p));

            return (
              <div className="space-y-6">
                {/* 1. Short Films Folder & Page Settings */}
                <div className="sketch-box bg-paper p-6 space-y-4">
                  <div>
                    <h3 className="font-display font-bold text-lg">
                      Short Films Settings
                    </h3>
                    <p className="text-xs text-muted">
                      Atur label folder dan teks halaman Short Films. Perubahan teks disimpan lewat tombol <strong>Save Draft / Publish</strong> di kanan atas.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Field
                      label="Folder Label"
                      value={copyCfg.films.folderLabel}
                      onChange={(v) => patchFilmsCopy({ folderLabel: v })}
                    />
                    <Field
                      label="Folder Tagline"
                      value={copyCfg.films.folderTagline}
                      onChange={(v) => patchFilmsCopy({ folderTagline: v })}
                    />
                    <Field
                      label="Page Eyebrow"
                      value={copyCfg.films.eyebrow}
                      onChange={(v) => patchFilmsCopy({ eyebrow: v })}
                    />
                    <Field
                      label="Page Title"
                      value={copyCfg.films.title}
                      onChange={(v) => patchFilmsCopy({ title: v })}
                    />
                    <div className="sm:col-span-2">
                      <Field
                        label="Page Subtitle"
                        value={copyCfg.films.subtitle}
                        onChange={(v) => patchFilmsCopy({ subtitle: v })}
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Short Film Items Manager */}
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <p className="text-sm text-muted">
                    Upload poster/thumbnail film dan tempel link YouTube, Vimeo, atau Google Drive.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProject({
                        title: "",
                        slug: "",
                        shortDescription: "",
                        overview: "",
                        challenge: "",
                        solution: "",
                        category: "Short Film",
                        technologiesText: "Direction, Editing, Color Grading",
                        featuresText: "",
                        thumbnail: null,
                        projectUrl: "",
                        githubUrl: "",
                        completionDate: String(new Date().getFullYear()),
                        featured: true,
                        status: "PUBLISHED",
                        accentColor: "#B84416",
                      })
                    }
                    className="sketch-box-sm bg-ink text-canvas px-4 py-2 text-xs font-mono uppercase tracking-wider inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Short Film</span>
                  </button>
                </div>

                {editingProject && (
                  <div className="sketch-box bg-paper p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-lg">
                        {editingProject.id ? "Edit Short Film" : "Add Short Film"}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingProject(null)}
                        className="p-1.5 rounded-lg hover:bg-canvas"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field
                        label="Film Title"
                        value={editingProject.title}
                        onChange={(v) =>
                          setEditingProject({ ...editingProject, title: v })
                        }
                      />
                      <Field
                        label="Slug (URL path, e.g. senja-pendek)"
                        value={editingProject.slug}
                        onChange={(v) =>
                          setEditingProject({ ...editingProject, slug: v })
                        }
                      />
                      <Field
                        label="Video URL (YouTube / Vimeo / Drive)"
                        value={editingProject.projectUrl}
                        onChange={(v) =>
                          setEditingProject({ ...editingProject, projectUrl: v })
                        }
                      />
                      <Field
                        label="Release Year / Duration"
                        value={editingProject.completionDate}
                        onChange={(v) =>
                          setEditingProject({
                            ...editingProject,
                            completionDate: v,
                          })
                        }
                      />
                    </div>

                    <ImageUploader
                      label="Film Poster / Thumbnail (16:9)"
                      value={editingProject.thumbnail}
                      onChange={(url) =>
                        setEditingProject({ ...editingProject, thumbnail: url })
                      }
                    />

                    <TextArea
                      label="Synopsis / Short Description"
                      value={editingProject.shortDescription}
                      onChange={(v) =>
                        setEditingProject({
                          ...editingProject,
                          shortDescription: v,
                          overview: editingProject.overview || v,
                        })
                      }
                    />
                    <Field
                      label="Role / Credits / Tools (comma separated)"
                      value={editingProject.technologiesText}
                      onChange={(v) =>
                        setEditingProject({
                          ...editingProject,
                          technologiesText: v,
                        })
                      }
                    />

                    <div className="flex flex-wrap items-center gap-6">
                      <select
                        value={editingProject.status}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            status: e.target.value,
                          })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-xs font-mono"
                      >
                        <option value="PUBLISHED">PUBLISHED</option>
                        <option value="DRAFT">DRAFT</option>
                      </select>
                      <button
                        type="button"
                        onClick={saveProject}
                        className="px-5 py-2.5 rounded-xl bg-ink text-canvas text-xs font-mono uppercase tracking-wider"
                      >
                        Save Short Film
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {filmList.length === 0 ? (
                    <div className="sketch-box-sm bg-paper p-6 text-center text-sm text-muted">
                      Belum ada Short Film. Klik <strong>New Short Film</strong> di atas untuk menambahkan film pertama!
                    </div>
                  ) : (
                    filmList.map(({ p, idx }) => (
                      <div
                        key={p.id}
                        className="sketch-box-sm bg-paper p-4 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          {p.thumbnail ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={p.thumbnail}
                              alt={p.title}
                              className="w-20 h-12 object-cover rounded-lg border border-ink/20 shrink-0"
                            />
                          ) : (
                            <div className="w-20 h-12 rounded-lg border border-dashed border-ink/25 bg-canvas flex items-center justify-center shrink-0">
                              <Film className="w-4 h-4 text-muted" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="font-display font-bold truncate">
                                {p.title}
                              </h4>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border border-ink/25 shrink-0">
                                {p.status}
                              </span>
                            </div>
                            <p className="text-xs text-muted truncate">
                              {p.completionDate || "Short Film"}
                              {p.projectUrl ? ` · ${p.projectUrl}` : ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => moveProject(idx, -1)}
                            className="p-2 rounded-lg border border-ink/20 hover:bg-canvas"
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveProject(idx, 1)}
                            className="p-2 rounded-lg border border-ink/20 hover:bg-canvas"
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProject({
                                id: p.id,
                                title: p.title,
                                slug: p.slug,
                                shortDescription: p.shortDescription,
                                overview: p.overview,
                                challenge: p.challenge,
                                solution: p.solution,
                                category: p.category || "Short Film",
                                technologiesText: p.technologiesList.join(", "),
                                featuresText: p.featuresList.join("\n"),
                                thumbnail: p.thumbnail,
                                projectUrl: p.projectUrl || "",
                                githubUrl: p.githubUrl || "",
                                completionDate: p.completionDate || "",
                                featured: p.featured,
                                status: p.status,
                                accentColor: p.accentColor || "#B84416",
                              })
                            }
                            className="px-3 py-1.5 rounded-lg border border-ink/30 text-xs font-mono"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProject(p.id)}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })()}

          {activeTab === "experience" && (
            <div className="space-y-6">
              <div className="sketch-box bg-paper p-6 space-y-4">
                <h3 className="font-display font-bold">Add Experience</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    placeholder="Organization"
                    value={newExp.organization}
                    onChange={(e) =>
                      setNewExp({ ...newExp, organization: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <input
                    placeholder="Position / Role"
                    value={newExp.position}
                    onChange={(e) =>
                      setNewExp({ ...newExp, position: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <select
                    value={newExp.type}
                    onChange={(e) =>
                      setNewExp({ ...newExp, type: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  >
                    <option value="WORK">WORK</option>
                    <option value="INTERNSHIP">INTERNSHIP</option>
                    <option value="ORGANIZATION">ORGANIZATION</option>
                  </select>
                  <input
                    placeholder="Start Date (e.g. 2024)"
                    value={newExp.startDate}
                    onChange={(e) =>
                      setNewExp({ ...newExp, startDate: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <input
                    placeholder="End Date"
                    value={newExp.endDate}
                    onChange={(e) =>
                      setNewExp({ ...newExp, endDate: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <Toggle
                    label="Current position"
                    checked={newExp.isCurrent}
                    onChange={(v) => setNewExp({ ...newExp, isCurrent: v })}
                  />
                </div>
                <textarea
                  placeholder="Description"
                  value={newExp.description}
                  onChange={(e) =>
                    setNewExp({ ...newExp, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                />
                <button
                  type="button"
                  onClick={addExperience}
                  className="px-4 py-2 rounded-xl bg-ink text-canvas text-xs font-mono uppercase"
                >
                  Add Experience
                </button>
              </div>

              <div className="space-y-3">
                {draft.experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="sketch-box-sm bg-paper p-4 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-display font-bold">
                        {exp.position} — {exp.organization}
                      </p>
                      <p className="text-xs text-muted">
                        {exp.startDate} – {exp.isCurrent ? "Present" : exp.endDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteExperience(exp.id)}
                      className="p-2 text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "education" && (
            <div className="space-y-6">
              <div className="sketch-box bg-paper p-6 space-y-4">
                <h3 className="font-display font-bold">Add Education</h3>
                <ImageUploader
                  label="Institution Logo"
                  value={newEdu.logo}
                  onChange={(url) => setNewEdu({ ...newEdu, logo: url || "" })}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    placeholder="Institution"
                    value={newEdu.institution}
                    onChange={(e) =>
                      setNewEdu({ ...newEdu, institution: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <input
                    placeholder="Degree"
                    value={newEdu.degree}
                    onChange={(e) =>
                      setNewEdu({ ...newEdu, degree: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <input
                    placeholder="Field of Study (e.g. Undergraduate / TKJ)"
                    value={newEdu.field}
                    onChange={(e) =>
                      setNewEdu({ ...newEdu, field: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <input
                    placeholder="Start Year"
                    value={newEdu.startDate}
                    onChange={(e) =>
                      setNewEdu({ ...newEdu, startDate: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <input
                    placeholder="End Year (blank = Present)"
                    value={newEdu.endDate}
                    onChange={(e) =>
                      setNewEdu({ ...newEdu, endDate: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                </div>
                <textarea
                  placeholder="Description (e.g. Faculty / Focus)"
                  value={newEdu.description}
                  onChange={(e) =>
                    setNewEdu({ ...newEdu, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                />
                <button
                  type="button"
                  onClick={addEducation}
                  className="px-4 py-2 rounded-xl bg-ink text-canvas text-xs font-mono uppercase"
                >
                  Add Education
                </button>
              </div>

              <div className="space-y-3">
                {draft.education.map((edu) => {
                  const isEditing = editingEduId === edu.id;
                  return (
                    <div
                      key={edu.id}
                      className="sketch-box-sm bg-paper p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {edu.logo && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={edu.logo}
                              alt={edu.institution}
                              className="w-9 h-9 object-contain rounded border border-ink/20 bg-canvas p-1 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-display font-bold truncate">
                              {edu.degree} — {edu.institution}
                            </p>
                            <p className="text-xs text-muted">
                              {edu.startDate} – {edu.endDate || "Present"}
                              {edu.field ? ` · ${edu.field}` : ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditing) {
                                setEditingEduId(null);
                              } else {
                                setEditingEduId(edu.id);
                                setEditingEduForm({
                                  institution: edu.institution,
                                  degree: edu.degree,
                                  field: edu.field || "",
                                  description: edu.description || "",
                                  startDate: edu.startDate,
                                  endDate: edu.endDate || "",
                                  logo: edu.logo || "",
                                  sortOrder: edu.sortOrder,
                                  isPublished: edu.isPublished,
                                });
                              }
                            }}
                            className="px-3 py-1 rounded-lg border border-ink/25 text-xs font-mono hover:bg-lavender"
                          >
                            {isEditing ? "Cancel" : "Edit"}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEducation(edu.id)}
                            className="p-2 text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {isEditing && (
                        <div className="pt-3 border-t border-ink/15 space-y-3">
                          <ImageUploader
                            label="Institution Logo"
                            value={editingEduForm.logo}
                            onChange={(url) =>
                              setEditingEduForm({
                                ...editingEduForm,
                                logo: url || "",
                              })
                            }
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <input
                              placeholder="Institution"
                              value={editingEduForm.institution}
                              onChange={(e) =>
                                setEditingEduForm({
                                  ...editingEduForm,
                                  institution: e.target.value,
                                })
                              }
                              className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                            />
                            <input
                              placeholder="Degree"
                              value={editingEduForm.degree}
                              onChange={(e) =>
                                setEditingEduForm({
                                  ...editingEduForm,
                                  degree: e.target.value,
                                })
                              }
                              className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                            />
                            <input
                              placeholder="Field of Study"
                              value={editingEduForm.field}
                              onChange={(e) =>
                                setEditingEduForm({
                                  ...editingEduForm,
                                  field: e.target.value,
                                })
                              }
                              className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                            />
                            <input
                              placeholder="Start Year"
                              value={editingEduForm.startDate}
                              onChange={(e) =>
                                setEditingEduForm({
                                  ...editingEduForm,
                                  startDate: e.target.value,
                                })
                              }
                              className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                            />
                            <input
                              placeholder="End Year"
                              value={editingEduForm.endDate}
                              onChange={(e) =>
                                setEditingEduForm({
                                  ...editingEduForm,
                                  endDate: e.target.value,
                                })
                              }
                              className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                            />
                          </div>
                          <textarea
                            placeholder="Description"
                            value={editingEduForm.description}
                            onChange={(e) =>
                              setEditingEduForm({
                                ...editingEduForm,
                                description: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => updateEducation(edu.id)}
                            className="px-4 py-2 rounded-xl bg-ink text-canvas text-xs font-mono uppercase"
                          >
                            Save Changes
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "github" && (() => {
            const gh = draft.siteSettings.sectionCopyConfig.github;
            const patchGithub = (
              patch: Partial<typeof gh>
            ) => {
              const nextCopy = {
                ...draft.siteSettings.sectionCopyConfig,
                github: { ...gh, ...patch },
              };
              setDirty(true);
              setDraft({
                ...draft,
                siteSettings: {
                  ...draft.siteSettings,
                  sectionCopyConfig: nextCopy,
                  sectionCopy: JSON.stringify(nextCopy),
                },
              });
            };

            return (
              <div className="space-y-6">
                <div className="sketch-box bg-paper p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-lg">
                        GitHub Showcase Settings
                      </h3>
                      <p className="text-xs text-muted">
                        Data profil, Language DNA, heatmap kontribusi, dan repositori diambil otomatis dari akun GitHub kamu. Klik <strong>Publish</strong> di kanan atas setelah mengubah.
                      </p>
                    </div>
                    <Toggle
                      label="Tampilkan Section GitHub"
                      checked={gh.enabled}
                      onChange={(v) => patchGithub({ enabled: v })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="GitHub Username"
                      value={gh.username}
                      onChange={(v) => patchGithub({ username: v })}
                    />
                    <div>
                      <label className="block font-mono text-xs uppercase tracking-wider mb-1.5">
                        Jumlah Featured Repos (1 - 9)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={9}
                        value={gh.maxRepos}
                        onChange={(e) =>
                          patchGithub({
                            maxRepos: Math.max(
                              1,
                              Math.min(9, Number(e.target.value) || 6)
                            ),
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                    </div>
                    <Field
                      label="Main Heading"
                      value={gh.title}
                      onChange={(v) => patchGithub({ title: v })}
                    />
                    <Field
                      label="Handwritten Annotation"
                      value={gh.annotation}
                      onChange={(v) => patchGithub({ annotation: v })}
                    />
                    <Field
                      label="Subtitle Description"
                      value={gh.subtitle}
                      onChange={(v) => patchGithub({ subtitle: v })}
                    />
                  </div>

                  <div className="pt-3 border-t border-ink/15 flex flex-wrap gap-6">
                    <Toggle
                      label="Tampilkan Contribution Heatmap"
                      checked={gh.showHeatmap}
                      onChange={(v) => patchGithub({ showHeatmap: v })}
                    />
                    <Toggle
                      label="Tampilkan Featured Repositories"
                      checked={gh.showRepos}
                      onChange={(v) => patchGithub({ showRepos: v })}
                    />
                    <Toggle
                      label="Tampilkan Recent Activity"
                      checked={gh.showActivity}
                      onChange={(v) => patchGithub({ showActivity: v })}
                    />
                  </div>
                </div>
              </div>
            );
          })()}

          {activeTab === "steam" && (() => {
            const st = draft.siteSettings.sectionCopyConfig.steam;
            const patchSteam = (patch: Partial<typeof st>) => {
              const nextCopy = {
                ...draft.siteSettings.sectionCopyConfig,
                steam: { ...st, ...patch },
              };
              setDirty(true);
              setDraft({
                ...draft,
                siteSettings: {
                  ...draft.siteSettings,
                  sectionCopyConfig: nextCopy,
                  sectionCopy: JSON.stringify(nextCopy),
                },
              });
            };

            return (
              <div className="space-y-6">
                <div className="rounded-[8px] border border-ink/12 bg-paper p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-lg">
                        Steam Profile &amp; My Games Settings
                      </h3>
                      <p className="text-xs text-muted mt-0.5">
                        Menampilkan profil Steam, background profil Steam asli, Recently Played, seluruh library My Games, dan halaman detail achievements <code>/steam/[appid]</code>.
                      </p>
                    </div>
                    <Toggle
                      label="Tampilkan Section Steam"
                      checked={st.enabled}
                      onChange={(v) => patchSteam({ enabled: v })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="SteamID64 / Custom URL / Link Profil Steam"
                      value={st.steamId}
                      onChange={(v) => patchSteam({ steamId: v })}
                    />
                    <Field
                      label="Main Heading"
                      value={st.title}
                      onChange={(v) => patchSteam({ title: v })}
                    />
                    <Field
                      label="Annotation (Kanan Atas)"
                      value={st.annotation}
                      onChange={(v) => patchSteam({ annotation: v })}
                    />
                    <Field
                      label="Subtitle Description"
                      value={st.subtitle}
                      onChange={(v) => patchSteam({ subtitle: v })}
                    />
                  </div>

                  <div className="pt-3 border-t border-ink/10 flex flex-wrap gap-6">
                    <Toggle
                      label="Tampilkan Recently Played (2 Minggu Terakhir)"
                      checked={st.showRecent}
                      onChange={(v) => patchSteam({ showRecent: v })}
                    />
                    <Toggle
                      label="Tampilkan My Games Library"
                      checked={st.showTopGames}
                      onChange={(v) => patchSteam({ showTopGames: v })}
                    />
                  </div>
                </div>
              </div>
            );
          })()}

          {activeTab === "music" && (
            <MusicStudioPanel
              musicConfig={draft.siteSettings.sectionCopyConfig.music}
              onChange={(nextMusic) => {
                const nextCopy = {
                  ...draft.siteSettings.sectionCopyConfig,
                  music: nextMusic,
                };
                setDirty(true);
                setDraft({
                  ...draft,
                  siteSettings: {
                    ...draft.siteSettings,
                    sectionCopyConfig: nextCopy,
                    sectionCopy: JSON.stringify(nextCopy),
                  },
                });
              }}
            />
          )}

          {(activeTab === "landscape" ||
            activeTab === "waifu" ||
            activeTab === "photography" ||
            activeTab === "gallery") && (() => {
            const mode = activeTab;
            const copyCfg = draft.siteSettings.sectionCopyConfig;
            const patchCopy = (
              section: "landscape" | "waifu" | "photography" | "archive",
              patch: Record<string, unknown>
            ) => {
              const nextCopy = {
                ...copyCfg,
                [section]: {
                  ...copyCfg[section],
                  ...patch,
                },
              };
              setDirty(true);
              setDraft({
                ...draft,
                siteSettings: {
                  ...draft.siteSettings,
                  sectionCopyConfig: nextCopy,
                  sectionCopy: JSON.stringify(nextCopy),
                },
              });
            };

            const filteredGallery = draft.galleryImages
              .map((img, globalIdx) => ({ img, globalIdx }))
              .filter(({ img }) =>
                mode === "landscape"
                  ? isLandscapeGalleryImage(img)
                  : mode === "waifu"
                    ? isWaifuGalleryImage(img)
                    : mode === "photography"
                      ? isPhotographyGalleryImage(img)
                      : isArchiveGalleryImage(img)
              );

            const defaultCat =
              mode === "landscape"
                ? "landscape"
                : mode === "waifu"
                  ? "waifu"
                  : mode === "photography"
                    ? "photography"
                    : "archive";

            return (
              <div className="space-y-6">
                {/* 1. Dedicated Section Settings */}
                <div className="sketch-box bg-paper p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-lg">
                        {mode === "landscape"
                          ? "Landscape Section Settings"
                          : mode === "waifu"
                            ? "Waifu Showcase Section Settings"
                            : mode === "photography"
                              ? "Photography Folder & Page Settings"
                              : "Visual Archive Section Settings"}
                      </h3>
                      <p className="text-xs text-muted">
                        Perubahan teks &amp; visibilitas section disimpan lewat tombol <strong>Save Draft / Publish</strong> di kanan atas.
                      </p>
                    </div>
                    {mode !== "photography" && (
                      <Toggle
                        label={
                          mode === "landscape"
                            ? "Tampilkan Section Landscape"
                            : mode === "waifu"
                              ? "Tampilkan Section Waifu"
                              : "Tampilkan Section Archive"
                        }
                        checked={
                          mode === "landscape"
                            ? copyCfg.landscape.enabled
                            : mode === "waifu"
                              ? copyCfg.waifu.enabled
                              : copyCfg.archive.enabled !== false
                        }
                        onChange={(v) =>
                          patchCopy(
                            mode === "gallery" ? "archive" : mode,
                            { enabled: v }
                          )
                        }
                      />
                    )}
                  </div>

                  {mode === "landscape" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        placeholder="Eyebrow"
                        value={copyCfg.landscape.eyebrow}
                        onChange={(e) =>
                          patchCopy("landscape", { eyebrow: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                      <input
                        placeholder="Section Title"
                        value={copyCfg.landscape.title}
                        onChange={(e) =>
                          patchCopy("landscape", { title: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                      <input
                        placeholder="Subtitle"
                        value={copyCfg.landscape.subtitle}
                        onChange={(e) =>
                          patchCopy("landscape", { subtitle: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm sm:col-span-2"
                      />
                      <input
                        placeholder="Hand-drawn Annotation"
                        value={copyCfg.landscape.annotation}
                        onChange={(e) =>
                          patchCopy("landscape", { annotation: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm sm:col-span-2"
                      />
                    </div>
                  )}

                  {mode === "waifu" && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="space-y-1.5 sm:col-span-2">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-muted block">
                            Judul Raksasa (di belakang foto tengah)
                          </span>
                          <input
                            placeholder="Contoh: MBG Guwah BTW"
                            value={copyCfg.waifu.title}
                            onChange={(e) =>
                              patchCopy("waifu", { title: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                          />
                        </label>
                        <label className="space-y-1.5">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-muted block">
                            Catatan / Quote Bawah
                          </span>
                          <input
                            placeholder="Contoh: Imupp banget..."
                            value={copyCfg.waifu.spotlightBody}
                            onChange={(e) =>
                              patchCopy("waifu", {
                                spotlightBody: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                          />
                        </label>
                        <label className="space-y-1.5">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-muted block">
                            Sub-catatan Opsional
                          </span>
                          <input
                            placeholder="Kosongkan jika tidak perlu"
                            value={copyCfg.waifu.subtitle}
                            onChange={(e) =>
                              patchCopy("waifu", { subtitle: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                          />
                        </label>
                      </div>

                      {/* Hero-Style Parallax Stage Scale & Position Sliders */}
                      <div className="pt-3 border-t border-ink/12 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <label className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-ink">
                              Skala Foto Tengah
                            </span>
                            <span className="font-mono text-[11px] text-muted tabular-nums">
                              {copyCfg.waifu.centerPhotoScale ?? 100}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={65}
                            max={200}
                            step={5}
                            value={copyCfg.waifu.centerPhotoScale ?? 100}
                            onChange={(e) =>
                              patchCopy("waifu", {
                                centerPhotoScale: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#2c67ed]"
                          />
                        </label>

                        <label className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-ink">
                              Posisi Vertikal Tengah
                            </span>
                            <span className="font-mono text-[11px] text-muted tabular-nums">
                              {copyCfg.waifu.centerPhotoOffsetY ?? 0}px
                            </span>
                          </div>
                          <input
                            type="range"
                            min={-100}
                            max={100}
                            step={5}
                            value={copyCfg.waifu.centerPhotoOffsetY ?? 0}
                            onChange={(e) =>
                              patchCopy("waifu", {
                                centerPhotoOffsetY: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#2c67ed]"
                          />
                        </label>

                        <label className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-ink">
                              Skala Foto Pinggir
                            </span>
                            <span className="font-mono text-[11px] text-muted tabular-nums">
                              {copyCfg.waifu.sidePhotoScale ?? 100}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={65}
                            max={140}
                            step={5}
                            value={copyCfg.waifu.sidePhotoScale ?? 100}
                            onChange={(e) =>
                              patchCopy("waifu", {
                                sidePhotoScale: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#2c67ed]"
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <Toggle
                          label="Tampilkan Bintang Latar Malam"
                          checked={copyCfg.waifu.showStars !== false}
                          onChange={(v) =>
                            patchCopy("waifu", { showStars: v })
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            patchCopy("waifu", {
                              centerPhotoScale: 100,
                              centerPhotoOffsetY: 0,
                              sidePhotoScale: 100,
                              showStars: true,
                            })
                          }
                          className="px-3 py-1.5 rounded-lg border border-ink/20 text-[11px] font-mono text-muted hover:text-ink hover:bg-canvas transition-colors"
                        >
                          Reset Ukuran
                        </button>
                      </div>

                      <p className="text-[11px] text-muted leading-relaxed">
                        Atur slot tiap foto lewat dropdown posisi di daftar bawah: <strong>Tengah (Foto Utama)</strong> tampil di tengah depan judul, sedangkan 4 slot <strong>Pinggir (Kiri/Kanan Atas &amp; Bawah)</strong> mengapit di sisi layar dengan efek parallax. Foto berlabel <strong>Auto (Urutan)</strong> otomatis mengisi slot kosong sesuai urutan.
                      </p>
                    </div>
                  )}

                  {mode === "photography" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        placeholder="Folder Label (e.g. Photography)"
                        value={copyCfg.photography.folderLabel}
                        onChange={(e) =>
                          patchCopy("photography", {
                            folderLabel: e.target.value,
                          })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                      <input
                        placeholder="Folder Tagline"
                        value={copyCfg.photography.folderTagline}
                        onChange={(e) =>
                          patchCopy("photography", {
                            folderTagline: e.target.value,
                          })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                      <input
                        placeholder="Page Eyebrow"
                        value={copyCfg.photography.eyebrow}
                        onChange={(e) =>
                          patchCopy("photography", { eyebrow: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                      <input
                        placeholder="Page Title"
                        value={copyCfg.photography.title}
                        onChange={(e) =>
                          patchCopy("photography", { title: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                      <input
                        placeholder="Page Subtitle"
                        value={copyCfg.photography.subtitle}
                        onChange={(e) =>
                          patchCopy("photography", { subtitle: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm sm:col-span-2"
                      />
                    </div>
                  )}

                  {mode === "gallery" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        placeholder="Eyebrow"
                        value={copyCfg.archive.eyebrow}
                        onChange={(e) =>
                          patchCopy("archive", { eyebrow: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                      <input
                        placeholder="Section Title"
                        value={copyCfg.archive.title}
                        onChange={(e) =>
                          patchCopy("archive", { title: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                      <input
                        placeholder="Sub Eyebrow"
                        value={copyCfg.archive.eyebrowSub}
                        onChange={(e) =>
                          patchCopy("archive", { eyebrowSub: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                      <input
                        placeholder="Annotation"
                        value={copyCfg.archive.annotation}
                        onChange={(e) =>
                          patchCopy("archive", { annotation: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                      <div className="sm:col-span-2 pt-3 border-t border-ink/15 space-y-3">
                        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink font-semibold">
                          Landscape Banner 2 (di atas My Documentation)
                        </p>
                        <ImageUploader
                          label="Foto Landscape My Documentation (terpisah dari Landscape Waifu)"
                          value={copyCfg.archive.backdropImage || null}
                          onChange={(url) =>
                            patchCopy("archive", { backdropImage: url || "" })
                          }
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            placeholder="Judul Overlay Landscape 2 (Opsional)"
                            value={copyCfg.archive.backdropTitle || ""}
                            onChange={(e) =>
                              patchCopy("archive", {
                                backdropTitle: e.target.value,
                              })
                            }
                            className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                          />
                          <input
                            placeholder="Subtitle Overlay Landscape 2 (Opsional)"
                            value={copyCfg.archive.backdropSubtitle || ""}
                            onChange={(e) =>
                              patchCopy("archive", {
                                backdropSubtitle: e.target.value,
                              })
                            }
                            className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                          />
                        </div>
                        <p className="text-[11px] text-muted">
                          Foto ini tampil sebagai Landscape ke-2 di atas My Documentation dengan efek Scroll Expand lalu menjadi background section My Documentation. Klik <strong>Publish</strong> di kanan atas setelah selesai.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Dedicated Photo Uploader for this Section */}
                <div className="sketch-box bg-paper p-6 space-y-4">
                  <h3 className="font-display font-bold text-lg">
                    {mode === "landscape"
                      ? "Upload Landscape Photo (16:9 / 21:9)"
                      : mode === "waifu"
                        ? "Upload Foto Waifu (Foto Utama Tengah / Pinggir Kiri-Kanan, mendukung GIF)"
                        : mode === "photography"
                          ? "Upload Photography Photo"
                          : "Upload Visual Archive / Documentation Photo"}
                  </h3>
                  <ImageUploader
                    label="Upload Photo"
                    value={newGallery.url}
                    onChange={(url) => setNewGallery({ ...newGallery, url })}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      placeholder={
                        mode === "waifu"
                          ? "Character Name (e.g. Frieren)"
                          : "Photo Title"
                      }
                      value={newGallery.title}
                      onChange={(e) =>
                        setNewGallery({ ...newGallery, title: e.target.value })
                      }
                      className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                    />
                    {mode === "gallery" ? (
                      <input
                        placeholder="Category (archive, analog, travel)"
                        value={newGallery.category}
                        onChange={(e) =>
                          setNewGallery({
                            ...newGallery,
                            category: e.target.value,
                          })
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                    ) : mode === "waifu" ? (
                      <select
                        aria-label="Posisi foto waifu"
                        value={waifuUploadPlacement}
                        onChange={(e) =>
                          setWaifuUploadPlacement(
                            e.target.value as WaifuPlacement
                          )
                        }
                        className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      >
                        {WAIFU_PLACEMENT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            Posisi: {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="px-3 py-2 rounded-xl border border-ink/15 bg-canvas/60 text-xs font-mono uppercase tracking-wider flex items-center text-muted">
                        AUTO CATEGORY: {defaultCat}
                      </div>
                    )}
                    <input
                      placeholder={
                        mode === "waifu"
                          ? "Anime Title / Note"
                          : "Caption / Description"
                      }
                      value={newGallery.description}
                      onChange={(e) =>
                        setNewGallery({
                          ...newGallery,
                          description: e.target.value,
                        })
                      }
                      className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    {mode === "gallery" && (
                      <Toggle
                        label="Set as Carousel Cover"
                        checked={newGallery.isCover}
                        onChange={(v) =>
                          setNewGallery({ ...newGallery, isCover: v })
                        }
                      />
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        addGalleryImage(
                          mode === "gallery"
                            ? newGallery.category.trim() || "archive"
                            : mode === "waifu"
                              ? toWaifuCategory(waifuUploadPlacement)
                              : defaultCat
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-ink text-canvas text-xs font-mono uppercase tracking-wider inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>
                        {mode === "landscape"
                          ? "Add to Landscape"
                          : mode === "waifu"
                            ? "Add to Waifu Showcase"
                            : mode === "photography"
                              ? "Add to Photography"
                              : "Add to Archive"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* 3. Filtered Photo List */}
                <div className="space-y-3">
                  {filteredGallery.length === 0 ? (
                    <div className="sketch-box-sm bg-paper p-6 text-center text-sm text-muted">
                      Belum ada foto di section ini. Upload foto pertama di form atas!
                    </div>
                  ) : (
                    filteredGallery.map(({ img, globalIdx }) => {
                      const isEditing = editingGalleryId === img.id;
                      return (
                        <div
                          key={img.id}
                          className="sketch-box-sm bg-paper p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-4 min-w-0 flex-1">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={img.url}
                              alt={img.title}
                              className="w-20 h-16 object-cover object-top rounded-lg border border-ink/20 shrink-0"
                            />
                            {isEditing ? (
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                                <input
                                  value={editingGalleryForm.title}
                                  onChange={(e) =>
                                    setEditingGalleryForm({
                                      ...editingGalleryForm,
                                      title: e.target.value,
                                    })
                                  }
                                  placeholder="Title"
                                  className="px-2.5 py-1.5 rounded-lg border border-ink/30 bg-canvas text-xs"
                                />
                                <input
                                  value={editingGalleryForm.category}
                                  onChange={(e) =>
                                    setEditingGalleryForm({
                                      ...editingGalleryForm,
                                      category: e.target.value,
                                    })
                                  }
                                  placeholder="Category"
                                  className="px-2.5 py-1.5 rounded-lg border border-ink/30 bg-canvas text-xs"
                                />
                                <input
                                  value={editingGalleryForm.description}
                                  onChange={(e) =>
                                    setEditingGalleryForm({
                                      ...editingGalleryForm,
                                      description: e.target.value,
                                    })
                                  }
                                  placeholder="Caption"
                                  className="px-2.5 py-1.5 rounded-lg border border-ink/30 bg-canvas text-xs"
                                />
                              </div>
                            ) : (
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-display font-bold text-sm truncate">
                                    {img.title || "Untitled"}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border border-ink/25">
                                    {img.category}
                                  </span>
                                  {mode === "gallery" && img.isCover && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-orange text-white">
                                      COVER
                                    </span>
                                  )}
                                  {!img.isPublished && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-zinc-200 text-zinc-700">
                                      DISABLED
                                    </span>
                                  )}
                                </div>
                                {img.description && (
                                  <p className="text-xs text-muted truncate mt-0.5">
                                    {img.description}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            {mode === "waifu" && (
                              <select
                                aria-label={`Ubah posisi ${img.title || "waifu"}`}
                                value={getWaifuPlacement(img.category)}
                                onChange={(e) =>
                                  updateGalleryImage(img.id, {
                                    category: toWaifuCategory(
                                      e.target.value as WaifuPlacement
                                    ),
                                  })
                                }
                                className="px-2 py-1 rounded-lg border border-ink/25 bg-canvas text-[11px] font-mono"
                              >
                                {WAIFU_PLACEMENT_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            )}
                            <button
                              type="button"
                              onClick={() => moveGalleryImage(globalIdx, -1)}
                              className="p-1.5 rounded-lg border border-ink/20 hover:bg-canvas"
                              title="Move up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveGalleryImage(globalIdx, 1)}
                              className="p-1.5 rounded-lg border border-ink/20 hover:bg-canvas"
                              title="Move down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>

                            {mode === "gallery" && !img.isCover && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateGalleryImage(img.id, { isCover: true })
                                }
                                className="px-2.5 py-1 rounded-lg border border-ink/25 text-[11px] font-mono hover:bg-lavender"
                              >
                                Set Cover
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                updateGalleryImage(img.id, {
                                  isPublished: !img.isPublished,
                                })
                              }
                              className="px-2.5 py-1 rounded-lg border border-ink/25 text-[11px] font-mono hover:bg-canvas"
                            >
                              {img.isPublished ? "Disable" : "Enable"}
                            </button>

                            {isEditing ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateGalleryImage(
                                    img.id,
                                    editingGalleryForm
                                  );
                                  setEditingGalleryId(null);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-ink text-canvas text-[11px] font-mono"
                              >
                                Save
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingGalleryId(img.id);
                                  setEditingGalleryForm({
                                    title: img.title,
                                    description: img.description || "",
                                    category: img.category,
                                  });
                                }}
                                className="px-2.5 py-1 rounded-lg border border-ink/25 text-[11px] font-mono"
                              >
                                Edit
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => deleteGalleryImage(img.id)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })()}

          {activeTab === "tourGuide" && (() => {
            const copyCfg = draft.siteSettings.sectionCopyConfig;
            const patchCopy = (
              section: "tourGuide",
              patch: Partial<typeof copyCfg.tourGuide>
            ) => {
              const nextCopy = {
                ...copyCfg,
                [section]: {
                  ...copyCfg[section],
                  ...patch,
                },
              };
              setDirty(true);
              setDraft({
                ...draft,
                siteSettings: {
                  ...draft.siteSettings,
                  sectionCopyConfig: nextCopy,
                  sectionCopy: JSON.stringify(nextCopy),
                },
              });
            };

            return (
            <div className="space-y-6">
              {/* 1. Status, Profile Photo & Name */}
              <div className="sketch-box bg-paper p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-lg">
                      Tour Guide Companion Settings
                    </h3>
                    <p className="text-xs text-muted mt-0.5">
                      Atur foto profil, nama, dan pesan pemandu yang menemani pengunjung dari About Me sampai menetap di Upvote &amp; Feedback. Simpan lewat <strong>Save Draft / Publish</strong> di kanan atas.
                    </p>
                  </div>
                  <Toggle
                    label="Aktifkan Tour Guide"
                    checked={copyCfg.tourGuide.enabled}
                    onChange={(v) => patchCopy("tourGuide", { enabled: v })}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start pt-2 border-t border-ink/12">
                  <div className="md:col-span-5 space-y-2.5">
                    <ImageUploader
                      label="Foto Profil Tour Guide (PNG transparan / Foto / GIF)"
                      value={copyCfg.tourGuide.avatarUrl || null}
                      onChange={(url) =>
                        patchCopy("tourGuide", { avatarUrl: url || "" })
                      }
                    />
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] text-muted leading-relaxed">
                        Jika dikosongkan, otomatis memakai <strong>foto tengah dari Waifu Showcase</strong>.
                      </p>
                      {copyCfg.tourGuide.avatarUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            patchCopy("tourGuide", { avatarUrl: "" })
                          }
                          className="shrink-0 px-2.5 py-1 rounded-lg border border-ink/20 text-[11px] font-mono text-muted hover:text-ink hover:bg-canvas transition-colors"
                        >
                          Pakai Foto Waifu
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-7 space-y-4">
                    <label className="space-y-1.5 block">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-muted block">
                        Nama Tour Guide
                      </span>
                      <input
                        placeholder="Contoh: Tour Guide / Nama Karakter"
                        value={copyCfg.tourGuide.name}
                        onChange={(e) =>
                          patchCopy("tourGuide", { name: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                    </label>

                    <label className="space-y-1.5 block">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-muted block">
                        Reaksi Saat Avatar Diklik (1 baris = 1 pesan)
                      </span>
                      <textarea
                        rows={4}
                        placeholder={"Hehe, lanjut scroll ke bawah yuk~\nSetiap section punya detail seru lho!"}
                        value={copyCfg.tourGuide.tapReactions}
                        onChange={(e) =>
                          patchCopy("tourGuide", {
                            tapReactions: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm resize-y"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* 2. Per-Section Speech Bubble Messages */}
              <div className="sketch-box bg-paper p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-lg">
                      Pesan Tour Guide per Section
                    </h3>
                    <p className="text-xs text-muted mt-0.5">
                      Ubah kata-kata yang diucapkan Tour Guide di setiap pemberhentian halaman.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      patchCopy("tourGuide", {
                        aboutMessage: DEFAULT_SECTION_COPY.tourGuide.aboutMessage,
                        experienceMessage:
                          DEFAULT_SECTION_COPY.tourGuide.experienceMessage,
                        portfolioMessage:
                          DEFAULT_SECTION_COPY.tourGuide.portfolioMessage,
                        archiveMessage:
                          DEFAULT_SECTION_COPY.tourGuide.archiveMessage,
                        skillsMessage:
                          DEFAULT_SECTION_COPY.tourGuide.skillsMessage,
                        githubMessage:
                          DEFAULT_SECTION_COPY.tourGuide.githubMessage,
                        steamMessage:
                          DEFAULT_SECTION_COPY.tourGuide.steamMessage,
                        musicMessage:
                          DEFAULT_SECTION_COPY.tourGuide.musicMessage,
                        waifuMessage:
                          DEFAULT_SECTION_COPY.tourGuide.waifuMessage,
                        contactMessage:
                          DEFAULT_SECTION_COPY.tourGuide.contactMessage,
                        contactTappedMessage:
                          DEFAULT_SECTION_COPY.tourGuide.contactTappedMessage,
                        tapReactions:
                          DEFAULT_SECTION_COPY.tourGuide.tapReactions,
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-ink/20 text-[11px] font-mono text-muted hover:text-ink hover:bg-canvas transition-colors"
                  >
                    Reset Pesan Default
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(
                    [
                      {
                        field: "aboutMessage",
                        label: "01. About Me (Awal Muncul)",
                      },
                      {
                        field: "experienceMessage",
                        label: "02. Journey / Education & Experience",
                      },
                      {
                        field: "portfolioMessage",
                        label: "03. Portofolio Showcase",
                      },
                      {
                        field: "archiveMessage",
                        label: "04. Memory Archive",
                      },
                      {
                        field: "skillsMessage",
                        label: "05. Tech Stack (GitHub Languages)",
                      },
                      {
                        field: "githubMessage",
                        label: "06. GitHub Profile",
                      },
                      {
                        field: "steamMessage",
                        label: "07. Steam Profile",
                      },
                      {
                        field: "musicMessage",
                        label: "08. Favorite Songs (Personal Zone)",
                      },
                      {
                        field: "waifuMessage",
                        label: "09. Waifu Showcase",
                      },
                      {
                        field: "contactMessage",
                        label: "10. Upvote & Feedback (Pesan Menetap)",
                      },
                      {
                        field: "contactTappedMessage",
                        label: "11. Upvote & Feedback (Saat Diklik)",
                      },
                    ] as const
                  ).map((item) => (
                    <label
                      key={item.field}
                      className={cn(
                        "space-y-1.5 block",
                        item.field === "contactTappedMessage" && "md:col-span-2"
                      )}
                    >
                      <span className="text-[11px] font-mono uppercase tracking-wider text-muted block">
                        {item.label}
                      </span>
                      <input
                        value={copyCfg.tourGuide[item.field]}
                        onChange={(e) =>
                          patchCopy("tourGuide", {
                            [item.field]: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
            );
          })()}

          {activeTab === "socials" && (
            <div className="space-y-6">
              <div className="sketch-box bg-paper p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-lg">
                      {editingSocialId ? "Edit Social Link" : "Add Social Link"}
                    </h3>
                    <p className="text-xs text-muted mt-0.5">
                      Pilih preset platform di bawah agar label, ikon, dan warna aksennya otomatis bervariasi (atau ketik label custom sendiri).
                    </p>
                  </div>
                  {editingSocialId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSocialId(null);
                        setNewSocial({
                          platform: "",
                          label: "",
                          url: "",
                          icon: "Globe",
                        });
                      }}
                      className="p-1.5 rounded-lg hover:bg-canvas"
                      aria-label="Cancel edit"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Quick Platform & Varied Label Presets */}
                <div className="flex flex-wrap gap-2">
                  {SOCIAL_PLATFORM_PRESETS.map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() =>
                        setNewSocial({
                          platform: preset.platform,
                          label: preset.suggestedLabel,
                          url: newSocial.url || "",
                          icon: preset.key,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-ink/20 bg-canvas hover:border-accent text-xs font-mono transition-colors"
                    >
                      <span
                        className={cn(
                          "w-5 h-5 rounded flex items-center justify-center",
                          preset.badgeBg
                        )}
                      >
                        <SocialPlatformIcon presetKey={preset.key} className="w-3 h-3" />
                      </span>
                      <span>{preset.suggestedLabel}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    placeholder="Platform (GitHub, Instagram)"
                    value={newSocial.platform}
                    onChange={(e) =>
                      setNewSocial({ ...newSocial, platform: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <input
                    placeholder="Label Variasi (e.g. Instagram · Visuals)"
                    value={newSocial.label}
                    onChange={(e) =>
                      setNewSocial({ ...newSocial, label: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <input
                    placeholder="URL (https://...)"
                    value={newSocial.url}
                    onChange={(e) =>
                      setNewSocial({ ...newSocial, url: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                  <input
                    placeholder="Icon key (github, instagram, spotify)"
                    value={newSocial.icon}
                    onChange={(e) =>
                      setNewSocial({ ...newSocial, icon: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={saveSocial}
                    className="px-4 py-2 rounded-xl bg-ink text-canvas text-xs font-mono uppercase"
                  >
                    {editingSocialId ? "Save Changes" : "Add Link"}
                  </button>
                  {editingSocialId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSocialId(null);
                        setNewSocial({
                          platform: "",
                          label: "",
                          url: "",
                          icon: "Globe",
                        });
                      }}
                      className="px-4 py-2 rounded-xl border border-ink/25 text-xs font-mono uppercase"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                {draft.socialLinks.map((s) => {
                  const preset = detectSocialPreset(s);
                  return (
                    <div
                      key={s.id}
                      className="sketch-box-sm bg-paper p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={cn(
                            "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                            preset.badgeBg
                          )}
                        >
                          <SocialPlatformIcon presetKey={preset.key} className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <span className="font-bold text-sm block truncate">
                            {s.label}
                          </span>
                          <span className="text-xs text-muted block truncate">
                            {s.url}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSocialId(s.id);
                            setNewSocial({
                              platform: s.platform || "",
                              label: s.label || "",
                              url: s.url || "",
                              icon: s.icon || "Globe",
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg border border-ink/30 text-xs font-mono hover:bg-canvas transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSocial(s.id)}
                          className="p-1.5 text-red-600"
                          aria-label="Delete social link"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "theme" && (
            <div className="space-y-6">
              {/* Quick Theme Presets */}
              <div className="sketch-box bg-paper p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-lg">
                      Theme &amp; Palette Presets
                    </h2>
                    <p className="text-xs text-muted mt-0.5">
                      Apply a coordinated light + dark sketchbook palette or
                      customize every surface, ink, and accent color below.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {THEME_COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setDirty(true);
                        const { name: _n, ...tokens } = preset;
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            ...tokens,
                          },
                        });
                      }}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-ink/25 bg-canvas text-xs font-medium hover:border-ink transition-colors"
                    >
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="w-3 h-3 rounded-full border border-ink/30"
                          style={{ backgroundColor: preset.lightBackground }}
                        />
                        <span
                          className="w-3 h-3 rounded-full border border-ink/30"
                          style={{ backgroundColor: preset.lightAccent }}
                        />
                        <span
                          className="w-3 h-3 rounded-full border border-ink/30"
                          style={{ backgroundColor: preset.lightSecondary }}
                        />
                      </span>
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Light & Dark Full Color Tokens */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="sketch-box bg-paper p-6 space-y-4">
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-muted border-b border-dashed border-ink/20 pb-2">
                    Light Mode Palette
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ColorField
                      label="Canvas Background"
                      value={draft.themeSettings.lightBackground}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            lightBackground: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Card / Paper Surface"
                      value={draft.themeSettings.lightPaper}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            lightPaper: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Primary Text & Ink"
                      value={draft.themeSettings.lightPrimary}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            lightPrimary: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Muted / Secondary Ink"
                      value={draft.themeSettings.lightMuted}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            lightMuted: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Primary Accent"
                      value={draft.themeSettings.lightAccent}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            lightAccent: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Secondary / Doodle Color"
                      value={draft.themeSettings.lightSecondary}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            lightSecondary: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Highlight / Tape Tint"
                      value={draft.themeSettings.lightLavender}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            lightLavender: v,
                          },
                        });
                      }}
                    />
                  </div>
                </div>

                <div className="sketch-box bg-paper p-6 space-y-4">
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-muted border-b border-dashed border-ink/20 pb-2">
                    Dark Mode Palette
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ColorField
                      label="Canvas Background"
                      value={draft.themeSettings.darkBackground}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            darkBackground: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Card / Paper Surface"
                      value={draft.themeSettings.darkPaper}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            darkPaper: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Primary Text & Ink"
                      value={draft.themeSettings.darkPrimary}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            darkPrimary: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Muted / Secondary Ink"
                      value={draft.themeSettings.darkMuted}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            darkMuted: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Primary Accent"
                      value={draft.themeSettings.darkAccent}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            darkAccent: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Secondary / Doodle Color"
                      value={draft.themeSettings.darkSecondary}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            darkSecondary: v,
                          },
                        });
                      }}
                    />
                    <ColorField
                      label="Highlight / Tape Tint"
                      value={draft.themeSettings.darkLavender}
                      onChange={(v) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            darkLavender: v,
                          },
                        });
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Behavior & Texture Controls */}
              <div className="sketch-box bg-paper p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block font-mono text-xs uppercase mb-1.5">
                      Default Theme
                    </label>
                    <select
                      value={draft.themeSettings.defaultTheme}
                      onChange={(e) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            defaultTheme: e.target.value,
                          },
                        });
                      }}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-ink/25 bg-canvas text-sm"
                    >
                      <option value="light">Light (Warm Paper)</option>
                      <option value="dark">Dark (Deep Charcoal)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-xs uppercase mb-1.5">
                      Card Roundedness ({draft.themeSettings.roundedness}px)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={28}
                      value={draft.themeSettings.roundedness}
                      onChange={(e) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            roundedness: Number(e.target.value),
                          },
                        });
                      }}
                      className="w-full accent-accent"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs uppercase mb-1.5">
                      Paper Texture ({draft.themeSettings.textureIntensity}%)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={draft.themeSettings.textureIntensity}
                      onChange={(e) => {
                        setDirty(true);
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            textureIntensity: Number(e.target.value),
                          },
                        });
                      }}
                      className="w-full accent-accent"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-2">
                  <Toggle
                    label="Hand-Drawn Doodles Visible"
                    checked={draft.themeSettings.doodleVisibility}
                    onChange={(v) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        themeSettings: {
                          ...draft.themeSettings,
                          doodleVisibility: v,
                        },
                      });
                    }}
                  />
                  <Toggle
                    label="Custom Cursor Enabled"
                    checked={draft.themeSettings.customCursor}
                    onChange={(v) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        themeSettings: {
                          ...draft.themeSettings,
                          customCursor: v,
                        },
                      });
                    }}
                  />
                  <Toggle
                    label="3D Background & Playground"
                    checked={draft.themeSettings.background3dVisibility}
                    onChange={(v) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        themeSettings: {
                          ...draft.themeSettings,
                          background3dVisibility: v,
                        },
                      });
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "animation" && (
            <div className="sketch-box bg-paper p-6 space-y-5">
              <div>
                <label className="block font-mono text-xs uppercase mb-1.5">
                  Animation Intensity
                </label>
                <select
                  value={draft.animationSettings.intensity}
                  onChange={(e) => {
                    setDirty(true);
                    setDraft({
                      ...draft,
                      animationSettings: {
                        ...draft.animationSettings,
                        intensity: e.target.value,
                      },
                    });
                  }}
                  className="px-4 py-2 rounded-xl border border-ink/30 bg-canvas text-sm"
                >
                  <option value="subtle">Subtle</option>
                  <option value="balanced">Balanced</option>
                  <option value="expressive">Expressive</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-ink/10">
                {(
                  [
                    ["gsapEnabled", "GSAP Scroll Animations (Hero, Portal, 3D Archive)"],
                    ["smoothScrollEnabled", "Lenis Smooth Scroll"],
                    ["parallaxEnabled", "Hero & Landscape Parallax"],
                    ["pageTransitionsEnabled", "Page Transitions (Project / Folder Routes)"],
                  ] as const
                ).map(([key, label]) => (
                  <Toggle
                    key={key}
                    label={label}
                    checked={draft.animationSettings[key]}
                    onChange={(v) => {
                      setDirty(true);
                      setDraft({
                        ...draft,
                        animationSettings: {
                          ...draft.animationSettings,
                          [key]: v,
                        },
                      });
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {activeTab === "seo" && (
            <div className="sketch-box bg-paper p-6 space-y-4">
              <Field
                label="SEO Title"
                value={draft.siteSettings.seoTitle}
                onChange={(v) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    siteSettings: { ...draft.siteSettings, seoTitle: v },
                  });
                }}
              />
              <TextArea
                label="SEO Description"
                value={draft.siteSettings.seoDescription}
                onChange={(v) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    siteSettings: { ...draft.siteSettings, seoDescription: v },
                  });
                }}
              />
              <ImageUploader
                label="Favicon / Icon Tab Browser & SEO (PNG / SVG / JPG)"
                value={draft.siteSettings.favicon}
                onChange={(url) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    siteSettings: { ...draft.siteSettings, favicon: url },
                  });
                }}
              />
              <p className="text-[11px] text-muted -mt-2">
                Icon ini tampil di tab browser, bookmark, dan hasil pencarian Google. Klik <strong>Publish</strong> di kanan atas setelah upload.
              </p>
              <ImageUploader
                label="Open Graph Image (Thumbnail Share Link)"
                value={draft.siteSettings.ogImage}
                onChange={(url) => {
                  setDirty(true);
                  setDraft({
                    ...draft,
                    siteSettings: { ...draft.siteSettings, ogImage: url },
                  });
                }}
              />
            </div>
          )}

          {activeTab === "feedback" && (
            <div className="space-y-4">
              <div className="sketch-box bg-paper p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-lg">
                    Moderasi Saran &amp; Kritik ({feedbackList.length})
                  </h3>
                  <p className="text-xs text-muted">
                    Ubah status (Open / Planned / Done / Hidden) atau tulis balasan resmi yang langsung tampil di papan publik.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadStudioFeedback}
                  className="px-3.5 py-2 rounded-xl border border-ink/25 bg-canvas text-xs font-mono uppercase tracking-wider hover:border-ink"
                >
                  Refresh
                </button>
              </div>

              {feedbackLoading ? (
                <div className="sketch-box-sm bg-paper p-8 text-center text-sm text-muted">
                  Memuat daftar saran dan kritik...
                </div>
              ) : feedbackList.length === 0 ? (
                <div className="sketch-box-sm bg-paper p-8 text-center text-sm text-muted">
                  Belum ada saran atau kritik dari pengunjung.
                </div>
              ) : (
                feedbackList.map((fb) => (
                  <div
                    key={fb.id}
                    className="sketch-box-sm bg-paper p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                          <span className="px-2 py-0.5 rounded-full border border-accent/40 bg-accent/10 text-accent font-bold">
                            ▲ {fb.upvotes}
                          </span>
                          <span className="px-2 py-0.5 rounded-full border border-ink/25">
                            {fb.category}
                          </span>
                          <span className="text-muted">oleh {fb.authorName}</span>
                        </div>
                        <h4 className="font-display font-bold text-base mt-1.5">
                          {fb.title}
                        </h4>
                        <p className="text-sm text-ink/85 mt-1 whitespace-pre-line">
                          {fb.message}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label={`Status untuk ${fb.title}`}
                          value={fb.status}
                          onChange={async (e) => {
                            const status = e.target.value;
                            await fetch("/api/studio/feedback", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: fb.id, status }),
                            });
                            setFeedbackList((prev) =>
                              prev.map((it) =>
                                it.id === fb.id ? { ...it, status } : it
                              )
                            );
                            showToast(`Status diubah ke ${status}`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-ink/25 bg-canvas text-xs font-mono"
                        >
                          <option value="OPEN">OPEN</option>
                          <option value="PLANNED">PLANNED</option>
                          <option value="DONE">DONE</option>
                          <option value="HIDDEN">HIDDEN</option>
                        </select>

                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/studio/feedback?id=${fb.id}`, {
                              method: "DELETE",
                            });
                            setFeedbackList((prev) =>
                              prev.filter((it) => it.id !== fb.id)
                            );
                            showToast("Masukan dihapus.");
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-ink/10 flex flex-col sm:flex-row gap-2">
                      <input
                        value={replyDrafts[fb.id] ?? ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [fb.id]: e.target.value,
                          }))
                        }
                        placeholder="Tulis balasan pemilik (kosongkan untuk menghapus balasan)..."
                        className="flex-1 px-3 py-2 rounded-xl border border-ink/25 bg-canvas text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const ownerReply = replyDrafts[fb.id] ?? "";
                          await fetch("/api/studio/feedback", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ id: fb.id, ownerReply }),
                          });
                          setFeedbackList((prev) =>
                            prev.map((it) =>
                              it.id === fb.id
                                ? { ...it, ownerReply: ownerReply.trim() || null }
                                : it
                            )
                          );
                          showToast("Balasan disimpan.");
                        }}
                        className="px-4 py-2 rounded-xl bg-ink text-canvas text-xs font-mono uppercase tracking-wider shrink-0"
                      >
                        Simpan Balasan
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "messages" && (
            <div className="space-y-3">
              {messages.length === 0 ? (
                <div className="sketch-box-sm bg-paper p-8 text-center text-muted">
                  No contact messages yet.
                </div>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="sketch-box-sm bg-paper p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-display font-bold">{m.name}</span>
                        <span className="text-xs text-muted ml-2">{m.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border border-ink/25">
                          {m.status}
                        </span>
                        {m.status === "UNREAD" && (
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch("/api/studio/messages", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id: m.id, status: "READ" }),
                              });
                              await refreshData();
                            }}
                            className="text-xs underline"
                          >
                            Mark Read
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/studio/messages?id=${m.id}`, {
                              method: "DELETE",
                            });
                            await refreshData();
                          }}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {m.subject && (
                      <p className="text-sm font-semibold">{m.subject}</p>
                    )}
                    <p className="text-sm text-muted whitespace-pre-wrap">
                      {m.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Live Preview Overlay */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex flex-col">
          <div className="bg-paper border-b-2 border-ink px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-display font-bold text-sm">
                LIVE DRAFT PREVIEW
              </span>
              <div className="flex items-center gap-1 border border-ink/30 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={cn(
                    "px-2.5 py-1 rounded text-xs flex items-center gap-1",
                    previewDevice === "desktop" && "bg-ink text-canvas"
                  )}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={cn(
                    "px-2.5 py-1 rounded text-xs flex items-center gap-1",
                    previewDevice === "mobile" && "bg-ink text-canvas"
                  )}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="px-3 py-1.5 rounded-lg border border-ink text-xs font-mono uppercase"
            >
              Close Preview
            </button>
          </div>

          <div className="flex-1 overflow-auto p-4 flex justify-center">
            <div
              className={cn(
                "bg-canvas border-2 border-ink rounded-2xl overflow-y-auto shadow-2xl transition-all",
                previewDevice === "mobile" ? "w-[390px] h-full" : "w-full h-full"
              )}
            >
              <PortfolioShell data={draft} isPreview />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted mb-1.5">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 px-3 rounded-[6px] border border-ink/15 bg-canvas/80 text-sm text-ink focus:border-accent focus:outline-none transition-colors"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted mb-1.5">
        {label}
      </label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2.5 rounded-[6px] border border-ink/15 bg-canvas/80 text-sm text-ink focus:border-accent focus:outline-none transition-colors"
      />
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-accent"
      />
      <span className="text-sm font-medium">{label}</span>
    </label>
  );
}
