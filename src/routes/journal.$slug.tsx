import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame, useCopy } from "@/components/site/frame";

export const Route = createFileRoute("/journal/$slug")({
  component: JournalEntry,
});

function JournalEntry() {
  const { slug } = Route.useParams();
  const t = useCopy();
  const page = t.journal;
  const post = page.posts.find((item) => item.slug === slug);

  if (!post) {
    return (
      <SiteFrame title={page.title}>
        <section className="wrap py-16">
          <h1 className="text-4xl">{page.missing}</h1>
          <Link to="/journal" className="mt-6 inline-flex h-11 items-center text-moss underline">
            {page.back}
          </Link>
        </section>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame title={`${post.title} — Pimuko`}>
      <article className="wrap max-w-3xl py-14 md:py-20">
        <Link to="/journal" className="text-sm text-moss underline">
          {page.back}
        </Link>
        <p className="mt-6 text-sm text-muted">
          {post.minutes} {page.minutes}
        </p>
        <h1 className="mt-3 text-5xl">{post.title}</h1>
        <p className="mt-4 text-lg text-muted">{post.dek}</p>
        <div className="mt-8 flex flex-col gap-4">
          {post.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </article>
    </SiteFrame>
  );
}
