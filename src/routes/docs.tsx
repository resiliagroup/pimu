import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/pimu/shell";

export const Route = createFileRoute("/docs")({
  component: Docs,
  head: () => ({ meta: [{ title: "Docs · Pimuko" }] }),
});

const SECTIONS = [
  ["Pimuko in one minute", "Hatch a name. Play once each UTC day. Pimu grows one size, up to four. Then it stops."],
  ["The 7-day clock", "Leave it more than seven days and it goes quiet. The size does not shrink. One play wakes it."],
  ["Points", "A play pays 25 points. Shades cost 50, the bow 100, the crown 200. Points do not leave this browser."],
  ["What it is not", "Not a broker. Not a wallet. Not a device. Not a share. A buy somewhere else does not feed Pimu."],
  ["Words", "Pimuko is the name. Pimu is the short name. Egg, Warm, Cool, Ripe are the four sizes."],
];

function Docs() {
  return (
    <Shell>
      <h1 className="text-4xl font-semibold">How Pimuko works</h1>
      <p className="mt-3 max-w-xl text-muted">
        A pet that lives in this browser. Play every day and it grows. Forget it for a week and it goes quiet. That’s
        it.
      </p>
      <div className="mt-8 grid gap-3">
        {SECTIONS.map(([title, body]) => (
          <article key={title} id={title} className="border border-line p-5">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-2 text-muted">{body}</p>
          </article>
        ))}
      </div>
    </Shell>
  );
}
