import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/pimu/shell";

export const Route = createFileRoute("/privacy")({
  component: Privacy,
  head: () => ({ meta: [{ title: "Privacy · Pimuko" }] }),
});

function Privacy() {
  return (
    <Shell>
      <h1 className="text-4xl font-semibold">Privacy</h1>
      <p className="mt-2 text-sm text-muted">Last updated: December 2026</p>
      <div className="mt-6 max-w-xl space-y-4 text-muted">
        <p>The pet, its name, its points, and its streak stay in this browser. We do not ask for an email or a wallet.</p>
        <p>Clearing the pet, or clearing this browser’s site data, removes it. There is no account to recover.</p>
        <p>
          Loading a page contacts three other companies, which can see your IP address: Vercel hosts the site, Google
          serves the font, and Grok serves the site builder&apos;s badge.
        </p>
        <p>This page does not run ads and does not sell a list.</p>
      </div>
    </Shell>
  );
}
