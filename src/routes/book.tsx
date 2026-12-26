import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Blob } from "@/components/pimu/blob";
import { Shell, Window } from "@/components/pimu/shell";
import { STAGE_NAME, stageOf, usePimu } from "@/lib/pimu";

export const Route = createFileRoute("/book")({
  component: BookPage,
  head: () => ({ meta: [{ title: "Book · Pimuko" }] }),
});

function BookPage() {
  const ready = usePimu((s) => s.ready);
  const pets = usePimu((s) => s.pets);
  const hydrate = usePimu((s) => s.hydrate);
  const retire = usePimu((s) => s.retire);
  const focus = usePimu((s) => s.focus);
  const navigate = useNavigate();
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const open = pets.find((pet) => pet.id === openId) ?? null;

  return (
    <Shell crumb="book">
      <div className="grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
        <Window title="Records">
          {!ready ? <p className="text-muted">Opening the book.</p> : null}
          {ready && pets.length === 0 ? (
            <p>
              Empty. <Link to="/hatch" className="text-neon">New pet.</Link>
            </p>
          ) : null}
          <ul className="flex flex-col">
            {pets.map((pet) => (
              <li key={pet.id} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => setOpenId(pet.id)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 py-2 text-left"
                >
                  <span>{pet.name}</span>
                  <span className="text-sm text-muted">{pet.retired ? "Retired" : STAGE_NAME[stageOf(pet)]}</span>
                </button>
              </li>
            ))}
          </ul>
        </Window>
        <Window title={open ? open.name : "Record"}>
          {!open ? <p className="text-sm text-muted">Pick a name.</p> : null}
          {open ? (
            <div className="flex flex-col gap-3">
              <Blob stage={stageOf(open)} compact />
              <p className="text-sm text-muted">
                {open.retired ? "Retired" : STAGE_NAME[stageOf(open)]} · {open.stamps.length} grown days · born {open.born}
              </p>
              <p className="text-sm text-muted">
                Soft {open.mood.soft} · Brave {open.mood.brave} · Silly {open.mood.silly}
              </p>
              {open.stamps.length >= 3 ? <p className="text-sm text-neon">Ripe. Four sizes, then stop.</p> : null}
              <div className="flex flex-wrap gap-2">
                {open.retired ? null : (
                  <button
                    type="button"
                    onClick={() => {
                      focus(open.id);
                      void navigate({ to: "/play" });
                    }}
                    className="inline-flex min-h-11 items-center bg-neon px-4 font-medium text-neon-ink"
                  >
                    Play this one
                  </button>
                )}
                {open.retired ? null : confirmId === open.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        retire(open.id);
                        setConfirmId(null);
                      }}
                      className="inline-flex min-h-11 items-center border border-line px-4"
                    >
                      Yes, retire
                    </button>
                    <button type="button" onClick={() => setConfirmId(null)} className="inline-flex min-h-11 items-center px-4 text-muted">
                      Cancel
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setConfirmId(open.id)} className="inline-flex min-h-11 items-center border border-line px-4">
                    Retire
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </Window>
      </div>
    </Shell>
  );
}
