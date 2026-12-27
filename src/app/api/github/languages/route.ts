import { NextResponse } from "next/server";
import { getGithubAggregatedLanguages } from "@/lib/github-languages";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const usernameParam = searchParams.get("username");

  const result = await getGithubAggregatedLanguages(usernameParam);

  const httpStatus =
    result.status === "ok" || result.status === "empty"
      ? 200
      : result.status === "not_found"
        ? 404
        : result.status === "rate_limited"
          ? 429
          : 502;

  return NextResponse.json(result, {
    status: httpStatus,
    headers: {
      "Cache-Control":
        result.status === "ok" && !result.partialFailure
          ? "public, s-maxage=1800, stale-while-revalidate=3600"
          : "public, s-maxage=120, stale-while-revalidate=300",
    },
  });
}
