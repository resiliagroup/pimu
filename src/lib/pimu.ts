import { create } from "zustand";

export type Mood = { soft: number; brave: number; silly: number };

export type Pimu = {
  id: string;
  name: string;
  born: string;
  stamps: string[];
  snackDay: string;
  napDay: string;
  playDay: string;
  mood: Mood;
  retired: boolean;
};

type StampResult = "grown" | "already" | "ripe" | "none";
type CareResult = "ok" | "already" | "none";

type State = {
  pets: Pimu[];
  activeId: string | null;
  ready: boolean;
  hydrate: () => void;
  hatch: (name: string) => string;
  focus: (id: string) => void;
  stamp: (day: string) => StampResult;
  snack: (day: string) => CareResult;
  nap: (day: string) => CareResult;
  retire: (id: string) => void;
};

const KEY = "pimu.v1";

function emptyMood(): Mood {
  return { soft: 1, brave: 1, silly: 1 };
}

function normalize(raw: Partial<Pimu>): Pimu {
  return {
    id: raw.id ?? crypto.randomUUID(),
    name: raw.name ?? "pimuko",
    born: raw.born ?? "",
    stamps: raw.stamps ?? [],
    snackDay: raw.snackDay ?? "",
    napDay: raw.napDay ?? "",
    playDay: raw.playDay ?? "",
    mood: raw.mood ?? emptyMood(),
    retired: Boolean(raw.retired),
  };
}

function load(): { pets: Pimu[]; activeId: string | null } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { pets: [], activeId: null };
    const parsed = JSON.parse(raw) as { pets?: Partial<Pimu>[]; activeId?: string | null };
    return {
      pets: (parsed.pets ?? []).map((pet) => normalize(pet)),
      activeId: parsed.activeId ?? null,
    };
  } catch {
    return { pets: [], activeId: null };
  }
}

function save(pets: Pimu[], activeId: string | null) {
  localStorage.setItem(KEY, JSON.stringify({ pets, activeId }));
}

export function todayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function patternFor(day: string): [number, number, number] {
  let h = 2166136261;
  for (let i = 0; i < day.length; i++) {
    h ^= day.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h >>>= 0;
  const steps: number[] = [];
  for (let i = 0; i < 3; i++) {
    steps.push(h % 3);
    h = Math.imul(h ^ (h >>> 13), 16777619) >>> 0;
  }
  return steps as [number, number, number];
}

export function stageOf(pet: Pimu): number {
  return Math.min(3, pet.stamps.length);
}

export const STAGE_NAME = ["Egg", "Warm", "Cool", "Ripe"] as const;

function patch(pets: Pimu[], id: string, next: (pet: Pimu) => Pimu): Pimu[] {
  return pets.map((pet) => (pet.id === id ? next(pet) : pet));
}

export const usePimu = create<State>((set, get) => ({
  pets: [],
  activeId: null,
  ready: false,
  hydrate: () => {
    if (get().ready) return;
    const loaded = load();
    set({ ...loaded, ready: true });
  },
  hatch: (name) => {
    const pet = normalize({
      id: crypto.randomUUID(),
      name: name.trim().toLowerCase(),
      born: todayKey(),
    });
    const pets = [...get().pets, pet];
    save(pets, pet.id);
    set({ pets, activeId: pet.id });
    return pet.id;
  },
  focus: (id) => {
    const pet = get().pets.find((item) => item.id === id && !item.retired);
    if (!pet) return;
    save(get().pets, id);
    set({ activeId: id });
  },
  stamp: (day) => {
    const { pets, activeId } = get();
    const pet = pets.find((item) => item.id === activeId && !item.retired);
    if (!pet) return "none";
    if (pet.stamps.length >= 3) {
      if (pet.playDay === day) return "already";
      const next = patch(pets, pet.id, (item) => ({ ...item, playDay: day }));
      save(next, activeId);
      set({ pets: next });
      return "ripe";
    }
    if (pet.stamps.includes(day) || pet.playDay === day) return "already";
    const next = patch(pets, pet.id, (item) => ({
      ...item,
      stamps: [...item.stamps, day],
      playDay: day,
      mood: { ...item.mood, brave: item.mood.brave + 1 },
    }));
    save(next, activeId);
    set({ pets: next });
    return "grown";
  },
  snack: (day) => {
    const { pets, activeId } = get();
    const pet = pets.find((item) => item.id === activeId && !item.retired);
    if (!pet) return "none";
    if (pet.snackDay === day) return "already";
    const next = patch(pets, pet.id, (item) => ({
      ...item,
      snackDay: day,
      mood: { ...item.mood, soft: item.mood.soft + 1 },
    }));
    save(next, activeId);
    set({ pets: next });
    return "ok";
  },
  nap: (day) => {
    const { pets, activeId } = get();
    const pet = pets.find((item) => item.id === activeId && !item.retired);
    if (!pet) return "none";
    if (pet.napDay === day) return "already";
    const next = patch(pets, pet.id, (item) => ({
      ...item,
      napDay: day,
      mood: { ...item.mood, silly: item.mood.silly + 1 },
    }));
    save(next, activeId);
    set({ pets: next });
    return "ok";
  },
  retire: (id) => {
    const pets = patch(get().pets, id, (item) => ({ ...item, retired: true }));
    const activeId = get().activeId === id ? null : get().activeId;
    save(pets, activeId);
    set({ pets, activeId });
  },
}));

export function activePet(pets: Pimu[], activeId: string | null): Pimu | null {
  return pets.find((pet) => pet.id === activeId && !pet.retired) ?? null;
}
