export type Theme = "dark" | "light";
export type PriceMode = "stick" | "pack";
export type EntryKind = "checkin" | "craving" | "victory";

export interface Settings {
  /** Local date-time, "YYYY-MM-DDTHH:mm:ss" */
  quitAt: string;
  cigsPerDay: number;
  priceMode: PriceMode;
  pricePerStick: number;
  packPrice: number;
  packSize: number;
}

export type RoutineId =
  | "wake" | "water" | "run" | "breakfast" | "lunch"
  | "coffee" | "snack" | "gym" | "dinner" | "sleep";

export interface Routine {
  enabled: boolean;
  /** "HH:mm", 24-hour */
  start: string;
  end: string;
}

export interface Entry {
  id: string;
  kind: EntryKind;
  /** Epoch milliseconds */
  at: number;
  mood?: string;
  intensity?: number;
  triggers: string[];
  note: string;
}

export interface AppData {
  version: 1;
  settings: Settings;
  entries: Entry[];
  routines: Record<RoutineId, Routine>;
  /** Completed routines per local date, "YYYY-MM-DD" */
  workouts: Record<string, RoutineId[]>;
  /** Glasses of water per local date, "YYYY-MM-DD" */
  water: Record<string, number>;
  waterGoal: number;
  celebrated: string[];
  theme: Theme;
  installDismissed: boolean;
}
