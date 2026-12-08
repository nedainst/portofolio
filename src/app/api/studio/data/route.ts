import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getPortfolioData } from "@/lib/portfolio";

export async function GET() {
  try {
    await requireAdmin();
    const [draft, published, messages] = await Promise.all([
      getPortfolioData("DRAFT"),
      getPortfolioData("PUBLISHED"),
      prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
    ]);

    return NextResponse.json({ draft, published, messages });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load studio data" }, { status: 500 });
  }
}
