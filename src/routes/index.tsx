import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame, useCopy } from "@/components/site/frame";
import { Ritual } from "@/components/site/ritual";
import { Kicker } from "@/components/site/prose";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const t = useCopy();
  const h = t.home;
  return (
    <SiteFrame title={h.title}>
      <section className="wrap grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
        <div>
          <Kicker>{h.kicker}</Kicker>
          <h1 className="mt-3 text-5xl md:text-6xl">{h.h1}</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">{h.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/reserve"
              className="inline-flex h-12 items-center rounded-full bg-moss px-5 text-paper hover:bg-ink"
            >
              {t.cta.reserve}
            </Link>
            <Link
              to="/companion"
              className="inline-flex h-12 items-center rounded-full border border-line px-5 hover:border-moss"
            >
              {t.cta.practice}
            </Link>
          </div>
          <p className="mt-6 max-w-md text-sm text-muted">{h.note}</p>
        </div>
        <figure className="overflow-hidden rounded-3xl bg-stone">
          <img src="/photos/hero.jpg" alt={h.heroAlt} className="aspect-hero w-full object-cover" />
        </figure>
      </section>

      <section className="border-y border-line bg-stone/50">
        <div className="wrap py-14">
          <Ritual heading={h.ritualTitle} />
        </div>
      </section>

      <section className="wrap py-16">
        <h2 className="text-4xl">{h.loopTitle}</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {h.loop.map((step, index) => (
            <li key={step.title} className="rounded-3xl border border-line p-5">
              <p className="display text-clay">{index + 1}</p>
              <h3 className="mt-3 text-2xl">{step.title}</h3>
              <p className="mt-2 text-sm text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap grid items-center gap-8 pb-16 md:grid-cols-2">
        <div>
          <h2 className="text-4xl">{h.wardrobeTitle}</h2>
          <p className="mt-4 text-muted">{h.wardrobeLead}</p>
          <Link to="/companion" className="mt-6 inline-flex h-11 items-center text-moss underline">
            {t.cta.practice}
          </Link>
        </div>
        <figure className="overflow-hidden rounded-3xl">
          <img src="/photos/carry.jpg" alt={h.carryAlt} className="aspect-land w-full object-cover" />
          <figcaption className="sr-only">{h.carryTitle}</figcaption>
        </figure>
      </section>

      <section className="wrap grid items-center gap-8 pb-16 md:grid-cols-2">
        <figure className="order-2 overflow-hidden rounded-3xl md:order-1">
          <img src="/photos/stone.jpg" alt={h.stoneAlt} className="aspect-land w-full object-cover" />
        </figure>
        <div className="order-1 md:order-2">
          <h2 className="text-4xl">{h.carryTitle}</h2>
          <p className="mt-4 text-muted">{h.carryLead}</p>
          <Link to="/stone" className="mt-6 inline-flex h-11 items-center text-moss underline">
            {t.cta.stone}
          </Link>
        </div>
      </section>

      <section className="bg-moss text-paper">
        <div className="wrap py-16">
          <h2 className="max-w-xl text-4xl text-paper">{h.closeTitle}</h2>
          <p className="mt-4 max-w-xl text-stone">{h.closeLead}</p>
          <Link
            to="/reserve"
            className="mt-8 inline-flex h-12 items-center rounded-full bg-paper px-5 text-ink"
          >
            {t.cta.reserve}
          </Link>
        </div>
      </section>
    </SiteFrame>
  );
}
