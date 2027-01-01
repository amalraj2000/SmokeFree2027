import { Check } from "lucide-react";
import { ROUTINES, dayKey, formatTime } from "@/lib/routines";
import { update } from "@/lib/storage";
import type { AppData, RoutineId } from "@/lib/types";

export default function TodayRoutine({ data, now }: { data: AppData; now: number }) {
  const active = ROUTINES.filter((r) => data.routines[r.id].enabled);
  if (active.length === 0) return null;

  const today = dayKey(now);
  const clock = new Date(now).toTimeString().slice(0, 5);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    return dayKey(d.getTime());
  });

  const toggle = (id: RoutineId) =>
    update((d) => {
      const done = d.workouts[today] ?? [];
      const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
      return { ...d, workouts: { ...d.workouts, [today]: next } };
    });

  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Today&apos;s routine</h2>
      {active.map((r) => {
        const { start, end } = data.routines[r.id];
        const done = data.workouts[today]?.includes(r.id) ?? false;
        const count = week.filter((day) => data.workouts[day]?.includes(r.id)).length;
        const status = done ? "Done today" : clock < start ? "Coming up" : clock < end ? "Now" : "Not marked";
        return (
          <div key={r.id} className="flex items-center gap-3">
            <span className="text-2xl" aria-hidden>
              {r.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{r.name}</p>
              <p className="text-xs text-muted">
                {formatTime(start)} – {formatTime(end)}
              </p>
              <p className="text-xs text-muted">
                {status} · {count} of last 7 days
              </p>
            </div>
            <button className="chip shrink-0" aria-pressed={done} aria-label={`Mark ${r.name} done`} onClick={() => toggle(r.id)}>
              {done ? <Check className="size-5" /> : "Done"}
            </button>
          </div>
        );
      })}
    </section>
  );
}
