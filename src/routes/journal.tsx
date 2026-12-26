import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame, useCopy } from "@/components/site/frame";
import { PageIntro } from "@/components/site/prose";

export const Route = createFileRoute("/journal")({
  component: Journal,
});

function Journal() {
  const t = useCopy();
  const page = t.journal;
  return (
    <SiteFrame title={page.title}>
      <PageIntro kicker={page.kicker} title={page.h1} lead={page.lead} />
      <section className="wrap grid gap-4 pb-16">
        {page.posts.map((post) => (
          <article key={post.slug} className="rounded-3xl border border-line p-6">
            <p className="text-sm text-muted">
              {post.minutes} {page.minutes}
            </p>
            <h2 className="mt-2 text-3xl">
              <Link to="/journal/$slug" params={{ slug: post.slug }} className="hover:text-moss">
                {post.title}
              </Link>
            </h2>
            <p className="mt-3 max-w-2xl text-muted">{post.dek}</p>
            <Link
              to="/journal/$slug"
              params={{ slug: post.slug }}
              className="mt-4 inline-flex h-11 items-center text-moss underline"
            >
              {t.cta.read}
            </Link>
          </article>
        ))}
      </section>
    </SiteFrame>
  );
}
