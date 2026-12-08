import { NextResponse } from "next/server";
import { revalidatePortfolioCache } from "@/lib/revalidate";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { action, siteSettings, heroContent, lanyardSettings, aboutContent, languagesContent, animationSettings, themeSettings } = body;

    if (action === "discard") {
      const [pubSite, pubHero, pubLanyard, pubAbout, pubLang, pubAnim, pubTheme] = await Promise.all([
        prisma.siteSettings.findUnique({ where: { status: "PUBLISHED" } }),
        prisma.heroContent.findUnique({ where: { status: "PUBLISHED" } }),
        prisma.lanyardSettings.findUnique({ where: { status: "PUBLISHED" } }),
        prisma.aboutContent.findUnique({ where: { status: "PUBLISHED" } }),
        prisma.languagesContent.findUnique({ where: { status: "PUBLISHED" } }),
        prisma.animationSettings.findUnique({ where: { status: "PUBLISHED" } }),
        prisma.themeSettings.findUnique({ where: { status: "PUBLISHED" } }),
      ]);

      if (pubSite) {
        const { id: _id, status: _s, updatedAt: _u, ...rest } = pubSite;
        await prisma.siteSettings.update({ where: { status: "DRAFT" }, data: rest });
      }
      if (pubHero) {
        const { id: _id, status: _s, updatedAt: _u, ...rest } = pubHero;
        await prisma.heroContent.update({ where: { status: "DRAFT" }, data: rest });
      }
      if (pubLanyard) {
        const { id: _id, status: _s, updatedAt: _u, ...rest } = pubLanyard;
        await prisma.lanyardSettings.update({ where: { status: "DRAFT" }, data: rest });
      }
      if (pubAbout) {
        const { id: _id, status: _s, updatedAt: _u, ...rest } = pubAbout;
        await prisma.aboutContent.update({ where: { status: "DRAFT" }, data: rest });
      }
      if (pubLang) {
        const { id: _id, status: _s, updatedAt: _u, ...rest } = pubLang;
        await prisma.languagesContent.update({ where: { status: "DRAFT" }, data: rest });
      }
      if (pubAnim) {
        const { id: _id, status: _s, updatedAt: _u, ...rest } = pubAnim;
        await prisma.animationSettings.update({ where: { status: "DRAFT" }, data: rest });
      }
      if (pubTheme) {
        const { id: _id, status: _s, updatedAt: _u, ...rest } = pubTheme;
        await prisma.themeSettings.update({ where: { status: "DRAFT" }, data: rest });
      }

      return NextResponse.json({ ok: true, action: "discarded" });
    }

    const targetStatuses = action === "publish" ? ["DRAFT", "PUBLISHED"] : ["DRAFT"];

    for (const targetStatus of targetStatuses) {
      if (siteSettings) {
        await prisma.siteSettings.update({
          where: { status: targetStatus },
          data: {
            websiteTitle: siteSettings.websiteTitle,
            logoText: siteSettings.logoText,
            logoImage: siteSettings.logoImage ?? null,
            favicon: siteSettings.favicon ?? null,
            ownerName: siteSettings.ownerName,
            mainRole: siteSettings.mainRole,
            websiteDescription: siteSettings.websiteDescription,
            email: siteSettings.email,
            availabilityText: siteSettings.availabilityText,
            isAvailable: Boolean(siteSettings.isAvailable),
            showPlayground: Boolean(siteSettings.showPlayground),
            seoTitle: siteSettings.seoTitle,
            seoDescription: siteSettings.seoDescription,
            ogImage: siteSettings.ogImage ?? null,
            sectionCopy: siteSettings.sectionCopyConfig
              ? JSON.stringify(siteSettings.sectionCopyConfig)
              : siteSettings.sectionCopy ?? "{}",
          },
        });
      }

      if (heroContent) {
        await prisma.heroContent.update({
          where: { status: targetStatus },
          data: {
            greeting: heroContent.greeting,
            heading: heroContent.heading,
            subheading: heroContent.subheading,
            description: heroContent.description,
            profileImage: heroContent.profileImage ?? null,
            primaryCtaLabel: heroContent.primaryCtaLabel,
            primaryCtaUrl: heroContent.primaryCtaUrl,
            secondaryCtaLabel: heroContent.secondaryCtaLabel,
            secondaryCtaUrl: heroContent.secondaryCtaUrl,
            availabilityStatus: heroContent.availabilityStatus,
            hero3dScene: heroContent.hero3dScene || "lanyard",
          },
        });
      }

      if (lanyardSettings) {
        await prisma.lanyardSettings.update({
          where: { status: targetStatus },
          data: {
            enabled: Boolean(lanyardSettings.enabled),
            frontImage: lanyardSettings.frontImage ?? null,
            backImage: lanyardSettings.backImage ?? null,
            strapImage: lanyardSettings.strapImage ?? null,
            imageFit: lanyardSettings.imageFit || "cover",
            cardColor: lanyardSettings.cardColor || "#FFFDF9",
            strapColor: lanyardSettings.strapColor || "#2B59FF",
            orientation: lanyardSettings.orientation || "portrait",
            finish: lanyardSettings.finish || "glossy",
            metal: lanyardSettings.metal || "silver",
            anchor: lanyardSettings.anchor || "center",
            size: Number(lanyardSettings.size ?? 1.0),
            strapLength: Number(lanyardSettings.strapLength ?? 1.0),
            strapWidth: Number(lanyardSettings.strapWidth ?? 1.0),
            gravity: Number(lanyardSettings.gravity ?? 1.0),
            damping: Number(lanyardSettings.damping ?? 1.0),
            elasticity: Number(lanyardSettings.elasticity ?? 1.0),
            breeze: Number(lanyardSettings.breeze ?? 1.0),
            interactive: Boolean(lanyardSettings.interactive),
            intro: Boolean(lanyardSettings.intro),
            profilePhoto: lanyardSettings.profilePhoto ?? null,
            personalLogo: lanyardSettings.personalLogo ?? null,
            cardName: lanyardSettings.cardName || "",
            cardRole: lanyardSettings.cardRole || "",
          },
        });
      }

      if (aboutContent) {
        await prisma.aboutContent.update({
          where: { status: targetStatus },
          data: {
            introTitle: aboutContent.introTitle,
            biography: aboutContent.biography,
            workingPhilosophy: aboutContent.workingPhilosophy,
            currentFocus: aboutContent.currentFocus,
            profileImage: aboutContent.profileImage ?? null,
            annotation: aboutContent.annotation || "",
            metadataLabel: aboutContent.metadataLabel || "",
            interests: JSON.stringify(aboutContent.interestsList || []),
            statistics: JSON.stringify(aboutContent.statisticsList || []),
          },
        });
      }

      if (languagesContent) {
        await prisma.languagesContent.update({
          where: { status: targetStatus },
          data: {
            sectionTitle: languagesContent.sectionTitle || "PROGRAMMING LANGUAGES",
            subtitle: languagesContent.subtitle || "",
            annotation: languagesContent.annotation || "",
          },
        });
      }

      if (animationSettings) {
        await prisma.animationSettings.update({
          where: { status: targetStatus },
          data: {
            gsapEnabled: Boolean(animationSettings.gsapEnabled),
            smoothScrollEnabled: Boolean(animationSettings.smoothScrollEnabled),
            scenes3dEnabled: Boolean(animationSettings.scenes3dEnabled),
            cards3dEnabled: Boolean(animationSettings.cards3dEnabled),
            parallaxEnabled: Boolean(animationSettings.parallaxEnabled),
            customCursorEnabled: Boolean(animationSettings.customCursorEnabled),
            particlesEnabled: Boolean(animationSettings.particlesEnabled),
            doodleAnimationsEnabled: Boolean(animationSettings.doodleAnimationsEnabled),
            pageTransitionsEnabled: Boolean(animationSettings.pageTransitionsEnabled),
            intensity: animationSettings.intensity || "balanced",
            strokeTextEnabled:
              animationSettings.strokeTextEnabled !== undefined
                ? Boolean(animationSettings.strokeTextEnabled)
                : true,
            strokeTextContent: String(animationSettings.strokeTextContent ?? "SWISS ATELIER"),
            strokeTextPlacement: String(animationSettings.strokeTextPlacement || "hero-about-projects"),
            strokeTextSize: Number(animationSettings.strokeTextSize ?? 112),
            strokeTextWidth: Number(animationSettings.strokeTextWidth ?? 1.25),
            strokeTextColor: String(animationSettings.strokeTextColor ?? ""),
            strokeTextOpacity: Number(animationSettings.strokeTextOpacity ?? 0.22),
          },
        });
      }

      if (themeSettings) {
        await prisma.themeSettings.update({
          where: { status: targetStatus },
          data: {
            defaultTheme: themeSettings.defaultTheme || "light",
            lightPrimary: themeSettings.lightPrimary || "#1A1A20",
            lightAccent: themeSettings.lightAccent || "#2B59FF",
            lightBackground: themeSettings.lightBackground || "#F6F3EB",
            lightPaper: themeSettings.lightPaper || "#FDFBF5",
            lightMuted: themeSettings.lightMuted || "#5B5B67",
            lightSecondary: themeSettings.lightSecondary || "#D95D2B",
            lightLavender: themeSettings.lightLavender || "#DCD4FF",
            darkPrimary: themeSettings.darkPrimary || "#F3F0E8",
            darkAccent: themeSettings.darkAccent || "#9D7BFF",
            darkBackground: themeSettings.darkBackground || "#101014",
            darkPaper: themeSettings.darkPaper || "#17171D",
            darkMuted: themeSettings.darkMuted || "#9C9CAA",
            darkSecondary: themeSettings.darkSecondary || "#EB7C4E",
            darkLavender: themeSettings.darkLavender || "#292244",
            displayFont: themeSettings.displayFont || "Syne",
            bodyFont: themeSettings.bodyFont || "Space Grotesk",
            handwrittenFont: themeSettings.handwrittenFont || "Caveat",
            borderStyle: themeSettings.borderStyle || "hand-drawn",
            roundedness: Number(themeSettings.roundedness ?? 14),
            textureIntensity: Number(themeSettings.textureIntensity ?? 35),
            doodleVisibility: Boolean(themeSettings.doodleVisibility),
            customCursor: Boolean(themeSettings.customCursor),
            background3dVisibility: Boolean(themeSettings.background3dVisibility),
          },
        });
      }
    }

    if (action === "publish") {
      revalidatePortfolioCache();
    }

    return NextResponse.json({ ok: true, action: action || "saved" });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
