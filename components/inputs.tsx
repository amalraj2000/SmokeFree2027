"use client";

const TRIGGERS = ["Tea / coffee", "Stress", "Friends", "After a meal", "Boredom", "Alcohol", "Work break"];

export function IntensitySlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between">
        <span>Craving intensity</span>
        <strong className="tabular-nums">{value}/10</strong>
      </span>
      <input
        type="range"
        min={1}
        max={10}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full accent-(--accent)"
      />
    </label>
  );
}

export function TriggerPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm">What set it off?</legend>
      <div className="flex flex-wrap gap-2">
        {TRIGGERS.map((t) => (
          <button
            key={t}
            type="button"
            className="chip"
            aria-pressed={value.includes(t)}
            onClick={() => onChange(value.includes(t) ? value.filter((x) => x !== t) : [...value, t])}
          >
            {t}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
