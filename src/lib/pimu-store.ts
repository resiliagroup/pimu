import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Lang = "en" | "tr";

export const HABITS = [
  { id: "jar", points: 12 },
  { id: "skip", points: 8 },
  { id: "bill", points: 10 },
  { id: "goal", points: 6 },
] as const;

export type HabitId = (typeof HABITS)[number]["id"];

export const OUTFITS = [
  { id: "plain", cost: 0 },
  { id: "collar", cost: 24 },
  { id: "ring", cost: 70 },
  { id: "visor", cost: 130 },
  { id: "boat", cost: 210 },
] as const;

export type OutfitId = (typeof OUTFITS)[number]["id"];

export const STAGES = [
  { id: "spark", min: 0 },
  { id: "pebble", min: 36 },
  { id: "kit", min: 96 },
  { id: "scout", min: 180 },
  { id: "beacon", min: 320 },
] as const;

export type StageId = (typeof STAGES)[number]["id"];

export type ReserveEntry = {
  name: string;
  email: string;
  city: string;
  note: string;
  code: string;
};

type State = {
  lang: Lang;
  points: number;
  outfit: OutfitId;
  doneOn: Partial<Record<HabitId, string>>;
  cookiesSeen: boolean;
  reserve: ReserveEntry | null;
  setLang: (lang: Lang) => void;
  logHabit: (id: HabitId) => boolean;
  setOutfit: (id: OutfitId) => boolean;
  dismissCookies: () => void;
  saveReserve: (entry: Omit<ReserveEntry, "code">) => string;
  clearPractice: () => void;
};

export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export function stageFor(points: number) {
  let current: (typeof STAGES)[number] = STAGES[0];
  for (const stage of STAGES) {
    if (points >= stage.min) current = stage;
  }
  const index = STAGES.findIndex((stage) => stage.id === current.id);
  const next = STAGES[index + 1];
  const span = next ? next.min - current.min : 1;
  const into = next ? Math.min(1, (points - current.min) / span) : 1;
  return { current, next, into };
}

function code() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "PIMU-";
  for (let i = 0; i < 4; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

export const usePimu = create<State>()(
  persist(
    (set, get) => ({
      lang: "tr",
      points: 0,
      outfit: "plain",
      doneOn: {},
      cookiesSeen: false,
      reserve: null,
      setLang: (lang) => set({ lang }),
      logHabit: (id) => {
        const habit = HABITS.find((item) => item.id === id);
        if (!habit) return false;
        const key = todayKey();
        if (get().doneOn[id] === key) return false;
        set({
          points: get().points + habit.points,
          doneOn: { ...get().doneOn, [id]: key },
        });
        return true;
      },
      setOutfit: (id) => {
        const outfit = OUTFITS.find((item) => item.id === id);
        if (!outfit || get().points < outfit.cost) return false;
        set({ outfit: id });
        return true;
      },
      dismissCookies: () => set({ cookiesSeen: true }),
      saveReserve: (entry) => {
        const next = { ...entry, code: get().reserve?.code ?? code() };
        set({ reserve: next });
        return next.code;
      },
      clearPractice: () => set({ points: 0, outfit: "plain", doneOn: {} }),
    }),
    {
      name: "pimuko-v1",
      skipHydration: true,
    },
  ),
);
