import { createFileRoute } from "@tanstack/react-router";
import { Shell, Window } from "@/components/pimu/shell";

export const Route = createFileRoute("/roadmap")({
  component: RoadmapPage,
  head: () => ({
    meta: [
      { title: "Roadmap · Pimuko" },
      { name: "description", content: "What works in Pimuko now, what comes next, and what is undecided. No dates." },
    ],
  }),
});

const COLUMNS = [
  {
    title: "Works now",
    hot: true,
    items: ["The web pet: hatch, daily play, care, mood, trail, book.", "The mobile app code, under the Pimuko name, with its tests passing."],
  },
  {
    title: "Next",
    hot: false,
    items: ["A server for app sign-in, quests and the league.", "A test build of the app on real phones.", "One set of growth rules for the web pet and the app pet."],
  },
  {
    title: "Undecided",
    hot: false,
    items: ["Whether the released app has swaps and recurring buys at all.", "Whether there is ever a device.", "Whether PIMU launches."],
  },
];

function RoadmapPage() {
  return (
    <Shell crumb="roadmap">
      <h1 className="text-4xl font-semibold">Roadmap</h1>
      <p className="mt-3 mb-4 text-muted">No dates. An item moves when it works.</p>
      <div className="grid gap-3 md:grid-cols-3">
        {COLUMNS.map(({ title, items, hot }) => (
          <Window key={title} title={title} hot={hot}>
            <ul className="flex flex-col gap-3">
              {items.map((item) => (
                <li key={item} className="border-b border-line pb-3 leading-relaxed text-muted last:border-0 last:pb-0">
                  {item}
                </li>
              ))}
            </ul>
          </Window>
        ))}
      </div>
    </Shell>
  );
}
