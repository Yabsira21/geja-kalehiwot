"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/themeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  Book,
  BookOpen,
  CalendarDays,
  CalendarX,
  ChevronLeft,
  ChevronRight,
  Coffee,
  HandHeart,
  LogOut,
  Menu,
  Newspaper,
  Play,
  Shirt,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { T, type Lang } from "@/lib/translations";
import { useContructUrl } from "@/hooks/use-construct-url";
import type { PublishedHomeSlide } from "@/app/data/user/home-slides";
import type { UpcomingHomeEvent } from "@/app/data/user/home-events";
import type { PublishedHomeNewsItem } from "@/app/data/user/home-news";
import type { HomeSermon } from "@/app/data/user/home-sermon";
import { getYoutubeThumbnail } from "@/lib/youtube";
import { HeroCarouselSkeleton } from "./HeroCarouselSkeleton";
import { PublicNavbar } from "./PublicNavbar";

type HomeClientProps = {
  user: {
    name: string;
    email: string;
    image?: string | null;
  } | null;
  slides?: PublishedHomeSlide[] | null;
  events?: UpcomingHomeEvent[] | null;
  news?: PublishedHomeNewsItem[] | null;
  sermon?: HomeSermon | null;
};

const SLIDE_GRADIENTS: Record<string, string> = {
  BLUE_DARK: "from-[#172b4d] via-[#1555bf] to-black",
  BLUE: "from-[#1555bf] via-[#4f83d1] to-[#172b4d]",
  BLUE_GOLD: "from-[#172b4d] via-[#1555bf] to-[#d6a84b]",
};

/* ================================================================== */
/* STATIC DATA (no text here, only links, images, icons, colors)        */
/* Entries line up by index with the arrays in the dictionaries above.  */
/* ================================================================== */

const NAV_HREFS = ["#events", "#news", "#connect", "#shop", "#donate"];

// `image` must start with "/" (files live in /public). `position` picks the
// part of the photo that stays visible when it gets cropped.
const SLIDES = [
  {
    image: "/hero3.jpg",
    position: "center",
    gradient: "from-[#172b4d] via-[#1555bf] to-black",
    primaryHref: "#connect",
    secondaryHref: "#about",
  },
  {
    image: "/hero4.jpg",
    position: "center",
    gradient: "from-[#1555bf] via-[#172b4d] to-black",
    primaryHref: "#events",
    secondaryHref: "#news",
  },
  {
    image: "/Hero5.jpg",
    position: "center",
    gradient: "from-[#172b4d] via-[#1555bf] to-black",
    primaryHref: "https://www.youtube.com/@YOUR_CHANNEL",
    secondaryHref: "https://www.youtube.com/@YOUR_CHANNEL",
  },
];

// lines up by index with t.programs
const PROGRAMS = [
  { icon: CalendarDays },
  { icon: Users },
  { icon: UserRound },
  { icon: HandHeart },
];

const EVENT_GRADIENTS = [
  "from-[#1d4ed8] to-[#172b4d]",
  "from-[#172b4d] to-black",
  "from-[#4f83d1] to-[#172b4d]",
  "from-[#1d4ed8] to-black",
];

const EVENT_CATEGORY_LABELS: Record<Lang, Record<string, string>> = {
  en: {
    WORSHIP: "Worship",
    CONFERENCE: "Conference",
    YOUTH: "Youth",
    OUTREACH: "Outreach",
    PRAYER: "Prayer",
    COMMUNITY: "Community",
    OTHER: "Event",
  },
  am: {
    WORSHIP: "አምልኮ",
    CONFERENCE: "ጉባኤ",
    YOUTH: "ወጣቶች",
    OUTREACH: "የማኅበረሰብ አገልግሎት",
    PRAYER: "ጸሎት",
    COMMUNITY: "ማኅበረሰብ",
    OTHER: "ዝግጅት",
  },
};

const PRODUCT_META = [
  { price: 650, icon: BookOpen },
  { price: 350, icon: Book },
  { price: 450, icon: Shirt },
  { price: 250, icon: Coffee },
];

/* ------------------------------ pieces ------------------------------ */

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-4 text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

// opens external links (YouTube, etc.) in a new tab
const external = (href: string) =>
  href.startsWith("http")
    ? ({ target: "_blank", rel: "noreferrer" } as const)
    : {};

