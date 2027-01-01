"use client";

import { useEffect, useState } from "react";
import { PartyPopper, Phone, X } from "lucide-react";
import { addEntry } from "@/lib/storage";
import Modal from "./Modal";
import { IntensitySlider, TriggerPicker } from "./inputs";

const TOTAL = 180;
const PHASES = [
  { label: "Breathe in", seconds: 4, scale: 1 },
  { label: "Hold", seconds: 7, scale: 1 },
  { label: "Breathe out", seconds: 8, scale: 0.45 },
];
const CYCLE = 19;

const TIPS = [
  "Drink a full glass of cold water, slowly.",
  "Walk for five minutes, even just around the room.",
  "Chew saunf, cardamom or sugar-free gum.",
  "Message a friend who knows you are quitting.",
  "Brush your teeth. A fresh mouth makes smoking less tempting.",
  "Swap the tea-break smoke for a short stretch.",
];

function phaseAt(seconds: number) {
  let t = seconds % CYCLE;
  for (const phase of PHASES) {
    if (t < phase.seconds) return { ...phase, left: Math.ceil(phase.seconds - t) };
    t -= phase.seconds;
  }
  return { ...PHASES[0], left: 4 };
}

export default function SOSModal({ onClose }: { onClose: () => void }) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [intensity, setIntensity] = useState(5);
  const [triggers, setTriggers] = useState<string[]>([]);
  const [crushed, setCrushed] = useState(false);
  const running = startedAt !== null && elapsed < TOTAL;
  const done = elapsed >= TOTAL;

  useEffect(() => {
    if (startedAt === null) return;
    const id = setInterval(() => {
      const s = Math.min(TOTAL, (Date.now() - startedAt) / 1000);
      setElapsed(s);
      if (s >= TOTAL) clearInterval(id);
    }, 200);
    return () => clearInterval(id);
  }, [startedAt]);

  const phase = phaseAt(elapsed);
  const remaining = Math.ceil(TOTAL - elapsed);
  const clock = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;

  function logVictory() {
    addEntry({ kind: "victory", intensity, triggers, note: "" });
    setCrushed(true);
  }

  return (
    <Modal label="Craving help" onClose={onClose}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{crushed ? "Craving crushed!" : "Ride it out"}</h2>
        <button className="btn btn-ghost w-11 px-0!" onClick={onClose} aria-label="Close">
          <X className="size-5" />
        </button>
      </div>

      {crushed ? (
        <div className="py-6 text-center">
          <PartyPopper className="pop mx-auto size-16 text-accent" />
          <p className="mt-4 text-muted">Added to your victory count. Every one you beat makes the next one weaker.</p>
          <button className="btn btn-primary mt-5 w-full" onClick={onClose}>
            Done
          </button>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">Cravings usually pass within a few minutes. Breathe with the circle.</p>

          <div className="relative mx-auto my-4 grid size-56 place-items-center">
            <div className="absolute inset-0 rounded-full border border-line" />
            <div
              className="absolute inset-0 rounded-full bg-accent/25 ring-2 ring-accent"
              style={{
                transform: `scale(${running ? phase.scale : 0.45})`,
                transition: `transform ${running ? phase.seconds : 0.4}s ease-in-out`,
              }}
            />
            <div className="relative text-center">
              <div className="text-xl font-bold" aria-live="polite">
                {done ? "Well done" : running ? phase.label : "4 · 7 · 8"}
              </div>
              {running && <div className="text-4xl font-black tabular-nums">{phase.left}</div>}
            </div>
          </div>

          <p className="text-center text-sm text-muted tabular-nums">{done ? "3 minutes complete" : `${clock} left`}</p>

          <button
            className="btn btn-ghost mt-2 w-full"
            onClick={() => {
              setElapsed(0);
              setStartedAt(running ? null : Date.now());
            }}
          >
            {running ? "Stop" : done ? "Go again" : "Start breathing"}
          </button>

          <ul className="mt-4 space-y-1.5 text-sm text-muted">
            {TIPS.map((tip) => (
              <li key={tip}>• {tip}</li>
            ))}
          </ul>

          <div className="mt-4 space-y-3">
            <IntensitySlider value={intensity} onChange={setIntensity} />
            <TriggerPicker value={triggers} onChange={setTriggers} />
            <button className="btn btn-primary w-full" onClick={logVictory}>
              <PartyPopper className="size-5" /> Craving crushed
            </button>
            <a href="tel:1800112356" className="btn btn-ghost w-full text-sm">
              <Phone className="size-4" /> Tobacco Quitline 1800-11-2356
            </a>
          </div>
        </>
      )}
    </Modal>
  );
}
