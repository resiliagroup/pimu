/** The odds of contracts/src/PimuPacks.sol, and a practice machine that plays by them. */

/** What a pebble pays, in multiples of its own price (a fifth of the pack), and its chance in a million. */
export type Rung = { pays: number; chance: number };
export const SMALL: Rung[] = [
  { pays: 0.25, chance: 360_000 },
  { pays: 0.5, chance: 350_000 },
  { pays: 1, chance: 170_000 },
  { pays: 1.5, chance: 120_000 },
];
export const BIG: Rung[] = [
  { pays: 1.5, chance: 680_000 },
  { pays: 2, chance: 220_000 },
  { pays: 4, chance: 80_000 },
  { pays: 10, chance: 19_000 },
  { pays: 50, chance: 1_000 },
];
export const CARDS = 5;

/** A fair whole number from 0 to 999,999. */
export type Roll = () => number;
export const roll: Roll = () => {
  const limit = Math.floor(2 ** 32 / 1_000_000) * 1_000_000;
  const box = new Uint32Array(1);
  do crypto.getRandomValues(box);
  while (box[0] >= limit);
  return box[0] % 1_000_000;
};

function pick(rungs: Rung[], at: number) {
  for (const rung of rungs) {
    if (at < rung.chance) return rung.pays;
    at -= rung.chance;
  }
  throw new Error("The odds do not add up.");
}

/** Four small pebbles and a big one. */
export const drawPack = (next: Roll = roll) =>
  Array.from({ length: CARDS }, (_, i) => pick(i < CARDS - 1 ? SMALL : BIG, next()));

export const prizeOf = (price: number, pebbles: number[]) =>
  (price * pebbles.reduce((sum, pays) => sum + pays, 0)) / CARDS;

/** Average share of the price that comes back. */
export const averageBack = () => {
  const mean = (rungs: Rung[]) => rungs.reduce((sum, r) => sum + r.pays * r.chance, 0) / 1_000_000;
  return (mean(SMALL) * (CARDS - 1) + mean(BIG)) / CARDS;
};

/** Exact chance that a pack gives back at least `multiple` times its price. */
export function chanceOfAtLeast(multiple: number) {
  let sums = new Map([[0, 1]]);
  for (let i = 0; i < CARDS; i++) {
    const next = new Map<number, number>();
    for (const [sum, p] of sums)
      for (const { pays, chance } of i < CARDS - 1 ? SMALL : BIG)
        next.set(sum + pays, (next.get(sum + pays) ?? 0) + (p * chance) / 1_000_000);
    sums = next;
  }
  return [...sums].reduce((all, [sum, p]) => (sum >= multiple * CARDS ? all + p : all), 0);
}
