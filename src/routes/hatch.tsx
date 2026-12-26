import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Blob } from "@/components/pimu/blob";
import { Panel, Shell } from "@/components/pimu/shell";
import { usePimu } from "@/lib/pimu";

export const Route = createFileRoute("/hatch")({
  component: HatchPage,
  head: () => ({ meta: [{ title: "Hatch · Pimu" }] }),
});

function HatchPage() {
  const hatch = usePimu((state) => state.hatch);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [declined, setDeclined] = useState(false);

  function submit() {
    const next = name.trim().toLowerCase();
    if (!next) return;
    if (next === "no" || next === "nah" || next === "nope") {
      setDeclined(true);
      return;
    }
    hatch(next);
    void navigate({ to: "/play" });
  }

  return (
    <Shell>
      <Blob stage={0} />
      <div className="mt-6">
        {declined ? (
          <Panel title="Hatch">
            <p>The egg can wait.</p>
            <button
              type="button"
              onClick={() => setDeclined(false)}
              className="mt-4 inline-flex min-h-11 items-center rounded-full bg-neon px-5 font-medium text-neon-ink"
            >
              I changed my mind
            </button>
          </Panel>
        ) : (
          <Panel title="Hatch">
            <p className="text-muted">Give it a short name. Not a ticker. A pet name.</p>
            <form
              className="mt-4 flex flex-col gap-3 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault();
                submit();
              }}
            >
              <label className="sr-only" htmlFor="pimu-name">
                Name
              </label>
              <input
                id="pimu-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={16}
                placeholder="pip"
                className="min-h-11 flex-1 rounded-full border border-line bg-bg px-4 text-fg"
              />
              <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-full bg-neon px-5 font-medium text-neon-ink">
                Hatch
              </button>
            </form>
          </Panel>
        )}
      </div>
    </Shell>
  );
}
