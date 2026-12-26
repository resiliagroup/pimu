const FILL = ["bg-egg", "bg-warm", "bg-cool", "bg-ripe"] as const;
const SIZE = ["h-24 w-20", "h-32 w-28", "h-40 w-36", "h-48 w-44"] as const;

export function Blob({ stage }: { stage: number }) {
  const look = Math.min(3, Math.max(0, stage));
  return (
    <div className="flex h-56 items-end justify-center" aria-hidden>
      <div className={`relative ${SIZE[look]} ${FILL[look]} rounded-[46%]`}>
        <span className="absolute top-[38%] left-[28%] h-3 w-4 rounded-full bg-fg" />
        <span className="absolute top-[38%] right-[28%] h-3 w-4 rounded-full bg-fg" />
        {look === 3 ? (
          <>
            <span className="absolute top-6 -left-3 h-8 w-6 rounded-full bg-ripe" />
            <span className="absolute top-6 -right-3 h-8 w-6 rounded-full bg-ripe" />
          </>
        ) : null}
      </div>
    </div>
  );
}
