import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/pimu/shell";

export const Route = createFileRoute("/hack")({
  component: Hack,
  head: () => ({ meta: [{ title: "Hack · Pimuko" }] }),
});

const SKIES = [
  { name: "Midnight", sky: "#000000", body: "#7b6cff" },
  { name: "Neon", sky: "#111111", body: "#ccff00" },
  { name: "Warm", sky: "#1a1208", body: "#f0a04b" },
  { name: "Cool", sky: "#071018", body: "#4c8dff" },
];

function Hack() {
  const [pick, setPick] = useState(0);
  const sky = SKIES[pick] ?? SKIES[0];
  return (
    <Shell>
      <h1 className="text-4xl font-semibold">Yours to poke.</h1>
      <p className="mt-3 max-w-xl text-muted">
        Change a color. It stays on this page. Nothing is written to a device, because there isn’t one.
      </p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="flex min-h-64 items-center justify-center border border-line" style={{ background: sky.sky }}>
          <div className="relative h-40 w-40">
            <div className="absolute inset-x-4 bottom-2 top-8 rounded-[50%]" style={{ background: sky.body }} />
            <span className="absolute top-[48%] left-[32%] h-3 w-2.5 rounded-full bg-white" />
            <span className="absolute top-[48%] right-[32%] h-3 w-2.5 rounded-full bg-white" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {SKIES.map((item, index) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setPick(index)}
              className={`min-h-11 border px-4 text-left ${index === pick ? "border-neon text-neon" : "border-line"}`}
            >
              {item.name} · {item.body}
            </button>
          ))}
        </div>
      </div>
    </Shell>
  );
}
