"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ExternalLink, Play } from "lucide-react";
import { PublicNavbar } from "@/app/_components/PublicNavbar";
import { T, type Lang } from "@/lib/translations";
import { getYoutubeThumbnail } from "@/lib/youtube";
import type { PublishedSermonDetail } from "@/app/data/user/sermons";

type SermonDetailClientProps = {
  sermon: PublishedSermonDetail;
  user: { name: string; email: string; image?: string | null } | null;
};

function formatSermonDate(date: Date | string | null, lang: Lang): string {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  return d.toLocaleDateString(lang === "am" ? "am-ET" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function SermonDetailClient({
  sermon,
  user,
}: SermonDetailClientProps) {
  const [lang, setLang] = useState<Lang>("en");
  const t = T[lang];

  useEffect(() => {
    const saved = localStorage.getItem("lang");
    if (saved === "am" || saved === "en") setLang(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const switchLang = (next: Lang) => {
    setLang(next);
    localStorage.setItem("lang", next);
  };

  const title = lang === "am" && sermon.titleAm ? sermon.titleAm : sermon.titleEn;
  const description =
    lang === "am" && sermon.descriptionAm
      ? sermon.descriptionAm
      : sermon.descriptionEn;
  const thumbnailUrl = getYoutubeThumbnail(sermon.videoUrl);
  const meta = [sermon.preacher, sermon.scripture].filter(Boolean).join(" · ");
  const formattedDate = formatSermonDate(sermon.publishedAt, lang);

  return (
    <div lang={lang} className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar user={user} lang={lang} onSwitchLang={switchLang} />

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-8">
          <Link
            href="/sermons"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-brand"
          >
            <ChevronLeft className="size-4" />
            {t.sermonsPage.backToSermons}
          </Link>
        </div>

        <div className="mx-auto mt-5 max-w-3xl px-4 sm:px-8">
          <Link
            href={sermon.videoUrl}
            target="_blank"
            rel="noreferrer"
            className="group relative block aspect-video overflow-hidden rounded-2xl bg-[#0F1B2E]"
          >
            {thumbnailUrl && (
              <img
                src={thumbnailUrl}
                alt={title}
                className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-black/20 transition group-hover:bg-black/30" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-white">
                <Play className="size-5 fill-[#0F1B2E] text-[#0F1B2E]" />
              </span>
            </div>
          </Link>

          <span className="mt-6 inline-flex items-center rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
            {t.sermonTypeLabels[sermon.type]} · {t.sermonTopicLabels[sermon.topic]}
          </span>
          <h1 className="mt-4 text-2xl font-bold leading-tight sm:text-3xl">
            {title}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {meta && <span>{meta}</span>}
            {meta && formattedDate && <span className="text-border">•</span>}
            {formattedDate && <span>{formattedDate}</span>}
          </div>

          <Link
            href={sermon.videoUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            {t.sermonsPage.watchOnYoutube}
            <ExternalLink className="size-4" />
          </Link>

          {description && (
            <p className="mt-8 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </main>

      <footer className="mt-auto border-t border-border py-8 text-center text-xs text-muted-foreground">
        {t.ui.footer(new Date().getFullYear())}
      </footer>
    </div>
  );
}
