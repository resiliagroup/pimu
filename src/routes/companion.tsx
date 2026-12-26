import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame, useCopy } from "@/components/site/frame";
import { StageCard } from "@/components/site/face";
import { PageIntro } from "@/components/site/prose";
import { Ritual } from "@/components/site/ritual";
import { OUTFITS, STAGES, usePimu } from "@/lib/pimu-store";

export const Route = createFileRoute("/companion")({
  component: Companion,
});

function Companion() {
  const t = useCopy();
  const page = t.companion;
  const points = usePimu((s) => s.points);
  const outfit = usePimu((s) => s.outfit);
  const setOutfit = usePimu((s) => s.setOutfit);
  const clearPractice = usePimu((s) => s.clearPractice);
  const [armed, setArmed] = useState(false);

  return (
    <SiteFrame title={page.title}>
      <PageIntro kicker={page.kicker} title={page.h1} lead={page.lead} />
      <section className="wrap grid items-start gap-8 pb-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <StageCard />
        <div className="flex flex-col gap-10">
          <Ritual heading={page.practice} />
          <section>
            <h2 className="text-3xl">{page.wardrobe}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {OUTFITS.map((item) => {
                const ready = points >= item.cost;
                const on = outfit === item.id;
                const copy = t.outfits[item.id];
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={!ready}
                      aria-pressed={on}
                      className={
                        on
                          ? "flex h-full w-full flex-col items-start rounded-2xl border border-moss bg-moss p-4 text-left text-paper"
                          : "flex h-full w-full flex-col items-start rounded-2xl border border-line p-4 text-left hover:border-moss disabled:opacity-50"
                      }
                      onClick={() => setOutfit(item.id)}
                    >
                      <span className={on ? "text-xs text-stone" : "text-xs text-clay"}>
                        {on ? t.stageUi.on : ready ? t.stageUi.owned : `${t.stageUi.needs} ${item.cost}`}
                      </span>
                      <span className="mt-1 font-medium">{copy.title}</span>
                      <span className={on ? "mt-1 text-sm text-stone" : "mt-1 text-sm text-muted"}>{copy.body}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </section>
      <section className="border-t border-line">
        <div className="wrap py-14">
          <h2 className="text-3xl">{page.ladder}</h2>
          <ol className="mt-6 grid gap-3 md:grid-cols-5">
            {STAGES.map((stage) => (
              <li key={stage.id} className="rounded-2xl border border-line p-4">
                <p className="text-xs text-muted">
                  {stage.min} {t.stageUi.warmth}
                </p>
                <h3 className="mt-2 text-xl">{t.stages[stage.id].name}</h3>
                <p className="mt-2 text-sm text-muted">{t.stages[stage.id].line}</p>
              </li>
            ))}
          </ol>
          <button
            type="button"
            className="mt-8 h-11 text-sm text-muted underline"
            onClick={() => {
              if (!armed) {
                setArmed(true);
                return;
              }
              clearPractice();
              setArmed(false);
            }}
          >
            {armed ? page.confirm : page.clear}
          </button>
        </div>
      </section>
    </SiteFrame>
  );
}
