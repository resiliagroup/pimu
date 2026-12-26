import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame, useCopy } from "@/components/site/frame";
import { PageIntro } from "@/components/site/prose";

export const Route = createFileRoute("/how")({
  component: How,
});

function How() {
  const t = useCopy();
  const page = t.how;
  return (
    <SiteFrame title={page.title}>
      <PageIntro kicker={page.kicker} title={page.h1} lead={page.lead} />
      <section className="wrap grid gap-4 pb-12 md:grid-cols-2">
        {page.blocks.map((block) => (
          <article key={block.title} className="rounded-3xl border border-line p-6">
            <h2 className="text-2xl">{block.title}</h2>
            <p className="mt-3 text-muted">{block.body}</p>
          </article>
        ))}
      </section>
      <section className="bg-ink text-paper">
        <div className="wrap py-14">
          <h2 className="text-3xl text-paper">{page.notTitle}</h2>
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {page.not.map((item) => (
              <li key={item} className="rounded-2xl border border-stone/30 p-4 text-stone">
                {item}
              </li>
            ))}
          </ul>
          <Link to="/companion" className="mt-8 inline-flex h-12 items-center rounded-full bg-paper px-5 text-ink">
            {t.cta.practice}
          </Link>
        </div>
      </section>
    </SiteFrame>
  );
}
