import { readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "./db";
import { hashPassword } from "./auth";

let seedPromise: Promise<void> | null = null;

async function trySeedFromSnapshot(): Promise<boolean> {
  const existingSettings = await prisma.siteSettings.count();
  if (existingSettings > 0) return true;

  try {
    const snapshotPath = path.join(process.cwd(), "prisma", "portfolio-snapshot.json");
    const raw = await readFile(snapshotPath, "utf8");
    const data = JSON.parse(raw) as Record<string, Array<Record<string, unknown>>>;

    const stripTimestamps = <T extends Record<string, unknown>>(row: T) => {
      const copy = { ...row };
      delete copy.createdAt;
      delete copy.updatedAt;
      return copy;
    };

    for (const row of data.siteSettings ?? []) {
      const clean = stripTimestamps(row);
      await prisma.siteSettings.upsert({
        where: { status: String(clean.status) },
        update: {},
        create: clean as never,
      });
    }
    for (const row of data.heroContent ?? []) {
      const clean = stripTimestamps(row);
      await prisma.heroContent.upsert({
        where: { status: String(clean.status) },
        update: {},
        create: clean as never,
      });
    }
    for (const row of data.lanyardSettings ?? []) {
      const clean = stripTimestamps(row);
      await prisma.lanyardSettings.upsert({
        where: { status: String(clean.status) },
        update: {},
        create: clean as never,
      });
    }
    for (const row of data.aboutContent ?? []) {
      const clean = stripTimestamps(row);
      await prisma.aboutContent.upsert({
        where: { status: String(clean.status) },
        update: {},
        create: clean as never,
      });
    }
    for (const row of data.languagesContent ?? []) {
      const clean = stripTimestamps(row);
      await prisma.languagesContent.upsert({
        where: { status: String(clean.status) },
        update: {},
        create: clean as never,
      });
    }
    for (const row of data.animationSettings ?? []) {
      const clean = stripTimestamps(row);
      await prisma.animationSettings.upsert({
        where: { status: String(clean.status) },
        update: {},
        create: clean as never,
      });
    }
    for (const row of data.themeSettings ?? []) {
      const clean = stripTimestamps(row);
      await prisma.themeSettings.upsert({
        where: { status: String(clean.status) },
        update: {},
        create: clean as never,
      });
    }

    if ((await prisma.skillCategory.count()) === 0) {
      for (const row of data.skillCategories ?? []) {
        await prisma.skillCategory.create({ data: stripTimestamps(row) as never });
      }
      for (const row of data.skills ?? []) {
        await prisma.skill.create({ data: stripTimestamps(row) as never });
      }
    }
    if ((await prisma.project.count()) === 0) {
      for (const row of data.projects ?? []) {
        await prisma.project.create({ data: stripTimestamps(row) as never });
      }
      for (const row of data.projectImages ?? []) {
        await prisma.projectImage.create({ data: stripTimestamps(row) as never });
      }
    }
    if ((await prisma.programmingLanguage.count()) === 0) {
      for (const row of data.programmingLanguages ?? []) {
        await prisma.programmingLanguage.create({ data: stripTimestamps(row) as never });
      }
    }
    if ((await prisma.experience.count()) === 0) {
      for (const row of data.experiences ?? []) {
        await prisma.experience.create({ data: stripTimestamps(row) as never });
      }
    }
    if ((await prisma.education.count()) === 0) {
      for (const row of data.education ?? []) {
        await prisma.education.create({ data: stripTimestamps(row) as never });
      }
    }
    if ((await prisma.socialLink.count()) === 0) {
      for (const row of data.socialLinks ?? []) {
        await prisma.socialLink.create({ data: stripTimestamps(row) as never });
      }
    }
    if ((await prisma.galleryImage.count()) === 0) {
      for (const row of data.galleryImages ?? []) {
        await prisma.galleryImage.create({ data: stripTimestamps(row) as never });
      }
    }

    return true;
  } catch {
    return false;
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@studio.local";
  const adminPassword = process.env.ADMIN_PASSWORD || "StudioAdmin!2026";

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await hashPassword(adminPassword);
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: "Studio Admin",
        passwordHash,
        role: "ADMIN",
      },
    });
  }

  const seededFromSnapshot = await trySeedFromSnapshot();
  if (seededFromSnapshot) {
    return;
  }

  // Site Settings (PUBLISHED + DRAFT)
  for (const status of ["PUBLISHED", "DRAFT"] as const) {
    await prisma.siteSettings.upsert({
      where: { status },
      update: {},
      create: {
        status,
        websiteTitle: "Karya.Lab — Creative Developer & Digital Playground",
        logoText: "KARYA.LAB",
        ownerName: "Your Name",
        mainRole: "Creative Developer & Full-Stack Engineer",
        websiteDescription:
          "Hand-drawn digital playground, interactive 3D web experiences, and experimental Swiss-grid interfaces.",
        email: "hello@example.com",
        availabilityText: "Available for select collaborations",
        isAvailable: true,
        showPlayground: true,
        seoTitle: "Your Name — Creative Developer & 3D Web Portfolio",
        seoDescription:
          "Portfolio of a creative developer blending hand-drawn visual identity, interactive 3D scenes, and full-stack engineering.",
      },
    });

    await prisma.heroContent.upsert({
      where: { status },
      update: {},
      create: {
        status,
        greeting: "Hello, curious mind —",
        heading: "CRAFTING TACTILE DIGITAL WORLDS",
        subheading: "Hand-Drawn Playground × Interactive 3D × Swiss Precision",
        description:
          "I build expressive web applications where sketchy human warmth meets spatial 3D engineering and crisp editorial typography.",
        primaryCtaLabel: "View My Work",
        primaryCtaUrl: "#works",
        secondaryCtaLabel: "Contact Me",
        secondaryCtaUrl: "#contact",
        availabilityStatus: "Open for creative & full-stack projects",
        hero3dScene: "lanyard",
      },
    });

    await prisma.lanyardSettings.upsert({
      where: { status },
      update: {},
      create: {
        status,
        enabled: true,
        imageFit: "cover",
        cardColor: "#FFFDF9",
        strapColor: "#2B59FF",
        orientation: "portrait",
        finish: "glossy",
        metal: "silver",
        anchor: "center",
        size: 1.0,
        strapLength: 1.0,
        strapWidth: 1.0,
        gravity: 1.0,
        damping: 1.0,
        elasticity: 1.0,
        breeze: 1.0,
        interactive: true,
        intro: true,
        cardName: "Your Name",
        cardRole: "Creative Developer & Full-Stack",
      },
    });

    await prisma.aboutContent.upsert({
      where: { status },
      update: {},
      create: {
        status,
        introTitle: "A sketchbook mindset inside a modern browser.",
        biography:
          "Every interface starts on paper—rough arrows, margin notes, and imperfect circles—before evolving into type-safe full-stack systems and interactive WebGL scenes. Edit this biography anytime from the hidden Studio CMS.",
        workingPhilosophy:
          "Software should feel tactile, intentional, and alive—never like a generic template.",
        currentFocus:
          "Exploring React Three Fiber shaders, GSAP choreography, and editorial web typography.",
        annotation: "sketchbook notes & craft",
        metadataLabel: "PROFILE // CREATIVE ENGINEERING",
        interests: JSON.stringify([
          "Interactive 3D & Shaders",
          "Editorial Typography",
          "Hand-Drawn Illustration",
          "Full-Stack Architecture",
          "Creative Coding",
        ]),
        statistics: JSON.stringify([
          { label: "Focus", value: "3D + Web", annotation: "primary craft" },
          { label: "Approach", value: "Custom", annotation: "zero templates" },
          { label: "Status", value: "Editable", annotation: "via /studio" },
        ]),
      },
    });

    await prisma.languagesContent.upsert({
      where: { status },
      update: {},
      create: {
        status,
        sectionTitle: "PROGRAMMING LANGUAGES",
        subtitle: "A constantly evolving technical vocabulary.",
        annotation: "technical archive",
      },
    });

    await prisma.animationSettings.upsert({
      where: { status },
      update: {},
      create: {
        status,
        gsapEnabled: true,
        smoothScrollEnabled: true,
        scenes3dEnabled: true,
        cards3dEnabled: true,
        parallaxEnabled: true,
        customCursorEnabled: true,
        particlesEnabled: true,
        doodleAnimationsEnabled: true,
        pageTransitionsEnabled: true,
        intensity: "balanced",
        strokeTextEnabled: true,
        strokeTextContent: "SWISS ATELIER",
        strokeTextPlacement: "hero-about-projects",
        strokeTextSize: 112,
        strokeTextWidth: 1.25,
        strokeTextColor: "",
        strokeTextOpacity: 0.22,
      },
    });

    await prisma.themeSettings.upsert({
      where: { status },
      update: {},
      create: {
        status,
        defaultTheme: "light",
        lightPrimary: "#1A1A20",
        lightAccent: "#2B59FF",
        lightBackground: "#F6F3EB",
        lightPaper: "#FDFBF5",
        lightMuted: "#5B5B67",
        lightSecondary: "#D95D2B",
        lightLavender: "#DCD4FF",
        darkPrimary: "#F3F0E8",
        darkAccent: "#9D7BFF",
        darkBackground: "#101014",
        darkPaper: "#17171D",
        darkMuted: "#9C9CAA",
        darkSecondary: "#EB7C4E",
        darkLavender: "#292244",
        displayFont: "Syne",
        bodyFont: "Space Grotesk",
        handwrittenFont: "Caveat",
        borderStyle: "hand-drawn",
        roundedness: 14,
        textureIntensity: 35,
        doodleVisibility: true,
        customCursor: true,
        background3dVisibility: true,
      },
    });
  }

  // Skill Categories & Skills
  const existingCategories = await prisma.skillCategory.count();
  if (existingCategories === 0) {
    const categories = [
      {
        name: "Frontend",
        slug: "frontend",
        label: "Interfaces & Motion",
        sortOrder: 1,
        skills: [
          { name: "Next.js", icon: "Layers", description: "App Router & SSR", sortOrder: 1 },
          { name: "React", icon: "Atom", description: "Interactive UI systems", sortOrder: 2 },
          { name: "Tailwind CSS", icon: "Palette", description: "Design tokens & layout", sortOrder: 3 },
          { name: "GSAP & Lenis", icon: "Sparkles", description: "Scroll choreography", sortOrder: 4 },
        ],
      },
      {
        name: "Backend",
        slug: "backend",
        label: "APIs & Auth",
        sortOrder: 2,
        skills: [
          { name: "Node.js", icon: "Server", description: "Runtime & APIs", sortOrder: 1 },
          { name: "REST & Route Handlers", icon: "Webhook", description: "Server endpoints", sortOrder: 2 },
          { name: "Authentication", icon: "ShieldCheck", description: "Sessions & hashing", sortOrder: 3 },
        ],
      },
      {
        name: "Database",
        slug: "database",
        label: "Data & Storage",
        sortOrder: 3,
        skills: [
          { name: "Prisma ORM", icon: "Database", description: "Typed schema & queries", sortOrder: 1 },
          { name: "SQLite / PostgreSQL", icon: "HardDrive", description: "Relational modeling", sortOrder: 2 },
        ],
      },
      {
        name: "Programming Languages",
        slug: "languages",
        label: "Core Languages",
        sortOrder: 4,
        skills: [
          { name: "TypeScript", icon: "FileCode2", description: "Type-safe architecture", sortOrder: 1 },
          { name: "JavaScript", icon: "Braces", description: "Web & 3D scripting", sortOrder: 2 },
          { name: "GLSL", icon: "Cpu", description: "Custom shaders", sortOrder: 3 },
        ],
      },
      {
        name: "Tools & Technologies",
        slug: "tools",
        label: "Workflow",
        sortOrder: 5,
        skills: [
          { name: "Git & GitHub", icon: "GitBranch", description: "Version control", sortOrder: 1 },
          { name: "Zod & React Hook Form", icon: "CheckSquare", description: "Schema validation", sortOrder: 2 },
        ],
      },
      {
        name: "Creative Tools",
        slug: "creative",
        label: "3D & Sketchbook",
        sortOrder: 6,
        skills: [
          { name: "Three.js & R3F", icon: "Box", description: "Real-time WebGL", sortOrder: 1 },
          { name: "Motion", icon: "Wand2", description: "Micro-interactions", sortOrder: 2 },
          { name: "SVG & Doodles", icon: "PenTool", description: "Hand-drawn vector art", sortOrder: 3 },
        ],
      },
    ];

    for (const cat of categories) {
      await prisma.skillCategory.create({
        data: {
          name: cat.name,
          slug: cat.slug,
          label: cat.label,
          sortOrder: cat.sortOrder,
          skills: {
            create: cat.skills,
          },
        },
      });
    }
  }

  // Starter Projects (clearly customizable in Studio CMS)
  const existingProjects = await prisma.project.count();
  if (existingProjects === 0) {
    await prisma.project.createMany({
      data: [
        {
          slug: "kinetic-sketchbook-3d",
          title: "Kinetic Sketchbook 3D",
          shortDescription:
            "An experimental WebGL canvas blending hand-drawn SVG strokes with reactive 3D geometry.",
          overview:
            "A starter showcase entry demonstrating the dynamic project detail layout. Replace this with your own real project details, screenshots, and links in Studio CMS.",
          challenge:
            "Balancing expressive 3D geometry and smooth scroll choreography without sacrificing frame rate on mobile devices.",
          solution:
            "Lazy-loaded React Three Fiber canvases, instanced particles, and reduced-motion fallbacks.",
          features: JSON.stringify([
            "Mouse-reactive 3D sculpture",
            "Hand-drawn SVG border system",
            "Responsive WebGL fallback",
          ]),
          category: "Creative 3D Web",
          technologies: JSON.stringify(["Next.js", "Three.js", "GSAP", "TypeScript"]),
          completionDate: "Starter Entry",
          featured: true,
          status: "PUBLISHED",
          sortOrder: 1,
          accentColor: "#2B59FF",
        },
        {
          slug: "swiss-editorial-grid",
          title: "Swiss Editorial Playground",
          shortDescription:
            "Asymmetric typography experiments paired with tactile paper textures and magnetic interactions.",
          overview:
            "A starter project showcasing editorial layout contrast, custom cursor labels, and GSAP text masking.",
          challenge:
            "Creating a playful hand-drawn aesthetic that still maintains crisp Swiss grid hierarchy.",
          solution:
            "Strict three-font pairing with intentional whitespace and restrained accent highlights.",
          features: JSON.stringify([
            "Editorial typography hierarchy",
            "3D perspective tilt cards",
            "Theme-aware color tokens",
          ]),
          category: "Experimental UI",
          technologies: JSON.stringify(["React", "Tailwind CSS", "Motion", "Lenis"]),
          completionDate: "Starter Entry",
          featured: true,
          status: "PUBLISHED",
          sortOrder: 2,
          accentColor: "#FF7A45",
        },
        {
          slug: "studio-cms-architecture",
          title: "Hidden Studio CMS",
          shortDescription:
            "Full-stack content, theme, and animation management system with draft/published live preview.",
          overview:
            "Built directly into this portfolio so every section, skill, project, and visual setting can be edited without touching code.",
          challenge:
            "Supporting live desktop/mobile preview and persistent SQLite storage with strict admin authentication.",
          solution:
            "Protected /studio routes via signed HTTP-only cookies, Prisma ORM, and draft/published snapshots.",
          features: JSON.stringify([
            "Authenticated /studio dashboard",
            "Draft vs Published live preview",
            "Local image upload & gallery manager",
          ]),
          category: "Full-Stack System",
          technologies: JSON.stringify(["Prisma", "SQLite", "Zod", "Next.js"]),
          completionDate: "Starter Entry",
          featured: true,
          status: "PUBLISHED",
          sortOrder: 3,
          accentColor: "#9D7BFF",
        },
      ],
    });
  }

  // Starter Programming Languages (documented in starter codebase, no fabricated levels)
  const existingLanguages = await prisma.programmingLanguage.count();
  if (existingLanguages === 0) {
    const starterProjects = await prisma.project.findMany({
      select: { id: true, slug: true },
    });
    const bySlug = new Map(starterProjects.map((p) => [p.slug, p.id]));

    await prisma.programmingLanguage.createMany({
      data: [
        {
          name: "TypeScript",
          logoKey: "typescript",
          accentColor: "#3178C6",
          description:
            "Primary language for type-safe full-stack web architecture, API validation, and interactive UI state.",
          experienceLevel: null,
          relatedProjectId: bySlug.get("kinetic-sketchbook-3d") ?? null,
          sortOrder: 0,
          isPublished: true,
        },
        {
          name: "JavaScript",
          logoKey: "javascript",
          accentColor: "#EAB308",
          description:
            "Browser scripting, animation timelines, DOM choreography, and real-time interactive behaviors.",
          experienceLevel: null,
          relatedProjectId: bySlug.get("swiss-editorial-grid") ?? null,
          sortOrder: 1,
          isPublished: true,
        },
        {
          name: "SQL",
          logoKey: "sql",
          accentColor: "#0EA5E9",
          description:
            "Relational data modeling and structured queries backing the portfolio CMS and content persistence.",
          experienceLevel: null,
          relatedProjectId: bySlug.get("studio-cms-architecture") ?? null,
          sortOrder: 2,
          isPublished: true,
        },
      ],
    });
  }

  // Starter Social Links
  const existingSocials = await prisma.socialLink.count();
  if (existingSocials === 0) {
    await prisma.socialLink.createMany({
      data: [
        {
          platform: "GitHub",
          label: "GitHub",
          url: "https://github.com",
          icon: "Github",
          sortOrder: 1,
          isPublished: true,
        },
        {
          platform: "LinkedIn",
          label: "LinkedIn",
          url: "https://linkedin.com",
          icon: "Linkedin",
          sortOrder: 2,
          isPublished: true,
        },
        {
          platform: "Email",
          label: "Email",
          url: "mailto:hello@example.com",
          icon: "Mail",
          sortOrder: 3,
          isPublished: true,
        },
      ],
    });
  }
}
