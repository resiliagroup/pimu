import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame, useCopy } from "@/components/site/frame";
import { PageIntro } from "@/components/site/prose";
import { usePimu } from "@/lib/pimu-store";

export const Route = createFileRoute("/reserve")({
  component: Reserve,
});

function Reserve() {
  const t = useCopy();
  const page = t.reserve;
  const saved = usePimu((s) => s.reserve);
  const saveReserve = usePimu((s) => s.saveReserve);
  const [name, setName] = useState(saved?.name ?? "");
  const [email, setEmail] = useState(saved?.email ?? "");
  const [city, setCity] = useState(saved?.city ?? "");
  const [note, setNote] = useState(saved?.note ?? "");
  const [error, setError] = useState(false);
  const [code, setCode] = useState("");

  useEffect(() => {
    if (!saved) return;
    setName((value) => value || saved.name);
    setEmail((value) => value || saved.email);
    setCity((value) => value || saved.city);
    setNote((value) => value || saved.note);
    setCode((value) => value || saved.code);
  }, [saved]);

  return (
    <SiteFrame title={page.title}>
      <PageIntro kicker={page.kicker} title={page.h1} lead={page.lead} />
      <section className="wrap grid gap-10 pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <form
          className="rounded-3xl border border-line p-5 md:p-7"
          onSubmit={(event) => {
            event.preventDefault();
            const ok = name.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
            if (!ok) {
              setError(true);
              return;
            }
            setError(false);
            const next = saveReserve({
              name: name.trim(),
              email: email.trim(),
              city: city.trim(),
              note: note.trim(),
            });
            setCode(next);
          }}
        >
          <Field label={page.name} value={name} onChange={setName} autoComplete="name" />
          <Field label={page.email} value={email} onChange={setEmail} type="email" autoComplete="email" />
          <Field label={page.city} value={city} onChange={setCity} autoComplete="address-level2" />
          <label className="mt-4 block text-sm">
            {page.note}
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={4}
              className="mt-2 w-full rounded-2xl border border-line bg-paper px-3 py-3 text-ink"
            />
          </label>
          {error ? (
            <p className="mt-3 text-sm text-clay" role="alert">
              {page.invalid}
            </p>
          ) : null}
          <button
            type="submit"
            className="mt-5 inline-flex h-12 items-center rounded-full bg-moss px-5 text-paper hover:bg-ink"
          >
            {code ? page.again : page.submit}
          </button>
          {code ? (
            <p className="mt-4 text-sm" role="status">
              {page.saved} {page.code}: <span className="font-medium">{code}</span>
            </p>
          ) : null}
        </form>
        <div>
          <h2 className="text-3xl">{page.faqTitle}</h2>
          <div className="mt-4 flex flex-col gap-3">
            {page.faq.map((item) => (
              <details key={item.q} className="rounded-2xl border border-line p-4">
                <summary className="cursor-pointer font-medium">{item.q}</summary>
                <p className="mt-2 text-sm text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </SiteFrame>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <label className="mt-4 block text-sm first:mt-0">
      {label}
      <input
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-12 w-full rounded-full border border-line bg-paper px-4 text-ink"
      />
    </label>
  );
}
