"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { PublicNavbar } from "@/app/_components/PublicNavbar";
import { T, type Lang } from "@/lib/translations";
import { useContructUrl } from "@/hooks/use-construct-url";

type GiveClientProps = {
  user: { name: string; email: string; image?: string | null } | null;
};

const OTHER_WAYS = [
  {
    labelKey: "bankLabel" as const,
    name: "CBE",
    logoKey: "logos/cbe-logo.png",
    number: "1000716180844",
  },
  {
    labelKey: "bankLabel" as const,
    name: "Berhan Bank",
    logoKey: "logos/berhan-bank-logo.png",
    number: "120945567",
  },
  {
    labelKey: "mobileLabel" as const,
    name: "telebirr",
    logoKey: "logos/telebirr-logo.png",
    number: "+251901057329",
  },
] as const;

export default function GiveClient({ user }: GiveClientProps) {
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

  const notConnected = () => toast.info(t.ui.comingSoon);

  const copyNumber = async (number: string) => {
    try {
      await navigator.clipboard.writeText(number);
      toast.success(t.givePage.copied);
    } catch {
      toast.error(t.givePage.copyFailed);
    }
  };

  return (
    <div lang={lang} className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar user={user} lang={lang} onSwitchLang={switchLang} />

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 pt-12 text-center sm:px-8">
          <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
            {t.givePage.tag}
          </span>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
            {t.givePage.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {t.givePage.subtitle}
          </p>
        </div>

        <div className="mx-auto mt-10 grid max-w-7xl gap-5 px-4 sm:grid-cols-3 sm:px-8">
          <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-7">
            <span className="w-fit rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
              {t.givePage.onceTag}
            </span>
            <h3 className="text-lg font-semibold">{t.givePage.onceTitle}</h3>
            <p className="flex-1 text-sm text-muted-foreground">
              {t.givePage.onceDesc}
            </p>
            <button
              onClick={notConnected}
              className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              {t.givePage.onceCta}
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border-2 border-primary bg-card p-7">
            <span className="w-fit rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
              {t.givePage.monthlyTag}
            </span>
            <h3 className="text-lg font-semibold">{t.givePage.monthlyTitle}</h3>
            <p className="flex-1 text-sm text-muted-foreground">
              {t.givePage.monthlyDesc}
            </p>
            <button
              onClick={notConnected}
              className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              {t.givePage.monthlyCta}
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-7">
            <span className="w-fit rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
              {t.givePage.buildingTag}
            </span>
            <h3 className="text-lg font-semibold">{t.givePage.buildingTitle}</h3>
            <p className="flex-1 text-sm text-muted-foreground">
              {t.givePage.buildingDesc}
            </p>
            <button
              onClick={notConnected}
              className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              {t.givePage.buildingCta}
            </button>
          </div>
        </div>

        <div className="mx-auto mt-6 max-w-7xl px-4 pb-10 sm:px-8">
          <div className="rounded-2xl border border-border/60 bg-card p-7">
            <h3 className="text-base font-semibold">
              {t.givePage.otherWaysTitle}
            </h3>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              {OTHER_WAYS.map((way) => {
                const logoUrl = useContructUrl(way.logoKey);
                return (
                <div
                  key={way.name}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3 last:border-none last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-white p-1">
                      <img
                        src={logoUrl}
                        alt={way.name}
                        className="size-full object-contain"
                      />
                    </span>
                    <div>
                      <div className="text-xs text-muted-foreground">
                        {t.givePage[way.labelKey]}
                      </div>
                      <div className="font-semibold">
                        {way.name} — {way.number}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => copyNumber(way.number)}
                    aria-label={t.givePage.copy}
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    <Copy className="size-3.5" />
                  </button>
                </div>
                );
              })}
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-muted-foreground">
                  {t.givePage.inPersonLabel}
                </span>
                <span className="font-semibold">
                  {t.givePage.inPersonValue}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-3xl px-4 pb-24 sm:px-8">
          <h3 className="text-base font-semibold">{t.givePage.faqTitle}</h3>
          <div className="mt-4 flex flex-col gap-3">
            {[
              [t.givePage.faqQ1, t.givePage.faqA1],
              [t.givePage.faqQ2, t.givePage.faqA2],
              [t.givePage.faqQ3, t.givePage.faqA3],
            ].map(([q, a], i) => (
              <details
                key={i}
                className="rounded-xl border border-border/60 bg-card p-4"
              >
                <summary className="cursor-pointer text-sm font-semibold">
                  {q}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t border-border py-8 text-center text-xs text-muted-foreground">
        {t.ui.footer(new Date().getFullYear())}
      </footer>
    </div>
  );
}
