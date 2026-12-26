import type { Look } from "@/lib/pimu";

const FILL = ["bg-egg", "bg-warm", "bg-cool", "bg-ripe"] as const;

export function Blob({
  stage,
  look = "none",
  quiet = false,
  compact = false,
}: {
  stage: number;
  look?: Look;
  quiet?: boolean;
  compact?: boolean;
}) {
  const size = compact ? "h-28 w-28" : "h-44 w-44";
  return (
    <div className={`relative mx-auto ${size} ${quiet ? "opacity-45 grayscale" : ""}`} aria-hidden>
      <div className={`absolute inset-x-3 bottom-1 top-6 rounded-[50%] ${FILL[stage] ?? FILL[0]}`} />
      {stage >= 3 ? (
        <>
          <span className="absolute top-2 left-6 h-6 w-5 rounded-full bg-ripe" />
          <span className="absolute top-2 right-6 h-6 w-5 rounded-full bg-ripe" />
        </>
      ) : null}
      <span className="absolute top-[46%] left-[30%] h-3 w-2.5 rounded-full bg-white" />
      <span className="absolute top-[46%] right-[30%] h-3 w-2.5 rounded-full bg-white" />
      {look === "shades" ? (
        <span className="absolute top-[42%] right-[22%] left-[22%] h-4 rounded-full bg-black" />
      ) : null}
      {look === "bow" ? <span className="absolute top-[62%] left-1/2 h-3 w-5 -translate-x-1/2 bg-neon" /> : null}
      {look === "crown" ? (
        <span className="absolute top-[18%] left-1/2 h-3 w-10 -translate-x-1/2 border-t-4 border-neon" />
      ) : null}
    </div>
  );
}
