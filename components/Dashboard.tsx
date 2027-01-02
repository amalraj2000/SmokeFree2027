import { CigaretteOff, Flame, HeartPulse, IndianRupee, Trophy } from "lucide-react";
import { BADGES } from "@/lib/milestones";
import { formatINR, formatLife, formatNumber, getStats, splitDuration } from "@/lib/stats";
import type { AppData } from "@/lib/types";
import ProgressRing from "./ProgressRing";
import TodoSummary from "./TodoSummary";
import WaterCounter from "./WaterCounter";

export default function Dashboard({
  data,
  stats,
  now,
}: {
  data: AppData;
  stats: ReturnType<typeof getStats>;
  now: number;
}) {
  const t = splitDuration(stats.started ? stats.elapsed : stats.quit - now);
  const next = BADGES.find((b) => stats.elapsed < b.ms);
  const previous = [...BADGES].reverse().find((b) => stats.elapsed >= b.ms)?.ms ?? 0;
  const progress = next ? (stats.elapsed - previous) / (next.ms - previous) : 1;
  const victories = data.entries.filter((e) => e.kind === "victory").length;
  const checkedIn = data.entries.some(
    (e) => e.kind === "checkin" && new Date(e.at).toDateString() === new Date(now).toDateString()
  );

  const cards = [
    { label: "Money saved", value: formatINR(stats.moneySaved), icon: IndianRupee },
    { label: "Cigarettes avoided", value: formatNumber(stats.avoided), icon: CigaretteOff },
    { label: "Life regained", value: formatLife(stats.lifeMinutes), icon: HeartPulse },
    { label: "Cravings crushed", value: formatNumber(victories), icon: Trophy },
  ];

  return (
    <>
      <section className="card text-center">
        <p className="mb-3 text-sm text-muted">{stats.started ? "You have been smoke-free for" : "Your quit day starts in"}</p>
        <ProgressRing progress={stats.started ? progress : 0} size={196}>
          <span className="text-6xl font-black tabular-nums">{t.days}</span>
          <span className="text-sm text-muted">{t.days === 1 ? "day" : "days"}</span>
        </ProgressRing>
        <div className="mt-4 grid grid-cols-3 gap-2" role="timer">
          {[
            ["Hours", t.hours],
            ["Minutes", t.minutes],
            ["Seconds", t.seconds],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-bg py-2">
              <div className="text-2xl font-bold tabular-nums">{String(value).padStart(2, "0")}</div>
              <div className="text-xs text-muted">{label}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-muted">
          <Flame className="size-4 text-accent" />
          {next ? `Next badge: ${next.name} (${next.detail})` : "Every badge unlocked. Incredible."}
        </p>
      </section>

      <TodoSummary data={data} now={now} />
      <WaterCounter data={data} now={now} />

      <section className="grid grid-cols-2 gap-3">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card min-w-0">
            <Icon className="mb-2 size-5 text-accent" />
            <div className="text-xl font-bold break-words tabular-nums">{value}</div>
            <div className="text-xs text-muted">{label}</div>
          </div>
        ))}
      </section>

      <p className="card text-sm text-muted">
        At this rate you keep <strong className="text-ink">{formatINR(stats.perDayCost * 365)}</strong> in your pocket
        every year.
      </p>

      {!checkedIn && (
        <a href="#journal" className="btn btn-ghost w-full">
          Do today&apos;s check-in
        </a>
      )}
    </>
  );
}
