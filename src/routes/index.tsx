import { createFileRoute, Link } from "@tanstack/react-router";
import { Blob } from "@/components/pimu/blob";
import { Shell } from "@/components/pimu/shell";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [
      { title: "Pimuko" },
      { name: "description", content: "A pocket pet. Play once a day. Pimu grows four sizes, then it stops." },
    ],
  }),
});

function Home() {
  return (
    <Shell>
      <section className="grid items-center gap-10 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-xs tracking-[0.2em] text-neon">Pimu</p>
          <h1 className="mt-3 text-5xl leading-none font-semibold tracking-tight md:text-6xl">
            A daily habit
            <br />
            within reach.
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted">
            A pocket pet that grows when you come back. One play a day. Four sizes. Then it stops.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/app" className="inline-flex min-h-11 items-center bg-neon px-5 font-medium text-neon-ink">
              Play
            </Link>
            <Link to="/pre-order" className="inline-flex min-h-11 items-center border border-line px-5">
              Hatch a Pimu
            </Link>
          </div>
        </div>
        <div className="border border-line bg-surface p-8">
          <Blob stage={2} />
          <p className="mt-4 text-center text-sm text-muted">Pimu is listening.</p>
        </div>
      </section>

      <section className="mt-16 grid gap-6 border-t border-line pt-10 md:grid-cols-2">
        <div>
          <p className="text-xs tracking-[0.18em] text-muted uppercase">How it works</p>
          <h2 className="mt-2 text-4xl font-semibold">Play. It grows.</h2>
        </div>
        <div className="border border-line p-5">
          <p className="text-sm text-muted">One play</p>
          <p className="mt-2 text-3xl font-semibold">
            +25 <span className="text-neon">pts</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            No chart. No buy. The day pays points, and the pet grows one size. A bigger stack cannot skip a day.
          </p>
        </div>
      </section>

      <section className="mt-16 grid gap-4 md:grid-cols-3">
        {[
          ["Shades", "50 points", "Owned when you earn them."],
          ["Bow", "100 points", "Wear it in the app."],
          ["Crown", "200 points", "The last look. Then it stops."],
        ].map(([title, cost, body]) => (
          <div key={title} className="border border-line p-5">
            <h3 className="text-xl font-semibold">{title}</h3>
            <p className="mt-1 text-neon">{cost}</p>
            <p className="mt-2 text-sm text-muted">{body}</p>
          </div>
        ))}
      </section>

      <section className="mt-16 grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="text-4xl font-semibold">Level up. Dress up.</h2>
          <p className="mt-3 max-w-md text-muted">
            Every play earns points. Pimu grows from an egg to ripe, and you pick what it wears. It changes on this
            page a second later.
          </p>
        </div>
        <div>
          <h2 className="text-4xl font-semibold">Take it with you.</h2>
          <p className="mt-3 max-w-md text-muted">
            There is no device to buy. Open this site tomorrow. Leave it a week and it goes quiet. Come back and it
            wakes, same size.
          </p>
        </div>
      </section>
    </Shell>
  );
}
