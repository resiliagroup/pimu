import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { Blob } from "@/components/pimu/blob";
import { Shell, Window } from "@/components/pimu/shell";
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
      <div className="grid gap-3 lg:grid-cols-[0.8fr_1.2fr]">
        <Window title="Pimu">
          <Blob stage={stage} compact />
        </Window>
        <Window title="One play a day">
          <p className="text-xs tracking-[0.18em] text-neon uppercase">PIMU</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Four sizes. Then it stops.</h1>
          <p className="mt-3 max-w-md leading-relaxed text-muted">
            {pet
              ? `${pet.name} is ${STAGE_NAME[stage]}. The desk is play, care, mood, trail, and sizes.`
              : "Hatch a Pimu. Play once. It grows. Snack and nap do not. A bigger bag cannot skip a day."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {pet ? (
              <Link to="/play" className="inline-flex min-h-11 items-center bg-neon px-5 font-medium text-neon-ink">
                Play with {pet.name}
              </Link>
            ) : (
              <Link to="/hatch" className="inline-flex min-h-11 items-center bg-neon px-5 font-medium text-neon-ink">
                New pet
              </Link>
            )}
            <Link to="/how" className="inline-flex min-h-11 items-center border border-line px-5">
              How
            </Link>
          </div>
        </Window>
      </div>
    </Shell>
  );
}
