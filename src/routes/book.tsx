import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { Panel, Shell } from "@/components/pimu/shell";
import { STAGE_NAME, stageOf, usePimu } from "@/lib/pimu";

export const Route = createFileRoute("/book")({
  component: BookPage,
  head: () => ({ meta: [{ title: "Book · Pimu" }] }),
});

function BookPage() {
  const ready = usePimu((s) => s.ready);
  const pets = usePimu((s) => s.pets);
  const hydrate = usePimu((s) => s.hydrate);
  const retire = usePimu((s) => s.retire);
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <Shell>
      <Panel title="Book">
        {!ready ? <p className="text-muted">Opening the book.</p> : null}
        {ready && pets.length === 0 ? (
          <p>
            Empty. <Link to="/hatch" className="text-neon">Hatch one.</Link>
          </p>
        ) : null}
        <ul className="flex flex-col gap-3">
          {pets.map((pet) => (
            <li key={pet.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3">
              <div>
                <p className="text-lg">{pet.name}</p>
                <p className="text-sm text-muted">
                  {pet.retired ? "Retired" : STAGE_NAME[stageOf(pet)]} · {pet.stamps.length} days · born {pet.born}
                </p>
              </div>
              {pet.retired ? null : (
                <button
                  type="button"
                  onClick={() => retire(pet.id)}
                  className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm"
                >
                  Retire
                </button>
              )}
            </li>
          ))}
        </ul>
      </Panel>
    </Shell>
  );
}
