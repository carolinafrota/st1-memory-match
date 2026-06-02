import { useEffect, useState } from "react";

export function enterFullscreen() {
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void>;
  };
  try {
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  } catch {}
}

export function useFullscreen(enabled: boolean) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const update = () => {
      const fs = !!document.fullscreenElement;
      setActive(fs);
      if (!fs) setTimeout(enterFullscreen, 300);
    };
    document.addEventListener("fullscreenchange", update);
    document.addEventListener("webkitfullscreenchange", update as EventListener);

    const block = (e: KeyboardEvent) => {
      if (["Escape", "F11"].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        enterFullscreen();
      }
    };
    window.addEventListener("keydown", block, true);

    return () => {
      document.removeEventListener("fullscreenchange", update);
      document.removeEventListener("webkitfullscreenchange", update as EventListener);
      window.removeEventListener("keydown", block, true);
    };
  }, [enabled]);

  return active;
}