function formatEventDate(date: Date | string, lang: Lang): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  const timeStr = d.toLocaleTimeString(lang === "am" ? "am-ET" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  const dateStr = d.toLocaleDateString(lang === "am" ? "am-ET" : "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return `${dateStr} · ${timeStr}`;
}

function formatNewsDate(date: Date | string, lang: Lang): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  if (lang === "am") {
    return d.toLocaleDateString("am-ET", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  return d
    .toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    .toUpperCase();
}

/* ---------------------------- component ---------------------------- */

export default function HomeClient({
  user,
  slides,
  events,
  news,
  sermon,
}: HomeClientProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  // language
  const [lang, setLang] = useState<Lang>("en");
  const t = T[lang];

  // Process DB slides or fallback to null (which uses static SLIDES & t.slides)
  const activeSlides = useMemo(() => {
    if (!slides || slides.length === 0) return null;

    return slides.map((s) => {
      // If image doesn't exist on db, fallback to /hero3.jpg
      const rawImage = s.image?.trim() || null;
      const imageUrl = rawImage ? useContructUrl(rawImage) : "/hero3.jpg";

      // Secondary button condition:
      // Must have secondaryHref AND both English and Amharic labels. If either is missing, do not show secondary button.
      const secEn = s.secondaryLabelEn?.trim();
      const secAm = s.secondaryLabelAm?.trim();
      const secHref = s.secondaryHref?.trim();
      const showSecondary = Boolean(secHref && secEn && secAm);

      return {
        id: s.id,
        image: imageUrl,
        gradient:
          SLIDE_GRADIENTS[s.gradient] ||
          "from-[#172b4d] via-[#1555bf] to-black",
        mediaType: s.mediaType,
        video: s.video ? useContructUrl(s.video) : null,
        primaryHref: s.primaryHref,
        secondaryHref: secHref || "",
        showSecondary,
        en: {
          title: s.titleEn,
          subtitle: s.subtitleEn,
          primary: s.primaryLabelEn,
          secondary: secEn || "",
        },
        am: {
          title: s.titleAm,
          subtitle: s.subtitleAm,
          primary: s.primaryLabelAm,
          secondary: secAm || "",
        },
      };
    });
  }, [slides]);

  const totalSlides = activeSlides ? activeSlides.length : SLIDES.length;

  // hero carousel
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const currentActive = active >= totalSlides ? 0 : active;

  // Track mount / data loading to prevent flashing the fallback carousel on first load
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const isLoading = !mounted || slides === undefined;

  // events carousel
  const scroller = useRef<HTMLDivElement>(null);
  const [dot, setDot] = useState(0);

  // restore the saved language after mount (avoids a hydration mismatch)
  useEffect(() => {
    const saved = localStorage.getItem("lang");
    if (saved === "am" || saved === "en") setLang(saved);
  }, []);

  // put the language on <html> so menus and dialogs (rendered in portals)
  // also pick up the Amharic font rule
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const switchLang = (next: Lang) => {
    setLang(next);
    localStorage.setItem("lang", next);
  };

  useEffect(() => {
    if (paused || totalSlides <= 1) return;
    const id = setInterval(
      () => setActive((i) => (i + 1) % totalSlides),
      15000,
    );
    return () => clearInterval(id);
  }, [paused, totalSlides]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            // router.replace("/login");
            toast.success(t.ui.signedOut);
            router.refresh();
          },
          onError: (ctx) => {
            toast.error(ctx.error.message || t.ui.logoutFailed);
          },
        },
      });
    } finally {
      setLoggingOut(false);
    }
  };

  const isEventsLoading = !mounted || events === undefined;
  const eventList = events ?? [];
  const eventCount = eventList.length;

  const isNewsLoading = !mounted || news === undefined;
  const newsList = news ?? [];
  const newsCount = newsList.length;

  const scrollCards = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };

  const onScrollCards = () => {
    const el = scroller.current;
    if (!el || eventCount === 0) return;
    setDot(Math.round(el.scrollLeft / (el.scrollWidth / eventCount)));
  };

  const currentSlideData = activeSlides ? activeSlides[currentActive] : null;
  const staticSlide = SLIDES[currentActive] || SLIDES[0];
  const staticText = t.slides[currentActive] || t.slides[0];

  const slideImage = currentSlideData ? currentSlideData.image : staticSlide.image;
  const slideGradient = currentSlideData ? currentSlideData.gradient : staticSlide.gradient;
  const slidePrimaryHref = currentSlideData ? currentSlideData.primaryHref : staticSlide.primaryHref;
  const slideSecondaryHref = currentSlideData ? currentSlideData.secondaryHref : staticSlide.secondaryHref;

  const slideTitle = currentSlideData ? currentSlideData[lang].title : staticText.title;
  const slideSubtitle = currentSlideData ? currentSlideData[lang].subtitle : staticText.subtitle;
  const slidePrimaryLabel = currentSlideData ? currentSlideData[lang].primary : staticText.primary;
  const slideSecondaryLabel = currentSlideData ? currentSlideData[lang].secondary : staticText.secondary;

  const showSecondaryBtn = currentSlideData
    ? currentSlideData.showSecondary
    : Boolean(staticSlide.secondaryHref && staticText.secondary);

  const navLinks = t.nav.map((label, i) => ({ label, href: NAV_HREFS[i] }));

  return (
    <div lang={lang} className="min-h-screen bg-background text-foreground">
      {/* ============================ Header ============================ */}
      <PublicNavbar user={user} lang={lang} onSwitchLang={switchLang} />

      <main>
        {/* ============================ Hero ============================ */}
        {isLoading ? (
          <HeroCarouselSkeleton />
        ) : (
          <section
            className="mx-auto max-w-[1700px] sm:px-8"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* hero always has a dark overlay, so its text stays white in both themes */}
            <div className="relative aspect-[4/5] max-h-[85vh] w-full overflow-hidden bg-neutral-900 text-white sm:aspect-[16/9]">
              {currentSlideData?.mediaType === "VIDEO" && currentSlideData.video ? (
                <video
                  key={currentActive}
                  src={currentSlideData.video}
                  poster={slideImage}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 size-full object-cover animate-in fade-in duration-700"
                />
              ) : (
                <div
                  key={currentActive}
                  className={cn(
                    "absolute inset-0 animate-in fade-in duration-700",
                    !slideImage && `bg-gradient-to-br ${slideGradient}`,
                  )}
                  style={
                    slideImage
                      ? {
                          backgroundImage: `url(${slideImage})`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                        }
                      : undefined
                  }
                />
              )}
              {/* legibility scrim, kept under the glow layers */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              {/* soft blue glow blend, for a modern "blendy" hero */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-40 -right-32 size-[700px] rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(96,165,250,0.55) 0%, rgba(29,78,216,0.25) 45%, rgba(29,78,216,0) 72%)",
                  mixBlendMode: "screen",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-48 -left-32 size-[640px] rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(29,78,216,0.5) 0%, rgba(29,78,216,0) 70%)",
                  mixBlendMode: "screen",
                }}
              />

              {currentActive > 0 && (
                <button
                  aria-label={t.ui.prevSlide}
                  onClick={() => setActive((i) => i - 1)}
                  className="absolute top-1/2 left-4 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 transition hover:bg-black/70"
                >
                  <ChevronLeft className="size-5" />
                </button>
              )}
              {currentActive < totalSlides - 1 && (
                <button
                  aria-label={t.ui.nextSlide}
                  onClick={() => setActive((i) => i + 1)}
                  className="absolute top-1/2 right-4 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 transition hover:bg-black/70"
                >
                  <ChevronRight className="size-5" />
                </button>
              )}

              <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-5xl flex-col gap-5 p-6 pb-8 sm:flex-row sm:items-end sm:justify-between sm:p-10">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
                    {slideTitle}
                  </h1>
                  <p className="mt-2 max-w-md text-sm text-white/90 sm:text-base">
                    {slideSubtitle}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {slidePrimaryHref && slidePrimaryLabel && (
                    <Link
                      href={slidePrimaryHref}
                      {...external(slidePrimaryHref)}
                      className="inline-flex h-11 items-center rounded-lg bg-white px-6 text-sm font-semibold text-black transition hover:bg-white/90"
                    >
                      {slidePrimaryLabel}
                    </Link>
                  )}
                  {showSecondaryBtn && (
                    <Link
                      href={slideSecondaryHref}
                      {...external(slideSecondaryHref)}
                      className="inline-flex h-11 items-center rounded-lg bg-white/20 px-6 text-sm font-semibold text-white transition hover:bg-white/30"
                    >
                      {slideSecondaryLabel}
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {totalSlides > 1 && (
              <div className="mt-5 flex justify-center gap-2">
                {Array.from({ length: totalSlides }).map((_, i) => (
                  <button
                    key={i}
                    aria-label={t.ui.goToSlide(i + 1)}
                    onClick={() => setActive(i)}
                    className={cn(
                      "h-2 rounded-full transition-all",
                      i === currentActive ? "w-4 bg-foreground" : "w-2 bg-foreground/30",
                    )}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* ======================= This week ======================= */}
        <div className="border-b border-border/60 bg-foreground/5 backdrop-blur">
          <div className="mx-auto flex max-w-[1700px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs font-semibold tracking-wide uppercase sm:px-8">
            <span className="text-muted-foreground">{t.thisWeek.label}</span>
            <a
              href="#about"
              className="text-foreground transition hover:text-primary"
            >
              {t.thisWeek.directions} →
            </a>
          </div>
        </div>

        {/* ===================== Our programs ===================== */}
        <section id="connect" className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
          <SectionHeading
            title={t.programsSection.title}
            subtitle={t.programsSection.subtitle}
          />

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROGRAMS.map(({ icon: Icon }, i) => {
              const p = t.programs[i];
              return (
                <div
                  key={p.title}
                  className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-6 text-card-foreground transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <Icon className="size-6 text-brand" />
                  <h3 className="text-base font-semibold">{p.title}</h3>
                  <span className="inline-flex w-fit items-center rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
                    {p.time}
                  </span>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {p.location} — {p.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ======================== Latest sermon ======================== */}
        {(() => {
          const thumbnailUrl = sermon
            ? getYoutubeThumbnail(sermon.videoUrl)
            : null;
          const sermonTitle = sermon
            ? lang === "am" && sermon.titleAm
              ? sermon.titleAm
              : sermon.titleEn
            : t.sermonSection.title;
          const sermonMeta = sermon
            ? [sermon.preacher, sermon.scripture].filter(Boolean).join(" · ")
            : t.sermonSection.meta;

          return (
            <section className="border-y border-border/60 bg-muted/30 px-4 py-16 sm:px-8">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-10">
                <Link
                  href={sermon?.videoUrl ?? "#"}
                  target={sermon ? "_blank" : undefined}
                  rel={sermon ? "noreferrer" : undefined}
                  className="group relative aspect-video min-w-[280px] flex-1 basis-[480px] overflow-hidden rounded-2xl bg-[#0F1B2E]"
                >
                  {thumbnailUrl && (
                    <img
                      src={thumbnailUrl}
                      alt={sermonTitle}
                      loading="lazy"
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
                <div className="min-w-[280px] flex-1 basis-[380px]">
                  <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
                    {t.sermonSection.tag}
                  </span>
                  <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                    {sermonTitle}
                  </h2>
                  {sermonMeta && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      {sermonMeta}
                    </p>
                  )}
                  <Link
                    href="/sermons"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold hover:text-brand"
                  >
                    {t.sermonSection.viewAll}
                    <ChevronRight className="size-4" />
                  </Link>
                </div>
              </div>
            </section>
          );
        })()}

        {/* =========================== Articles =========================== */}
        <section id="news" className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-2xl font-bold sm:text-3xl">
              {t.newsSection.title}
            </h2>
            {newsCount > 0 && (
              <Link
                href="#news"
                className="text-sm font-semibold hover:text-brand"
              >
                {t.newsSection.seeAll}
              </Link>
            )}
          </div>

          {isNewsLoading ? (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-3">
                  <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-muted" />
                  <div className="h-4 w-20 rounded bg-muted animate-pulse" />
                  <div className="h-5 w-5/6 rounded bg-muted animate-pulse" />
                </div>
              ))}
            </div>
          ) : newsCount === 0 ? (
            <div className="mx-auto mt-10 max-w-md rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center sm:p-12">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Newspaper className="size-7" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">
                {t.newsSection.noNews}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {t.newsSection.noNewsSubtitle}
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {newsList.slice(0, 3).map((n) => {
                const title =
                  lang === "am" && n.titleAm ? n.titleAm : n.titleEn;
                const formattedDate = formatNewsDate(
                  n.publishedAt || n.createdAt,
                  lang,
                );
                const imageUrl = n.image ? useContructUrl(n.image) : null;

                return (
                  <article key={n.id} className="group flex flex-col gap-3">
                    <Link
                      href={`/news/${n.slug}`}
                      className="block aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted"
                    >
                      {imageUrl && (
                        <img
                          src={imageUrl}
                          alt={title}
                          loading="lazy"
                          className="size-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      )}
                    </Link>
                    {n.category && (
                      <span className="inline-flex w-fit items-center rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
                        {n.category}
                      </span>
                    )}
                    <h3 className="text-base font-semibold leading-snug">
                      <Link
                        href={`/news/${n.slug}`}
                        className="transition-colors hover:text-primary"
                      >
                        {title}
                      </Link>
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {n.author ? `${n.author} · ` : ""}
                      {formattedDate}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ========================== Events ========================== */}
        <section id="events" className="bg-[#0b1424] py-20 text-white">
          <div className="mx-auto flex max-w-[1700px] flex-wrap items-end justify-between gap-6 px-4 sm:px-8">
            <div>
              <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-[#9fc1fa] uppercase">
                {t.ui.whatsOn}
              </span>
              <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
                {t.eventsSection.title}
              </h2>
              <p className="mt-2 max-w-md text-sm text-white/70">
                {t.eventsSection.subtitle}
              </p>
            </div>
            {eventCount > 1 && (
              <div className="hidden gap-2 sm:flex">
                <button
                  aria-label={t.ui.prevEvents}
                  onClick={() => scrollCards(-1)}
                  className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/10 transition hover:bg-white/20"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  aria-label={t.ui.nextEvents}
                  onClick={() => scrollCards(1)}
                  className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/10 transition hover:bg-white/20"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            )}
          </div>

          {isEventsLoading ? (
            <div className="relative mx-auto mt-10 max-w-[1700px]">
              <div className="flex gap-5 overflow-hidden px-4 pb-2 sm:px-8">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-[70%] shrink-0 sm:w-[38%] lg:w-[26%]"
                  >
                    <div className="aspect-[3/4] w-full rounded-2xl bg-white/10 animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          ) : eventCount === 0 ? (
            <div className="mx-auto mt-10 max-w-md rounded-2xl border border-dashed border-white/20 bg-white/5 p-8 text-center sm:p-12">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-white/10">
                <CalendarX className="size-7" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">
                {t.eventsSection.noEvents}
              </h3>
              <p className="mt-2 text-sm text-white/70 leading-relaxed">
                {t.eventsSection.noEventsSubtitle}
              </p>
            </div>
          ) : (
            <div className="relative mx-auto mt-10 max-w-[1700px]">
              <div
                ref={scroller}
                onScroll={onScrollCards}
                className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden"
              >
                {eventList.map((e, i) => {
                  const title =
                    lang === "am" && e.titleAm ? e.titleAm : e.titleEn;
                  const location =
                    lang === "am" && e.locationAm
                      ? e.locationAm
                      : e.locationEn;
                  const formattedDate = formatEventDate(e.startDate, lang);
                  const imageUrl = e.image ? useContructUrl(e.image) : null;
                  const categoryLabel =
                    EVENT_CATEGORY_LABELS[lang][e.category] ??
                    EVENT_CATEGORY_LABELS[lang].OTHER;

                  return (
                    <article
                      key={e.id}
                      className="group relative w-[70%] shrink-0 snap-center overflow-hidden rounded-2xl sm:w-[38%] lg:w-[26%]"
                    >
                      <div
                        className={cn(
                          "relative aspect-[3/4] overflow-hidden rounded-2xl bg-gradient-to-br",
                          !imageUrl &&
                            EVENT_GRADIENTS[i % EVENT_GRADIENTS.length],
                        )}
                      >
                        {imageUrl && (
                          <img
                            src={imageUrl}
                            alt={title}
                            loading="lazy"
                            className="size-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />

                        <span className="absolute top-4 left-4 inline-flex items-center rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white uppercase backdrop-blur">
                          {categoryLabel}
                        </span>

                        <div className="absolute inset-x-4 bottom-4">
                          <p className="text-xs font-bold tracking-wide text-[#9fc1fa] uppercase">
                            {formattedDate}
                          </p>
                          <h3 className="mt-1.5 text-lg font-semibold leading-tight text-white line-clamp-2">
                            {title}
                          </h3>
                          {location && (
                            <p className="mt-1 text-xs text-white/70">
                              {location}
                            </p>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {eventCount > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  {eventList.map((_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "h-1.5 rounded-full bg-white transition-all",
                        i === dot ? "w-6 opacity-100" : "w-2.5 opacity-30",
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* ========================== Shop ========================== */}
        {/* <section id="shop" className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
          <SectionHeading
            title={t.shopSection.title}
            subtitle={t.shopSection.subtitle}
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.products.map((p, i) => {
              const { price, icon: Icon } = PRODUCT_META[i];
              return (
                <div
                  key={i}
                  className="flex flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground"
                >
                  <div className="flex aspect-square items-center justify-center bg-secondary">
                    <Icon className="size-14 text-brand" />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-xs text-muted-foreground">
                      {p.category}
                    </p>
                    <h3 className="mt-1 font-semibold">{p.name}</h3>
                    <p className="mt-1 text-sm font-medium text-brand">
                      {price} {t.ui.currency}
                    </p>
                    <Button
                      className="mt-4 w-full"
                      onClick={() => toast.info(t.ui.orderSoon)}
                    >
                      <ShoppingBag className="mr-2 size-4" />
                      {t.ui.order}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </section> */}

        {/* ===================== Building project / Give ===================== */}
        <section id="donate" className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
          <div className="flex flex-wrap items-center gap-10 rounded-[20px] bg-accent p-8 sm:p-10">
            <div className="min-w-[280px] flex-1 basis-[380px]">
              <span className="inline-flex items-center rounded-full bg-card px-2.5 py-1 text-xs font-semibold text-primary">
                {t.buildingSection.tag}
              </span>
              <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                {t.buildingSection.title}
              </h2>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
                {t.buildingSection.text}
              </p>
              <p className="mt-2.5 max-w-md text-sm font-medium text-primary italic">
                {t.buildingSection.verse}
              </p>
              <Link
                href="/give"
                className="mt-5 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                {t.buildingSection.cta}
              </Link>
            </div>
            <div className="min-w-[260px] flex-1 basis-[300px]">
              <div className="h-2.5 overflow-hidden rounded-full bg-primary/20">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${t.buildingSection.percent}%` }}
                />
              </div>
              <div className="mt-2.5 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                <span>{t.buildingSection.raised}</span>
                <span>{t.buildingSection.goal}</span>
              </div>
            </div>
          </div>
        </section>

        {/* ======================== Newsletter ======================== */}
        <section className="border-t border-border px-4 py-12 sm:px-8">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-semibold">{t.newsletter.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {t.newsletter.subtitle}
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                toast.info(t.newsletter.comingSoon);
              }}
              className="flex flex-wrap gap-2"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                {t.newsletter.placeholder}
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                placeholder={t.newsletter.placeholder}
                className="h-11 w-56 rounded-full border border-border bg-card px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <Button type="submit" className="h-11 rounded-full px-6">
                {t.newsletter.button}
              </Button>
            </form>
          </div>
        </section>
      </main>

      <footer id="about" className="border-t border-border bg-[#0b1424] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          <div>
            <span className="text-lg font-semibold">{t.brand}</span>
            <p className="mt-3 max-w-sm text-sm text-white/70">
              {t.footer.tagline}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wide text-white/50 uppercase">
              {t.footer.exploreLabel}
            </h4>
            <nav className="mt-4 flex flex-col gap-2.5 text-sm">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="text-white/80 transition hover:text-white"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wide text-white/50 uppercase">
              {t.footer.connectLabel}
            </h4>
            <nav className="mt-4 flex flex-col gap-2.5 text-sm">
              <Link
                href="/give"
                className="text-white/80 transition hover:text-white"
              >
                {t.footer.give}
              </Link>
              {[t.footer.planVisit, t.footer.volunteer, t.footer.prayerRequest].map(
                (label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toast.info(t.ui.comingSoon)}
                    className="text-left text-white/80 transition hover:text-white"
                  >
                    {label}
                  </button>
                ),
              )}
            </nav>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wide text-white/50 uppercase">
              {t.footer.visitLabel}
            </h4>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              {t.footer.address}
              <br />
              {t.footer.hours}
              <br />
              {t.footer.email}
              <br />
              {t.footer.phone}
            </p>
          </div>
        </div>

        <div className="border-t border-white/10 px-4 py-6 text-center text-sm text-white/50 sm:px-8">
          {t.ui.footer(new Date().getFullYear())}
        </div>
      </footer>
    </div>
  );
}
