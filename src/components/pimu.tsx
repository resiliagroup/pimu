import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { OutfitId } from "@/lib/pimu-store";

/** Pimu, drawn by numbers in a 400 x 400 space. `full` runs from empty cheeks (0) to a full moon (1). */

export type Mood = "flat" | "joy" | "smug" | "strain" | "sleep" | "panic" | "sneeze";

const INK = "#17131f";
const BODY = "#12a89a";
const SHADE = "#0b7f78";
export const PEBBLE_COLORS = ["#ffd24a", "#fff4e2", "#b9aee8", "#8fe3d6"];
const PEBBLE_SHAPES = [
  "M19.7 -7.5Q24.9 0 20.2 8Q15.5 15.9 5.5 16Q-4.5 16 -11.3 11.6Q-18.2 7.2 -20 -.7Q-21.8 -8.6 -13.5 -13.8Q-5.3 -19 4.6 -17Q14.5 -15 19.7 -7.5Z",
  "M17.7 -6.4Q23.1 0 18.9 7.6Q14.8 15.2 4.7 17.2Q-5.3 19.2 -13.8 14Q-22.3 8.8 -21.8 .2Q-21.3 -8.4 -13.4 -14.1Q-5.5 -19.8 3.4 -16.3Q12.4 -12.8 17.7 -6.4Z",
  "M17 -6.4Q21.5 0 17.1 6.6Q12.8 13.2 3.8 15.9Q-5.2 18.6 -11.6 12.9Q-18.1 7.2 -19.2 -.4Q-20.4 -8.1 -12.6 -12.7Q-4.8 -17.4 3.8 -15.1Q12.5 -12.9 17 -6.4Z",
  "M18.8 -7.9Q22.2 0 17.9 7Q13.5 13.9 4.5 15.2Q-4.6 16.4 -13.3 12.5Q-22 8.7 -19.9 .8Q-17.8 -7 -11.4 -12.5Q-5 -18 5.2 -16.9Q15.3 -15.8 18.8 -7.9Z",
];

const n = (value: number) => Number(value.toFixed(1));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function Pebble({
  kind,
  x = 0,
  y = 0,
  scale = 1,
}: {
  kind: number;
  x?: number;
  y?: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d={PEBBLE_SHAPES[kind % 4]}
        fill={PEBBLE_COLORS[kind % 4]}
        stroke={INK}
        strokeWidth={n(6 / scale)}
        strokeLinejoin="round"
      />
      <ellipse
        cx="-6"
        cy="-6.4"
        rx="5.2"
        ry="3"
        fill="#fff"
        opacity=".75"
        transform="rotate(-25 -6 -6.4)"
      />
    </g>
  );
}

function Line({ d, width = 10 }: { d: string; width?: number }) {
  return (
    <path
      d={d}
      fill="none"
      stroke={INK}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function Cheek({
  side,
  cx,
  cy,
  r,
  full,
  id,
}: {
  side: -1 | 1;
  cx: number;
  cy: number;
  r: number;
  full: number;
  id: string;
}) {
  // Lumpy on the outside, where the pebbles push the skin out.
  const points = Array.from({ length: 40 }, (_, i) => {
    const a = (2 * Math.PI * i) / 40;
    const out = Math.max(0, Math.cos(a) * side);
    const k = r * (1 + full * 0.028 * Math.sin(a * 7 + (side < 0 ? 1 : 2.2)) * (0.2 + out));
    return [
      cx + k * (out > 0 ? 1.05 : 0.98) * Math.cos(a),
      cy + k * (0.97 + 0.05 * Math.sin(a)) * Math.sin(a),
    ];
  });
  const mids = points.map(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % 40];
    return [(x + nx) / 2, (y + ny) / 2];
  });
  const d = `M${n(mids[39][0])} ${n(mids[39][1])}${points
    .map(([x, y], i) => `Q${n(x)} ${n(y)} ${n(mids[i][0])} ${n(mids[i][1])}`)
    .join("")}Z`;
  const lumps = full > 0.12 ? Math.floor(2 + full * 4) : 0;
  const gx = n(cx - r * 0.35);
  const gy = n(cy - r * 0.52);
  return (
    <>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={d} fill="#db5510" />
        <path
          d={d}
          fill="#ff7a1f"
          transform={`translate(${n(-side * r * 0.02)} ${n(-r * 0.16)})`}
        />
        {Array.from({ length: lumps }, (_, i) => {
          const a = -0.5 + (i * 2 * Math.PI) / lumps;
          const x = n(cx + side * r * 0.06 + r * 0.47 * Math.cos(a));
          const y = n(cy + r * 0.08 + r * 0.47 * Math.sin(a));
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={n(r * 0.25)}
              ry={n(r * 0.21)}
              fill="#ffb169"
              opacity=".55"
              transform={`rotate(${i * 37} ${x} ${y})`}
            />
          );
        })}
      </g>
      <ellipse
        cx={gx}
        cy={gy}
        rx={n(r * 0.24)}
        ry={n(r * 0.11)}
        fill="#fff"
        opacity=".85"
        transform={`rotate(-32 ${gx} ${gy})`}
      />
      <path d={d} fill="none" stroke={INK} strokeWidth="10" strokeLinejoin="round" />
    </>
  );
}

