import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/pimu/shell";

export const Route = createFileRoute("/terms")({
  component: Terms,
  head: () => ({ meta: [{ title: "Terms · Pimuko" }] }),
});

function Terms() {
  return (
    <Shell>
      <h1 className="text-4xl font-semibold">Terms</h1>
      <p className="mt-2 text-sm text-muted">Last updated: December 2026</p>
      <div className="mt-6 max-w-xl space-y-4 text-muted">
        <p>Pimuko is a game in the browser. Points are not money. Clothes are not goods. Nothing is shipped.</p>
        <p>We are not a broker, not a bank, and not Robinhood. A price you see somewhere else does not move this pet.</p>
        <p>If you do not want the pet, clear it. The site keeps no copy.</p>
      </div>
    </Shell>
  );
}
