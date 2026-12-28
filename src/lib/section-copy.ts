export interface MusicTrackItem {
  id: string;
  title: string;
  artist: string;
  album?: string;
  coverUrl: string;
  audioUrl: string;
  externalUrl?: string;
  note?: string;
}

export interface SectionCopyConfig {
  welcome: {
    enabled: boolean;
    themeMode: "match" | "inverted";
    durationMs: number;
    showSkip: boolean;
    eyebrow: string;
    headline: string;
    greeting: string;
    annotation: string;
    loadingLabel: string;
    skipLabel: string;
  };
  nav: {
    home: string;
    about: string;
    works: string;
    github?: string;
    steam?: string;
    experience: string;
    music?: string;
    archive: string;
    contact: string;
    directoryLabel: string;
    sectionsSuffix: string;
    darkLabel: string;
    lightLabel: string;
  };
  hero: {
    railLabel: string;
    primaryPrefix: string;
    passAnnotation: string;
    lanyardHint: string;
    scrollLabel: string;
    scrollVelocityRow1?: string;
    scrollVelocityRow2?: string;
    heroOutlineText?: string;
    portalWord?: string;
    heroPhotoScale?: number;
    heroPhotoOffsetY?: number;
    heroTextScale?: number;
    heroTextOffsetY?: number;
  };
  about: {
    number: string;
    portraitPrefix: string;
    portraitCaption: string;
    philosophyTitle: string;
    focusTitle: string;
    interestsTitle: string;
    emptyPortraitLabel: string;
    discordUserId?: string;
    discordUsername?: string;
    discordPronouns?: string;
    discordStatus?: "online" | "idle" | "dnd" | "offline";
    discordCustomStatus?: string;
    discordBannerUrl?: string;
    discordMemberSince?: string;
    discordActivityName?: string;
    discordActivityDetail?: string;
    discordActivityState?: string;
    discordUrl?: string;
  };
  works: {
    number: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    stackLabel: string;
    clearFilterLabel: string;
    dialTitle: string;
    dialHint: string;
    dialFooterNote: string;
    dialKeysHint: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    liveLabel: string;
    sourceLabel: string;
    featuredBadge: string;
    countSuffix: string;
    emptyMessage: string;
    emptyFilteredPrefix: string;
    showAllButtonLabel: string;
    itemNumberPrefix: string;
    sketchPrefix: string;
    draftPlateBadge: string;
  };
  experience: {
    number: string;
    eyebrow: string;
    title: string;
    annotation: string;
    workHeading: string;
    educationHeading: string;
    presentLabel: string;
  };
  landscape: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    subtitle: string;
    annotation: string;
  };
  waifu: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    subtitle: string;
    annotation: string;
    spotlightTitle: string;
    spotlightBody: string;
    centerPhotoScale?: number;
    centerPhotoOffsetY?: number;
    sidePhotoScale?: number;
    showStars?: boolean;
  };
  tourGuide: {
    enabled: boolean;
    name: string;
    avatarUrl: string;
    aboutMessage: string;
    experienceMessage: string;
    portfolioMessage: string;
    archiveMessage: string;
    skillsMessage: string;
    githubMessage: string;
    steamMessage: string;
    musicMessage: string;
    waifuMessage: string;
    contactMessage: string;
    contactTappedMessage: string;
    tapReactions: string;
  };
  music: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    subtitle: string;
    annotation: string;
    tracks: MusicTrackItem[];
  };
  github: {
    enabled: boolean;
    username: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    annotation: string;
    showHeatmap: boolean;
    showRepos: boolean;
    showActivity: boolean;
    maxRepos: number;
  };
  steam: {
    enabled: boolean;
    steamId: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    annotation: string;
    showRecent: boolean;
    showTopGames: boolean;
    maxTopGames: number;
  };
  archive: {
    enabled?: boolean;
    eyebrow: string;
    eyebrowSub: string;
    title: string;
    annotation: string;
    activeLabel: string;
    emptyTitle: string;
    emptyBody: string;
    backdropImage?: string;
    backdropTitle?: string;
    backdropSubtitle?: string;
  };
  photography: {
    folderLabel: string;
    folderTagline: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    emptyMessage: string;
  };
  films: {
    folderLabel: string;
    folderTagline: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyMessage: string;
  };
  contact: {
    eyebrow: string;
    availabilityAnnotation: string;
    heading: string;
    leadCopy: string;
    upvoteEyebrow?: string;
    upvotePrompt?: string;
    upvoteThanks?: string;
    formHeading?: string;
    formNote?: string;
    anonymousLabel?: string;
    directLabel: string;
    copyLabel: string;
    copiedLabel: string;
    strokeWord: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitLabel: string;
    submittingLabel: string;
    successMessage: string;
    nameMinError: string;
    emailValidError: string;
    messageMinError: string;
  };
  footer: {
    backToTopLabel: string;
    copyrightNote: string;
  };
  projectDetail: {
    backLabel: string;
    eyebrowPrefix: string;
    liveLabel: string;
    sourceLabel: string;
    plateLabel: string;
    featuresHeading: string;
    techHeading: string;
    galleryHeading: string;
    nextLabel: string;
    exploreNextLabel: string;
  };
}

