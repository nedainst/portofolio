import { NextResponse } from "next/server";
import { revalidatePortfolioCache } from "@/lib/revalidate";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();

    const slug =
      body.slug ||
      String(body.title || "project")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const created = await prisma.project.create({
      data: {
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        title: body.title || "Untitled Project",
        shortDescription: body.shortDescription || "",
        overview: body.overview || "",
        challenge: body.challenge || "",
        solution: body.solution || "",
        features: JSON.stringify(body.featuresList || []),
        thumbnail: body.thumbnail || null,
        category: body.category || "Web App",
        technologies: JSON.stringify(body.technologiesList || []),
        projectUrl: body.projectUrl || null,
        githubUrl: body.githubUrl || null,
        completionDate: body.completionDate || null,
        featured: Boolean(body.featured),
        status: body.status || "PUBLISHED",
        sortOrder: Number(body.sortOrder ?? 0),
        accentColor: body.accentColor || "#2B59FF",
      },
    });

    revalidatePortfolioCache();
    return NextResponse.json({ ok: true, project: created }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();

    if (Array.isArray(body.reorder)) {
      await Promise.all(
        body.reorder.map((item: { id: string; sortOrder: number }) =>
          prisma.project.update({
            where: { id: item.id },
            data: { sortOrder: item.sortOrder },
          })
        )
      );
      revalidatePortfolioCache();
      return NextResponse.json({ ok: true });
    }

    const updated = await prisma.project.update({
      where: { id: body.id },
      data: {
        slug: body.slug,
        title: body.title,
        shortDescription: body.shortDescription,
        overview: body.overview,
        challenge: body.challenge,
        solution: body.solution,
        features: JSON.stringify(body.featuresList || []),
        thumbnail: body.thumbnail || null,
        category: body.category,
        technologies: JSON.stringify(body.technologiesList || []),
        projectUrl: body.projectUrl || null,
        githubUrl: body.githubUrl || null,
        completionDate: body.completionDate || null,
        featured: Boolean(body.featured),
        status: body.status || "PUBLISHED",
        sortOrder: Number(body.sortOrder ?? 0),
        accentColor: body.accentColor || "#2B59FF",
      },
    });

    revalidatePortfolioCache([
      `/projects/${updated.slug}`,
      `/works/films/${updated.slug}`,
    ]);
    return NextResponse.json({ ok: true, project: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }
    await prisma.project.delete({ where: { id } });
    revalidatePortfolioCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
