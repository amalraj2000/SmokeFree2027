"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_ROUTINES, ROUTINES, isRoutineId } from "./routines";
import type { AppData, Entry, Routine, RoutineId } from "./types";

export const STORAGE_KEY = "smokefree-2027:v1";

export const DEFAULT_DATA: AppData = {
  version: 1,
  settings: {
    quitAt: "2027-01-01T00:00:00",
    cigsPerDay: 10,
    priceMode: "stick",
    pricePerStick: 18,
    packPrice: 360,
    packSize: 20,
  },
  entries: [],
  routines: DEFAULT_ROUTINES,
  workouts: {},
  water: {},
  waterGoal: 8,
  celebrated: [],
  theme: "dark",
  installDismissed: false,
};

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const positive = (v: unknown, fallback: number) =>
  typeof v === "number" && Number.isFinite(v) && v > 0 ? v : fallback;

function toEntry(v: unknown): Entry | null {
  if (!isObject(v) || typeof v.id !== "string" || typeof v.at !== "number") return null;
  if (v.kind !== "checkin" && v.kind !== "craving" && v.kind !== "victory") return null;
  if (!Number.isFinite(new Date(v.at).getTime())) return null;
  return {
    id: v.id,
    kind: v.kind,
    at: v.at,
    mood: typeof v.mood === "string" ? v.mood : undefined,
    intensity: typeof v.intensity === "number" ? v.intensity : undefined,
    triggers: Array.isArray(v.triggers) ? v.triggers.filter((t): t is string => typeof t === "string") : [],
    note: typeof v.note === "string" ? v.note : "",
  };
}

const isTime = (v: unknown): v is string => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

// Older saves and backups have no routines, so they fall back to the defaults.
function toRoutine(v: unknown, d: Routine): Routine {
  if (!isObject(v)) return d;
  return {
    enabled: typeof v.enabled === "boolean" ? v.enabled : d.enabled,
    start: isTime(v.start) ? v.start : d.start,
    end: isTime(v.end) ? v.end : d.end,
  };
}

function toWorkouts(v: unknown): AppData["workouts"] {
  if (!isObject(v)) return {};
  return Object.fromEntries(
    Object.entries(v).map(([day, ids]) => [
      day,
      Array.isArray(ids) ? [...new Set(ids.filter(isRoutineId))] : [],
    ])
  );
}

function toWater(v: unknown): AppData["water"] {
  if (!isObject(v)) return {};
  return Object.fromEntries(
    Object.entries(v).filter((e): e is [string, number] => Number.isInteger(e[1]) && (e[1] as number) >= 0)
  );
}

/** Validates anything read from disk or from an imported backup. */
export function parseData(raw: unknown): AppData | null {
  if (!isObject(raw) || raw.version !== 1 || !isObject(raw.settings)) return null;
  const s = raw.settings;
  const d = DEFAULT_DATA.settings;
  return {
    version: 1,
    settings: {
      quitAt: typeof s.quitAt === "string" && !Number.isNaN(Date.parse(s.quitAt)) ? s.quitAt : d.quitAt,
      cigsPerDay: positive(s.cigsPerDay, d.cigsPerDay),
      priceMode: s.priceMode === "pack" ? "pack" : "stick",
      pricePerStick: positive(s.pricePerStick, d.pricePerStick),
      packPrice: positive(s.packPrice, d.packPrice),
      packSize: positive(s.packSize, d.packSize),
    },
    entries: Array.isArray(raw.entries)
      ? raw.entries.map(toEntry).filter((e): e is Entry => e !== null).sort((a, b) => b.at - a.at)
      : [],
    routines: Object.fromEntries(
      ROUTINES.map(({ id }) => [
        id,
        toRoutine(isObject(raw.routines) ? raw.routines[id] : null, DEFAULT_ROUTINES[id]),
      ])
    ) as AppData["routines"],
    workouts: toWorkouts(raw.workouts),
    water: toWater(raw.water),
    waterGoal: Math.round(positive(raw.waterGoal, DEFAULT_DATA.waterGoal)),
    celebrated: Array.isArray(raw.celebrated) ? raw.celebrated.filter((c): c is string => typeof c === "string") : [],
    theme: raw.theme === "light" ? "light" : "dark",
    installDismissed: raw.installDismissed === true,
  };
}

let cache: AppData | null = null;
let saveFailed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): AppData {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    saveFailed = true;
  }
  if (!raw) return DEFAULT_DATA;
  try {
    const parsed = parseData(JSON.parse(raw));
    if (parsed) return parsed;
  } catch {
    // fall through to the safety copy below
  }
  // Keep unreadable data around instead of silently overwriting it.
  try {
    localStorage.setItem(`${STORAGE_KEY}:corrupt`, raw);
  } catch {}
  return DEFAULT_DATA;
}

const getSnapshot = () => (cache ??= read());
const getServerSnapshot = () => null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      cache = read();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function update(change: (data: AppData) => AppData) {
  cache = change(getSnapshot());
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
  emit();
}

export function addEntry(entry: Omit<Entry, "id" | "at">) {
  const at = Date.now();
  const id = `${at.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  update((d) => ({ ...d, entries: [{ ...entry, id, at }, ...d.entries] }));
}

/** `data` is null on the server and during hydration, so nothing time-dependent renders early. */
export function useAppData() {
  const data = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const failed = useSyncExternalStore(subscribe, () => saveFailed, () => false);
  return { data, saveFailed: failed };
}
