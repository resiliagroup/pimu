import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/pimu/shell";

export const Route = createFileRoute("/firmware")({
  component: Rules,
  head: () => ({ meta: [{ title: "Rules · Pimuko" }] }),
});

function Rules() {
  return (
    <Shell>
      <p className="text-xs tracking-[0.18em] text-muted uppercase">No device</p>
      <h1 className="mt-2 text-4xl font-semibold">The rule, without a cable.</h1>
      <p className="mt-3 max-w-xl text-muted">
        There is nothing to plug in and nothing to flash. The day’s rule is this page.
      </p>
      <ol className="mt-8 grid gap-3">
        {[
          ["01", "One play", "The UTC day pays 25 points, once. A second tap does nothing."],
          ["02", "One size", "A play grows Pimu one step, until Ripe. After that the points still count. The size does not."],
          ["03", "Seven quiet days", "Miss a week and it goes quiet. Come back and the size is still there."],
        ].map(([n, title, body]) => (
          <li key={n} className="border border-line p-5">
            <p className="text-neon">{n}</p>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-1 text-muted">{body}</p>
          </li>
        ))}
      </ol>
    </Shell>
  );
}
