"use client";

import { BADGES } from "@/lib/milestones";
import { update } from "@/lib/storage";
import Modal from "./Modal";

const COLORS = ["#34d399", "#fbbf24", "#f472b6", "#60a5fa", "#a78bfa"];

export default function Celebration({ celebrated, elapsed }: { celebrated: string[]; elapsed: number }) {
  const fresh = BADGES.filter((b) => elapsed >= b.ms && !celebrated.includes(b.id));
  const badge = fresh.at(-1);
  if (!badge) return null;

  // If several unlocked while the app was closed, celebrate the biggest once.
  const dismiss = () => update((d) => ({ ...d, celebrated: [...d.celebrated, ...fresh.map((b) => b.id)] }));

  return (
    <Modal key={badge.id} label="Milestone unlocked" onClose={dismiss}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {Array.from({ length: 36 }, (_, i) => (
          <span
            key={i}
            className="confetti"
            style={{
              left: `${(i * 37) % 100}%`,
              background: COLORS[i % COLORS.length],
              animationDelay: `${(i % 9) * 0.12}s`,
            }}
          />
        ))}
      </div>
      <div className="text-center">
        <div className="pop text-7xl" aria-hidden>
          {badge.emoji}
        </div>
        <h2 className="mt-3 text-2xl font-black">{badge.name} unlocked!</h2>
        <p className="mt-1 text-muted">{badge.detail} without smoking. You did that.</p>
        <button className="btn btn-primary mt-5 w-full" onClick={dismiss} autoFocus>
          Keep going
        </button>
      </div>
    </Modal>
  );
}
