import { createFileRoute } from "@tanstack/react-router";
import { Shell, Window } from "@/components/pimu/shell";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
  head: () => ({
    meta: [
      { title: "Privacy · Pimuko" },
      { name: "description", content: "What the Pimuko website stores and which other services your browser contacts." },
    ],
  }),
});

function PrivacyPage() {
  return (
    <Shell crumb="privacy">
      <Window title="Privacy">
        <h1 className="text-4xl font-semibold">Your pet stays in your browser</h1>
        <div className="mt-4 flex max-w-2xl flex-col gap-3 leading-relaxed text-muted">
          <p>There is no account on this website. Pet names, dates and moods are saved in this browser&apos;s local storage. They are not sent to us.</p>
          <p>To erase them, clear this site&apos;s data in your browser settings.</p>
          <p>Loading a page contacts three other companies, which can see your IP address: Vercel hosts the site, Google serves the font, and Grok serves the site builder&apos;s badge.</p>
          <p>This page covers the website only. The mobile app is not released and will get its own policy first.</p>
        </div>
      </Window>
    </Shell>
  );
}
