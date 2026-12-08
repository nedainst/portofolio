import { NextResponse } from "next/server";
import { revalidatePortfolioCache } from "@/lib/revalidate";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();

    if (body.isCover) {
      await prisma.galleryImage.updateMany({ data: { isCover: false } });
    }

    const count = await prisma.galleryImage.count();
    const created = await prisma.galleryImage.create({
      data: {
        url: body.url,
        title: body.title || "Untitled",
        description: body.description || null,
        category: body.category || "archive",
        isCover: Boolean(body.isCover),
        sortOrder: Number(body.sortOrder ?? count),
        isPublished: body.isPublished !== false,
      },
    });
    revalidatePortfolioCache();
    return NextResponse.json({ ok: true, image: created }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to create gallery image" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();

    if (Array.isArray(body.reorder)) {
      await Promise.all(
        body.reorder.map((item: { id: string; sortOrder: number }) =>
          prisma.galleryImage.update({
            where: { id: item.id },
            data: { sortOrder: item.sortOrder },
          })
        )
      );
      revalidatePortfolioCache();
      return NextResponse.json({ ok: true });
    }

    if (body.isCover === true) {
      await prisma.galleryImage.updateMany({
        where: { id: { not: body.id } },
        data: { isCover: false },
      });
    }

    const updated = await prisma.galleryImage.update({
      where: { id: body.id },
      data: {
        ...(body.url !== undefined ? { url: body.url } : {}),
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.description !== undefined
          ? { description: body.description || null }
          : {}),
        ...(body.category !== undefined
          ? { category: body.category || "archive" }
          : {}),
        ...(body.isCover !== undefined ? { isCover: Boolean(body.isCover) } : {}),
        ...(body.sortOrder !== undefined
          ? { sortOrder: Number(body.sortOrder) }
          : {}),
        ...(body.isPublished !== undefined
          ? { isPublished: Boolean(body.isPublished) }
          : {}),
      },
    });
    revalidatePortfolioCache();
    return NextResponse.json({ ok: true, image: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to update gallery image" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await prisma.galleryImage.delete({ where: { id } });
    revalidatePortfolioCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to delete gallery image" },
      { status: 500 }
    );
  }
}
