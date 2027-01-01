"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Award, Cigarette, Heart, Home, LifeBuoy, ListTodo, Moon, NotebookPen, Settings, Sun } from "lucide-react";
import { update, useAppData } from "@/lib/storage";
import { useNow } from "@/lib/useNow";
import { getStats } from "@/lib/stats";
import Dashboard from "./Dashboard";
import HealthTimeline from "./HealthTimeline";
import Badges from "./Badges";
import Journal from "./Journal";
import Todo from "./Todo";
import SettingsPanel from "./SettingsPanel";
import SOSModal from "./SOSModal";
import Celebration from "./Celebration";
import InstallBanner from "./InstallBanner";

const TABS = [
  { id: "home", label: "Home", icon: Home },
  { id: "todo", label: "Todo", icon: ListTodo },
  { id: "health", label: "Health", icon: Heart },
  { id: "badges", label: "Badges", icon: Award },
  { id: "journal", label: "Journal", icon: NotebookPen },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

type TabId = (typeof TABS)[number]["id"];

// The tab lives in the URL hash so Android's back button moves between tabs.
function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
const getTab = (): TabId => TABS.find((t) => `#${t.id}` === window.location.hash)?.id ?? "home";

export default function AppShell() {
  const { data, saveFailed } = useAppData();
  const now = useNow();
  const tab = useSyncExternalStore(subscribeHash, getTab, () => "home" as TabId);
  const [sos, setSos] = useState(false);
  const theme = data?.theme;

  useEffect(() => {
    if (!theme) return;
    document.documentElement.classList.toggle("light", theme === "light");
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "light" ? "#f1f7f4" : "#06140f");
  }, [theme]);

  // Braces matter: newer browsers return a Promise from scrollTo, which React would treat as a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab]);

  if (!data || now === null) {
    return (
      <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading">
        <Cigarette className="size-10 animate-pulse text-accent" />
      </div>
    );
  }

  const stats = getStats(data.settings, now);

  return (
    <div className="mx-auto max-w-md pt-[env(safe-area-inset-top)] pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-bold tracking-tight">
          SmokeFree <span className="text-accent">2027</span>
        </h1>
        <button
          className="btn btn-ghost w-11 px-0!"
          onClick={() => update((d) => ({ ...d, theme: d.theme === "dark" ? "light" : "dark" }))}
          aria-label={`Switch to ${data.theme === "dark" ? "light" : "dark"} mode`}
        >
          {data.theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
      </header>

      {saveFailed && (
        <p role="alert" className="card mb-3 border-danger text-sm text-danger">
          This browser is blocking storage, so changes will not be saved. Leave private browsing or free up space.
        </p>
      )}

      <main key={tab} className="rise space-y-4 pb-[calc(10rem+env(safe-area-inset-bottom))]">
        {tab === "home" && (
          <>
            {!data.installDismissed && <InstallBanner />}
            <Dashboard data={data} stats={stats} now={now} />
          </>
        )}
        {tab === "todo" && <Todo data={data} now={now} />}
        {tab === "health" && <HealthTimeline stats={stats} />}
        {tab === "badges" && <Badges stats={stats} />}
        {tab === "journal" && <Journal entries={data.entries} />}
        {tab === "settings" && <SettingsPanel data={data} />}
      </main>

      <button
        onClick={() => setSos(true)}
        className="btn fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 z-30 min-h-14 -translate-x-1/2 rounded-full! bg-rose-600 px-6! whitespace-nowrap text-white shadow-lg shadow-rose-950/40"
      >
        <LifeBuoy className="size-5" /> I have a craving!
      </button>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <ul className="mx-auto flex max-w-md">
          {TABS.map(({ id, label, icon: Icon }) => (
            <li key={id} className="flex-1">
              <a
                href={`#${id}`}
                aria-current={tab === id ? "page" : undefined}
                className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs text-muted transition active:scale-90 aria-[current=page]:font-semibold aria-[current=page]:text-accent"
              >
                <Icon className="size-5" />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {sos && <SOSModal onClose={() => setSos(false)} />}
      {!sos && stats.started && <Celebration celebrated={data.celebrated} elapsed={stats.elapsed} />}
    </div>
  );
}
