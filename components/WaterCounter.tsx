import { Minus, Plus } from "lucide-react";
import { dayKey, lastDays } from "@/lib/routines";
import { update } from "@/lib/storage";
import type { AppData } from "@/lib/types";

export default function WaterCounter({ data, now }: { data: AppData; now: number }) {
  const today = dayKey(now);
  const glasses = data.water[today] ?? 0;
  const goal = data.waterGoal;

  const add = (step: number) =>
    update((d) => ({
      ...d,
      water: { ...d.water, [today]: Math.min(30, Math.max(0, (d.water[today] ?? 0) + step)) },
    }));

  return (
    <section className="card">
      <div className="flex items-center gap-3">
        <span className="text-2xl" aria-hidden>
          💧
        </span>
        <div className="min-w-0 flex-1" aria-live="polite">
          <h3 className="font-semibold">Water</h3>
          <p className="text-sm text-muted">
            {glasses} of {goal} glasses{glasses >= goal ? " · goal reached" : ""}
          </p>
        </div>
        <button className="btn btn-ghost w-11 px-0!" onClick={() => add(-1)} disabled={glasses === 0} aria-label="Remove a glass">
          <Minus className="size-5" />
        </button>
        <button className="btn btn-primary w-14 px-0!" onClick={() => add(1)} aria-label="Add a glass">
          <Plus className="size-6" />
        </button>
      </div>

      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${Math.min(100, (glasses / goal) * 100)}%` }} />
      </div>

      <ul className="mt-3 grid grid-cols-7 text-center" aria-label="Glasses in the last 7 days">
        {lastDays(now, 7).map(({ key, date }) => (
          <li key={key}>
            <div className={`text-sm tabular-nums ${(data.water[key] ?? 0) >= goal ? "font-bold text-accent" : ""}`}>
              {data.water[key] ?? 0}
            </div>
            <div className="text-xs text-muted">{date.toLocaleDateString("en-IN", { weekday: "narrow" })}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
