import type { Settings } from "./types";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
export const MINUTES_PER_CIG = 11;

export function getStats(settings: Settings, now: number) {
  const quit = new Date(settings.quitAt).getTime();
  const elapsed = Math.max(0, now - quit);
  const avoided = Math.floor((elapsed / DAY) * settings.cigsPerDay);
  const perStick =
    settings.priceMode === "pack" ? settings.packPrice / settings.packSize : settings.pricePerStick;
  return {
    quit,
    started: now >= quit,
    elapsed,
    avoided,
    moneySaved: avoided * perStick,
    perDayCost: settings.cigsPerDay * perStick,
    lifeMinutes: avoided * MINUTES_PER_CIG,
  };
}

export function splitDuration(ms: number) {
  const total = Math.floor(ms / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  };
}

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export const formatNumber = (n: number) => new Intl.NumberFormat("en-IN").format(n);

export function formatLife(minutes: number) {
  const d = Math.floor(minutes / 1440);
  const h = Math.floor(minutes / 60) % 24;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${minutes % 60}m`;
  return `${minutes}m`;
}
