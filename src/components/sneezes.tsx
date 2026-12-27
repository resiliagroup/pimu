import { useId } from "react";
import { outlineOf, sideOf, sizeOf, smooth, stripesOf, type Side, type Sneeze } from "@/lib/sneeze";

const INK = "#17131f";
const BODY: Record<Side, string> = { held: "#ffd24a", tickled: "#ff7a1f", even: "#8fe3d6" };
const STRIPE: Record<Side, string> = { held: "#ff7a1f", tickled: "#fff4e2", even: "#075c57" };

export function SneezePebble({ sneeze }: { sneeze: Sneeze }) {
  const id = useId();
  const side = sideOf(sneeze);
  const stripes = stripesOf(sneeze);
  const shape = smooth(outlineOf(sneeze.number));
  const scale = 0.7 + sizeOf(sneeze) * 0.12;
  return (
    <svg
      viewBox="-76 -76 152 152"
      role="img"
      aria-label={`Pebble of sneeze ${sneeze.number}, ${stripes} ${stripes === 1 ? "stripe" : "stripes"}`}
    >
      <g transform={`scale(${scale})`}>
        <clipPath id={id}>
          <path d={shape} />
        </clipPath>
        <path d={shape} fill={BODY[side]} />
        <g clipPath={`url(#${id})`} transform={`rotate(${((sneeze.number * 47) % 70) - 35})`}>
          {Array.from({ length: stripes }, (_, i) => (
            <path
              key={i}
              d={`M-90 ${(i - (stripes - 1) / 2) * 25}q45 -13 90 0t90 0`}
              fill="none"
              stroke={STRIPE[side]}
              strokeWidth="11"
            />
          ))}
        </g>
        <ellipse
          cx="-22"
          cy="-28"
          rx="14"
          ry="7"
          fill="#fff"
          opacity=".8"
          transform="rotate(-25 -22 -28)"
        />
        <path d={shape} fill="none" stroke={INK} strokeWidth={8 / scale} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function fight(sneeze: Sneeze) {
  const moves = sneeze.held + sneeze.tickled;
  if (!moves) return "Nobody moved the clock";
  const side = sideOf(sneeze);
  return `${moves} ${moves === 1 ? "move" : "moves"}, ${side === "held" ? "holding won" : side === "tickled" ? "tickling won" : "a tie"}`;
}

/** Every sneeze with its pebble, newest first. Practice ones are kept until the page is closed. */
export function SneezeLog({ sneezes, practice }: { sneezes: Sneeze[]; practice?: boolean }) {
  return (
    <div className="sneezes">
      <h3>Every sneeze leaves a pebble</h3>
      <p>
        If your PIMU is tucked in when Pimu sneezes, that sneeze’s pebble is yours, free. The sneeze
        draws it: more ETH makes it bigger, more moves add stripes, and the color shows who won the
        clock. It is a keepsake, cannot be sold and pays nothing. The pebbles you feed Pimu on the
        front page are a separate count.
      </p>
      {practice ? (
        <p>
          <b>No real sneezes yet.</b> When they come, each one is listed here with its amount and a
          link to check it on the chain.
          {sneezes.length ? " These are from your practice rounds." : ""}
        </p>
      ) : sneezes.length ? null : (
        <p>
          <b>No sneezes yet.</b>
        </p>
      )}
      {sneezes.length ? (
        <ol>
          {[...sneezes].reverse().map((sneeze) => (
            <li key={sneeze.number}>
              <SneezePebble sneeze={sneeze} />
              <b>
                {practice ? "Practice" : "Sneeze"} {sneeze.number}
              </b>
              <span>{sneeze.pot.toFixed(4)} ETH</span>
              <span>{fight(sneeze)}</span>
              {sneeze.mine ? <em>Yours</em> : null}
              {sneeze.tx ? (
                <a href={`https://robinhoodchain.blockscout.com/tx/${sneeze.tx}`}>
                  Check it<span className="sr-only"> on the chain, sneeze {sneeze.number}</span>
                </a>
              ) : null}
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
