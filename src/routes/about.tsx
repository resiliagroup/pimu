import { createFileRoute } from "@tanstack/react-router";
import { Shell, Window } from "@/components/pimu/shell";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({ meta: [{ title: "About · Pimuko" }] }),
});

function AboutPage() {
  return (
    <Shell crumb="about">
      <Window title="About">
        <h1 className="text-4xl font-semibold">Pimuko</h1>
        <div className="mt-4 flex max-w-xl flex-col gap-3 text-muted">
          <p>A four-size pet. Play grows it. Care does not. The desk is Play, a new pet, the book, and how it grows.</p>
          <p>The name is Pimuko. The short mark is PIMU. The ending is the small, familiar one.</p>
          <p>PIMU is not launched. The pet stays in this browser until it is. PIM is a different coin.</p>
          <p>Not a film. Not a bank. Not Robinhood. The neon is a color, not a badge.</p>
        </div>
      </Window>
    </Shell>
  );
}