type EyeProps = {
  x: number;
  y: number;
  id: string;
  rx?: number;
  ry?: number;
  px?: number;
  py?: number;
  pr?: number;
  lid?: number;
  tilt?: number;
};

function Eye({ x, y, id, rx = 25, ry = 29, px = 0, py = 0, pr = 12, lid = 0, tilt = 0 }: EyeProps) {
  return (
    <>
      <clipPath id={id}>
        <ellipse cx={x} cy={y} rx={rx} ry={ry} />
      </clipPath>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <circle cx={n(x + px)} cy={n(y + py)} r={pr} fill={INK} />
        <circle cx={n(x + px - 4)} cy={n(y + py - 5)} r={n(pr * 0.32)} fill="#fff" />
        {lid ? (
          <rect
            x={x - 50}
            y={n(y - ry - 30)}
            width="100"
            height={n(30 + lid * 2 * ry)}
            fill={BODY}
            stroke={INK}
            strokeWidth="8"
            transform={`rotate(${tilt} ${x} ${y})`}
          />
        ) : null}
      </g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth="9" />
    </>
  );
}

function Face({
  mood,
  eye,
  mouth,
  look,
  id,
}: {
  mood: Mood;
  eye: number;
  mouth: number;
  look: { x: number; y: number };
  id: string;
}) {
  const L = 164;
  const R = 236;
  const pinch = (
    <>
      <Line d={`M190 ${mouth}Q200 ${mouth - 9} 210 ${mouth}`} width={9} />
      <Line d={`M193 ${mouth + 11}Q200 ${mouth + 16} 207 ${mouth + 11}`} width={7} />
    </>
  );
  const wobble = (y: number) => <Line d={`M184 ${y}q5 -9 10 0t10 0t10 0`} width={8} />;
  switch (mood) {
    case "flat":
      return (
        <>
          <Eye id={`${id}l`} x={L} y={eye} lid={0.4} px={3 + look.x * 9} py={5 + look.y * 7} />
          <Eye id={`${id}r`} x={R} y={eye} lid={0.4} px={-3 + look.x * 9} py={5 + look.y * 7} />
          {pinch}
        </>
      );
    case "smug":
      return (
        <>
          <Eye id={`${id}l`} x={L} y={eye} lid={0.5} px={9} py={6} tilt={10} />
          <Eye id={`${id}r`} x={R} y={eye} lid={0.28} px={9} py={4} tilt={-12} />
          <Line d={`M186 ${mouth + 2}Q204 ${mouth + 12} 218 ${mouth - 6}`} width={9} />
        </>
      );
    case "panic":
      return (
        <>
          <Eye id={`${id}l`} x={L} y={eye} rx={31} ry={35} pr={6} />
          <Eye id={`${id}r`} x={R} y={eye} rx={31} ry={35} pr={6} />
          {wobble(mouth + 6)}
        </>
      );
    case "strain":
      return (
        <>
          <Line
            d={`M144 ${eye - 14}L178 ${eye + 2}L144 ${eye + 16}M256 ${eye - 14}L222 ${eye + 2}L256 ${eye + 16}`}
          />
          {wobble(mouth + 4)}
          <path
            d="M112 92q-13 21 0 26q13 -5 0 -26ZM290 86q-13 21 0 26q13 -5 0 -26Z"
            fill="#9be7ff"
            stroke={INK}
            strokeWidth="6"
          />
        </>
      );
    case "sleep":
      return (
        <>
          <Line
            d={`M144 ${eye + 4}Q164 ${eye + 20} 184 ${eye + 4}M216 ${eye + 4}Q236 ${eye + 20} 256 ${eye + 4}`}
          />
          {pinch}
        </>
      );
    case "joy":
      return (
        <>
          <Line
            d={`M142 ${eye + 10}Q164 ${eye - 22} 186 ${eye + 10}M214 ${eye + 10}Q236 ${eye - 22} 258 ${eye + 10}`}
          />
          {pinch}
        </>
      );
    case "sneeze":
      return (
        <>
          <Line
            d={`M146 ${eye - 12}L180 ${eye + 2}L146 ${eye + 14}M254 ${eye - 12}L220 ${eye + 2}L254 ${eye + 14}`}
          />
          <ellipse cx="200" cy={mouth + 18} rx="25" ry="29" fill={INK} />
          <ellipse cx="200" cy={mouth + 34} rx="14" ry="9" fill="#e8475a" />
        </>
      );
  }
}

