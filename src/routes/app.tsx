import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Blob } from "@/components/pimu/blob";
import { Shell } from "@/components/pimu/shell";
import { LOOKS, STAGES, patternFor, stageOf, todayKey, usePet, type Look } from "@/lib/pimu";

export const Route = createFileRoute("/app")({
  component: AppPage,
  head: () => ({ meta: [{ title: "App · Pimuko" }] }),
});

const PADS = ["A", "B", "C"];

function AppPage() {
  const ready = usePet((s) => s.ready);
  const pet = usePet((s) => s.pet);
  const hydrate = usePet((s) => s.hydrate);
  const play = usePet((s) => s.play);
  const wear = usePet((s) => s.wear);
  const [spinning, setSpinning] = useState(false);
  const [note, setNote] = useState("");
  const day = todayKey();
  const pattern = patternFor(day);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  if (!ready) {
    return (
      <Shell>
        <p className="text-muted">Looking for your Pimu.</p>
      </Shell>
    );
  }

  if (!pet) {
    return (
      <Shell>
        <h1 className="text-4xl font-semibold">No Pimu yet.</h1>
        <p className="mt-3 max-w-md text-muted">Hatch one. It starts as an egg, in this browser.</p>
        <Link to="/pre-order" className="mt-6 inline-flex min-h-11 items-center bg-neon px-5 font-medium text-neon-ink">
          Hatch
        </Link>
      </Shell>
    );
  }

  const stage = stageOf(pet);
  const played = pet.playDay === day;

  function checkIn() {
    if (played || spinning) return;
    setSpinning(true);
    setNote("");
    window.setTimeout(() => {
      const result = play();
      setSpinning(false);
      setNote(result === "played" ? "Today pays 25 points. Come back tomorrow." : "Already played today.");
    }, 700);
  }

  return (
    <Shell>
      <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr]">
        <section className="border border-line p-6">
          <Blob stage={stage} look={pet.look} quiet={pet.quiet} />
          <p className="mt-4 text-center text-2xl font-semibold">{pet.name}</p>
          <p className="text-center text-sm text-muted">
            {pet.quiet ? "Quiet. A week away." : STAGES[stage]} · {pet.streak} days in a row
          </p>
          <p className="mt-4 text-center text-3xl font-semibold text-neon">{pet.points} pts</p>
        </section>
        <section>
          <p className="text-xs tracking-[0.18em] text-neon uppercase">Once a day</p>
          <h1 className="mt-2 text-4xl font-semibold">Check in. Watch it grow.</h1>
          <p className="mt-3 max-w-md text-muted">
            The day lights three pads. Tap check-in once. Most days pay 25 points. Clothes unlock when the points
            reach them.
          </p>
          <div className="mt-5 flex gap-2">
            {pattern.map((pad, index) => (
              <span
                key={`${pad}-${index}`}
                className={`inline-flex h-14 w-14 items-center justify-center border text-lg font-semibold ${
                  spinning ? "border-neon text-neon" : "border-line"
                }`}
              >
                {PADS[pad]}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={checkIn}
            disabled={played || spinning}
            className="mt-5 inline-flex min-h-11 items-center bg-neon px-5 font-medium text-neon-ink disabled:opacity-40"
          >
            {played ? "Come back tomorrow" : spinning ? "Spinning" : "Check in"}
          </button>
          {note ? <p className="mt-3 text-sm text-muted">{note}</p> : null}
        </section>
      </div>

      <section className="mt-10 grid grid-cols-4 gap-2">
        {STAGES.map((label, index) => (
          <div key={label} className={`border p-3 ${index === stage ? "border-neon" : "border-line"}`}>
            <p className="text-xs text-muted">Size {index + 1}</p>
            <p className="font-semibold">{label}</p>
          </div>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Dress up</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {LOOKS.map((item) => {
            const owned = pet.points >= item.cost;
            const on = pet.look === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!owned}
                onClick={() => wear(item.id as Look)}
                className={`min-h-11 border px-4 text-sm disabled:opacity-40 ${on ? "border-neon text-neon" : "border-line"}`}
              >
                {item.label}
                {item.cost ? ` · ${item.cost}` : ""}
                {owned ? "" : " · locked"}
              </button>
            );
          })}
        </div>
      </section>
    </Shell>
  );
}
