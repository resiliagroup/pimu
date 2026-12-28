import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Pimu, useEased, type Mood } from "@/components/pimu";
import { SneezeLog, SneezePebble } from "@/components/sneezes";
import type { Sneeze } from "@/lib/sneeze";
import {
  CHEEKS_ADDRESS,
  EXPLORER,
  LIVE,
  TOKEN_ADDRESS,
  Practice,
  RULES,
  crewCut,
  myFromCheeks,
  myFromCrew,
  type CheeksView,
  type Move,
} from "@/lib/cheeks";

const Live = lazy(() => import("@/components/cheeks-live"));

export const eth = (value: number) => `${value.toFixed(value && value < 0.01 ? 5 : 4)} ETH`;
export const pimu = (value: number) => `${Math.round(value).toLocaleString("en-US")} PIMU`;
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

const STEPS: { title: string; text: string; full: number; mood: Mood }[] = [
  {
    title: "People trade PIMU",
    text: "Every trade pays 3%. Most of it drops into Pimu’s cheeks as ETH. Think of one jar that everybody shares.",
    full: 0.12,
    mood: "flat",
  },
  {
    title: "You tuck yours in",
    text: "Put some PIMU in the cheeks and leave it there. It stays yours. Take it out any time, for free.",
    full: 0.5,
    mood: "smug",
  },
  {
    title: "The nose itches",
    text: "The cheeks are full. A 10 minute countdown starts, and no more PIMU goes in.",
    full: 0.95,
    mood: "strain",
  },
  {
    title: "ACHOO!",
    text: "The ETH goes to everyone who tucked in. More PIMU for more time is a bigger share. Then it starts again.",
    full: 0.12,
    mood: "sneeze",
  },
];

/** The whole idea in four pictures. */
function Steps() {
  return (
    <ol className="steps">
      {STEPS.map((step) => (
        <li key={step.title}>
          <Pimu full={step.full} mood={step.mood} />
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </li>
      ))}
    </ol>
  );
}

function Costs() {
  return (
    <ul className="costs" aria-label="What can cost you">
      <li>
        <b>PIMU can fall to zero.</b> A sneeze may pay less than you lose. Nobody promises you a
        profit.
      </li>
      <li>
        <b>No trades, no ETH.</b> The only money in the cheeks comes from trading fees.
      </li>
      <li>
        <b>We fill the cheeks by hand.</b> Pons pays the fees to our wallet, and we send all of them
        on. You are trusting us to do that. Every transfer shows on the explorer.
      </li>
      <li>
        <b>Not audited.</b> We tested the contract ourselves. No outside expert has checked it.
      </li>
    </ul>
  );
}

function LiveCheeks() {
  return (
    <>
      <Contract />
      <Suspense fallback={<p>Reading the chain…</p>}>
        <Live />
      </Suspense>
    </>
  );
}

/** On the front page: what it is, live as soon as PIMU is out, and the way into the app. */
export function Cheeks() {
  return (
    <section id="cheeks" className="cheeks">
      <div className="in">
        <div className="split">
          <h2>One sneeze for everybody</h2>
          <p>
            {LIVE ? "" : "PIMU is on its way to Robinhood Chain. This is how it will work. "}
            You tuck in, wait, and collect. That is all.
          </p>
        </div>
        {LIVE ? <LiveCheeks /> : null}
        <Steps />
        <div className="open">
          <a className="btn" href="/app">
            {LIVE ? "Open the app" : "Try it for free"}
          </a>
          <p>
            {LIVE
              ? "The same cheeks on a page of their own, with every word and rule explained."
              : "A practice round with made-up money. No wallet needed."}
          </p>
        </div>
        <Costs />
      </div>
    </section>
  );
}

const WORDS = [
  ["Cheeks", "The jar everybody shares. It holds ETH from trading fees."],
  ["Tuck in", "Put your PIMU in the cheeks. This is how you get a share."],
  ["Take out", "Get your PIMU back. Any time, no fee."],
  ["Itch", "The cheeks are full. A 10 minute countdown."],
  ["Sneeze", "The cheeks empty, and the ETH is shared out."],
  ["Collect", "Move your ETH from the contract to your wallet."],
  ["Hold it in, tickle", "An extra game. Burn PIMU to move the countdown."],
  ["Players", "The people who burned PIMU. They share a tenth of the sneeze."],
];

