"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Conversations have no push channel, so poll the route while the tab is
 * visible. Refreshing the RSC payload keeps the transcript current without
 * losing an unfinished draft, which lives in an uncontrolled textarea.
 */
export function AutoRefresh({ interval = 20_000 }: { interval?: number }) {
  const router = useRouter();

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const id = window.setInterval(tick, interval);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", tick);
    };
  }, [router, interval]);

  return null;
}
