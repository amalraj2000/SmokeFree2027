"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { update } from "@/lib/storage";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    __installPrompt?: InstallPromptEvent;
  }
}

export default function InstallBanner() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;
    // iPadOS identifies itself as a Mac, hence the touch check.
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
    const ready = () => setPrompt(window.__installPrompt ?? null);
    const installed = () => {
      setPrompt(null);
      window.__installPrompt = undefined;
    };
    ready();
    window.addEventListener("installready", ready);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("installready", ready);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  if (!prompt && !ios) return null;

  async function install() {
    if (!prompt) return;
    await prompt.prompt();
    await prompt.userChoice;
    // The event can only be used once.
    window.__installPrompt = undefined;
    setPrompt(null);
  }

  return (
    <aside className="card flex items-center gap-3 border-accent/50">
      {ios ? <Share className="size-5 shrink-0 text-accent" /> : <Download className="size-5 shrink-0 text-accent" />}
      <p className="min-w-0 flex-1 text-sm">
        <strong>Install SmokeFree.</strong>{" "}
        {ios ? "In Safari, tap Share, then “Add to Home Screen”." : "Opens full screen and works offline."}
      </p>
      {prompt && (
        <button className="btn btn-primary" onClick={install}>
          Install
        </button>
      )}
      <button
        className="grid size-11 shrink-0 place-items-center text-muted"
        aria-label="Dismiss install banner"
        onClick={() => update((d) => ({ ...d, installDismissed: true }))}
      >
        <X className="size-4" />
      </button>
    </aside>
  );
}
