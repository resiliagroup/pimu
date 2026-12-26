import { Link } from "@tanstack/react-router";
import { SiteFrame, useCopy } from "@/components/site/frame";

export function NotFound() {
  const t = useCopy();
  return (
    <SiteFrame title={t.missing.title}>
      <section className="wrap py-20">
        <h1 className="max-w-xl text-5xl">{t.missing.h1}</h1>
        <p className="mt-4 max-w-lg text-muted">{t.missing.lead}</p>
        <Link
          to="/"
          className="mt-8 inline-flex h-11 items-center rounded-full bg-moss px-5 text-paper hover:bg-ink"
        >
          {t.missing.home}
        </Link>
      </section>
    </SiteFrame>
  );
}
