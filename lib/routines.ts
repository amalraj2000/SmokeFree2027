import type { Routine, RoutineId } from "./types";

export const ROUTINES: { id: RoutineId; name: string; emoji: string }[] = [
  { id: "run", name: "Morning run", emoji: "🏃" },
  { id: "gym", name: "Gym", emoji: "🏋️" },
];

export const DEFAULT_ROUTINES: Record<RoutineId, Routine> = {
  run: { enabled: true, start: "06:30", end: "07:30" },
  gym: { enabled: true, start: "20:00", end: "21:00" },
};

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
