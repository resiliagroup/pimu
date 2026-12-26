import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Blob } from "@/components/pimu/blob";
import { Shell, Window } from "@/components/pimu/shell";
import { STAGE_NAME, activePet, patternFor, stageOf, todayKey, usePimu, type Pimu } from "@/lib/pimu";

export const Route = createFileRoute("/play")({
  component: PlayPage,
  head: () => ({ meta: [{ title: "Play · Pimuko" }] }),
});

type Tab = "desk" | "today" | "care" | "mood" | "trail" | "sizes";

const TABS: { id: Tab; label: string; extra: boolean }[] = [
  { id: "desk", label: "Desk", extra: false },
  { id: "today", label: "Today", extra: false },
  { id: "care", label: "Care", extra: false },
  { id: "mood", label: "Mood", extra: true },
  { id: "trail", label: "Trail", extra: true },
  { id: "sizes", label: "Sizes", extra: false },
];

function PlayPage() {
  const ready = usePimu((s) => s.ready);
  const pets = usePimu((s) => s.pets);
  const activeId = usePimu((s) => s.activeId);
  const hydrate = usePimu((s) => s.hydrate);
  const stamp = usePimu((s) => s.stamp);
  const snack = usePimu((s) => s.snack);
  const nap = usePimu((s) => s.nap);
  const [tab, setTab] = useState<Tab>("desk");
  const [extra, setExtra] = useState(true);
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

  const pet = ready ? activePet(pets, activeId) : null;
  const doneToday = pet ? pet.stamps.includes(day) || pet.playDay === day : false;
  const ripe = pet ? pet.stamps.length >= 3 : false;

  useEffect(() => {
    if (!pet || doneToday || ripe) {
      setShowing(false);
      return;
    }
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
  }, [day, watch, pet?.id, doneToday, ripe]);

  if (!ready) {
    return (
      <Shell>
        <p className="text-muted">Looking for your Pimuko.</p>
      </Shell>
    );
  }
  if (!pet) {
    return (
      <Shell>
        <Window title="Play">
          <p>No Pimuko on the desk.</p>
          <Link to="/hatch" className="mt-4 inline-flex min-h-11 items-center bg-neon px-5 font-medium text-neon-ink">
            New pet
          </Link>
        </Window>
      </Shell>
    );
  }

  function tap(pad: number) {
    if (!pet || showing || doneToday || ripe) return;
    if (pad !== pattern[step]) {
      setStep(0);
      setNote("Miss. Watch again.");
      setWatch((value) => value + 1);
      return;
    }
    if (step === 2) {
      const result = stamp(day);
      setNote(result === "grown" ? "It grew one size." : result === "ripe" ? "Ripe. No fifth size." : "Already played today.");
      setStep(0);
      return;
    }
    setStep(step + 1);
    setNote("");
  }

  function doSnack() {
    const result = snack(day);
    setNote(result === "already" ? "Already snacked." : "Yum. It did not grow.");
  }

  function doNap() {
    const result = nap(day);
    setNote(result === "already" ? "Already napped." : "Zzz. It did not grow.");
  }

  const stage = stageOf(pet);
  const speech =
    note ||
    (ripe
      ? "Ripe. Four sizes. I stop here."
      : doneToday
        ? "This day is stamped. Snack and nap do not grow me."
        : showing
          ? "Watch the three lights."
          : "Tap them in the same order.");

  const panels = {
    today: (
      <TodayPanel
        pet={pet}
        showing={showing}
        doneToday={doneToday}
        ripe={ripe}
        reveal={reveal}
        pattern={pattern}
        onTap={tap}
      />
    ),
    care: <CarePanel pet={pet} day={day} onSnack={doSnack} onNap={doNap} />,
    mood: <MoodPanel pet={pet} />,
    trail: <TrailPanel pet={pet} />,
    sizes: <SizesPanel stage={stage} ripe={ripe} />,
  };

  return (
    <Shell
      crumb={pet.name}
      extra={
        <button
          type="button"
          onClick={() => {
            setExtra((value) => !value);
            if (extra && (tab === "mood" || tab === "trail")) setTab("desk");
          }}
          className="inline-flex min-h-11 items-center px-3 text-sm text-muted"
        >
          {extra ? "Hide extra" : "Show extra"}
        </button>
      }
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-1">
          {TABS.filter((item) => extra || !item.extra).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-11 items-center px-3 text-sm ${
                tab === item.id ? "bg-neon text-neon-ink" : "border border-line text-fg"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "desk" ? (
          <div className="flex flex-col gap-3">
            <CareMeters pet={pet} day={day} ripe={ripe} onSnack={doSnack} onNap={doNap} onPlay={() => setTab("today")} />
            <div className="grid gap-3 lg:grid-cols-2">
              <Viewport stage={stage} name={pet.name} speech={speech} />
              {extra ? panels.mood : null}
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {panels.today}
              {extra ? panels.trail : null}
            </div>
            {panels.sizes}
          </div>
        ) : (
          panels[tab]
        )}
      </div>
    </Shell>
  );
}

function Viewport({ stage, name, speech }: { stage: number; name: string; speech: string }) {
  return (
    <Window title={name}>
      <Blob stage={stage} compact />
      <p className="border border-line bg-surface px-3 py-3 text-sm leading-relaxed">{speech}</p>
    </Window>
  );
}

function CareMeters({
  pet,
  day,
  ripe,
  onSnack,
  onNap,
  onPlay,
}: {
  pet: Pimu;
  day: string;
  ripe: boolean;
  onSnack: () => void;
  onNap: () => void;
  onPlay: () => void;
}) {
  const rows = [
    { label: "Snack", value: pet.mood.soft, done: pet.snackDay === day, onClick: onSnack },
    { label: "Nap", value: pet.mood.silly, done: pet.napDay === day, onClick: onNap },
    { label: "Play", value: pet.mood.brave, done: pet.playDay === day || pet.stamps.includes(day), onClick: onPlay },
  ];
  return (
    <Window title="Care">
      <div className="grid gap-2 md:grid-cols-3">
        {rows.map((row) => (
          <button
            key={row.label}
            type="button"
            onClick={row.onClick}
            className="flex min-h-11 items-center gap-3 border border-line px-3 text-left"
          >
            <span className="w-12 text-sm">{row.label}</span>
            <span className="h-2 flex-1 bg-surface">
              <span className="block h-2 bg-neon" style={{ width: `${Math.min(100, row.value * 14)}%` }} />
            </span>
            <span className="w-12 text-right text-xs text-muted">{ripe && row.label === "Play" ? "ripe" : row.done ? "done" : "open"}</span>
          </button>
        ))}
      </div>
    </Window>
  );
}

function TodayPanel({
  pet,
  showing,
  doneToday,
  ripe,
  reveal,
  pattern,
  onTap,
}: {
  pet: Pimu;
  showing: boolean;
  doneToday: boolean;
  ripe: boolean;
  reveal: number;
  pattern: [number, number, number];
  onTap: (pad: number) => void;
}) {
  return (
    <Window title="Today" hot>
      <p className="text-sm text-muted">
        {ripe
          ? `${pet.name} is ripe. The lights stop. Care still works.`
          : doneToday
            ? "Played. A bigger bag cannot skip a day, and there is no bag here yet."
            : showing
              ? "Watch. The order comes from today's date."
              : "Your turn. Three taps."}
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[0, 1, 2].map((pad) => {
          const lit = showing && !ripe && !doneToday && pattern[reveal] === pad;
          return (
            <button
              key={pad}
              type="button"
              onClick={() => onTap(pad)}
              disabled={showing || doneToday || ripe}
              className={`min-h-24 border border-line ${lit ? "bg-neon" : "bg-surface"} disabled:opacity-80`}
              aria-label={`Pad ${pad + 1}`}
            />
          );
        })}
      </div>
    </Window>
  );
}

