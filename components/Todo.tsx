"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { ROUTINES, dayKey, formatTime, lastDays } from "@/lib/routines";
import { update } from "@/lib/storage";
import type { AppData, RoutineId } from "@/lib/types";
import ProgressRing from "./ProgressRing";
import RoutineSettings from "./RoutineSettings";
import TodoTracking from "./TodoTracking";
import WaterCounter from "./WaterCounter";

const VIEWS = ["List", "Tracking", "Edit"] as const;

export default function Todo({ data, now }: { data: AppData; now: number }) {
  const [view, setView] = useState<(typeof VIEWS)[number]>("List");
  const [yesterday, setYesterday] = useState(false);

  const day = lastDays(now, 2)[yesterday ? 0 : 1].key;
  const active = ROUTINES.filter((r) => data.routines[r.id].enabled).sort((a, b) =>
    data.routines[a.id].start.localeCompare(data.routines[b.id].start)
  );
  const done = data.workouts[day] ?? [];
  const count = active.filter((r) => done.includes(r.id)).length;
  const clock = new Date(now).toTimeString().slice(0, 5);

  const toggle = (id: RoutineId) =>
    update((d) => {
      const current = d.workouts[day] ?? [];
      const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
      return { ...d, workouts: { ...d.workouts, [day]: next } };
    });

  return (
    <>
      <h2 className="text-2xl font-bold">Todo</h2>
      <div className="grid grid-cols-3 gap-2">
        {VIEWS.map((v) => (
          <button key={v} className="chip px-2!" aria-pressed={view === v} onClick={() => setView(v)}>
            {v}
          </button>
        ))}
      </div>

      {view === "Edit" && (
        <>
          <label className="card block text-sm">
            Daily water goal (glasses)
            <select
              className="field mt-1"
              value={data.waterGoal}
              onChange={(e) => update((d) => ({ ...d, waterGoal: Number(e.target.value) }))}
            >
              {Array.from({ length: 13 }, (_, i) => i + 4).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <RoutineSettings routines={data.routines} />
        </>
      )}
      {view === "Tracking" && <TodoTracking data={data} now={now} />}

      {view === "List" && (
        <>
          <section className="card">
            <ProgressRing progress={active.length ? count / active.length : 0} size={140} stroke={11}>
              <span className="text-3xl font-black tabular-nums">
                {count}/{active.length}
              </span>
              <span className="text-xs text-muted">done</span>
            </ProgressRing>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button className="chip" aria-pressed={!yesterday} onClick={() => setYesterday(false)}>
                Today
              </button>
              <button className="chip" aria-pressed={yesterday} onClick={() => setYesterday(true)}>
                Yesterday
              </button>
            </div>
          </section>

          <WaterCounter data={data} now={now} />

          {active.length === 0 && <p className="text-sm text-muted">No tasks switched on. Turn some on under Edit.</p>}
          <ul className="space-y-2">
            {active.map((r) => {
              const { start, end } = data.routines[r.id];
              const checked = done.includes(r.id);
              const current = day === dayKey(now) && !checked && clock >= start && clock < end;
              return (
                <li key={r.id}>
                  <button
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggle(r.id)}
                    className={`card flex w-full items-center gap-3 p-3! text-left transition active:scale-[0.98] ${current ? "border-accent!" : ""}`}
                  >
                    <span className="text-2xl" aria-hidden>
                      {r.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block font-semibold ${checked ? "text-muted line-through" : ""}`}>{r.name}</span>
                      <span className="block text-xs text-muted">
                        {formatTime(start)}
                        {current ? " · now" : ""}
                      </span>
                      {r.id === "coffee" && !checked && (
                        <span className="block text-xs text-muted">Coffee can set off a craving. Keep water handy.</span>
                      )}
                    </span>
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-full border-2 ${checked ? "border-accent bg-accent text-on-accent" : "border-line"}`}
                    >
                      {checked && <Check className="size-5" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