/** The page at /app: the cheeks live, or a practice round until PIMU is out. */
export function CheeksApp() {
  return (
    <main className="cheeks app">
      <div className="in">
        <div className="split">
          <h1>{LIVE ? "The cheeks, live" : "The cheeks"}</h1>
          <p>
            Trades fill the jar with ETH. Tuck PIMU in to get a share. When Pimu sneezes, the ETH is
            yours to collect.
          </p>
        </div>
        {LIVE ? <LiveCheeks /> : <PracticeRound />}
        <section className="words">
          <h2>Pimu words, plain words</h2>
          <dl>
            {WORDS.map(([word, plain]) => (
              <div key={word}>
                <dt>{word}</dt>
                <dd>{plain}</dd>
              </div>
            ))}
          </dl>
        </section>
        <Costs />
        <Rules />
      </div>
    </main>
  );
}

/** The one real address, easy to copy. */
function Contract() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="contract">
      <p>
        <b>PIMU contract address</b>
        <code>{TOKEN_ADDRESS}</code>
      </p>
      <button
        type="button"
        className="btn"
        onClick={() =>
          navigator.clipboard.writeText(TOKEN_ADDRESS).then(
            () => setCopied(true),
            () => setCopied(false),
          )
        }
      >
        {copied ? "Copied" : "Copy address"}
      </button>
      <a href={`${EXPLORER}/token/${TOKEN_ADDRESS}`}>Token on the explorer</a>
      <a href={`${EXPLORER}/address/${CHEEKS_ADDRESS}`}>Cheeks contract</a>
    </div>
  );
}

/** The picture, the clock and the two buttons. Practice and live both draw through this. */
export function Stage({
  view,
  busy,
  onMove,
  children,
}: {
  view: CheeksView;
  busy?: boolean;
  onMove: (move: Move) => void;
  children?: ReactNode;
}) {
  const level = Math.min(1, view.pot / view.capacity);
  const full = useEased(level);
  const itching = view.phase === "itching";
  const close = itching && view.secondsLeft <= RULES.step;
  const mood: Mood =
    view.phase === "sneezed"
      ? "sneeze"
      : close
        ? "panic"
        : itching
          ? "strain"
          : level > 0.7
            ? "smug"
            : "flat";
  return (
    <div className="stage">
      <div className="stage-pet">
        <Pimu
          className={close ? "shake" : undefined}
          full={full}
          mood={mood}
          label={`The shared cheeks, ${Math.floor(level * 100)}% full`}
        />
      </div>
      <div>
        <p className="big">
          {itching
            ? clock(view.secondsLeft)
            : view.phase === "sneezed"
              ? "ACHOO!"
              : `${Math.floor(level * 100)}% full`}
        </p>
        <div className="meter" aria-hidden="true">
          <span style={{ width: `${full * 100}%` }} />
        </div>
        <p className="pot">
          <b>{eth(view.pot)}</b> in the cheeks.{" "}
          {itching
            ? "Trades still add ETH, but no more PIMU goes in."
            : `They hold ${eth(view.capacity)}.`}
        </p>
        <div className="moves">
          <button
            type="button"
            className="btn sun"
            aria-disabled={busy || !view.canHold}
            onClick={() => !busy && view.canHold && onMove("hold")}
          >
            Hold it in<small>+{clock(RULES.step)}</small>
          </button>
          <button
            type="button"
            className="btn"
            aria-disabled={busy || !view.canTickle}
            onClick={() => !busy && view.canTickle && onMove("tickle")}
          >
            Tickle<small>−{clock(RULES.step)}</small>
          </button>
        </div>
        <p className="cost">
          {itching
            ? `The next move burns ${pimu(view.moveCost)}. Each one costs 15% more.`
            : "An extra game for when the nose itches. You get your share without playing it."}
        </p>
        <dl>
          <div>
            <dt>You have tucked in</dt>
            <dd>{pimu(view.myTucked)}</dd>
          </div>
          <div>
            <dt>Your share if it sneezed now</dt>
            <dd>{eth(myFromCheeks(view))}</dd>
          </div>
          <div>
            <dt>Set aside for players</dt>
            <dd>{eth(crewCut(view))}</dd>
          </div>
          <div>
            <dt>Your part as a player</dt>
            <dd>{eth(myFromCrew(view))}</dd>
          </div>
        </dl>
        {children}
      </div>
    </div>
  );
}