export const DEFAULT_SECTION_COPY: SectionCopyConfig = {
  welcome: {
    enabled: true,
    themeMode: "match",
    durationMs: 1350,
    showSkip: true,
    eyebrow: "FOLIO // EDITION 2026",
    headline: "WELCOME",
    greeting: "Welcome to my digital space.",
    annotation: "hand-drawn playground × spatial 3d",
    loadingLabel: "PREPARING CANVAS",
    skipLabel: "Skip ↗",
  },
  nav: {
    home: "Home",
    about: "About",
    works: "Works",
    github: "GitHub",
    steam: "Steam",
    experience: "Experience",
    music: "Music",
    archive: "Archive",
    contact: "Contact",
    directoryLabel: "DIRECTORY // PORTFOLIO",
    sectionsSuffix: "SECTIONS",
    darkLabel: "Dark",
    lightLabel: "Light",
  },
  hero: {
    railLabel: "FIG. 00 / INTERACTIVE ARCHIVE",
    primaryPrefix: "01.",
    passAnnotation: "grab the pass",
    lanyardHint: "drag, throw, tap to flip",
    scrollLabel: "Scroll down",
    scrollVelocityRow1: "",
    scrollVelocityRow2: "WEB EXPERIENCES · VISUAL STORYTELLING · CREATIVE CODE",
    heroOutlineText: "WELCOME TO MY PORTOFOLIO",
    portalWord: "PORTOFOLIO",
    heroPhotoScale: 100,
    heroPhotoOffsetY: 0,
    heroTextScale: 100,
    heroTextOffsetY: 0,
  },
  about: {
    number: "01",
    portraitPrefix: "FIG. 01 / ",
    portraitCaption: "PORTRAIT / STUDIO",
    philosophyTitle: "Creative Philosophy",
    focusTitle: "Current Focus",
    interestsTitle: "Interests & Disciplines",
    emptyPortraitLabel: "Upload portrait in /studio",
    discordUserId: "",
    discordUsername: "thieyy",
    discordPronouns: "FILKOM UB",
    discordStatus: "online",
    discordCustomStatus: "Ngoding & ngedit film...",
    discordBannerUrl: "",
    discordMemberSince: "2022",
    discordActivityName: "Visual Studio Code",
    discordActivityDetail: "Building webportofolio",
    discordActivityState: "Next.js · TypeScript",
    discordUrl: "",
  },
  works: {
    number: "02",
    eyebrow: "Works & Stack",
    title: "Selected Works.",
    subtitle: "open a folder to view each collection",
    stackLabel: "Stack Icons",
    clearFilterLabel: "show all ×",
    dialTitle: "Index Dial",
    dialHint: "scroll, drag, or click",
    dialFooterNote: "spin the wheel to inspect each project plate",
    dialKeysHint: "↑ / ↓ keys",
    primaryCtaLabel: "Read Case Study",
    secondaryCtaLabel: "Case Study",
    liveLabel: "Live ↗",
    sourceLabel: "Source ↗",
    featuredBadge: "★ featured",
    countSuffix: "PROJECTS",
    emptyMessage: "No published projects yet. Add your first project in /studio.",
    emptyFilteredPrefix: "No published projects linked to",
    showAllButtonLabel: "Show All Works",
    itemNumberPrefix: "no.",
    sketchPrefix: "sketch no.",
    draftPlateBadge: "draft plate",
  },
  experience: {
    number: "03",
    eyebrow: "Curriculum",
    title: "Experience & Education.",
    annotation: "chronological ledger",
    workHeading: "Experience",
    educationHeading: "Education",
    presentLabel: "Present",
  },
  landscape: {
    enabled: true,
    eyebrow: "05 / LANDSCAPE GALLERY",
    title: "Wide Horizons & Scenery.",
    subtitle:
      "Widescreen frames of skies, architecture, and quiet places shot in landscape ratio.",
    annotation: "scroll slowly to shift the horizon",
  },
  waifu: {
    enabled: true,
    eyebrow: "06 / WAIFU SHOWCASE",
    title: "My Favorite Anime Waifus.",
    subtitle: "",
    annotation: "character portraits in motion",
    spotlightTitle: "Favorite anime characters in one frame.",
    spotlightBody:
      "A dedicated corner for favorite anime portraits, managed directly from Studio.",
    centerPhotoScale: 100,
    centerPhotoOffsetY: 0,
    sidePhotoScale: 100,
    showStars: true,
  },
  tourGuide: {
    enabled: true,
    name: "Tour Guide",
    avatarUrl: "",
    aboutMessage: "Halo! Aku tour guide kamu di sini~ Yuk kenalan dulu!",
    experienceMessage:
      "Di sini perjalanan pendidikan, pengalaman, dan folder karyanya.",
    portfolioMessage:
      "Masuk zona terang! Ini showcase project, fotografi, dan short film pilihan.",
    archiveMessage:
      "Ini Memory Archive, kumpulan momen dan dokumentasi visual.",
    skillsMessage:
      "Bahasa pemrograman di sini langsung diambil live dari GitHub lho!",
    githubMessage: "Cek grafik kontribusi dan repository open-source di sini~",
    steamMessage:
      "Kalau lagi santai, ini profil Steam dan koleksi game favoritnya!",
    musicMessage:
      "Selamat datang di Personal Zone! Cobain putar lagu favoritnya di sini~",
    waifuMessage: "Eh... kok ada aku gede banget di sini?! Lanjut ke bawah yuk~",
    contactMessage:
      "Tur selesai! Aku menetap di sini ya, jangan lupa Upvote & kirim saran~",
    contactTappedMessage:
      "Makasih udah nemenin keliling sampai akhir! Klik Upvote di atas ya~",
    tapReactions:
      "Hehe, lanjut scroll ke bawah yuk~\nSetiap section punya detail seru lho!\nNanti aku tungguin di Upvote & Feedback ya!\nKlik aku lagi kalau bosen~",
  },
  music: {
    enabled: true,
    eyebrow: "ROTATION / FAVORITE TRACKS",
    title: "Favorite Songs.",
    subtitle:
      "Lagu-lagu favorit yang paling sering diputar saat ngoding, ngedit, dan mencari inspirasi.",
    annotation: "put on headphones & press play",
    tracks: [],
  },
  github: {
    enabled: true,
    username: "nedainst",
    eyebrow: "OPEN SOURCE / GITHUB",
    title: "Code in the Open.",
    subtitle:
      "Aktivitas coding, bahasa pemrograman utama, kontribusi tahunan, dan repository publik langsung dari GitHub.",
    annotation: "commits, experiments & shipped repos",
    showHeatmap: true,
    showRepos: true,
    showActivity: true,
    maxRepos: 6,
  },
  steam: {
    enabled: true,
    steamId: "",
    eyebrow: "GAMING / STEAM PROFILE",
    title: "After Hours on Steam.",
    subtitle:
      "Status bermain live, level akun, game terbaru, dan koleksi game dengan jam main terbanyak langsung dari Steam.",
    annotation: "off-duty sessions & favorite worlds",
    showRecent: true,
    showTopGames: true,
    maxTopGames: 6,
  },
  archive: {
    enabled: true,
    eyebrow: "ARCHIVE",
    eyebrowSub: "PHOTOGRAPHY ROLL",
    title: "Contact Sheet & Frames.",
    annotation: "swipe or pick frame",
    activeLabel: "ACTIVE EXPOSURE",
    emptyTitle: "Contact Sheet Ready",
    emptyBody:
      "Upload photos, assign categories, and pick a cover frame in /studio → Gallery Manager.",
    backdropImage: "",
    backdropTitle: "",
    backdropSubtitle: "",
  },
  photography: {
    folderLabel: "Photography",
    folderTagline: "frames, moments & visual studies",
    eyebrow: "FOLDER 02 / PHOTOGRAPHY",
    title: "Photography Gallery",
    subtitle: "click any photograph to inspect full frame",
    emptyMessage:
      "Belum ada foto photography. Upload lewat /studio → Photography.",
  },
  films: {
    folderLabel: "Short Films",
    folderTagline: "cinematic reels & video links",
    eyebrow: "FOLDER 03 / SHORT FILMS & REELS",
    title: "Short Films",
    subtitle: "directed shorts, edits & visual storytelling",
    emptyTitle: "Belum ada Film Pendek yang ditambahkan",
    emptyMessage:
      "Buka /studio → Short Films untuk menambahkan poster, link YouTube/Vimeo/Drive, dan deskripsi film pendek.",
  },
  contact: {
    eyebrow: "FEEDBACK / SARAN & KRITIK",
    availabilityAnnotation: "masukan kamu masuk langsung ke pemilik web",
    heading: "Saran, Kritik & Upvote.",
    leadCopy: "Suka dengan website ini? Beri upvote atau kirim saran dan kritik secara privat.",
    upvoteEyebrow: "APRESIASI PORTFOLIO",
    upvotePrompt: "Dukung website ini",
    upvoteThanks: "Terima kasih atas upvote-nya",
    formHeading: "Kirim Saran & Kritik",
    formNote: "Masukan dikirim secara privat ke dashboard pemilik dan tidak ditampilkan ke publik.",
    anonymousLabel: "Kirim Anonim",
    directLabel: "Direct Email",
    copyLabel: "Copy",
    copiedLabel: "Copied",
    strokeWord: "OPEN CHANNEL",
    nameLabel: "01 / Nama",
    namePlaceholder: "Nama kamu",
    emailLabel: "02 / Email Address *",
    emailPlaceholder: "you@example.com",
    subjectLabel: "03 / Subject",
    subjectPlaceholder: "Project inquiry or collaboration",
    messageLabel: "02 / Saran & Kritik",
    messagePlaceholder: "Tulis saran atau kritik kamu untuk website ini...",
    submitLabel: "Kirim Saran & Kritik",
    submittingLabel: "Mengirim...",
    successMessage:
      "Terima kasih! Saran dan kritik kamu sudah tersimpan untuk pemilik website.",
    nameMinError: "Isi nama minimal 2 karakter, atau centang Kirim Anonim.",
    emailValidError: "Please enter a valid email address",
    messageMinError: "Tulis saran atau kritik minimal 4 karakter.",
  },
  footer: {
    backToTopLabel: "Back to top",
    copyrightNote: "",
  },
  projectDetail: {
    backLabel: "Back to Archive",
    eyebrowPrefix: "CASE STUDY //",
    liveLabel: "Live Project",
    sourceLabel: "GitHub Repository",
    plateLabel: "SPECIMEN PLATE",
    featuresHeading: "Key Features",
    techHeading: "Technologies Used",
    galleryHeading: "Project Gallery",
    nextLabel: "Next Project",
    exploreNextLabel: "View Next Project",
  },
};

