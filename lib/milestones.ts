import { DAY, HOUR, MINUTE } from "./stats";

export const BADGES = [
  { id: "d1", name: "First Day", detail: "1 day", ms: DAY, emoji: "🌱" },
  { id: "d3", name: "Nicotine Free", detail: "3 days", ms: 3 * DAY, emoji: "💨" },
  { id: "w1", name: "One Week", detail: "1 week", ms: 7 * DAY, emoji: "⭐" },
  { id: "w2", name: "Fortnight", detail: "2 weeks", ms: 14 * DAY, emoji: "🛡️" },
  { id: "m1", name: "One Month", detail: "1 month", ms: 30 * DAY, emoji: "🔥" },
  { id: "d100", name: "Century", detail: "100 days", ms: 100 * DAY, emoji: "💯" },
  { id: "m6", name: "Half Year", detail: "6 months", ms: 182 * DAY, emoji: "🏔️" },
  { id: "y1", name: "One Year", detail: "1 year", ms: 365 * DAY, emoji: "🏆" },
] as const;

export type Badge = (typeof BADGES)[number];

export const HEALTH = [
  { title: "20 minutes", text: "Heart rate and blood pressure begin to drop.", ms: 20 * MINUTE },
  { title: "12 hours", text: "Carbon monoxide in your blood falls back to normal.", ms: 12 * HOUR },
  { title: "24–48 hours", text: "Nicotine clears. Taste and smell start to improve.", ms: 48 * HOUR },
  { title: "2 weeks – 3 months", text: "Circulation and lung function improve.", ms: 90 * DAY },
  { title: "1 year", text: "Your added risk of heart disease has dropped significantly.", ms: 365 * DAY },
] as const;
