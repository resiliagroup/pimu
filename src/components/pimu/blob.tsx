const FILL = ["bg-egg", "bg-warm", "bg-cool", "bg-ripe"] as const;
const SIZE = ["h-24 w-20", "h-32 w-28", "h-40 w-36", "h-48 w-44"] as const;
const COMPACT = ["h-16 w-14", "h-20 w-16", "h-24 w-20", "h-28 w-24"] as const;

export function Blob({ stage, compact = false }: { stage: number; compact?: boolean }) {
  const look = Math.min(3, Math.max(0, stage));
  return (
    <div className={`flex items-end justify-center ${compact ? "h-32" : "h-56"}`} aria-hidden>
      <div className={`relative ${compact ? COMPACT[look] : SIZE[look]} ${FILL[look]} rounded-[46%]`}>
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
