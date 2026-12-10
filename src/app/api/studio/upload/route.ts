import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { put } from "@vercel/blob";
import { requireAdmin } from "@/lib/auth";

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/aac",
  "audio/webm",
]);

const MAX_BYTES = 4.4 * 1024 * 1024; // 4.4MB (safe under Vercel 4.5MB serverless limit)

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Use PNG, JPG, WEBP, GIF, SVG, or MP3/WAV/OGG/M4A audio.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 4.4MB limit." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name) || ".png";
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

    const blobToken =
      process.env.BLOB_READ_WRITE_TOKEN ||
      Object.entries(process.env).find(
        ([k, v]) => k.endsWith("_READ_WRITE_TOKEN") && Boolean(v)
      )?.[1];

    const buffer = Buffer.from(await file.arrayBuffer());

    if (blobToken) {
      const blob = await put(`uploads/${safeName}`, buffer, {
        access: "public",
        contentType: file.type,
        addRandomSuffix: false,
        token: blobToken,
      });
      return NextResponse.json({ url: blob.url }, { status: 201 });
    }

    if (process.env.VERCEL) {
      const hasStoreId = Boolean(process.env.BLOB_STORE_ID);
      return NextResponse.json(
        {
          error: hasStoreId
            ? "BLOB_READ_WRITE_TOKEN belum aktif di project Vercel. Di menu Storage -> Blob Store -> Connect, pastikan mencentang 'Add a read-write token env var', lalu Redeploy."
            : "Vercel Blob belum terhubung. Aktifkan Blob Store di dashboard Vercel (centang read-write token), lalu Redeploy.",
        },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    await writeFile(path.join(uploadDir, safeName), buffer);

    return NextResponse.json({ url: `/uploads/${safeName}` }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const detail =
      err instanceof Error ? err.message.slice(0, 180) : "Upload failed";
    return NextResponse.json(
      { error: `Upload gagal: ${detail}` },
      { status: 500 }
    );
  }
}
