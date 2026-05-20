import { useEffect, useState } from "react";

const MIN_DISPLAY_MS = 800;

export function useBackendReady(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout>;
    const showUntil = Date.now() + MIN_DISPLAY_MS;

    async function check() {
      try {
        const res = await fetch("/actuator/health", { method: "GET" });
        if (!cancelled && res.ok) {
          const remaining = showUntil - Date.now();
          if (remaining > 0) {
            timeoutId = setTimeout(() => {
              if (!cancelled) setReady(true);
            }, remaining);
          } else {
            setReady(true);
          }
          return;
        }
      } catch {
        // expected when backend is still starting
      }

      if (!cancelled) {
        timeoutId = setTimeout(check, 500);
      }
    }

    check();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, []);

  return ready;
}
