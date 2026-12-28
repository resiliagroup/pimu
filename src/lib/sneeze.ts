/** One sneeze, and the pebble it leaves. The same sneeze always gives the same pebble. */
export type Sneeze = {
  number: number;
  pot: number;
  held: number;
  tickled: number;
  /** Whether this visitor had PIMU tucked in when it happened. */
  mine: boolean;
  /** Only real sneezes have these. */
  tx?: string;
  time?: number;
};

export type Side = "held" | "tickled" | "even";

export const sideOf = (sneeze: Pick<Sneeze, "held" | "tickled">): Side =>
  sneeze.held > sneeze.tickled ? "held" : sneeze.tickled > sneeze.held ? "tickled" : "even";

/** Stripes for the fight: 0 moves, then from 1, 4, 10 and 25 moves. */
export const stripesOf = (sneeze: Pick<Sneeze, "held" | "tickled">) =>
  [1, 4, 10, 25].filter((from) => sneeze.held + sneeze.tickled >= from).length;

/** Four sizes: below 0.5 ETH, from 0.5, from 2 and from 10. */
export const sizeOf = (sneeze: Pick<Sneeze, "pot">) =>
  [0.5, 2, 10].filter((from) => sneeze.pot >= from).length;

/** Outline points around the centre, bent by the sneeze's number so that no two neighbours look alike. */
export function outlineOf(number: number) {
  let seed = (number * 48271 + 11) % 2147483647;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  next();
  const squash = 0.8 + next() * 0.16;
  const turn = next() * Math.PI;
  return Array.from({ length: 7 }, (_, i) => {
    const angle = (i / 7) * Math.PI * 2;
    const radius = 60 * (0.88 + next() * 0.2);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * squash;
    return [
      x * Math.cos(turn) - y * Math.sin(turn),
      x * Math.sin(turn) + y * Math.cos(turn),
    ] as const;
  });
}

/** A closed smooth curve through the points. */
export function smooth(points: readonly (readonly [number, number])[]) {
  const at = (i: number) => points[(i + points.length) % points.length];
  const f = (value: number) => value.toFixed(1);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  points.forEach((_, i) => {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  });
  return `${d}Z`;
}

export type Log = {
  name: "Tucked" | "Untucked" | "Held" | "Tickled" | "Achoo" | "Itch" | "Swallowed" | "Collected";
  who?: string;
  amount: bigint;
  tx: string;
  /** Its place on the chain, for the list of what just happened. */
  block?: bigint;
  index?: number;
};

export type Flow = {
  /** Wallets with PIMU in the cheeks now. */
  wallets: number;
  /** PIMU burned by holding and tickling. */
  burned: number;
  /** ETH that has reached the cheeks. */
  dropped: number;
  collected: number;
};

/** Adds up what moved, from the contract's own events. */
export function flowFrom(logs: Log[]): Flow {
  const inside = new Map<string, bigint>();
  const sum = { Held: 0n, Tickled: 0n, Swallowed: 0n, Collected: 0n };
  for (const { name, who, amount } of logs) {
    if (name in sum) sum[name as keyof typeof sum] += amount;
    else if (who && (name === "Tucked" || name === "Untucked")) {
      const key = who.toLowerCase();
      inside.set(key, (inside.get(key) ?? 0n) + (name === "Tucked" ? amount : -amount));
    }
  }
  return {
    wallets: [...inside.values()].filter((amount) => amount > 0n).length,
    burned: Number(sum.Held + sum.Tickled) / 1e18,
    dropped: Number(sum.Swallowed) / 1e18,
    collected: Number(sum.Collected) / 1e18,
  };
}

/** Rebuilds every sneeze from the contract's own events, in chain order. */
export function sneezesFrom(logs: Log[], me?: string): Sneeze[] {
  const sneezes: Sneeze[] = [];
  let held = 0;
  let tickled = 0;
  let tucked = 0n;
  for (const log of logs) {
    if (log.name === "Held") held++;
    else if (log.name === "Tickled") tickled++;
    else if (log.name === "Achoo") {
      sneezes.push({
        number: sneezes.length + 1,
        pot: Number(log.amount) / 1e18,
        held,
        tickled,
        mine: tucked > 0n,
        tx: log.tx,
      });
      held = tickled = 0;
    } else if (
      (log.name === "Tucked" || log.name === "Untucked") &&
      me &&
      log.who?.toLowerCase() === me.toLowerCase()
    ) {
      tucked += log.name === "Tucked" ? log.amount : -log.amount;
    }
  }
  return sneezes;
}
