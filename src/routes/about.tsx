import { createFileRoute } from "@tanstack/react-router";
import { Panel, Shell } from "@/components/pimu/shell";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({ meta: [{ title: "About · Pimu" }] }),
});

function AboutPage() {
  return (
    <Shell>
      <Panel title="About">
        <h1 className="text-4xl font-semibold">Pimu</h1>
        <div className="mt-4 flex flex-col gap-3 text-muted">
          <p>A pet with four sizes. One play a day moves it. Snack and nap do not.</p>
          <p>The ticker is PIMU. It is not launched. This page keeps the pet in this browser until it is.</p>
          <p>PIM is a different coin. Do not shorten the name.</p>
          <p>Not a film. Not a bank. Not Robinhood. The neon is a color, not a badge.</p>
        </div>
      </Panel>
    </Shell>
  );
}
