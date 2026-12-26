import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/pimu/shell";

export const Route = createFileRoute("/roadmap")({
  component: Roadmap,
  head: () => ({ meta: [{ title: "Roadmap · Pimuko" }] }),
});

const STEPS = [
  ["01", "Now", "The pet is in the browser. One play a day. Four sizes."],
  ["02", "Next", "A book of the Pimu you named, still on this device."],
  ["03", "Later", "The short name stays Pimu. This site does not launch a coin or sell a device."],
];

function Roadmap() {
  return (
    <Shell>
      <h1 className="text-4xl font-semibold">Where Pimuko is headed.</h1>
      <div className="mt-8 grid gap-3">
        {STEPS.map(([n, when, body]) => (
          <article key={n} className="grid gap-2 border border-line p-5 md:grid-cols-[4rem_8rem_1fr]">
            <p className="text-neon">{n}</p>
            <p className="font-semibold">{when}</p>
            <p className="text-muted">{body}</p>
          </article>
        ))}
      </div>
      <div className="mt-10 max-w-xl">
        <h2 className="text-2xl font-semibold">Questions</h2>
        <p className="mt-4 font-medium">What is Pimuko?</p>
        <p className="text-muted">A pocket pet. Play once a day and it grows. The short name is Pimu.</p>
        <p className="mt-4 font-medium">What if I forget?</p>
        <p className="text-muted">After 7 days it goes quiet. Come back and it wakes. The size stays.</p>
        <p className="mt-4 font-medium">Is there a coin?</p>
        <p className="text-muted">Not from this site. Points are a game number in this browser.</p>
        <Link to="/docs" className="mt-6 inline-flex min-h-11 items-center text-neon">
          Read the docs
        </Link>
      </div>
    </Shell>
  );
}
