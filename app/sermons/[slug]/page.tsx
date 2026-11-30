import { notFound } from "next/navigation";
import { getPublishedSermonBySlug } from "@/app/data/user/sermons";
import { getSession } from "@/lib/get-session";
import SermonDetailClient from "./SermonDetailClient";

interface SermonPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: SermonPageProps) {
  const { slug } = await params;
  const sermon = await getPublishedSermonBySlug(slug);

  if (!sermon) {
    return {
      title: "Sermon Not Found | Geja Kale Hiwot Church",
    };
  }

  return {
    title: `${sermon.titleEn} | Geja Kale Hiwot Church`,
    description: sermon.descriptionEn || undefined,
  };
}

export default async function SermonDetailPage({ params }: SermonPageProps) {
  const { slug } = await params;
  const [session, sermon] = await Promise.all([
    getSession(),
    getPublishedSermonBySlug(slug),
  ]);

  if (!sermon) {
    notFound();
  }

  return (
    <SermonDetailClient
      sermon={sermon}
      user={
        session
          ? {
              name: session.user.name,
              email: session.user.email,
              image: session.user.image,
            }
          : null
      }
    />
  );
}
