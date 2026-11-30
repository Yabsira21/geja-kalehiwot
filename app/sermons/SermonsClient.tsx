"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Play, Video } from "lucide-react";
import { PublicNavbar } from "@/app/_components/PublicNavbar";
import { T, type Lang } from "@/lib/translations";
import { getYoutubeThumbnail } from "@/lib/youtube";
import type { PublishedSermon } from "@/app/data/user/sermons";
import type { SermonType, SermonTopic } from "@/lib/generated/prisma/client";

type SermonsClientProps = {
  sermons: PublishedSermon[] | null;
  user: {
    name: string;
    email: string;
    image?: string | null;
  } | null;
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

export default function SermonsClient({ sermons, user }: SermonsClientProps) {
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

  const [search, setSearch] = useState("");
  const [type, setType] = useState<SermonType | "ALL">("ALL");
  const [topic, setTopic] = useState<SermonTopic | "ALL">("ALL");

  const allSermons = sermons ?? [];

  const sermonList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allSermons.filter((s) => {
      if (type !== "ALL" && s.type !== type) return false;
      if (topic !== "ALL" && s.topic !== topic) return false;
      if (!q) return true;
      const haystack = [s.titleEn, s.titleAm, s.preacher, s.scripture]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allSermons, search, type, topic]);

  const hasActiveFilters = search.trim() !== "" || type !== "ALL" || topic !== "ALL";

  const clearFilters = () => {
    setSearch("");
    setType("ALL");
    setTopic("ALL");
  };

  return (
    <div lang={lang} className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar user={user} lang={lang} onSwitchLang={switchLang} />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-8">
          <h1 className="text-3xl font-bold sm:text-4xl">
            {t.sermonsPage.title}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            {t.sermonsPage.subtitle}
          </p>
        </div>

        {allSermons.length > 0 && (
          <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-8">
            <div className="rounded-2xl border border-border/60 bg-card p-5">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="f-search" className="mb-1.5 block text-xs font-semibold text-muted-foreground">
                    {t.sermonsPage.searchLabel}
                  </label>
                  <input
                    id="f-search"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t.sermonsPage.searchPlaceholder}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label htmlFor="f-type" className="mb-1.5 block text-xs font-semibold text-muted-foreground">
                    {t.sermonsPage.typeLabel}
                  </label>
                  <select
                    id="f-type"
                    value={type}
                    onChange={(e) => setType(e.target.value as SermonType | "ALL")}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
                  >
                    <option value="ALL">{t.sermonsPage.allTypes}</option>
                    {(Object.keys(t.sermonTypeLabels) as SermonType[]).map((k) => (
                      <option key={k} value={k}>
                        {t.sermonTypeLabels[k]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="f-topic" className="mb-1.5 block text-xs font-semibold text-muted-foreground">
                    {t.sermonsPage.topicLabel}
                  </label>
                  <select
                    id="f-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as SermonTopic | "ALL")}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
                  >
                    <option value="ALL">{t.sermonsPage.allTopics}</option>
                    {(Object.keys(t.sermonTopicLabels) as SermonTopic[]).map((k) => (
                      <option key={k} value={k}>
                        {t.sermonTopicLabels[k]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {hasActiveFilters && (
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {t.sermonsPage.resultsCount(sermonList.length)}
                  </span>
                  <button
                    onClick={clearFilters}
                    className="text-xs font-semibold hover:text-brand"
                  >
                    {t.sermonsPage.clearAll}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {sermonList.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center sm:p-12">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Video className="size-7" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">
              {allSermons.length === 0 ? t.sermonsPage.noSermons : t.sermonsPage.noResults}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {allSermons.length === 0 && t.sermonsPage.noSermonsSubtitle}
            </p>
          </div>
        ) : (
          <div className="mx-auto mt-8 grid max-w-7xl gap-6 px-4 pb-24 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
            {sermonList.map((s) => {
              const title = lang === "am" && s.titleAm ? s.titleAm : s.titleEn;
              const thumbnailUrl = getYoutubeThumbnail(s.videoUrl);
              const meta = [s.preacher, s.scripture].filter(Boolean).join(" · ");
              const formattedDate = formatSermonDate(s.publishedAt, lang);

              return (
                <Link
                  key={s.id}
                  href={`/sermons/${s.slug}`}
                  className="group overflow-hidden rounded-2xl border border-border/60 bg-card transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="relative aspect-video overflow-hidden bg-[#0F1B2E]">
                    {thumbnailUrl ? (
                      <img
                        src={thumbnailUrl}
                        alt={title}
                        loading="lazy"
                        className="size-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : null}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10 transition group-hover:bg-black/20">
                      <span className="flex size-12 items-center justify-center rounded-full bg-white">
                        <Play className="size-4 fill-[#0F1B2E] text-[#0F1B2E]" />
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
                      {t.sermonTypeLabels[s.type]}
                    </span>
                    <h3 className="mt-2.5 text-base font-semibold leading-snug">
                      {title}
                    </h3>
                    {meta && (
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {meta}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs text-muted-foreground/70">
                      {t.sermonTopicLabels[s.topic]}
                      {formattedDate && ` · ${formattedDate}`}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <footer className="mt-auto border-t border-border py-8 text-center text-xs text-muted-foreground">
        {t.ui.footer(new Date().getFullYear())}
      </footer>
    </div>
  );
}
