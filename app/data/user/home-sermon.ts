import "server-only";

import { connection } from "next/server";
import { prisma } from "@/lib/db";

const SELECT = {
  id: true,
  titleEn: true,
  titleAm: true,
  slug: true,
  preacher: true,
  scripture: true,
  type: true,
  topic: true,
  videoUrl: true,
  publishedAt: true,
} as const;

/**
 * Returns the sermon to feature on the Home page: whichever row is flagged
 * `isFeatured` (and not past its optional `featuredUntil`), falling back to
 * the most recently published sermon when nothing is flagged.
 */
export async function getHomeSermon() {
  await connection();
  try {
    const featured = await prisma.sermon.findFirst({
      where: {
        isPublished: true,
        isFeatured: true,
        OR: [{ featuredUntil: null }, { featuredUntil: { gt: new Date() } }],
      },
      orderBy: { publishedAt: "desc" },
      select: SELECT,
    });
    if (featured) return featured;

    return await prisma.sermon.findFirst({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
      select: SELECT,
    });
  } catch (error) {
    console.error("Failed to fetch homepage sermon:", error);
    return null;
  }
}

export type HomeSermon = NonNullable<
  Awaited<ReturnType<typeof getHomeSermon>>
>;
