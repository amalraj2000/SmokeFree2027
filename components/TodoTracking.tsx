"use client";

import { useState } from "react";
import { ROUTINES, lastDays } from "@/lib/routines";
import type { AppData } from "@/lib/types";

const shortDate = (d: Date) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

export default function TodoTracking({ data, now }: { data: AppData; now: number }) {
  const active = ROUTINES.filter((r) => data.routines[r.id].enabled);
  const total = active.length;
  const [picked, setPicked] = useState<string | null>(null);
  if (total === 0) return <p className="text-sm text-muted">Turn on some tasks under Edit to see tracking.</p>;

  const doneOn = (key: string) => active.filter((r) => data.workouts[key]?.includes(r.id)).length;
  // Days before the first tick were not being tracked, so they don't count against you.
  const first = Object.keys(data.workouts)
    .filter((k) => data.workouts[k].length > 0)
    .sort()[0];
  const tracked = (key: string) => first !== undefined && key >= first;

  const month = lastDays(now, 30).map((d) => ({ ...d, done: doneOn(d.key) }));
  const week = month.slice(-7);
  const counted = week.filter((d) => tracked(d.key));
  const average = counted.length
    ? Math.round((counted.reduce((sum, d) => sum + d.done, 0) / (counted.length * total)) * 100)
    : 0;

  // Full days in a row. An unfinished today does not break the streak.
  const year = lastDays(now, 366).reverse();
  let streak = 0;
  for (const [i, d] of year.entries()) {
    if (doneOn(d.key) === total) streak++;
    else if (i > 0) break;
  }

  const selected = month.find((d) => d.key === picked) ?? month[month.length - 1];

  return (
    <>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ["Today", `${Math.round((month[29].done / total) * 100)}%`],
          ["7-day average", `${average}%`],
          ["Full-day streak", `${streak}`],
        ].map(([label, value]) => (
          <div key={label} className="card p-3!">
            <div className="text-2xl font-bold">{value}</div>
            <div className="text-xs text-muted">{label}</div>
          </div>
        ))}
      </div>

      <p className="text-sm" aria-live="polite">
        <strong>{shortDate(selected.date)}:</strong>{" "}
        {tracked(selected.key) ? `${selected.done} of ${total} done` : "not tracked"}
      </p>

      <section className="card">
        <h3 className="mb-3 font-semibold">Tasks done, last 7 days</h3>
        <div className="flex h-36 items-end gap-2 border-b border-line">
          {week.map((d) => (
            <button
              key={d.key}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
              aria-label={`${shortDate(d.date)}: ${d.done} of ${total} done`}
              title={`${shortDate(d.date)}: ${d.done} of ${total}`}
              onClick={() => setPicked(d.key)}
              onMouseEnter={() => setPicked(d.key)}
            >
              <span className="text-xs text-muted">{tracked(d.key) ? d.done : ""}</span>
              <span className="w-full max-w-6 rounded-t bg-accent" style={{ height: `${(d.done / total) * 80}%` }} />
            </button>
          ))}
        </div>
        <div className="mt-1 flex gap-2 text-center text-xs text-muted">
          {week.map((d) => (
            <span key={d.key} className="flex-1">
              {d.date.toLocaleDateString("en-IN", { weekday: "narrow" })}
            </span>
          ))}
        </div>
      </section>

      <section className="card">
        <h3 className="mb-3 font-semibold">Last 30 days</h3>
        <div className="grid grid-cols-6 gap-1">
          {month.map((d) => (
            <button
              key={d.key}
              className={`relative min-h-11 overflow-hidden rounded-lg border ${selected.key === d.key ? "border-ink" : "border-line"}`}
              aria-label={`${shortDate(d.date)}: ${d.done} of ${total} done`}
              onClick={() => setPicked(d.key)}
              onMouseEnter={() => setPicked(d.key)}
            >
              <span className="absolute inset-0 bg-accent" style={{ opacity: (d.done / total) * 0.75 }} />
              <span className="relative text-xs">{d.date.getDate()}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Stronger green means more tasks done.</p>
      </section>

      <section className="card">
        <h3 className="mb-3 font-semibold">Each task, last 7 days</h3>
        <ul className="space-y-3">
          {active.map((r) => {
            const hits = week.filter((d) => data.workouts[d.key]?.includes(r.id)).length;
            return (
              <li key={r.id} className="text-sm">
                <div className="flex justify-between gap-2">
                  <span className="min-w-0">
                    {r.emoji} {r.name}
                  </span>
                  <span className="shrink-0 text-muted tabular-nums">{hits}/7</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-line">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${(hits / 7) * 100}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
