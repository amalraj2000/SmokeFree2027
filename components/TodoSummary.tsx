import { ChevronRight } from "lucide-react";
import { ROUTINES, dayKey, formatTime } from "@/lib/routines";
import type { AppData } from "@/lib/types";

export default function TodoSummary({ data, now }: { data: AppData; now: number }) {
  const active = ROUTINES.filter((r) => data.routines[r.id].enabled);
  if (active.length === 0) return null;
  const done = data.workouts[dayKey(now)] ?? [];
  const clock = new Date(now).toTimeString().slice(0, 5);
  const count = active.filter((r) => done.includes(r.id)).length;
  const next = active.find((r) => !done.includes(r.id) && data.routines[r.id].end > clock);

  return (
    <a href="#todo" className="card flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          Today&apos;s tasks: {count} of {active.length}
        </p>
        <p className="text-sm text-muted">
          {next
            ? `Next: ${next.emoji} ${next.name}, ${formatTime(data.routines[next.id].start)}`
            : count === active.length
              ? "All done. Great day."
              : "Open the list to tick off what you did."}
        </p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </a>
  );
}
