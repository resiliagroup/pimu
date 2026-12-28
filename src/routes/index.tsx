import { Fragment, useEffect, useRef, useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHost } from "@tanstack/react-start/server";
import { CaBox, Cheeks } from "@/components/cheeks";
import { WalletButton, WalletProvider } from "@/components/wallet";
import { EXPLORER, LIVE, TOKEN_ADDRESS } from "@/lib/cheeks";
import { Pebble, Pimu, useEased, useLook, type Mood } from "@/components/pimu";
import {
  ACTIONS,
  OUTFITS,
  STAGES,
  loadPimu,
  stageFor,
  todayKey,
  usePimu,
  type ActionId,
} from "@/lib/pimu-store";

const hostName = createIsomorphicFn()
  .server(() => getRequestHost())
  .client(() => window.location.host);

export const Route = createFileRoute("/")({
  // app.pimuko.xyz opens straight into the app.
  beforeLoad: () => {
    if (hostName().startsWith("app.")) throw redirect({ to: "/app" });
  },
  component: Home,
});

const SOCIALS = [
  {
    name: "X",
    href: "https://x.com/pimukoXYZ",
    path: "M18.9 2h3.4l-7.4 8.5L23.6 22h-6.8l-5.3-7-6.1 7H2l7.9-9.1L1.6 2h7l4.8 6.4L18.9 2Zm-1.2 18h1.9L7.6 3.9h-2L17.7 20Z",
  },
  {
    name: "Telegram",
    href: "https://t.me/Pimuko",
    path: "M22.6 3.3 19.3 20c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.2L6.7 13.5l-5-1.5c-1-.3-1-1 .2-1.5L21.2 2c.9-.3 1.7.2 1.4 1.3Z",
  },
];

const pebbleCount = (count: number) => `${count} ${count === 1 ? "pebble" : "pebbles"}`;

function Home() {
  useEffect(loadPimu, []);
  return (
    <WalletProvider>
      <a className="skip" href="#feed">
        Skip to feeding
      </a>
      <header className="top">
        <div className="nav">
          <a className="mark" href="/">
            <img src="/pimu/icon.svg" alt="" width={52} height={52} />
            <span>Pimu</span>
          </a>
          <nav aria-label="Sections">
            <a href="#cheeks">Cheeks</a>
            {LIVE ? null : <a href="#practice">Practice</a>}
            <a href="#feed">Feed</a>
            <a href="#stickers">Stickers</a>
          </nav>
          <WalletButton />
        </div>
      </header>
      <main>
        <Hero />
        <Cheeks />
        <Feed />
        <Days />
        <Wardrobe />
        <Thoughts />
        <Stickers />
        <Token />
      </main>
    </WalletProvider>
  );
}

const POKES: { say: string; mood: Mood }[] = [
  { say: "mmf.", mood: "flat" },
  { say: "mmf?", mood: "smug" },
  { say: "MMF!", mood: "panic" },
  { say: "mmfine.", mood: "smug" },
  { say: "mmf mmf.", mood: "joy" },
];

function Hero() {
  const [ref, look] = useLook<HTMLButtonElement>();
  const [pokes, setPokes] = useState(0);
  const poke = POKES[pokes % POKES.length];
  return (
    <section className="hero">
      <div className="in">
        <div>
          <h1>Mouth full.</h1>
          <p>
            Pimu keeps every shiny pebble it finds and never puts one down. It would explain, but,
            you know.
          </p>
          <div className="start">
            <a className="btn" href={LIVE ? "#cheeks" : "#practice"}>
              {LIVE ? "See the cheeks" : "Play a round"}
            </a>
            <div className="social">
              {SOCIALS.map(({ name, href, path }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="me noopener"
                  aria-label={`Pimu on ${name}`}
                >
                  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                    <path d={path} fill="currentColor" />
                  </svg>
                </a>
              ))}
            </div>
          </div>
          <CaBox />
        </div>
        <button
          ref={ref}
          type="button"
          className="poke"
          aria-label="Poke Pimu"
          onClick={() => setPokes(pokes + 1)}
        >
          <span key={pokes} className="bubble" role="status">
            {poke.say}
          </span>
          <Pimu
            key={`p${pokes}`}
            className={pokes ? "gulp" : "chew"}
            full={0.92}
            mood={poke.mood}
            look={look}
          >
            <Pebble kind={0} x={20} y={336} scale={1.2} />
            <Pebble kind={1} x={66} y={352} scale={0.85} />
            <Pebble kind={2} x={384} y={340} scale={1.1} />
            <Pebble kind={3} x={344} y={356} scale={0.75} />
          </Pimu>
        </button>
      </div>
    </section>
  );
}

