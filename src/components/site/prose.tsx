export function Kicker({ children }: { children: string }) {
  return <p className="text-sm text-clay">{children}</p>;
}

export function PageIntro({
  kicker,
  title,
  lead,
}: {
  kicker: string;
  title: string;
  lead: string;
}) {
  return (
    <header className="wrap py-14 md:py-20">
      <Kicker>{kicker}</Kicker>
      <h1 className="mt-3 max-w-3xl text-5xl md:text-6xl">{title}</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted">{lead}</p>
    </header>
  );
}

export function Legal({
  title,
  h1,
  updated,
  sections,
}: {
  title: string;
  h1: string;
  updated: string;
  sections: { title: string; body: string[] }[];
}) {
  return (
    <article className="wrap max-w-3xl py-14 md:py-20">
      <p className="text-sm text-muted">{updated}</p>
      <h1 className="mt-3 text-5xl">{h1}</h1>
      <span className="sr-only">{title}</span>
      <div className="mt-10 flex flex-col gap-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-2xl">{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-muted">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
