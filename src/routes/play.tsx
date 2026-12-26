import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Blob } from "@/components/pimu/blob";
import { Panel, Shell } from "@/components/pimu/shell";
import { STAGE_NAME, activePet, patternFor, stageOf, todayKey, usePimu } from "@/lib/pimu";

export const Route = createFileRoute("/play")({
  component: PlayPage,
  head: () => ({ meta: [{ title: "Play · Pimu" }] }),
});

type Tab = "today" | "sizes" | "log";

function PlayPage() {
  const ready = usePimu((s) => s.ready);
  const pets = usePimu((s) => s.pets);
  const activeId = usePimu((s) => s.activeId);
  const hydrate = usePimu((s) => s.hydrate);
  const stamp = usePimu((s) => s.stamp);
  const snack = usePimu((s) => s.snack);
  const nap = usePimu((s) => s.nap);
  const [tab, setTab] = useState<Tab>("today");
  const [note, setNote] = useState("");
  const [step, setStep] = useState(0);
  const [watch, setWatch] = useState(0);
  const [reveal, setReveal] = useState(0);
  const [showing, setShowing] = useState(true);
  const day = todayKey();
  const pattern = patternFor(day);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    setShowing(true);
    setReveal(0);
    let frame = 0;
    const timer = window.setInterval(() => {
      frame += 1;
      if (frame > 2) {
        setShowing(false);
        window.clearInterval(timer);
        return;
      }
      setReveal(frame);
    }, 520);
    return () => window.clearInterval(timer);
  }, [day, watch]);

  const pet = ready ? activePet(pets, activeId) : null;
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
        <Panel title="Play">
          <p>No Pimu yet.</p>
          <Link to="/hatch" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-neon px-5 font-medium text-neon-ink">
            Hatch one
          </Link>
        </Panel>
      </Shell>
    );
  }

  const stage = stageOf(pet);
  const doneToday = pet.stamps.includes(day);

  function tap(pad: number) {
    if (showing || doneToday) return;
    if (pad !== pattern[step]) {
      setStep(0);
      setNote("Miss. Watch again.");
      setWatch((value) => value + 1);
      return;
    }
    if (step === 2) {
      const result = stamp(day);
      setNote(result === "grown" ? "It grew." : "Already grew today.");
      setStep(0);
      return;
    }
    setStep(step + 1);
    setNote("");
  }

  return (
    <Shell>
      <div className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.18em] text-muted uppercase">{pet.name}</p>
            <h1 className="text-4xl font-semibold">{STAGE_NAME[stage]}</h1>
          </div>
          <Blob stage={stage} />
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["today", "Today"],
              ["sizes", "Sizes"],
              ["log", "Log"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm ${
                tab === id ? "bg-neon text-neon-ink" : "border border-line text-fg"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "today" ? (
          <Panel title="Today">
            <p className="text-muted">
              {doneToday
                ? "This day is stamped. Snack and nap do not grow it."
                : showing
                  ? "Watch the three lights."
                  : "Tap them in the same order."}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[0, 1, 2].map((pad) => {
                const lit = showing && pattern[reveal] === pad;
                return (
                  <button
                    key={pad}
                    type="button"
                    onClick={() => tap(pad)}
                    className={`min-h-24 rounded-2xl border border-line ${lit ? "bg-neon" : "bg-surface"}`}
                    aria-label={`Pad ${pad + 1}`}
                  />
                );
              })}
            </div>
            <p className="mt-3 min-h-6 text-sm text-neon">{note}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setNote(snack(day) === "already" ? "Already snacked." : "Yum. It did not grow.")}
                className="inline-flex min-h-11 items-center rounded-full border border-line px-4"
              >
                Snack
              </button>
              <button
                type="button"
                onClick={() => setNote(nap(day) === "already" ? "Already napped." : "Zzz. It did not grow.")}
                className="inline-flex min-h-11 items-center rounded-full border border-line px-4"
              >
                Nap
              </button>
            </div>
          </Panel>
        ) : null}

        {tab === "sizes" ? (
          <Panel title="Sizes">
            <p className="text-muted">Four sizes. Play adds one. Snack and nap do not.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STAGE_NAME.map((name, index) => (
                <div key={name} className={`rounded-2xl border p-3 ${index <= stage ? "border-neon" : "border-line"}`}>
                  <Blob stage={index} />
                  <p className="text-center text-sm">{name}</p>
                </div>
              ))}
            </div>
          </Panel>
        ) : null}

        {tab === "log" ? (
          <Panel title="Log">
            <ul className="flex flex-col gap-2">
              {pet.stamps.length === 0 ? <li className="text-muted">No days yet.</li> : null}
              {pet.stamps.map((stampDay) => (
                <li key={stampDay} className="flex justify-between border-b border-line py-2">
                  <span>{stampDay}</span>
                  <span className="text-neon">grown</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">
              Soft {pet.mood.soft} · Brave {pet.mood.brave} · Silly {pet.mood.silly}
            </p>
          </Panel>
        ) : null}
      </div>
    </Shell>
  );
}
