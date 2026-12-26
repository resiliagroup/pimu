import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Blob } from "@/components/pimu/blob";
import { Shell } from "@/components/pimu/shell";
import { NAMES, usePet } from "@/lib/pimu";

export const Route = createFileRoute("/pre-order")({
  component: HatchPage,
  head: () => ({ meta: [{ title: "Hatch · Pimuko" }] }),
});

function HatchPage() {
  const pet = usePet((s) => s.pet);
  const hydrate = usePet((s) => s.hydrate);
  const hatch = usePet((s) => s.hatch);
  const navigate = useNavigate();
  const [name, setName] = useState("");

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  function submit(next: string) {
    hatch(next);
    if (next.trim().replace(/[^a-z0-9]/gi, "").length >= 2) {
      void navigate({ to: "/thank-you" });
    }
  }

  return (
    <Shell>
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <p className="text-xs tracking-[0.18em] text-neon uppercase">Make it yours</p>
          <h1 className="mt-2 text-4xl font-semibold">Name the egg.</h1>
          <p className="mt-3 max-w-md text-muted">
            There is no device and no price. A Pimu starts here, free, and stays in this browser.
          </p>
          {pet ? (
            <p className="mt-4 text-sm text-neon">
              You already have {pet.name}. A new name replaces it.
            </p>
          ) : null}
          <form
            className="mt-6 flex flex-wrap gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              submit(name);
            }}
          >
            <label className="sr-only" htmlFor="pet-name">
              Pet name
            </label>
            <input
              id="pet-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={12}
              placeholder="two letters"
              className="min-h-11 flex-1 border border-line bg-bg px-3"
            />
            <button type="submit" className="min-h-11 bg-neon px-5 font-medium text-neon-ink">
              Hatch
            </button>
          </form>
          <button
            type="button"
            className="mt-3 min-h-11 text-sm text-muted underline"
            onClick={() => submit(NAMES[Math.floor(Math.random() * NAMES.length)] ?? "pip")}
          >
            Surprise me
          </button>
        </div>
        <div className="border border-line bg-surface p-8">
          <Blob stage={0} />
          <p className="mt-4 text-center text-sm text-muted">Egg. Day 0.</p>
        </div>
      </div>
    </Shell>
  );
}
