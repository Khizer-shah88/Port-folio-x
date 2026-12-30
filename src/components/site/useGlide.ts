"use client";

import { useEffect, useRef, useState } from "react";

/** Counts smoothly from the last value to the new one. */
export function useGlide(target: number) {
  const [shown, setShown] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const began = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const done = still ? 1 : Math.min(1, Math.max(0, (now - began) / 700));
      current.current = done === 1 ? target : from + (target - from) * (1 - (1 - done) ** 3);
      setShown(current.current);
      if (done < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return shown;
}
