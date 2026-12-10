import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

const updateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["OPEN", "PLANNED", "DONE", "HIDDEN"]).optional(),
  ownerReply: z.string().max(1500).nullable().optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    const items = await prisma.feedbackItem.findMany({
      where: {
        id: { notIn: ["site-portfolio-upvote", "site-portfolio-views"] },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return NextResponse.json({
      items: items.map((row) => ({
        ...row,
        upvotes: Number(row.upvotes) || 0,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      })),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to load feedback" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { id, status, ownerReply } = parsed.data;
    const data: { status?: string; ownerReply?: string | null } = {};
    if (status !== undefined) data.status = status;
    if (ownerReply !== undefined) {
      data.ownerReply = ownerReply && ownerReply.trim() ? ownerReply.trim() : null;
    }

    await prisma.feedbackItem.update({
      where: { id },
      data,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to update feedback" },
      { status: 500 }
    );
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
    await prisma.feedbackItem.delete({
      where: { id },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to delete feedback" },
      { status: 500 }
    );
  }
}
