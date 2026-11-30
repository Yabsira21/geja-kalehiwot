import "server-only";

import { connection } from "next/server";
import { prisma } from "@/lib/db";

export async function getPublishedSermons() {
  await connection();
  try {
    return await prisma.sermon.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
      select: {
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
      },
    });
  } catch (error) {
    console.error("Failed to fetch sermons:", error);
    return null;
  }
}

export type PublishedSermon = NonNullable<
  Awaited<ReturnType<typeof getPublishedSermons>>
>[number];

export async function getPublishedSermonBySlug(slug: string) {
  await connection();
  try {
    return await prisma.sermon.findFirst({
      where: { slug, isPublished: true },
      select: {
        id: true,
        titleEn: true,
        titleAm: true,
        slug: true,
        preacher: true,
        scripture: true,
        descriptionEn: true,
        descriptionAm: true,
        duration: true,
        type: true,
        topic: true,
        videoUrl: true,
        publishedAt: true,
      },
    });
  } catch (error) {
    console.error(`Failed to fetch sermon for slug "${slug}":`, error);
    return null;
  }
}

export type PublishedSermonDetail = NonNullable<
  Awaited<ReturnType<typeof getPublishedSermonBySlug>>
>;
