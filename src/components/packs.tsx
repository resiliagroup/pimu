import { useId, useState } from "react";
import {
  BIG,
  SMALL,
  averageBack,
  chanceOfAtLeast,
  drawPack,
  prizeOf,
  type Rung,
} from "@/lib/packs";
import { outlineOf, smooth } from "@/lib/sneeze";

const START = 1_000_000;
const PRICES = [10_000, 50_000, 100_000];
const pimu = (n: number) => `${Math.round(n).toLocaleString("en-US")} PIMU`;
const percent = (p: number) => `${(p * 100).toFixed(p < 0.01 ? 1 : 0)}%`;

const LOOK: Record<number, [body: string, stripe: string, stripes: number]> = {
  0.25: ["#fff4e2", "#fff4e2", 0],
  0.5: ["#8fe3d6", "#8fe3d6", 0],
  1: ["#8fe3d6", "#075c57", 1],
  1.5: ["#ffd24a", "#ff7a1f", 1],
  2: ["#ffd24a", "#ff7a1f", 2],
  4: ["#ff7a1f", "#fff4e2", 2],
  10: ["#ff7a1f", "#fff4e2", 3],
  50: ["#075c57", "#ffd24a", 4],
};

function PackPebble({ pays, seed }: { pays: number; seed: number }) {
  const id = useId();
  const [body, stripe, stripes] = LOOK[pays];
  const shape = smooth(outlineOf(seed));
  return (
    <svg viewBox="-76 -76 152 152" aria-hidden="true">
      <clipPath id={id}>
        <path d={shape} />
      </clipPath>
      <path d={shape} fill={body} />
      <g clipPath={`url(#${id})`} transform={`rotate(${(seed % 50) - 25})`}>
        {Array.from({ length: stripes }, (_, i) => (
          <path
            key={i}
            d={`M-90 ${(i - (stripes - 1) / 2) * 25}q45 -13 90 0t90 0`}
            fill="none"
            stroke={stripe}
            strokeWidth="11"
          />
        ))}
      </g>
      <path d={shape} fill="none" stroke="#17131f" strokeWidth="8" strokeLinejoin="round" />
    </svg>
  );
}

type Opened = { id: number; pebbles: number[]; price: number; prize: number };
type Tally = { packs: number; spent: number; back: number };
const NONE: Tally = { packs: 0, spent: 0, back: 0 };

export function Packs() {
  const [adult, setAdult] = useState(false);
  return (
    <main className="cheeks packs">
      <div className="in">
        <a href="/">Back to Pimu</a>
        <div className="split">
          <h1>Five pebbles in a pack</h1>
          <p>
            This is a game of chance. On average a pack gives back{" "}
            {(averageBack() * 100).toFixed(1)}% of its price, so the longer you play, the more you
            lose.
          </p>
        </div>
        {adult ? (
          <Machine />
        ) : (
          <div className="gate">
            <h2>Are you 18 or older?</h2>
            <p>
              Only practice is open here. The PIMU is made up and nothing can be bought. It is still
              a gambling game, so it is for adults only.
            </p>
            <div className="row">
              <button type="button" className="btn sun" onClick={() => setAdult(true)}>
                I am 18 or older
              </button>
              <a className="btn white" href="/">
                I am not
              </a>
            </div>
          </div>
        )}
        <Odds />
      </div>
    </main>
  );
}

