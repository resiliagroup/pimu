import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/pimu/shell";

export const Route = createFileRoute("/brand")({
  component: Brand,
  head: () => ({ meta: [{ title: "Brand · Pimuko" }] }),
});

const COLORS = [
  ["#000000", "Black", "The page"],
  ["#CCFF00", "Neon", "The mark"],
  ["#FFFFFF", "White", "The words"],
  ["#7B6CFF", "Ripe", "The last size"],
];

function Brand() {
  return (
    <Shell>
      <h1 className="text-4xl font-semibold">Brand</h1>
      <p className="mt-3 max-w-xl text-muted">
        Write Pimuko. Say Pimu. Do not shorten it to a different coin. Do not call the pet by another product’s name.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {COLORS.map(([hex, name, use]) => (
          <div key={hex} className="flex items-center gap-3 border border-line p-4">
            <span className="h-12 w-12 border border-line" style={{ background: hex }} />
            <div>
              <p className="font-semibold">{name}</p>
              <p className="text-sm text-muted">
                {hex} · {use}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}
