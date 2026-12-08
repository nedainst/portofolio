import { execSync } from "node:child_process";

function run(cmd) {
  execSync(cmd, { stdio: "inherit" });
}

run("npx prisma generate");

const dbUrl = process.env.DATABASE_URL || "";
if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
  console.log("[vercel-build] PostgreSQL DATABASE_URL detected. Pushing Prisma schema...");
  run("npx prisma db push --skip-generate");
} else {
  console.log("[vercel-build] Skipping prisma db push (no PostgreSQL DATABASE_URL set yet).");
}

run("npx next build");
