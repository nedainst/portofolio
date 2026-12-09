import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./db";
import { ensureSeeded } from "./seed";
import { mergeSectionCopy } from "./section-copy";
import { isShortFilmProject } from "./works";

export type PortfolioStatus = "PUBLISHED" | "DRAFT";

export interface StatisticItem {
  label: string;
  value: string;
  annotation?: string;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function fetchPortfolioDataUncached(status: PortfolioStatus = "PUBLISHED") {
  const queryAll = () =>
    Promise.all([
      prisma.siteSettings.findUnique({ where: { status } }),
      prisma.heroContent.findUnique({ where: { status } }),
      prisma.lanyardSettings.findUnique({ where: { status } }),
      prisma.aboutContent.findUnique({ where: { status } }),
      prisma.languagesContent.findUnique({ where: { status } }),
      prisma.programmingLanguage.findMany({
        where: status === "PUBLISHED" ? { isPublished: true } : undefined,
        orderBy: { sortOrder: "asc" },
        include: {
          relatedProject: {
            select: {
              id: true,
              slug: true,
              title: true,
              thumbnail: true,
              category: true,
              accentColor: true,
            },
          },
        },
      }),
      prisma.skillCategory.findMany({
        orderBy: { sortOrder: "asc" },
        include: {
          skills: {
            where: status === "PUBLISHED" ? { isPublished: true } : undefined,
            orderBy: { sortOrder: "asc" },
          },
        },
      }),
      prisma.project.findMany({
        where: status === "PUBLISHED" ? { status: "PUBLISHED" } : undefined,
        orderBy: { sortOrder: "asc" },
        include: {
          images: { orderBy: { sortOrder: "asc" } },
        },
      }),
      prisma.experience.findMany({
        where: status === "PUBLISHED" ? { isPublished: true } : undefined,
        orderBy: { sortOrder: "asc" },
      }),
      prisma.education.findMany({
        where: status === "PUBLISHED" ? { isPublished: true } : undefined,
        orderBy: { sortOrder: "asc" },
      }),
      prisma.socialLink.findMany({
        where: status === "PUBLISHED" ? { isPublished: true } : undefined,
        orderBy: { sortOrder: "asc" },
      }),
      prisma.galleryImage.findMany({
        where: status === "PUBLISHED" ? { isPublished: true } : undefined,
        orderBy: { sortOrder: "asc" },
      }),
      prisma.animationSettings.findUnique({ where: { status } }),
      prisma.themeSettings.findUnique({ where: { status } }),
    ]);

  let result = await queryAll();
  if (!result[0] || !result[1] || !result[13]) {
    await ensureSeeded();
    result = await queryAll();
  }

  const [
    siteSettings,
    heroContent,
    lanyardSettings,
    aboutContent,
    languagesContent,
    programmingLanguages,
    skillCategories,
    projects,
    experiences,
    education,
    socialLinks,
    galleryImages,
    animationSettings,
    themeSettings,
  ] = result;

  return {
    siteSettings: {
      ...siteSettings!,
      sectionCopyConfig: mergeSectionCopy(siteSettings?.sectionCopy),
    },
    heroContent: heroContent!,
    lanyardSettings: lanyardSettings!,
    languagesContent: languagesContent!,
    programmingLanguages,
    aboutContent: {
      ...aboutContent!,
      interestsList: safeJsonParse<string[]>(aboutContent?.interests, []),
      statisticsList: safeJsonParse<StatisticItem[]>(aboutContent?.statistics, []),
    },
    skillCategories,
    projects: projects.map((p) => ({
      ...p,
      featuresList: safeJsonParse<string[]>(p.features, []),
      technologiesList: safeJsonParse<string[]>(p.technologies, []),
    })),
    experiences,
    education,
    socialLinks,
    galleryImages,
    animationSettings: animationSettings!,
    themeSettings: themeSettings!,
  };
}

async function getCachedPublishedPortfolioData() {
  "use cache";
  cacheTag("portfolio");
  cacheLife({ stale: 60, revalidate: 120, expire: 3600 });
  return fetchPortfolioDataUncached("PUBLISHED");
}

export const getPortfolioData = cache(
  async (status: PortfolioStatus = "PUBLISHED") => {
    if (status === "PUBLISHED") {
      return getCachedPublishedPortfolioData();
    }
    return fetchPortfolioDataUncached(status);
  }
);

export type PortfolioData = Awaited<ReturnType<typeof getPortfolioData>>;

export async function getProjectBySlug(slug: string) {
  await ensureSeeded();

  const project = await prisma.project.findUnique({
    where: { slug },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });

  if (!project || project.status !== "PUBLISHED") {
    return null;
  }

  const [allPublished, themeSettings, siteSettings] = await Promise.all([
    prisma.project.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, title: true, category: true },
    }),
    prisma.themeSettings.findUnique({ where: { status: "PUBLISHED" } }),
    prisma.siteSettings.findUnique({
      where: { status: "PUBLISHED" },
      select: { sectionCopy: true },
    }),
  ]);

  const codeProjects = allPublished.filter((p) => !isShortFilmProject(p));
  const idx = codeProjects.findIndex((p) => p.slug === slug);
  const prevProject =
    codeProjects.length > 1
      ? codeProjects[(idx - 1 + codeProjects.length) % codeProjects.length]
      : null;
  const nextProject =
    codeProjects.length > 1
      ? codeProjects[(idx + 1) % codeProjects.length]
      : null;

  return {
    project: {
      ...project,
      featuresList: safeJsonParse<string[]>(project.features, []),
      technologiesList: safeJsonParse<string[]>(project.technologies, []),
    },
    prevProject,
    nextProject,
    themeSettings: themeSettings!,
    projectDetailCopy: mergeSectionCopy(siteSettings?.sectionCopy).projectDetail,
  };
}

export async function getShortFilmBySlug(slug: string) {
  const film = await prisma.project.findUnique({
    where: { slug },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });

  if (!film || film.status !== "PUBLISHED" || !isShortFilmProject(film)) {
    return null;
  }

  const allPublished = await prisma.project.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, title: true, category: true, completionDate: true },
  });
  const allFilms = allPublished.filter((p) => isShortFilmProject(p));
  const idx = allFilms.findIndex((p) => p.slug === slug);

  const prevFilm =
    allFilms.length > 1
      ? allFilms[(idx - 1 + allFilms.length) % allFilms.length]
      : null;
  const nextFilm =
    allFilms.length > 1
      ? allFilms[(idx + 1) % allFilms.length]
      : null;

  return {
    film: {
      ...film,
      featuresList: safeJsonParse<string[]>(film.features, []),
      technologiesList: safeJsonParse<string[]>(film.technologies, []),
    },
    index: idx >= 0 ? idx + 1 : 1,
    total: allFilms.length || 1,
    prevFilm,
    nextFilm,
  };
}
