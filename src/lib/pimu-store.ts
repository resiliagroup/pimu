import { create } from "zustand";
import { persist } from "zustand/middleware";

/** The four things that earn a pebble. Each one counts once a day. */
export const ACTIONS = [
  { id: "aside", label: "Put a little aside", line: "Clonk. Straight into the left cheek." },
  { id: "skip", label: "Skipped a purchase", line: "The money stayed put. So did the pebble." },
  { id: "bill", label: "Read a bill to the end", line: "Even the small print. Right cheek." },
  { id: "goal", label: "Said what I’m saving for", line: "Pimu heard you. Pimu can’t reply." },
] as const;

export type ActionId = (typeof ACTIONS)[number]["id"];

/** `full` is how stuffed the cheeks are drawn at `min` pebbles, 0 to 1. */
export const STAGES = [
  { id: "empty", name: "Empty", min: 0, full: 0, mood: "flat" },
  { id: "bite", name: "First bite", min: 1, full: 0.2, mood: "joy" },
  { id: "both", name: "Both cheeks", min: 8, full: 0.45, mood: "smug" },
  { id: "over", name: "Overflowing", min: 24, full: 0.78, mood: "strain" },
  { id: "moon", name: "Full moon", min: 60, full: 1, mood: "sleep" },
] as const;

export const OUTFITS = [
  { id: "bare", name: "Just Pimu", cost: 0, line: "Nothing to add." },
  { id: "moss", name: "Moss cap", cost: 4, line: "A soft patch. It grew there." },
  { id: "shades", name: "Night shades", cost: 12, line: "For late errands." },
  { id: "boat", name: "Paper boat", cost: 28, line: "For goals that need a shore." },
  { id: "ring", name: "Clay ring", cost: 60, line: "It floats. Nobody asked why." },
] as const;

export type OutfitId = (typeof OUTFITS)[number]["id"];

export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export function stageFor(pebbles: number) {
  let index = 0;
  STAGES.forEach((stage, i) => {
    if (pebbles >= stage.min) index = i;
  });
  const stage = STAGES[index];
  const next = index + 1 < STAGES.length ? STAGES[index + 1] : null;
  const full = next
    ? stage.full + ((pebbles - stage.min) / (next.min - stage.min)) * (next.full - stage.full)
    : stage.full;
  return { stage, next, full };
}

type State = {
  pebbles: number;
  outfit: OutfitId;
  doneOn: Partial<Record<ActionId, string>>;
  feed: (id: ActionId) => boolean;
  wear: (id: OutfitId) => boolean;
  sneeze: () => void;
};

const empty = { pebbles: 0, outfit: "bare" as OutfitId, doneOn: {} };

export const usePimu = create<State>()(
  persist(
    (set, get) => ({
      ...empty,
      feed: (id) => {
        const day = todayKey();
        if (get().doneOn[id] === day) return false;
        set({ pebbles: get().pebbles + 1, doneOn: { ...get().doneOn, [id]: day } });
        return true;
      },
      wear: (id) => {
        const outfit = OUTFITS.find((item) => item.id === id);
        if (!outfit || get().pebbles < outfit.cost) return false;
        set({ outfit: id });
        return true;
      },
      sneeze: () => set(empty),
    }),
    { name: "pimu-v2", skipHydration: true },
  ),
);

/** Loads the saved cheeks. Also deletes what the old site kept here, which could include a name and an email. */
export function loadPimu() {
  void usePimu.persist.rehydrate();
  try {
    localStorage.removeItem("pimuko-v1");
  } catch {
    // Storage is blocked: Pimu still works, it just forgets on reload.
  }
}
