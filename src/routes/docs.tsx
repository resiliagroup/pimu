import { createFileRoute } from "@tanstack/react-router";
import { Shell, Window } from "@/components/pimu/shell";

export const Route = createFileRoute("/docs")({
  component: DocsPage,
  head: () => ({
    meta: [
      { title: "Docs · Pimuko" },
      { name: "description", content: "How the Pimuko web pet works, where it is saved, and how to build the app." },
    ],
  }),
});

const FACTS = [
  ["When does a day start?", "At 00:00 UTC. The three lights are worked out from the date, so everyone gets the same order."],
  ["What makes it grow?", "Tapping the order correctly, once a day. Three grown days take an egg to ripe."],
  ["What if I miss a day?", "Nothing is lost. The pet waits at its size."],
  ["What do snack and nap do?", "They raise Soft and Silly, once a day each. They never change its size."],
  ["Can I move a pet to another device?", "No. It is saved in one browser. Clearing the site's data deletes it."],
] as const;

const BUILD = `git clone https://github.com/resiliagroup/pimu
cd pimu/mobile/pimuko
pnpm install
npx expo prebuild
npx expo run:android`;

function DocsPage() {
  return (
    <Shell crumb="docs">
      <h1 className="mb-4 text-4xl font-semibold">Docs</h1>
      <div className="flex flex-col gap-3">
        <Window title="Web pet">
          <dl className="flex max-w-2xl flex-col gap-4">
            {FACTS.map(([term, text]) => (
              <div key={term}>
                <dt className="font-medium">{term}</dt>
                <dd className="mt-1 leading-relaxed text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </Window>
        <Window title="Build the app">
          <p className="max-w-2xl text-muted">You need Node, pnpm, and Xcode or Android Studio. Expo Go is not enough, because the app uses Bluetooth.</p>
          <pre className="mt-3 overflow-x-auto border border-line bg-surface p-3 text-sm">{BUILD}</pre>
          <p className="mt-3 max-w-2xl text-muted">
            Copy <code>.env.example</code> to <code>.env</code> first. Wallet sign-in needs your own Dynamic environment ID.
          </p>
        </Window>
      </div>
    </Shell>
  );
}
