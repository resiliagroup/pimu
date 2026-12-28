import { eth, pimu } from "@/components/cheeks";
import type { Moment } from "@/lib/cheeks-chain";
import { EXPLORER } from "@/lib/cheeks";

const WORDS: Record<Moment["name"], [word: string, amount: (n: number) => string]> = {
  Tucked: ["In", (n) => pimu(n)],
  Untucked: ["Out", (n) => pimu(n)],
  Held: ["Held in", (n) => `${pimu(n)} burned`],
  Tickled: ["Tickled", (n) => `${pimu(n)} burned`],
  Swallowed: ["Fees in", (n) => `${eth(n)} for the cheeks`],
  Itch: ["Nose itches", (n) => `${eth(n)} in the cheeks`],
  Achoo: ["ACHOO!", (n) => `${eth(n)} flew out`],
  Collected: ["Collected", (n) => eth(n)],
};

function ago(at: number | undefined, now: number) {
  if (!at) return "";
  const s = Math.max(0, Math.round(now / 1000 - at));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

/** What just happened in the cheeks, newest first. Every line opens its transaction. */
export function Feed({ latest, me }: { latest: Moment[]; me?: string }) {
  const now = Date.now();
  return (
    <section className="feed-live">
      <h3>
        <i aria-hidden /> Happening now
      </h3>
      {latest.length ? (
        <ol>
          {latest.map(({ id, name, who, tx, amount, at }) => (
            <li key={id} data-kind={name}>
              <a href={`${EXPLORER}/tx/${tx}`}>
                <b>{WORDS[name][0]}</b>
                <span>{WORDS[name][1](amount)}</span>
                <code>
                  {!who
                    ? "Pimu"
                    : who.toLowerCase() === me?.toLowerCase()
                      ? "You"
                      : `${who.slice(0, 6)}…${who.slice(-4)}`}
                </code>
                <time>{ago(at, now)}</time>
              </a>
            </li>
          ))}
        </ol>
      ) : (
        <p>Nothing has moved yet. The first PIMU tucked in shows up here.</p>
      )}
    </section>
  );
}
