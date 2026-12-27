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

export function Cheeks() {
  return (
    <section id="cheeks" className="cheeks">
      <div className="in">
        <div className="split">
          <h2>One sneeze for everybody</h2>
          <p>
            {LIVE
              ? "Every PIMU trade drops ETH into"
              : "PIMU is on its way to Robinhood Chain. From the first trade on, ETH drops into"}{" "}
            one pair of cheeks. When they are full, the nose itches. Burn PIMU to hold it in, or to
            tickle it out. Then the ETH lands on everyone who tucked PIMU in.
          </p>
        </div>
        <ul className="costs" aria-label="What can cost you">
          <li>
            <b>Burned PIMU is gone.</b> You can get back less than you burned.
          </li>
          <li>
            <b>No trades, no ETH.</b> It comes only from trading fees.
          </li>
          <li>
            <b>PIMU can fall to zero.</b> Nobody promises you a profit.
          </li>
        </ul>
        {LIVE ? <Contract /> : null}
        {LIVE ? (
          <Suspense fallback={<p>Reading the chain…</p>}>
            <Live />
          </Suspense>
        ) : (
          <PracticeRound />
        )}
        <Rules />
      </div>
    </section>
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
            : "The two buttons wake up when the nose itches."}
        </p>
        <dl>
          <div>
            <dt>You have tucked in</dt>
            <dd>{pimu(view.myTucked)}</dd>
          </div>
          <div>
            <dt>If it sneezed now</dt>
            <dd>{eth(myFromCheeks(view))}</dd>
          </div>
          <div>
            <dt>Crew’s tenth</dt>
            <dd>{eth(crewCut(view))}</dd>
          </div>
          <div>
            <dt>Your part of it</dt>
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
        Practice round. The crowd and the money are made up, and ten minutes pass in one.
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
                  ? `, and as crew you caught ${eth(game.result.crew)} for the ${pimu(game.result.burned)} you burned. Whether that was a good deal depends on the price of PIMU.`
                  : ". You never touched the clock, so the crew’s tenth went to others."}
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
          Of what reaches Pimu, 70% goes into the cheeks and 30% to our marketing wallet. That split
          can never change.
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
          The people who burned PIMU are the crew. They share a tenth of the sneeze by what each one
          burned. With no crew, that tenth goes to everyone tucked in.
        </li>

        <li>
          Nobody can pause the contract, change it or take what is inside. But Pons, which collects
          the fees, is able to send future ones elsewhere.
        </li>
      </ul>
    </details>
  );
}
