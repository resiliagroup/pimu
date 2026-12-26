import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import communityCss from "../community.css?url";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Pimu — mouth full" },
      {
        name: "description",
        content: "Meet Pimu, a creature with a mouth full of pebbles. Feed it, make it sneeze, take the stickers.",
      },
      { name: "theme-color", content: "#b9aee8" },
    ],
    links: [{ rel: "stylesheet", href: communityCss }],
  }),
  component: Community,
});

const STAGES = [
  { art: "s1", name: "Empty", day: 1, line: "Empty cheeks. It is looking at you." },
  { art: "s2", name: "First bite", day: 7, line: "mmf. Room for one more." },
  { art: "s3", name: "Both cheeks", day: 30, line: "mmf. Both cheeks are full now." },
  { art: "s4", name: "Overflowing", day: 90, line: "mmMMF. Struggling. Not letting go." },
  { art: "s5", name: "Full moon", day: 180, line: "Full moon. Give it one more and…" },
];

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

function Feed() {
  // null is the moment after a sneeze: empty again, pebbles in the air.
  const [step, setStep] = useState<number | null>(0);
  const stage = step === null ? null : STAGES[step];
  const feed = () => setStep((s) => (s === null ? 1 : s === STAGES.length - 1 ? null : s + 1));

  return (
    <section id="feed" className="pc-feed">
      <div className="pc-in">
        <img
          key={stage?.art ?? "sneeze"}
          className="pc-pet"
          src={`/pimu/${stage?.art ?? "sneeze"}.svg`}
          alt={stage ? `Pimu, ${stage.name.toLowerCase()}` : "Pimu sneezing, pebbles flying everywhere"}
        />
        <div>
          <h2>Go on, feed it</h2>
          <p role="status">{stage?.line ?? "ACHOO! Every pebble gone. Start again."}</p>
          <div className="pc-row">
            <button type="button" className="pc-btn" onClick={feed}>
              Give a pebble
            </button>
            <button type="button" className="pc-btn pc-btn-white" onClick={() => setStep(null)}>
              Sneeze
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Community() {
  return (
    <main className="pc">
      <section className="pc-hero">
        <div className="pc-nav">
          <span className="pc-mark">
            <img src="/pimu/icon.svg" alt="" />
            Pimu
          </span>
          <nav className="pc-links" aria-label="Pimu">
            <a href="#stickers">Stickers</a>
            <Link to="/">Pimuko</Link>
          </nav>
        </div>
        <div className="pc-in">
          <div>
            <h1>Mouth full.</h1>
            <p>Pimu keeps every shiny pebble it finds and never puts one down. It would explain, but, you know.</p>
            <a className="pc-btn" href="#stickers">
              Get the stickers
            </a>
          </div>
          <img
            src="/pimu/hero.svg"
            width={900}
            height={787}
            alt="Pimu, a sleepy-eyed turquoise creature holding up two giant orange cheeks"
          />
        </div>
      </section>

      <Feed />

      <section className="pc-days">
        <div className="pc-in">
          <div className="pc-split">
            <h2>Days, not dollars</h2>
            <p>
              The plan: cheeks grow with how long you hold, never with how much. Nothing is being counted yet.
            </p>
          </div>
          <ol>
            {STAGES.map((stage) => (
              <li key={stage.art}>
                <img src={`/pimu/${stage.art}.svg`} width={900} height={787} alt="" />
                <div>
                  <b>{stage.name}</b>
                  <span>Day {stage.day}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="stickers" className="pc-speak">
        <div className="pc-in">
          <h2>Speak Pimu</h2>
          <p>Twelve stickers, one vocabulary. The only word it ever says clearly is the sneeze.</p>
          <a className="pc-btn" href="/pimu/pimu-stickers.zip" download>
            Download all 12
          </a>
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

      <section>
        <div className="pc-in">
          <div className="pc-split">
            <h2>No token yet</h2>
            <p>
              When there is one, its address will be on this page first. Until then, anyone selling you a Pimu token is
              not us. Pimu is a character, not a promise of profit.
            </p>
          </div>
          <footer className="pc-foot">
            <Link to="/">Pimuko</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </footer>
        </div>
      </section>
    </main>
  );
}
