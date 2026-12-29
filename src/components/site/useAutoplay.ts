"use client";

import { useEffect, useRef } from "react";

const RESUME_AFTER = 10000;

/**
 * Calls `play` on a timer while the project is on screen.
 * A click, tap or keypress inside that project pauses it, then it carries on.
 */
export function useAutoplay(play: () => void, every = 2600) {
  const ref = useRef<HTMLDivElement>(null);
  const playRef = useRef(play);
  playRef.current = play;

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const scope = node.closest("article") ?? node;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let holdUntil = 0;

    const hold = () => {
      holdUntil = Date.now() + RESUME_AFTER;
    };
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.3 },
    );
    observer.observe(scope);
    scope.addEventListener("pointerdown", hold);
    scope.addEventListener("keydown", hold);

    const timer = window.setInterval(() => {
      if (motion.matches || !visible || document.hidden || Date.now() < holdUntil) return;
      // Never overwrite something a visitor is in the middle of typing.
      const active = document.activeElement;
      if (active?.tagName === "TEXTAREA" && scope.contains(active)) return;
      playRef.current();
    }, every);

    return () => {
      observer.disconnect();
      scope.removeEventListener("pointerdown", hold);
      scope.removeEventListener("keydown", hold);
      window.clearInterval(timer);
    };
  }, [every]);

  return ref;
}
