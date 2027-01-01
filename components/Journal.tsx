"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { addEntry, update } from "@/lib/storage";
import type { Entry, EntryKind } from "@/lib/types";
import { IntensitySlider, TriggerPicker } from "./inputs";

const MOODS = [
  { emoji: "😄", label: "Great" },
  { emoji: "🙂", label: "Good" },
  { emoji: "😐", label: "Okay" },
  { emoji: "😟", label: "Anxious" },
  { emoji: "😠", label: "Irritable" },
];

const KINDS: { id: EntryKind; label: string; title: string }[] = [
  { id: "checkin", label: "Check-in", title: "Daily check-in" },
  { id: "craving", label: "Craving", title: "Craving" },
  { id: "victory", label: "I beat it", title: "Craving crushed" },
];

export default function Journal({ entries }: { entries: Entry[] }) {
  const [kind, setKind] = useState<EntryKind>("checkin");
  const [mood, setMood] = useState("🙂");
  const [intensity, setIntensity] = useState(3);
  const [triggers, setTriggers] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [limit, setLimit] = useState(30);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    addEntry({ kind, mood, intensity, triggers, note: note.trim() });
    setTriggers([]);
    setNote("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <>
      <h2 className="text-2xl font-bold">Journal</h2>
      <form onSubmit={submit} className="card space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {KINDS.map((k) => (
            <button key={k.id} type="button" className="chip px-2!" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
              {k.label}
            </button>
          ))}
        </div>

        <fieldset>
          <legend className="mb-2 text-sm">How are you feeling?</legend>
          <div className="grid grid-cols-5 gap-1.5">
            {MOODS.map((m) => (
              <button
                key={m.label}
                type="button"
                aria-label={m.label}
                aria-pressed={mood === m.emoji}
                onClick={() => setMood(m.emoji)}
                className="min-h-12 rounded-2xl border border-line text-2xl transition active:scale-90 aria-pressed:scale-105 aria-pressed:border-accent aria-pressed:bg-accent/20"
              >
                {m.emoji}
              </button>
            ))}
          </div>
        </fieldset>

        <IntensitySlider value={intensity} onChange={setIntensity} />
        <TriggerPicker value={triggers} onChange={setTriggers} />

        <label className="block text-sm">
          Notes (optional)
          <textarea className="field mt-1 py-2" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>

        <button className="btn btn-primary w-full">{saved ? "Saved ✓" : "Save entry"}</button>
      </form>

      <h3 className="pt-2 font-semibold">History</h3>
      {entries.length === 0 && <p className="text-sm text-muted">Nothing yet. Your first entry will show up here.</p>}
      <ul className="space-y-3">
        {entries.slice(0, limit).map((entry) => (
          <li key={entry.id} className="card flex gap-3">
            <span className="text-2xl" aria-hidden>
              {entry.kind === "victory" ? "🏆" : entry.mood ?? "🚬"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{KINDS.find((k) => k.id === entry.kind)?.title}</p>
              <p className="text-xs text-muted">
                {new Date(entry.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                {entry.intensity ? ` · intensity ${entry.intensity}/10` : ""}
              </p>
              {entry.triggers.length > 0 && <p className="mt-1 text-sm text-muted">{entry.triggers.join(", ")}</p>}
              {entry.note && <p className="mt-1 text-sm break-words whitespace-pre-wrap">{entry.note}</p>}
              {pendingDelete === entry.id && (
                <div className="mt-2 flex gap-2">
                  <button
                    className="btn btn-ghost text-danger!"
                    onClick={() => update((d) => ({ ...d, entries: d.entries.filter((x) => x.id !== entry.id) }))}
                  >
                    Delete
                  </button>
                  <button className="btn btn-ghost" onClick={() => setPendingDelete(null)}>
                    Keep
                  </button>
                </div>
              )}
            </div>
            <button
              className="grid size-11 shrink-0 place-items-center text-muted"
              aria-label="Delete entry"
              onClick={() => setPendingDelete(entry.id)}
            >
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      {entries.length > limit && (
        <button className="btn btn-ghost w-full" onClick={() => setLimit(limit + 30)}>
          Show more
        </button>
      )}
    </>
  );
}
