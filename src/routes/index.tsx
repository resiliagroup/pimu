import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { Blob } from "@/components/pimu/blob";
import { Shell } from "@/components/pimu/shell";
import { STAGE_NAME, activePet, stageOf, usePimu } from "@/lib/pimu";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [
      { title: "Pimu" },
      { name: "description", content: "A small pet. One play a day. It grows four sizes and then it stops." },
    ],
  }),
});

function Home() {
  const ready = usePimu((state) => state.ready);
  const pets = usePimu((state) => state.pets);
  const activeId = usePimu((state) => state.activeId);
  const hydrate = usePimu((state) => state.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);
  const pet = ready ? activePet(pets, activeId) : null;
  const stage = pet ? stageOf(pet) : 0;

  return (
    <Shell>
      <div className="flex flex-col items-start gap-6">
        <Blob stage={stage} />
        <div>
          <p className="text-xs tracking-[0.18em] text-neon uppercase">PIMU</p>
          <h1 className="mt-2 text-5xl font-semibold tracking-tight">One play a day.</h1>
          <p className="mt-3 max-w-md text-lg leading-relaxed text-muted">
            {pet
              ? `${pet.name} is ${STAGE_NAME[stage]}. Come back tomorrow for the next size.`
              : "Hatch a Pimu. Play once. It grows. A bigger bag cannot skip a day."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {pet ? (
            <Link to="/play" className="inline-flex min-h-11 items-center rounded-full bg-neon px-5 font-medium text-neon-ink">
              Play with {pet.name}
            </Link>
          ) : (
            <Link to="/hatch" className="inline-flex min-h-11 items-center rounded-full bg-neon px-5 font-medium text-neon-ink">
              Hatch
            </Link>
          )}
          <Link to="/how" className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-fg">
            How it grows
          </Link>
        </div>
      </div>
    </Shell>
  );
}