const CURL = "M196 84C190 58 190 34 204 24C222 12 244 26 238 44C233 60 212 60 210 46";
const TORSO =
  "M200 74C262 74 296 122 302 190C310 268 290 340 200 340C110 340 90 268 98 190C104 122 138 74 200 74Z";
const FLUNG = [
  [84, 150, 1.1],
  [40, 226, 0.85],
  [104, 350, 0.9],
  [316, 146, 1],
  [362, 222, 1.15],
  [298, 354, 0.8],
  [200, 306, 1],
];

type PimuProps = {
  full: number;
  mood?: Mood;
  outfit?: OutfitId;
  look?: { x: number; y: number };
  /** Names the picture. Leave it out where text beside it already says the same. */
  label?: string;
  className?: string;
  children?: ReactNode;
};

const AHEAD = { x: 0, y: 0 };

export function Pimu({
  full,
  mood = "flat",
  outfit = "bare",
  look = AHEAD,
  label,
  className,
  children,
}: PimuProps) {
  const id = `p${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const r = lerp(38, 98, full);
  const cy = lerp(230, 240, full);
  const dx = lerp(74, 99, full);
  const eye = n(lerp(154, 132, full));
  const mouth = n(lerp(204, 200, full));
  return (
    <svg
      viewBox="-24 -6 448 392"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {outfit === "ring" ? (
        <>
          <ellipse cx="206" cy="42" rx="98" ry="24" fill="none" stroke={INK} strokeWidth="24" />
          <ellipse cx="206" cy="42" rx="98" ry="24" fill="none" stroke="#e2693a" strokeWidth="9" />
        </>
      ) : null}
      {[158, 242].map((x) => (
        <ellipse
          key={x}
          cx={x}
          cy="342"
          rx="33"
          ry="18"
          fill={SHADE}
          stroke={INK}
          strokeWidth="10"
        />
      ))}
      <path d={CURL} fill="none" stroke={INK} strokeWidth="27" strokeLinecap="round" />
      <path d={CURL} fill="none" stroke={BODY} strokeWidth="10" strokeLinecap="round" />
      {outfit === "ring" ? (
        <>
          <path d="M108 42A98 24 0 0 0 304 42" fill="none" stroke={INK} strokeWidth="24" />
          <path d="M108 42A98 24 0 0 0 304 42" fill="none" stroke="#e2693a" strokeWidth="9" />
        </>
      ) : null}
      <clipPath id={`${id}b`}>
        <path d={TORSO} />
      </clipPath>
      <path d={TORSO} fill={SHADE} />
      <g clipPath={`url(#${id}b)`}>
        <path d={TORSO} fill={BODY} transform="translate(-6 -16)" />
        <ellipse cx="200" cy="322" rx="62" ry="52" fill="#fff4e2" />
        <ellipse cx="152" cy="112" rx="30" ry="13" fill="#4fd0c0" transform="rotate(-38 152 112)" />
      </g>
      <path d={TORSO} fill="none" stroke={INK} strokeWidth="10" />
      {outfit === "moss" ? (
        <>
          <path
            d="M130 106C136 72 168 60 200 60C232 60 264 72 270 106q-11 12 -23 0q-12 12 -24 0q-11 12 -23 0q-12 12 -23 0q-12 12 -24 0q-11 12 -23 0Z"
            fill="#8cc63f"
            stroke={INK}
            strokeWidth="9"
            strokeLinejoin="round"
          />
          <Line d="M160 86v-9M184 76v-9M216 84v-9M240 90v-9" width={6} />
        </>
      ) : null}
      <Cheek side={-1} cx={200 - dx} cy={cy} r={r} full={full} id={`${id}cl`} />
      <Cheek side={1} cx={200 + dx} cy={cy} r={r} full={full} id={`${id}cr`} />
      <Face mood={mood} eye={eye} mouth={mouth} look={look} id={id} />
      {outfit === "shades" ? (
        <g transform={`translate(0 ${eye})`} stroke={INK} strokeLinejoin="round">
          <path
            d="M122 -26H278V-8Q276 26 240 26Q212 26 208 -4H192Q188 26 160 26Q124 26 122 -8Z"
            fill="#33294d"
            strokeWidth="9"
          />
          <path
            d="M140 8L160 -14M222 8L242 -14"
            fill="none"
            stroke="#b9aee8"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
      ) : null}
      {outfit === "boat" ? (
        <g
          transform="translate(136 84) rotate(-24)"
          fill="#fff"
          stroke={INK}
          strokeWidth="8"
          strokeLinejoin="round"
        >
          <path d="M0 -52L30 0H-30Z" />
          <path d="M-62 -8L0 0L62 -8L40 26H-40Z" />
        </g>
      ) : null}
      {[-1, 1].map((side) => {
        const hx = n(200 + side * (dx + r * 0.3));
        const hy = n(cy + r * 0.74);
        return (
          <g key={side} transform={`rotate(${side * -24} ${hx} ${hy})`}>
            <ellipse cx={hx} cy={hy} rx="22" ry="17" fill={BODY} stroke={INK} strokeWidth="9" />
            <Line d={`M${n(hx - 7)} ${n(hy - 17)}v11M${n(hx + 7)} ${n(hy - 17)}v11`} width={6} />
          </g>
        );
      })}
      {mood === "sneeze" ? (
        <g className="pimu-flung">
          {FLUNG.map(([x, y, scale], i) => (
            <Pebble key={i} kind={i} x={x} y={y} scale={scale} />
          ))}
        </g>
      ) : null}
      {children}
    </svg>
  );
}

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Eases a number toward its target, so cheeks swell instead of jumping. */
export function useEased(target: number) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    const start = performance.now();
    const length = calm() ? 0 : 500;
    let frame = 0;
    const step = (now: number) => {
      const t = length ? Math.min(1, (now - start) / length) : 1;
      current.current = from + (target - from) * (1 - (1 - t) ** 3);
      setValue(current.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    if (from !== target) frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

/** Which way the pointer is from the element, each axis from -1 to 1. */
export function useLook<T extends Element>() {
  const ref = useRef<T>(null);
  const [look, setLook] = useState(AHEAD);
  useEffect(() => {
    if (calm()) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = ref.current?.getBoundingClientRect();
        if (!box || box.bottom < 0) return;
        const x = event.clientX - (box.left + box.width / 2);
        const y = event.clientY - (box.top + box.height * 0.36);
        const reach = Math.max(Math.hypot(x, y), 160);
        setLook({ x: x / reach, y: y / reach });
      });
    };
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return [ref, look] as const;
}
