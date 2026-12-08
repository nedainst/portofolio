import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const created = await prisma.experience.create({
      data: {
        organization: body.organization,
        position: body.position,
        type: body.type || "WORK",
        description: body.description || "",
        startDate: body.startDate,
        endDate: body.endDate || null,
        isCurrent: Boolean(body.isCurrent),
        sortOrder: Number(body.sortOrder ?? 0),
        isPublished: body.isPublished !== false,
      },
    });
    revalidatePath("/");
    return NextResponse.json({ ok: true, experience: created }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to create experience" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const updated = await prisma.experience.update({
      where: { id: body.id },
      data: {
        organization: body.organization,
        position: body.position,
        type: body.type,
        description: body.description,
        startDate: body.startDate,
        endDate: body.endDate || null,
        isCurrent: Boolean(body.isCurrent),
        sortOrder: Number(body.sortOrder ?? 0),
        isPublished: Boolean(body.isPublished),
      },
    });
    revalidatePath("/");
    return NextResponse.json({ ok: true, experience: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update experience" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await prisma.experience.delete({ where: { id } });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete experience" }, { status: 500 });
  }
}
