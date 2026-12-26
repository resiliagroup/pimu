import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { Shell } from "@/components/pimu/shell";
import { usePet } from "@/lib/pimu";

export const Route = createFileRoute("/thank-you")({
  component: Thanks,
  head: () => ({ meta: [{ title: "Hatched · Pimuko" }] }),
});

function Thanks() {
  const pet = usePet((s) => s.pet);
  const hydrate = usePet((s) => s.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);
  return (
    <Shell>
      <h1 className="text-4xl font-semibold">{pet ? `${pet.name} is here.` : "Your Pimu is here."}</h1>
      <p className="mt-3 max-w-md text-muted">Play once today. Come back tomorrow. That is the whole habit.</p>
      <Link to="/app" className="mt-6 inline-flex min-h-11 items-center bg-neon px-5 font-medium text-neon-ink">
        Play
      </Link>
    </Shell>
  );
}
