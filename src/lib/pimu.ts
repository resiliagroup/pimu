import { create } from "zustand";

export const STAGES = ["Egg", "Warm", "Cool", "Ripe"] as const;
export const LOOKS = [
  { id: "none", label: "None", cost: 0 },
  { id: "shades", label: "Shades", cost: 50 },
  { id: "bow", label: "Bow", cost: 100 },
  { id: "crown", label: "Crown", cost: 200 },
] as const;

export type Look = (typeof LOOKS)[number]["id"];

export type Pet = {
  id: string;
  name: string;
  stamps: number;
  playDay: string | null;
  streak: number;
  points: number;
  look: Look;
  quiet: boolean;
  born: string;
};

type State = {
  ready: boolean;
  pet: Pet | null;
  hydrate: () => void;
  hatch: (name: string) => void;
  play: () => "played" | "already" | "empty";
  wear: (look: Look) => void;
  clear: () => void;
};

const KEY = "pimuko.v1";

export function todayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function dayNumber(day: string): number {
  return Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
}

export function hash(value: string): number {
  let h = 2_166_136_261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16_777_619);
  }
  return h >>> 0;
}

export function patternFor(day: string): [number, number, number] {
  let h = hash(day);
  const out: number[] = [];
  for (let i = 0; i < 3; i++) {
    out.push(h % 3);
    h = Math.imul(h ^ (h >>> 13), 16_777_619) >>> 0;
  }
  return out as [number, number, number];
}

export function stageOf(pet: Pet): number {
  return Math.min(3, Math.max(0, pet.stamps));
}

function gap(playDay: string | null, today: string): number {
  if (!playDay) return 999;
  return dayNumber(today) - dayNumber(playDay);
}

function normalize(raw: Partial<Pet> | null): Pet | null {
  if (!raw || typeof raw.name !== "string") return null;
  const look = LOOKS.some((item) => item.id === raw.look) ? (raw.look as Look) : "none";
  return {
    id: raw.id || "pet",
    name: raw.name.slice(0, 16),
    stamps: Math.min(3, Math.max(0, Number(raw.stamps) || 0)),
    playDay: raw.playDay ?? null,
    streak: Math.max(0, Number(raw.streak) || 0),
    points: Math.max(0, Number(raw.points) || 0),
    look,
    quiet: Boolean(raw.quiet),
    born: raw.born || todayKey(),
  };
}

function load(): Pet | null {
  if (typeof localStorage === "undefined") return null;
  try {
    return normalize(JSON.parse(localStorage.getItem(KEY) || "null"));
  } catch {
    return null;
  }
}

function save(pet: Pet | null) {
  if (pet) localStorage.setItem(KEY, JSON.stringify(pet));
  else localStorage.removeItem(KEY);
}

export const NAMES = ["pip", "mochi", "nori", "bean", "pebble", "dot", "momo", "kiki"];

export const usePet = create<State>((set, get) => ({
  ready: false,
  pet: null,
  hydrate: () => {
    const today = todayKey();
    const pet = load();
    if (pet && gap(pet.playDay, today) > 7 && pet.playDay) pet.quiet = true;
    set({ ready: true, pet });
  },
  hatch: (name) => {
    const clean = name.trim().toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12);
    if (clean.length < 2) return;
    const pet: Pet = {
      id: hash(clean + todayKey()).toString(16),
      name: clean,
      stamps: 0,
      playDay: null,
      streak: 0,
      points: 0,
      look: "none",
      quiet: false,
      born: todayKey(),
    };
    save(pet);
    set({ pet, ready: true });
  },
  play: () => {
    const pet = get().pet;
    if (!pet) return "empty";
    const today = todayKey();
    if (pet.playDay === today) return "already";
    const missed = gap(pet.playDay, today);
    const next: Pet = {
      ...pet,
      playDay: today,
      streak: missed === 1 ? pet.streak + 1 : 1,
      points: pet.points + 25,
      stamps: Math.min(3, pet.stamps + (pet.stamps < 3 ? 1 : 0)),
      quiet: false,
    };
    save(next);
    set({ pet: next });
    return "played";
  },
  wear: (look) => {
    const pet = get().pet;
    if (!pet) return;
    const cost = LOOKS.find((item) => item.id === look)?.cost ?? 0;
    if (pet.points < cost) return;
    const next = { ...pet, look };
    save(next);
    set({ pet: next });
  },
  clear: () => {
    save(null);
    set({ pet: null, ready: true });
  },
}));
