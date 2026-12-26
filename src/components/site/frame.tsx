import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { dict } from "@/lib/content";
import { usePimu, type Lang } from "@/lib/pimu-store";

const links = [
  { to: "/how", key: "how" },
  { to: "/companion", key: "companion" },
  { to: "/stone", key: "stone" },
  { to: "/journal", key: "journal" },
] as const;

export function SiteFrame({ title, children }: { title: string; children: ReactNode }) {
  const lang = usePimu((s) => s.lang);
  const setLang = usePimu((s) => s.setLang);
  const cookiesSeen = usePimu((s) => s.cookiesSeen);
  const dismissCookies = usePimu((s) => s.dismissCookies);
  const [open, setOpen] = useState(false);
  const t = dict[lang];

  useEffect(() => {
    void usePimu.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.title = title;
    document.documentElement.lang = lang;
  }, [title, lang]);

  useEffect(() => {
    setOpen(false);
  }, [title]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
      >
        {lang === "tr" ? "İçeriğe geç" : "Skip to content"}
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="wrap flex h-16 items-center justify-between gap-3">
          <Link to="/" className="display text-xl text-ink">
            {t.brand}
            <span className="text-moss">.</span>
          </Link>
          <nav className="hidden items-center gap-5 md:flex" aria-label={t.brand}>
            {links.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-sm text-muted hover:text-ink"
                activeProps={{ className: "text-sm text-ink" }}
              >
                {t.nav[item.key]}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LangSwitch lang={lang} setLang={setLang} />
            <Link
              to="/reserve"
              className="hidden h-11 items-center rounded-full bg-moss px-4 text-sm text-paper hover:bg-ink md:inline-flex"
            >
              {t.nav.reserve}
            </Link>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line md:hidden"
              aria-expanded={open}
              aria-label={open ? "Close" : "Menu"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {open ? (
          <div className="border-t border-line md:hidden">
            <div className="wrap flex flex-col py-2">
              {links.map((item) => (
                <Link key={item.to} to={item.to} className="flex h-11 items-center text-ink">
                  {t.nav[item.key]}
                </Link>
              ))}
              <Link to="/reserve" className="flex h-11 items-center text-moss">
                {t.nav.reserve}
              </Link>
            </div>
          </div>
        ) : null}
      </header>
      <main id="main">{children}</main>
      <footer className="border-t border-line">
        <div className="wrap flex flex-col gap-6 py-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-md">
            <p className="display text-2xl">
              {t.brand}
              <span className="text-moss">.</span>
            </p>
            <p className="mt-3 text-sm text-muted">{t.footer.line}</p>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <Link to="/privacy" className="hover:text-moss">
              {t.footer.privacy}
            </Link>
            <Link to="/terms" className="hover:text-moss">
              {t.footer.terms}
            </Link>
            <Link to="/journal" className="hover:text-moss">
              {t.footer.journal}
            </Link>
            <p className="text-muted">{t.footer.studio}</p>
          </div>
        </div>
      </footer>
      {cookiesSeen ? null : (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink text-paper">
          <div className="wrap flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
            <p className="max-w-2xl text-sm text-stone">{t.cookie.body}</p>
            <div className="flex gap-3">
              <Link to="/privacy" className="inline-flex h-11 items-center text-sm text-paper underline">
                {t.cookie.privacy}
              </Link>
              <button
                type="button"
                className="inline-flex h-11 items-center rounded-full bg-paper px-4 text-sm text-ink"
                onClick={dismissCookies}
              >
                {t.cookie.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LangSwitch({ lang, setLang }: { lang: Lang; setLang: (lang: Lang) => void }) {
  return (
    <div className="flex h-11 items-center rounded-full border border-line p-1 text-sm" role="group" aria-label="Language">
      {(["tr", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          className={
            lang === code
              ? "h-9 rounded-full bg-ink px-3 text-paper"
              : "h-9 rounded-full px-3 text-muted"
          }
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function useCopy() {
  const lang = usePimu((s) => s.lang);
  return dict[lang];
}