function PracticeRound() {
  const round = useRef<Practice | null>(null);
  const [view, setView] = useState<CheeksView | null>(null);
  const [playing, setPlaying] = useState(false);
  const [kept, setKept] = useState<Sneeze[]>([]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const game = round.current!;
      const now = performance.now();
      // A real second is half a minute while filling and ten seconds during the itch.
      const speed = game.phase === "filling" ? 30 : 10;
      game.advance(Math.min(1, (now - last) / 1000) * speed);
      last = now;
      setView(game.view());
      if (game.sneezed) {
        const sneeze = game.sneezed;
        setKept((all) => [...all, sneeze]);
        setPlaying(false);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing]);

  const start = () => {
    round.current = new Practice(Math.random, kept.length + 1);
    setView(round.current.view());
    setPlaying(true);
  };
  const game = round.current;
  const idle: CheeksView = {
    phase: "filling",
    pot: RULES.firstCapacity * 0.55,
    capacity: RULES.firstCapacity,
    secondsLeft: 0,
    canHold: false,
    canTickle: false,
    moveCost: RULES.firstCost,
    crewBurned: 0,
    myBurned: 0,
    myTucked: 0,
    myShare: 0,
    wallet: 0,
  };

  return (
    <>
      <p className="badge">
        PIMU is not out yet. This is practice: the crowd and the money are made up, and ten minutes
        pass in one.
      </p>
      <Stage
        view={view ?? idle}
        onMove={(move) => {
          if (game?.play(move)) setView(game.view());
        }}
      >
        {playing && game ? (
          <ul className="log" aria-label="What just happened">
            {game.events.map((event) => (
              <li key={event.id}>{event.text}</li>
            ))}
          </ul>
        ) : (
          <div role="status">
            {game?.sneezed ? (
              <div className="won">
                <SneezePebble sneeze={game.sneezed} />
                <p>
                  <b>A pebble for you.</b> No other sneeze leaves this one.
                </p>
              </div>
            ) : null}
            {game?.result ? (
              <p className="result">
                {eth(game.result.pot)} flew out. Your PIMU caught {eth(game.result.cheeks)}
                {game.result.burned
                  ? `, and as a player you caught ${eth(game.result.crew)} for the ${pimu(game.result.burned)} you burned. Whether that was a good deal depends on the price of PIMU.`
                  : ". You never touched the clock, so the players’ tenth went to others."}
              </p>
            ) : null}
            <button type="button" className="btn white" onClick={start}>
              {game ? "Play again" : "Play a practice round"}
            </button>
          </div>
        )}
      </Stage>
      <SneezeLog sneezes={kept} practice />
    </>
  );
}

function Rules() {
  return (
    <details className="rules">
      <summary>All the rules</summary>
      <ul>
        <li>
          Each trade pays 3% in total. The launchpad, Pons, keeps 0.3%. The other 2.7% goes to Pimu.
        </li>
        <li>
          Pons pays that 2.7% to our wallet, on its own schedule. We claim it and send all of it to
          the contract by hand, so the cheeks fill in jumps, not with every trade.
        </li>
        <li>
          Of what reaches the contract, 70% goes into the cheeks and 30% to our marketing wallet.
          That split can never change.
        </li>
        <li>
          Tucked PIMU comes out whenever you want, with no fee. You lose only the time it had
          gathered since the last sneeze.
        </li>
        <li>
          Your share is how much you tucked in, times how long. After each sneeze everybody’s time
          starts again at zero.
        </li>
        <li>
          The first itch comes at 0.05 ETH, and at least 30 minutes pass between a sneeze and the
          next itch. Cheeks that sneeze again within an hour grow by half. If it takes longer than
          12 hours, they shrink by a third.
        </li>
        <li>If a day passes without a sneeze, a pot of 0.005 ETH is enough to start the itch.</li>
        <li>An itch starts at 10 minutes and is over within an hour, whatever anyone burns.</li>
        <li>
          The people who burned PIMU are the players. They share a tenth of the sneeze by what each
          one burned. With no players, that tenth goes to everyone tucked in.
        </li>

        <li>
          Nobody can pause the contract, change it or take what is inside. But Pons, which collects
          the fees, is able to send future ones elsewhere.
        </li>
      </ul>
    </details>
  );
}
