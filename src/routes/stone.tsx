import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame, useCopy } from "@/components/site/frame";
import { PageIntro } from "@/components/site/prose";

export const Route = createFileRoute("/stone")({
  component: Stone,
});

function Stone() {
  const t = useCopy();
  const page = t.stone;
  return (
    <SiteFrame title={page.title}>
      <PageIntro kicker={page.kicker} title={page.h1} lead={page.lead} />
      <section className="wrap grid gap-4 pb-12 md:grid-cols-2">
        <figure className="overflow-hidden rounded-3xl">
          <img src="/photos/stone.jpg" alt={page.alt} className="aspect-land h-full w-full object-cover" />
        </figure>
        <figure className="overflow-hidden rounded-3xl">
          <img src="/photos/hero.jpg" alt={page.heroAlt} className="aspect-land h-full w-full object-cover" />
        </figure>
      </section>
      <section className="wrap pb-8">
        <h2 className="text-3xl">{page.intentTitle}</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {page.intent.map((item) => (
            <li key={item.title} className="rounded-3xl border border-line p-5">
              <h3 className="text-xl">{item.title}</h3>
              <p className="mt-2 text-sm text-muted">{item.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-2xl text-sm text-muted">{page.caveat}</p>
        <Link
          to="/reserve"
          className="mt-6 inline-flex h-12 items-center rounded-full bg-moss px-5 text-paper hover:bg-ink"
        >
          {t.cta.reserve}
        </Link>
      </section>
      <div className="h-10" />
    </SiteFrame>
  );
}
