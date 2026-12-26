import { OUTFITS, stageFor, usePimu, type OutfitId } from "@/lib/pimu-store";
import { useCopy } from "@/components/site/frame";

export function PimuFace({ outfit, large = false }: { outfit: OutfitId; large?: boolean }) {
  return (
    <div className={large ? "relative mx-auto w-full max-w-sm" : "relative mx-auto w-full max-w-xs"}>
      <div className="aspect-square rounded-full bg-stone p-6 shadow-sm">
        <div className="relative h-full overflow-hidden rounded-full bg-ink">
          <img src="/photos/pimu.jpg" alt="" className="h-full w-full object-cover" />
          <OutfitMark outfit={outfit} />
        </div>
      </div>
    </div>
  );
}

function OutfitMark({ outfit }: { outfit: OutfitId }) {
  if (outfit === "plain") return null;
  if (outfit === "collar") {
    return <span className="absolute inset-x-0 bottom-0 h-8 bg-moss/80" />;
  }
  if (outfit === "ring") {
    return <span className="absolute inset-2 rounded-full border-8 border-clay" />;
  }
  if (outfit === "visor") {
    return <span className="absolute inset-x-6 top-1/3 h-6 rounded-full bg-ink/80" />;
  }
  return <span className="absolute bottom-5 left-1/2 h-4 w-8 -translate-x-1/2 rounded-t-full bg-paper" />;
}

export function StageCard() {
  const points = usePimu((s) => s.points);
  const outfit = usePimu((s) => s.outfit);
  const t = useCopy();
  const { current, next, into } = stageFor(points);
  const worn = OUTFITS.find((item) => item.id === outfit);

  return (
    <section className="rounded-3xl border border-line bg-stone/60 p-5">
      <PimuFace outfit={outfit} />
      <p className="mt-5 text-sm text-muted">
        {t.stageUi.wearing} · {worn ? t.outfits[worn.id].title : ""}
      </p>
      <h2 className="mt-1 text-3xl">{t.stages[current.id].name}</h2>
      <p className="mt-2 text-sm text-muted">{t.stages[current.id].line}</p>
      <p className="mt-4 text-sm">
        <span className="display text-2xl">{points}</span> {t.stageUi.warmth}
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className="h-full bg-moss" style={{ width: `${Math.round(into * 100)}%` }} />
      </div>
      <p className="mt-2 text-sm text-muted">
        {next ? `${t.stageUi.next}: ${t.stages[next.id].name}` : t.stageUi.max}
      </p>
    </section>
  );
}
