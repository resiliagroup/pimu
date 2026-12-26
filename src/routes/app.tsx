import { createFileRoute } from "@tanstack/react-router";
import { Shell, Window } from "@/components/pimu/shell";

export const Route = createFileRoute("/app")({
  component: AppPage,
  head: () => ({
    meta: [
      { title: "App · Pimuko" },
      { name: "description", content: "The Pimuko mobile app: what it does, and what is still missing before release." },
    ],
  }),
});

const CARDS = [
  ["The pet", "A daily check-in keeps a streak. The streak changes its shape: egg, coinling, hodler, whale."],
  ["The wallet", "The app connects a Solana wallet and can place swaps and recurring buys. Tokens can lose all their value."],
  ["The device", "It can pair over Bluetooth with a small open-firmware screen. Pimuko does not sell one."],
  ["What is missing", "A server for sign-in and quests, store accounts, and a legal check of the wallet features."],
] as const;

function AppPage() {
  return (
    <Shell crumb="app">
      <h1 className="text-4xl font-semibold">The mobile app</h1>
      <p className="mt-3 mb-4 max-w-xl text-muted">
        Not released. The code is public and it builds. There is nothing to download yet.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {CARDS.map(([title, body]) => (
          <Window key={title} title={title}>
            <p className="leading-relaxed text-muted">{body}</p>
          </Window>
        ))}
      </div>
      <a
        href="https://github.com/resiliagroup/pimu"
        className="mt-4 inline-flex min-h-11 items-center bg-neon px-5 font-medium text-neon-ink"
      >
        Read the code
      </a>
    </Shell>
  );
}
