import type { Routine, RoutineId } from "./types";

// In the order they happen through the day.
const LIST: [RoutineId, string, string, string, string][] = [
  ["wake", "Wake up", "⏰", "06:00", "06:10"],
  ["water", "Drink morning water", "💧", "06:10", "06:20"],
  ["run", "Morning run", "🏃", "06:30", "07:30"],
  ["breakfast", "Breakfast", "🍳", "08:00", "08:30"],
  ["lunch", "Lunch", "🍛", "13:00", "13:30"],
  ["coffee", "Coffee", "☕", "16:00", "16:15"],
  ["snack", "Evening pre-gym snack", "🍌", "19:00", "19:30"],
  ["gym", "Gym", "🏋️", "20:00", "21:00"],
  ["dinner", "Dinner", "🍽️", "21:15", "21:45"],
  ["sleep", "Sleep", "😴", "22:30", "22:45"],
];

export const ROUTINES = LIST.map(([id, name, emoji]) => ({ id, name, emoji }));

export const DEFAULT_ROUTINES = Object.fromEntries(
  LIST.map(([id, , , start, end]) => [id, { enabled: true, start, end }])
) as Record<RoutineId, Routine>;

export const isRoutineId = (v: unknown): v is RoutineId => LIST.some(([id]) => id === v);

/** The last `count` days, oldest first, ending today. */
export function lastDays(now: number, count: number) {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - (count - 1 - i));
    return { key: dayKey(d.getTime()), date: d };
  });
}

/** Local calendar date, "YYYY-MM-DD". */
export function dayKey(time: number) {
  const d = new Date(time);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** Daily repeating calendar events with an alert 10 minutes before. */
export function buildCalendar(routines: Record<RoutineId, Routine>, now: number) {
  const date = dayKey(now).replaceAll("-", "");
  const stamp = new Date(now).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const events = ROUTINES.filter((r) => routines[r.id].enabled).flatMap((r) => {
    const { start, end } = routines[r.id];
    return [
      "BEGIN:VEVENT",
      `UID:${r.id}@smokefree-2027`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${date}T${start.replace(":", "")}00`,
      `DTEND:${date}T${end.replace(":", "")}00`,
      "RRULE:FREQ=DAILY",
      `SUMMARY:${r.name}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${r.name} in 10 minutes`,
      "TRIGGER:-PT10M",
      "END:VALARM",
      "END:VEVENT",
    ];
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SmokeFree 2027//EN", ...events, "END:VCALENDAR", ""].join("\r\n");
}
