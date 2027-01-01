"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    // Only in production: caching would fight hot reload during development.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(console.error);
    // Ask the browser not to evict localStorage under storage pressure.
    navigator.storage?.persist?.().catch(() => {});
  }, []);
  return null;
}