function CarePanel({ pet, day, onSnack, onNap }: { pet: Pimu; day: string; onSnack: () => void; onNap: () => void }) {
  return (
    <Window title="Care">
      <p className="text-sm text-muted">Snack feeds. Nap rests. Neither one grows a size.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={onSnack} className="inline-flex min-h-11 items-center border border-line px-4">
          {pet.snackDay === day ? "Snacked" : "Snack"}
        </button>
        <button type="button" onClick={onNap} className="inline-flex min-h-11 items-center border border-line px-4">
          {pet.napDay === day ? "Napped" : "Nap"}
        </button>
      </div>
    </Window>
  );
}

function MoodPanel({ pet }: { pet: Pimu }) {
  const rows = [
    ["Soft", pet.mood.soft],
    ["Brave", pet.mood.brave],
    ["Silly", pet.mood.silly],
  ] as const;
  return (
    <Window title="Mood">
      <ul className="flex flex-col gap-3">
        {rows.map(([label, value]) => (
          <li key={label} className="grid grid-cols-[4.5rem_1fr_2rem] items-center gap-3 text-sm">
            <span>{label}</span>
            <span className="h-2 bg-surface">
              <span className="block h-2 bg-neon" style={{ width: `${Math.min(100, value * 14)}%` }} />
            </span>
            <span className="text-right text-muted">{value}</span>
          </li>
        ))}
      </ul>
    </Window>
  );
}

function TrailPanel({ pet }: { pet: Pimu }) {
  const rows = [
    ...pet.stamps.map((day) => ({ day, label: "grew" })),
    ...(pet.snackDay ? [{ day: pet.snackDay, label: "snack" }] : []),
    ...(pet.napDay ? [{ day: pet.napDay, label: "nap" }] : []),
  ];
  return (
    <Window title="Trail">
      {pet.stamps.length === 0 ? <p className="text-sm text-muted">No grown days yet.</p> : null}
      <div className="flex flex-wrap items-center gap-2">
        {pet.stamps.map((day, index) => (
          <div key={day} className="flex items-center gap-2">
            {index > 0 ? <span className="h-px w-4 bg-neon" /> : null}
            <span className="border border-neon px-2 py-2 text-xs">{day.slice(5)}</span>
          </div>
        ))}
      </div>
      <ul className="mt-4 flex flex-col">
        {rows.map((row) => (
          <li key={`${row.label}-${row.day}`} className="flex justify-between border-b border-line py-2 text-sm">
            <span>{row.day}</span>
            <span className="text-neon">{row.label}</span>
          </li>
        ))}
      </ul>
    </Window>
  );
}

function SizesPanel({ stage, ripe }: { stage: number; ripe: boolean }) {
  return (
    <Window title={ripe ? "Ripe" : "Sizes"}>
      <p className="text-sm text-muted">
        {ripe ? "Four sizes. Tomorrow does not add a fifth." : "Egg, warm, cool, ripe. Play adds one. Care does not."}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STAGE_NAME.map((name, index) => (
          <div key={name} className={`border p-2 ${index <= stage ? "border-neon" : "border-line"}`}>
            <Blob stage={index} compact />
            <p className="text-center text-sm">{name}</p>
          </div>
        ))}
      </div>
    </Window>
  );
}
