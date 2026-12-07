"use client";

import { useEffect, useRef } from "react";

/**
 * Calls `tick` every `intervalMs` while the tab is visible, and once when it becomes visible again. Support has no
 * live connection yet (plan v2): polling keeps the queues and the open case current.
 */
export function usePolling(tick: () => void, intervalMs: number, enabled = true) {
  const latest = useRef(tick);
  useEffect(() => {
    latest.current = tick;
  }, [tick]);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const run = () => {
      if (document.visibilityState === "visible") {
        latest.current();
      }
    };
    const timer = window.setInterval(run, intervalMs);
    document.addEventListener("visibilitychange", run);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
    };
  }, [intervalMs, enabled]);
}
