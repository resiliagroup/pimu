const FILL = ["bg-egg", "bg-warm", "bg-cool", "bg-ripe"] as const;
const SIZE = ["h-24 w-20", "h-32 w-28", "h-40 w-36", "h-48 w-44"] as const;
const COMPACT = ["h-16 w-14", "h-20 w-16", "h-24 w-20", "h-28 w-24"] as const;

export function Blob({ stage, compact = false }: { stage: number; compact?: boolean }) {
  const look = Math.min(3, Math.max(0, stage));
  const eye = `absolute top-[38%] rounded-full bg-bg ${compact ? "h-2.5 w-2" : "h-4 w-3"}`;
  return (
    <div className={`flex items-end justify-center ${compact ? "h-32" : "h-56"}`} aria-hidden>
      <div className={`relative ${compact ? COMPACT[look] : SIZE[look]} ${FILL[look]} rounded-[46%]`}>
        <span className={`${eye} left-[28%]`} />
        <span className={`${eye} right-[28%]`} />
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
