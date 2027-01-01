import { Lock } from "lucide-react";
import { BADGES } from "@/lib/milestones";
import { DAY, getStats } from "@/lib/stats";
import ProgressRing from "./ProgressRing";

export default function Badges({ stats }: { stats: ReturnType<typeof getStats> }) {
  const unlocked = BADGES.filter((b) => stats.elapsed >= b.ms).length;
  return (
    <>
      <div className="flex items-baseline justify-between">
        <h2 className="text-2xl font-bold">Badges</h2>
        <span className="text-sm text-muted">
          {unlocked} of {BADGES.length} unlocked
        </span>
      </div>
      <ul className="grid grid-cols-2 gap-3">
        {BADGES.map((b) => {
          const done = stats.elapsed >= b.ms;
          const daysLeft = Math.ceil((b.ms - stats.elapsed) / DAY);
          return (
            <li key={b.id} className={`card text-center ${done ? "border-accent" : ""}`}>
              <ProgressRing progress={stats.elapsed / b.ms} size={96} stroke={7}>
                <span className={`text-3xl ${done ? "" : "opacity-40 grayscale"}`} aria-hidden>
                  {b.emoji}
                </span>
              </ProgressRing>
              <h3 className="mt-2 font-semibold">{b.name}</h3>
              <p className="flex items-center justify-center gap-1 text-xs text-muted">
                {!done && <Lock className="size-3" />}
                {done ? `${b.detail} reached` : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} to go`}
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
