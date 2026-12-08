import { revalidatePath, revalidateTag } from "next/cache";

export function revalidatePortfolioCache(extraPaths: string[] = []) {
  revalidateTag("portfolio", "max");
  revalidatePath("/");
  revalidatePath("/works/projects");
  revalidatePath("/works/photography");
  revalidatePath("/works/films");
  for (const p of extraPaths) {
    revalidatePath(p);
  }
}
