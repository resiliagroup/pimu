import { useState } from "react";
import { HABITS, todayKey, usePimu } from "@/lib/pimu-store";
import { useCopy } from "@/components/site/frame";

export function Ritual({ heading }: { heading?: string }) {
  const t = useCopy();
  const points = usePimu((s) => s.points);
  const doneOn = usePimu((s) => s.doneOn);
  const logHabit = usePimu((s) => s.logHabit);
  const [flash, setFlash] = useState<string | null>(null);
  const day = todayKey();

  return (
    <section>
      {heading ? <h2 className="text-3xl">{heading}</h2> : null}
      <p className="mt-2 max-w-xl text-muted">{t.home.ritualLead}</p>
      <p className="mt-4 text-sm">
        <span className="display text-3xl">{points}</span>{" "}
        <span className="text-muted">{t.home.warmth}</span>
      </p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {HABITS.map((habit) => {
          const logged = doneOn[habit.id] === day;
          const copy = t.habits[habit.id];
          return (
            <li key={habit.id}>
              <button
                type="button"
                disabled={logged}
                className="flex h-full w-full flex-col items-start rounded-2xl border border-line bg-paper p-4 text-left hover:border-moss disabled:opacity-60"
                onClick={() => {
                  const ok = logHabit(habit.id);
                  if (ok) setFlash(`${copy.title} · +${habit.points}`);
                }}
              >
                <span className="text-xs text-clay">+{habit.points}</span>
                <span className="mt-1 font-medium">{copy.title}</span>
                <span className="mt-1 text-sm text-muted">{logged ? t.home.logged : copy.body}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {flash ? (
        <p className="mt-4 text-sm text-moss" role="status">
          {t.companion.listening} {flash}
        </p>
      ) : null}
    </section>
  );
}
