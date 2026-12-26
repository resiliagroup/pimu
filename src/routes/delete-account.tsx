import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell } from "@/components/pimu/shell";
import { usePet } from "@/lib/pimu";

export const Route = createFileRoute("/delete-account")({
  component: ClearPet,
  head: () => ({ meta: [{ title: "Clear pet · Pimuko" }] }),
});

function ClearPet() {
  const pet = usePet((s) => s.pet);
  const hydrate = usePet((s) => s.hydrate);
  const clear = usePet((s) => s.clear);
  const [done, setDone] = useState(false);
  useEffect(() => {
    hydrate();
  }, [hydrate]);
  return (
    <Shell>
      <h1 className="text-4xl font-semibold">Clear your Pimu</h1>
      <p className="mt-3 max-w-md text-muted">
        There is no account. This removes {pet ? pet.name : "the pet"} from this browser: name, size, streak, and
        points.
      </p>
      <button
        type="button"
        className="mt-6 min-h-11 bg-neon px-5 font-medium text-neon-ink"
        onClick={() => {
          clear();
          setDone(true);
        }}
      >
        Clear pet
      </button>
      {done ? <p className="mt-3 text-sm text-neon">Gone from this browser.</p> : null}
    </Shell>
  );
}
