"use client";

import { useRef, useState } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { parseData, update } from "@/lib/storage";
import type { AppData, PriceMode } from "@/lib/types";
import Modal from "./Modal";
import RoutineSettings from "./RoutineSettings";

/** Local time in the format <input type="datetime-local"> expects. */
function toLocalInput(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 19);
}

export default function SettingsPanel({ data }: { data: AppData }) {
  const s = data.settings;
  const [form, setForm] = useState({
    quitAt: s.quitAt,
    cigsPerDay: String(s.cigsPerDay),
    priceMode: s.priceMode,
    pricePerStick: String(s.pricePerStick),
    packPrice: String(s.packPrice),
    packSize: String(s.packSize),
  });
  const [message, setMessage] = useState("");
  const [resetStep, setResetStep] = useState(0);
  const [incoming, setIncoming] = useState<AppData | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const fill = (next: AppData["settings"]) =>
    setForm({
      quitAt: next.quitAt,
      cigsPerDay: String(next.cigsPerDay),
      priceMode: next.priceMode,
      pricePerStick: String(next.pricePerStick),
      packPrice: String(next.packPrice),
      packSize: String(next.packSize),
    });

  function save(e: React.FormEvent) {
    e.preventDefault();
    const settings = {
      quitAt: form.quitAt,
      cigsPerDay: Number(form.cigsPerDay),
      priceMode: form.priceMode,
      pricePerStick: Number(form.pricePerStick),
      packPrice: Number(form.packPrice),
      packSize: Number(form.packSize),
    };
    update((d) => ({
      ...d,
      settings,
      celebrated: settings.quitAt === d.settings.quitAt ? d.celebrated : [],
    }));
    setMessage("Settings saved.");
  }

  async function exportBackup() {
    const name = `smokefree-backup-${toLocalInput(new Date()).slice(0, 10)}.json`;
    const file = new File([JSON.stringify(data, null, 2)], name, { type: "application/json" });
    // The share sheet is the reliable way to save a file from an installed iPhone app.
    if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMessage("Backup downloaded.");
  }

  async function readBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const parsed = parseData(JSON.parse(await file.text()));
      if (!parsed) throw new Error("not a backup");
      setIncoming(parsed);
      setMessage("");
    } catch {
      setMessage("That file is not a SmokeFree backup. Nothing was changed.");
    }
  }

  function restore() {
    if (!incoming) return;
    update(() => incoming);
    fill(incoming.settings);
    setIncoming(null);
    setMessage("Backup restored.");
  }

  function reset() {
    const quitAt = toLocalInput(new Date());
    update((d) => ({ ...d, settings: { ...d.settings, quitAt }, celebrated: [] }));
    setForm((f) => ({ ...f, quitAt }));
    setResetStep(0);
    setMessage("Streak reset. Starting again still counts. You've got this.");
  }

  const number = (key: "cigsPerDay" | "pricePerStick" | "packPrice" | "packSize", label: string, step = "any") => (
    <label className="block text-sm">
      {label}
      <input
        className="field mt-1"
        type="number"
        inputMode="decimal"
        min={step === "1" ? 1 : 0.01}
        step={step}
        required
        value={form[key]}
        onChange={set(key)}
      />
    </label>
  );

  return (
    <>
      <h2 className="text-2xl font-bold">Settings</h2>

      <form onSubmit={save} className="card space-y-3">
        <label className="block text-sm">
          Quit date and time
          <input
            className="field mt-1 appearance-none"
            type="datetime-local"
            step={1}
            min="2000-01-01T00:00"
            required
            value={form.quitAt}
            onChange={set("quitAt")}
          />
        </label>
        {number("cigsPerDay", "Cigarettes per day")}
        <div className="grid grid-cols-2 gap-2">
          {(["stick", "pack"] as PriceMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              className="chip"
              aria-pressed={form.priceMode === mode}
              onClick={() => setForm({ ...form, priceMode: mode })}
            >
              Price per {mode === "stick" ? "cigarette" : "pack"}
            </button>
          ))}
        </div>
        {form.priceMode === "stick" ? (
          number("pricePerStick", "Price per cigarette (₹)")
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {number("packPrice", "Pack price (₹)")}
            {number("packSize", "Per pack", "1")}
          </div>
        )}
        <button className="btn btn-primary w-full">Save changes</button>
      </form>

      <RoutineSettings routines={data.routines} />

      <section className="card space-y-3">
        <h3 className="font-semibold">Backup</h3>
        <p className="text-sm text-muted">
          Your data lives only on this device. Export a backup now and then, and keep it somewhere safe.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn btn-ghost" onClick={exportBackup}>
            <Download className="size-4" /> Export
          </button>
          <button className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
            <Upload className="size-4" /> Import
          </button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={readBackup} />
      </section>

      <button className="btn btn-ghost w-full text-danger!" onClick={() => setResetStep(1)}>
        <RotateCcw className="size-4" /> Reset streak
      </button>

      {message && (
        <p role="status" className="card border-accent text-sm">
          {message}
        </p>
      )}

      {incoming && (
        <Modal label="Restore backup" onClose={() => setIncoming(null)}>
          <h3 className="text-lg font-bold">Replace everything on this device?</h3>
          <p className="mt-2 text-sm text-muted">
            The backup has quit date {new Date(incoming.settings.quitAt).toLocaleDateString("en-IN")} and{" "}
            {incoming.entries.length} journal entries. Your current data will be overwritten.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button className="btn btn-ghost" onClick={() => setIncoming(null)} autoFocus>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={restore}>
              Restore
            </button>
          </div>
        </Modal>
      )}

      {resetStep > 0 && (
        <Modal label="Reset streak" onClose={() => setResetStep(0)}>
          <h3 className="text-lg font-bold">{resetStep === 1 ? "Reset your streak?" : "Are you really sure?"}</h3>
          <p className="mt-2 text-sm text-muted">
            {resetStep === 1
              ? "Had one cigarette? A slip does not erase your effort. If you are still quitting, you can keep your streak and log it in the journal."
              : "Your quit time becomes right now and badges lock again. Journal entries are kept. This cannot be undone without a backup."}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button className="btn btn-primary" onClick={() => setResetStep(0)} autoFocus>
              Cancel
            </button>
            {resetStep === 1 ? (
              <button key="first" className="btn btn-ghost text-danger!" onClick={() => setResetStep(2)}>
                Continue
              </button>
            ) : (
              <button key="second" className="btn btn-ghost text-danger!" onClick={reset}>
                Yes, reset
              </button>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