export function mergeSectionCopy(
  raw?: string | Partial<SectionCopyConfig> | null
): SectionCopyConfig {
  let parsed: Partial<SectionCopyConfig> = {};
  if (typeof raw === "string" && raw.trim()) {
    try {
      parsed = JSON.parse(raw) as Partial<SectionCopyConfig>;
    } catch {
      parsed = {};
    }
  } else if (raw && typeof raw === "object") {
    parsed = raw;
  }

  return {
    welcome: { ...DEFAULT_SECTION_COPY.welcome, ...(parsed.welcome || {}) },
    nav: { ...DEFAULT_SECTION_COPY.nav, ...(parsed.nav || {}) },
    hero: { ...DEFAULT_SECTION_COPY.hero, ...(parsed.hero || {}) },
    about: { ...DEFAULT_SECTION_COPY.about, ...(parsed.about || {}) },
    works: { ...DEFAULT_SECTION_COPY.works, ...(parsed.works || {}) },
    experience: {
      ...DEFAULT_SECTION_COPY.experience,
      ...(parsed.experience || {}),
    },
    landscape: {
      ...DEFAULT_SECTION_COPY.landscape,
      ...(parsed.landscape || {}),
    },
    waifu: {
      ...DEFAULT_SECTION_COPY.waifu,
      ...(parsed.waifu || {}),
    },
    tourGuide: {
      ...DEFAULT_SECTION_COPY.tourGuide,
      ...(parsed.tourGuide || {}),
    },
    music: {
      ...DEFAULT_SECTION_COPY.music,
      ...(parsed.music || {}),
      tracks: Array.isArray(parsed.music?.tracks)
        ? parsed.music.tracks
        : DEFAULT_SECTION_COPY.music.tracks,
    },
    github: {
      ...DEFAULT_SECTION_COPY.github,
      ...(parsed.github || {}),
    },
    steam: {
      ...DEFAULT_SECTION_COPY.steam,
      ...(parsed.steam || {}),
    },
    archive: { ...DEFAULT_SECTION_COPY.archive, ...(parsed.archive || {}) },
    photography: {
      ...DEFAULT_SECTION_COPY.photography,
      ...(parsed.photography || {}),
    },
    films: { ...DEFAULT_SECTION_COPY.films, ...(parsed.films || {}) },
    contact: { ...DEFAULT_SECTION_COPY.contact, ...(parsed.contact || {}) },
    footer: { ...DEFAULT_SECTION_COPY.footer, ...(parsed.footer || {}) },
    projectDetail: {
      ...DEFAULT_SECTION_COPY.projectDetail,
      ...(parsed.projectDetail || {}),
    },
  };
}
