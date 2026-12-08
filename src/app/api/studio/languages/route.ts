import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const count = await prisma.programmingLanguage.count();

    const created = await prisma.programmingLanguage.create({
      data: {
        name: body.name || "Untitled Language",
        logoKey: body.logoKey || null,
        accentColor: body.accentColor || null,
        description: body.description || "",
        experienceLevel: body.experienceLevel || null,
        relatedProjectId: body.relatedProjectId || null,
        sortOrder: Number(body.sortOrder ?? count),
        isPublished: body.isPublished !== false,
      },
    });
    revalidatePath("/");
    return NextResponse.json({ ok: true, language: created }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to create programming language" },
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
          prisma.programmingLanguage.update({
            where: { id: item.id },
            data: { sortOrder: item.sortOrder },
          })
        )
      );
      revalidatePath("/");
      return NextResponse.json({ ok: true });
    }

    const updated = await prisma.programmingLanguage.update({
      where: { id: body.id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.logoKey !== undefined
          ? { logoKey: body.logoKey || null }
          : {}),
        ...(body.accentColor !== undefined
          ? { accentColor: body.accentColor || null }
          : {}),
        ...(body.description !== undefined
          ? { description: body.description }
          : {}),
        ...(body.experienceLevel !== undefined
          ? { experienceLevel: body.experienceLevel || null }
          : {}),
        ...(body.relatedProjectId !== undefined
          ? { relatedProjectId: body.relatedProjectId || null }
          : {}),
        ...(body.sortOrder !== undefined
          ? { sortOrder: Number(body.sortOrder) }
          : {}),
        ...(body.isPublished !== undefined
          ? { isPublished: Boolean(body.isPublished) }
          : {}),
      },
    });
    revalidatePath("/");
    return NextResponse.json({ ok: true, language: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to update programming language" },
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
    await prisma.programmingLanguage.delete({ where: { id } });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to delete programming language" },
      { status: 500 }
    );
  }
}