function Machine() {
  const [price, setPrice] = useState(PRICES[0]);
  const [opened, setOpened] = useState<Opened>();
  const [bulk, setBulk] = useState("");
  const [tally, setTally] = useState(NONE);
  const wallet = START - tally.spent + tally.back;

  const open = () => {
    if (wallet < price) return;
    const pebbles = drawPack();
    const prize = prizeOf(price, pebbles);
    setBulk("");
    setOpened({ id: tally.packs + 1, pebbles, price, prize });
    setTally({ packs: tally.packs + 1, spent: tally.spent + price, back: tally.back + prize });
  };
  const openMany = () => {
    let back = 0;
    let whole = 0;
    for (let i = 0; i < 1000; i++) {
      const prize = prizeOf(price, drawPack());
      back += prize;
      if (prize >= price) whole++;
    }
    const spent = price * 1000;
    setOpened(undefined);
    setBulk(
      `1,000 packs would have cost ${pimu(spent)} and given back ${pimu(back)}, which is ${Math.round((back / spent) * 100)}%. ${whole} of them gave back at least their price.`,
    );
  };

  return (
    <div className="machine">
      <p className="badge">Practice. The PIMU is made up and nothing here can be bought.</p>
      <fieldset>
        <legend>Price of a pack</legend>
        {PRICES.map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="price"
              checked={price === value}
              onChange={() => setPrice(value)}
            />
            {pimu(value)}
          </label>
        ))}
      </fieldset>
      <ol className="pack" aria-label="The five pebbles">
        {Array.from({ length: 5 }, (_, i) => (
          <li key={`${opened?.id}-${i}`} style={{ animationDelay: `${i * 0.12}s` }}>
            {opened ? (
              <>
                <PackPebble pays={opened.pebbles[i]} seed={opened.id * 5 + i} />
                <b>{pimu((opened.price / 5) * opened.pebbles[i])}</b>
              </>
            ) : (
              <span aria-hidden="true">?</span>
            )}
          </li>
        ))}
      </ol>
      <p className="outcome" role="status">
        {opened
          ? `You paid ${pimu(opened.price)} and got back ${pimu(opened.prize)}. ${
              opened.prize === opened.price
                ? "Even."
                : opened.prize > opened.price
                  ? `That is ${pimu(opened.prize - opened.price)} more.`
                  : `That is ${pimu(opened.price - opened.prize)} less.`
            }`
          : bulk ||
            "Four small pebbles and one big one. The big one always pays more than its own fifth of the price, but that does not cover the pack."}
      </p>
      <div className="row">
        <button type="button" className="btn sun" aria-disabled={wallet < price} onClick={open}>
          Open a practice pack
        </button>
        <button type="button" className="btn white" onClick={openMany}>
          See what 1,000 packs do
        </button>
      </div>
      <dl>
        <div>
          <dt>Practice PIMU left</dt>
          <dd>{pimu(wallet)}</dd>
        </div>
        <div>
          <dt>Packs opened</dt>
          <dd>{tally.packs}</dd>
        </div>
        <div>
          <dt>Paid so far</dt>
          <dd>{pimu(tally.spent)}</dd>
        </div>
        <div>
          <dt>Got back so far</dt>
          <dd>{pimu(tally.back)}</dd>
        </div>
      </dl>
      {wallet < price ? (
        <p>Not enough practice PIMU left for this pack. That is how it goes.</p>
      ) : null}
    </div>
  );
}

function Table({ title, rungs }: { title: string; rungs: Rung[] }) {
  return (
    <table>
      <caption>{title}</caption>
      <thead>
        <tr>
          <th scope="col">Pays back</th>
          <th scope="col">Chance</th>
        </tr>
      </thead>
      <tbody>
        {rungs.map(({ pays, chance }) => (
          <tr key={pays}>
            <td>{pays} × its fifth</td>
            <td>{chance / 10_000}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Odds() {
  return (
    <section className="odds">
      <h2>The exact odds</h2>
      <ul>
        <li>{percent(1 - chanceOfAtLeast(1))} of packs give back less than they cost.</li>
        <li>{percent(chanceOfAtLeast(2))} give back at least double.</li>
        <li>The best pack gives back 11.2 times its price. About 1 in 1,000 has a 50 × pebble.</li>
        <li>9% of every pack is burned and 1% goes to whoever opens it. We take nothing.</li>
      </ul>
      <div className="tables">
        <Table title="Each of the four small pebbles" rungs={SMALL} />
        <Table title="The big pebble" rungs={BIG} />
      </div>
      <p>
        In real packs, the public randomness network drand would decide, and the contract would
        check its signature. Practice uses your browser’s own randomness.
      </p>
      <p>
        If playing stops being fun, stop.{" "}
        <a href="https://www.gamblingtherapy.org">Gambling Therapy</a> offers free support online in
        many languages.
      </p>
    </section>
  );
}
