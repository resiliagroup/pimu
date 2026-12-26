import { createFileRoute } from "@tanstack/react-router";
import { Panel, Shell } from "@/components/pimu/shell";

export const Route = createFileRoute("/how")({
  component: HowPage,
  head: () => ({ meta: [{ title: "How · Pimu" }] }),
});

const STEPS = [
  ["Hatch", "Name it. It starts as an egg."],
  ["Watch", "Each day shows three lights. The order comes from the date."],
  ["Play", "Tap that order. A hit stamps the day and grows one size."],
  ["Snack or nap", "Those feel nice. They do not grow it."],
  ["Stop", "Four sizes. Then it is ripe. Tomorrow does not add a fifth."],
];

function HowPage() {
  return (
    <Shell>
      <h1 className="text-4xl font-semibold">How a Pimu grows</h1>
      <div className="mt-6 flex flex-col gap-3">
        {STEPS.map(([title, body], index) => (
          <Panel key={title} title={`0${index + 1}`}>
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="mt-2 text-muted">{body}</p>
          </Panel>
        ))}
      </div>
    </Shell>
  );
}
