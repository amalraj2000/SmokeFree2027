import { Check } from "lucide-react";
import { HEALTH } from "@/lib/milestones";
import { getStats } from "@/lib/stats";

export default function HealthTimeline({ stats }: { stats: ReturnType<typeof getStats> }) {
  return (
    <>
      <h2 className="text-2xl font-bold">Health recovery</h2>
      <ol className="space-y-3">
        {HEALTH.map((m) => {
          const percent = Math.min(100, (stats.elapsed / m.ms) * 100);
          const done = percent >= 100;
          return (
            <li key={m.title} className="card">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">{m.title}</h3>
                {done ? (
                  <Check className="size-5 text-accent" aria-label="Reached" />
                ) : (
                  <span className="text-sm text-muted tabular-nums">{Math.floor(percent)}%</span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted">{m.text}</p>
              <div
                className="mt-3 h-2.5 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-label={m.title}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.floor(percent)}
              >
                <div className="h-full rounded-full bg-accent transition-[width] duration-1000" style={{ width: `${percent}%` }} />
              </div>
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-muted">
        Timings are general population estimates, not a medical assessment. Talk to a doctor about your own health,
        especially about chest pain or breathlessness.
      </p>
    </>
  );
}