/** Today's date, refreshed when the visitor comes back to a tab left open overnight. */
function useToday() {
  const [day, setDay] = useState("");
  useEffect(() => {
    const check = () => setDay(todayKey());
    check();
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, []);
  return day;
}

type Beat = { kind: "fed"; id: ActionId } | { kind: "itch" } | { kind: "sneezed" } | null;

function Feed() {
  const { pebbles, outfit, doneOn, feed, sneeze } = usePimu();
  const day = useToday();
  const [beat, setBeat] = useState<Beat>(null);
  const [acting, setActing] = useState(false);
  const timer = useRef(0);
  const sneezeButton = useRef<HTMLButtonElement>(null);
  const { stage, next, full } = stageFor(pebbles);
  const eased = useEased(full);
  const left = ACTIONS.filter((action) => doneOn[action.id] !== day).length;

  // The face reacts for a moment, then settles into the mood of its stage.
  const react = (to: Beat, ms: number) => {
    window.clearTimeout(timer.current);
    setBeat(to);
    setActing(true);
    if (ms) timer.current = window.setTimeout(() => setActing(false), ms);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const itching = beat?.kind === "itch";
  const mood: Mood =
    !acting || !beat
      ? stage.mood
      : ({ fed: "joy", itch: "strain", sneezed: "sneeze" }[beat.kind] as Mood);

  let line = pebbles ? "Still holding every one." : "Empty cheeks. It is looking at you.";
  if (itching) line = "This empties both cheeks. There is no getting the pebbles back.";
  else if (beat?.kind === "sneezed")
    line = "Ptoo. Every pebble gone. Start again whenever you like.";
  else if (beat?.kind === "fed" && left)
    line = ACTIONS.find((action) => action.id === beat.id)!.line;
  else if (pebbles && !left) line = "That is all four for today. mmf. Come back tomorrow.";

  return (
    <section id="feed" className="feed">
      <div className="in">
        <div className="pet">
          <Pimu
            key={beat?.kind === "fed" ? `${beat.id}${pebbles}` : beat?.kind}
            className={beat ? "gulp" : undefined}
            full={eased}
            mood={mood}
            outfit={outfit}
            label={`Your Pimu. ${stage.name}, ${pebbleCount(pebbles)}.`}
          >
            {beat?.kind === "fed" && acting ? (
              <g className="drop">
                <Pebble
                  kind={ACTIONS.findIndex((action) => action.id === beat.id)}
                  x={200}
                  y={204}
                  scale={1.3}
                />
              </g>
            ) : null}
          </Pimu>
          <p className="tally">
            <b>{pebbleCount(pebbles)}</b>
            <span>
              {next
                ? `Next: ${next.name.toLowerCase()}, ${next.min - pebbles} to go`
                : "Full moon. Nothing left to prove."}
            </span>
          </p>
        </div>
        <div>
          <h2>Go on, feed it</h2>
          <p>
            Do one small, sensible thing with your money. Tap it here and Pimu gets a pebble. Each
            one counts once a day.
          </p>
          <ul className="actions">
            {ACTIONS.map((action, i) => {
              const done = day !== "" && doneOn[action.id] === day;
              return (
                <li key={action.id}>
                  <button
                    type="button"
                    className="action"
                    aria-disabled={done}
                    onClick={() => {
                      if (!done && feed(action.id)) react({ kind: "fed", id: action.id }, 1300);
                    }}
                  >
                    <svg viewBox="-28 -26 56 52" aria-hidden="true">
                      {done ? (
                        <path d="M-14 1L-4 11L15 -11" className="tick" />
                      ) : (
                        <Pebble kind={i} />
                      )}
                    </svg>
                    <span>
                      {action.label}
                      {done ? <small>In the cheek. Again tomorrow.</small> : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="line" role="status">
            {line}
          </p>
          <div className="row">
            <button
              ref={sneezeButton}
              type="button"
              className="btn white"
              aria-disabled={!pebbles}
              onClick={() => {
                if (itching) {
                  sneeze();
                  react({ kind: "sneezed" }, 2600);
                } else if (pebbles) react({ kind: "itch" }, 0);
              }}
            >
              {itching ? "Yes, empty them" : "Empty the cheeks"}
            </button>
            {itching ? (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setBeat(null);
                  sneezeButton.current?.focus();
                }}
              >
                Keep them
              </button>
            ) : null}
          </div>
          <p className="fine">
            This part is a free habit game. It uses no token and no wallet, and Pimu takes your word
            for it.
          </p>
        </div>
      </div>
    </section>
  );
}

function Days() {
  const pebbles = usePimu((s) => s.pebbles);
  const here = stageFor(pebbles).stage.id;
  return (
    <section className="days">
      <div className="in">
        <div className="split">
          <h2>Days, not dollars</h2>
          <p>
            A pebble is a pebble, whether you saved ten or ten thousand. Pimu takes four a day at
            most, so the only way to a full moon is to keep coming back.
          </p>
        </div>
        <ol>
          {STAGES.map((stage) => (
            <li key={stage.id} aria-current={stage.id === here ? "step" : undefined}>
              <Pimu full={stage.full} mood={stage.mood} />
              <div>
                <b>{stage.name}</b>
                <span>{stage.min ? `${pebbleCount(stage.min)}` : "Where everyone starts"}</span>
                {stage.id === here ? <em>You are here</em> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Wardrobe() {
  const { pebbles, outfit, wear } = usePimu();
  return (
    <section id="wear" className="wear">
      <div className="in">
        <div className="split">
          <h2>Something to wear</h2>
          <p>
            Pebbles unlock outfits. It is a wardrobe, not a ranking. Nobody sees it but you two.
          </p>
        </div>
        <ul>
          {OUTFITS.map((item) => {
            const ready = pebbles >= item.cost;
            const on = outfit === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-disabled={!ready}
                  onClick={() => wear(item.id)}
                >
                  <Pimu full={0.3} outfit={item.id} />
                  <b>{item.name}</b>
                  <span>{item.line}</span>
                  <em>
                    {on
                      ? "Wearing it"
                      : ready
                        ? "Put it on"
                        : `${item.cost - pebbles} more to unlock`}
                  </em>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const THOUGHTS = [
  {
    said: "Mmmf mf mmf.",
    meant:
      "Read one bill all the way down. If you find a mistake, good. If you find nothing, also good. You looked.",
  },
  {
    said: "Mf mmf mmmmf!",
    meant: "A purchase you skipped is money you already put somewhere. Say where.",
  },
  {
    said: "MMF. Mmf mf.",
    meant:
      "If the count starts to feel like a debt, empty the cheeks. That is what the button is for.",
  },
];

function Thoughts() {
  const [open, setOpen] = useState<number[]>([]);
  return (
    <section className="thoughts">
      <div className="in">
        <h2>It has a lot to say</h2>
        <p>None of it clearly. Tap a bubble to translate.</p>
        <ul>
          {THOUGHTS.map((thought, i) => {
            const shown = open.includes(i);
            return (
              <li key={thought.said}>
                <button
                  type="button"
                  aria-expanded={shown}
                  onClick={() => setOpen(shown ? open.filter((item) => item !== i) : [...open, i])}
                >
                  <b>{thought.said}</b>
                  {shown ? <span>{thought.meant}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const STICKERS = [
  ["01-mmf", "mmf.", "everything"],
  ["02-good-morning", "gmmmf", "good morning"],
  ["03-good-night", "gnmmf", "good night"],
  ["04-hold", "hodmmf", "hold"],
  ["05-mine", "mmfine.", "mine"],
  ["06-one-more", "one mmfore", "one more"],
  ["07-panic", "MMF!", "red candle"],
  ["08-who-sold", "who smmfld?", "who sold?"],
  ["09-moon", "mmfoon", "moon"],
  ["10-thanks", "thmmfks", "thanks"],
  ["11-welcome", "welcmmf", "welcome"],
  ["12-sneeze", "ACHOO!", "a sneeze"],
];

function Stickers() {
  return (
    <section id="stickers" className="speak">
      <div className="in">
        <h2>Speak Pimu</h2>
        <p>Twelve stickers, one vocabulary. The only word it ever says clearly is the sneeze.</p>
        <div className="get">
          <a className="btn" href="https://t.me/addstickers/pimuko" target="_blank" rel="noopener">
            Add to Telegram
          </a>
          <a className="btn white" href="/pimu/pimu-stickers.zip" download>
            Download all 12
          </a>
        </div>
        <ul>
          {STICKERS.map(([file, said, meaning]) => (
            <li key={file}>
              <a href={`/pimu/stickers/${file}.png`} download={`pimu-${file}.png`}>
                <img
                  src={`/pimu/stickers/${file}.png`}
                  width={512}
                  height={512}
                  loading="lazy"
                  alt={`Download sticker: ${said}`}
                />
                {meaning}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Token() {
  return (
    <section className="token">
      <div className="in">
        <div className="split">
          <h2>{LIVE ? "One real PIMU" : "PIMU is on its way"}</h2>
          {LIVE ? (
            <p>
              The only real PIMU is{" "}
              <a href={`${EXPLORER}/token/${TOKEN_ADDRESS}`}>
                <code>{TOKEN_ADDRESS}</code>
              </a>
              . Any other is not ours. Pimu is a character, not a promise of profit.
            </p>
          ) : (
            <p>
              It launches on Pons, on Robinhood Chain. The address will be on this page first, so if
              it is not here, it is not ours. The round above is practice with made-up money. Pimu
              is a character, not a promise of profit.
            </p>
          )}
        </div>
        <footer>
          <p>
            The only official accounts:{" "}
            {SOCIALS.map(({ name, href }, i) => (
              <Fragment key={name}>
                {i ? " and " : ""}
                <a href={href} target="_blank" rel="me noopener">
                  @{href.split("/").pop()} on {name}
                </a>
              </Fragment>
            ))}
            .
          </p>
          <p>Pimuko is the long name. Pimu is the one with the cheeks.</p>
          <details>
            <summary>The small print. Read it to the end, it is worth a pebble.</summary>
            <h3>What Pimu is not</h3>
            <p>
              Not a bank, a broker, an exchange, a wallet or financial advice.{" "}
              {LIVE
                ? "The cheeks move real PIMU and ETH, and only when you approve it in your own wallet. The habit game moves nothing."
                : "Today nothing on this page moves money and nothing is for sale."}{" "}
              What you do with your money is your decision.
            </p>
            <h3>What it remembers</h3>
            <p>
              Your pebbles, your outfit and which actions you tapped today. All of it is saved in
              this browser and none of it is sent to us. There are no accounts and no forms.
              Clearing your browser data deletes it. So does the button that empties the cheeks.
            </p>
            <h3>Who else is involved</h3>
            <p>
              The page is hosted by Vercel, which handles visits the way any web host does. It also
              loads a script from grok.com, the tool the first version of this site was built with.
            </p>
            <h3>The rest</h3>
            <p>
              Pimu, the name Pimuko, the drawings and the words belong to Resilia. The page comes as
              it is and may change. It is not aimed at children.
            </p>
          </details>
        </footer>
      </div>
    </section>
  );
}
