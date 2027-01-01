"use client";

import { CalendarPlus } from "lucide-react";
import { ROUTINES, buildCalendar } from "@/lib/routines";
import { update } from "@/lib/storage";
import type { AppData, Routine, RoutineId } from "@/lib/types";

export default function RoutineSettings({ routines }: { routines: AppData["routines"] }) {
  const change = (id: RoutineId, patch: Partial<Routine>) =>
    update((d) => ({ ...d, routines: { ...d.routines, [id]: { ...d.routines[id], ...patch } } }));

  const active = ROUTINES.filter((r) => routines[r.id].enabled);
  const valid = active.length > 0 && active.every((r) => routines[r.id].start < routines[r.id].end);

  function addToCalendar() {
    const blob = new Blob([buildCalendar(routines, Date.now())], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "smokefree-routine.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return (
    <section className="card space-y-4">
      <h3 className="font-semibold">Tasks and times</h3>
      {ROUTINES.map((r) => {
        const routine = routines[r.id];
        return (
          <div key={r.id} className="space-y-2">
            <label className="flex min-h-11 items-center justify-between gap-3">
              <span>
                {r.emoji} {r.name}
              </span>
              <input
                type="checkbox"
                role="switch"
                className="size-11 accent-(--accent)"
                checked={routine.enabled}
                onChange={(e) => change(r.id, { enabled: e.target.checked })}
              />
            </label>
            {routine.enabled && (
              <div className="grid grid-cols-2 gap-2">
                {(["start", "end"] as const).map((key) => (
                  <label key={key} className="min-w-0 text-sm">
                    {key === "start" ? "From" : "To"}
                    <input
                      type="time"
                      className="field mt-1 appearance-none"
                      value={routine[key]}
                      onChange={(e) => e.target.value && change(r.id, { [key]: e.target.value })}
                    />
                  </label>
                ))}
              </div>
            )}
            {routine.enabled && routine.start >= routine.end && (
              <p className="text-sm text-danger">The end time must be after the start time.</p>
            )}
          </div>
        );
      })}
      <button className="btn btn-ghost w-full" disabled={!valid} onClick={addToCalendar}>
        <CalendarPlus className="size-4" /> Add reminders to calendar
      </button>
      <p className="text-xs text-muted">
        Alerts come from your calendar, 10 minutes before. If you change times, delete the old events first.
      </p>
    </section>
  );
}
