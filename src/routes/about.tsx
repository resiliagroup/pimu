import { createFileRoute } from "@tanstack/react-router";
import { Shell, Window } from "@/components/pimu/shell";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({ meta: [{ title: "About · Pimu" }] }),
});

function AboutPage() {
  return (
    <Shell crumb="about">
      <Window title="About">
        <h1 className="text-4xl font-semibold">Pimu</h1>
        <div className="mt-4 flex max-w-xl flex-col gap-3 text-muted">
          <p>A four-size pet. Play grows it. Care does not. The desk is Play, a new pet, the book, and how it grows.</p>
          <p>Play splits into the desk, today, care, mood, the trail, and sizes.</p>
          <p>The ticker is PIMU. It is not launched. The pet stays in this browser until it is.</p>
          <p>PIM is a different coin. Do not shorten the name.</p>
          <p>Not a film. Not a bank. Not Robinhood. The neon is a color, not a badge.</p>
        </div>
      </Window>
    </Shell>
  );
}
