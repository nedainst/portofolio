import { NextResponse } from "next/server";
import { revalidatePortfolioCache } from "@/lib/revalidate";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const created = await prisma.socialLink.create({
      data: {
        platform: body.platform,
        label: body.label || body.platform,
        url: body.url,
        icon: body.icon || "Link",
        sortOrder: Number(body.sortOrder ?? 0),
        isPublished: body.isPublished !== false,
      },
    });
    revalidatePortfolioCache();
    return NextResponse.json({ ok: true, social: created }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to create social link" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const updated = await prisma.socialLink.update({
      where: { id: body.id },
      data: {
        platform: body.platform,
        label: body.label,
        url: body.url,
        icon: body.icon,
        sortOrder: Number(body.sortOrder ?? 0),
        isPublished: body.isPublished !== false,
      },
    });
    revalidatePortfolioCache();
    return NextResponse.json({ ok: true, social: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update social link" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await prisma.socialLink.delete({ where: { id } });
    revalidatePortfolioCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete social link" }, { status: 500 });
  }
}
