import { createFileRoute } from "@tanstack/react-router";
import { Shell, Window } from "@/components/pimu/shell";

export const Route = createFileRoute("/how")({
  component: HowPage,
  head: () => ({ meta: [{ title: "How · Pimuko" }] }),
});

const STEPS = [
  ["Hatch", "Name the egg. It starts small, in this browser."],
  ["Watch", "Each UTC day lights three pads. The order is the date, not a wallet."],
  ["Play", "Tap that order once. It grows one size. You cannot buy a skipped day."],
  ["Care", "Snack and nap change mood. They do not grow it. Four sizes, then ripe."],
];

function HowPage() {
  return (
    <Shell crumb="how">
      <h1 className="mb-4 text-4xl font-semibold">How a Pimuko grows</h1>
      <div className="grid gap-3 md:grid-cols-2">
        {STEPS.map(([title, body], index) => (
          <Window key={title} title={`0${index + 1}`}>
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="mt-2 text-muted">{body}</p>
          </Window>
        ))}
      </div>
    </Shell>
  );
}
