"use client";

import { useEffect } from "react";

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

type Layer = { node: HTMLElement; goal: (box: DOMRect, view: number) => number; now: number; to: number };

const REVEAL = ".project > *, .more > details, .ruled > div, .jobs li, .about-text, .about li";

/** Parallax and fade-ins for the homepage. Without JavaScript, or with reduced motion on, the page simply stays put. */
export function ScrollMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
    const strength = window.innerWidth > 960 ? 1 : 0.5;
    const layers: Layer[] = [];
    const add = (selector: string, goal: Layer["goal"]) =>
      all(selector).forEach((node) => layers.push({ node, goal, now: 0, to: 0 }));

    // How far an element's middle is from the middle of the screen: 1 is just arriving, -1 is leaving.
    const place = (box: DOMRect, view: number) =>
      clamp((box.top + box.height / 2 - view / 2) / ((view + box.height) / 2), -1, 1);

    // The hero sinks slowly while the page slides over it.
    add(".hero", (box) => clamp(-box.top, 0, box.height) * 0.35);
    add(".project > h3", (box, view) => place(box, view) * 30 * strength);
    add(".project > .tell", (box, view) => place(box, view) * 20 * strength);
    // The photo moves inside its frame. CSS scales it up by a tenth, so its edges never show.
    add(".about-photo img", (box, view) => clamp(0.4 - place(box, view), -1, 1) * box.height * 0.04);
    // The footer is uncovered by the section above it.
    add(".contact .wrap", (box, view) => -clamp(box.bottom - view, 0, box.height) * 0.25);

    let frame = 0;
    const step = () => {
      const view = window.innerHeight;
      // Read everything first, then write, so the browser lays the page out once.
      for (const layer of layers) {
        const box = layer.node.getBoundingClientRect();
        layer.to = layer.goal(new DOMRect(box.x, box.y - layer.now, box.width, box.height), view);
      }
      let moving = false;
      for (const layer of layers) {
        const gap = layer.to - layer.now;
        if (gap === 0) continue;
        const settled = Math.abs(gap) < 0.1;
        layer.now = settled ? layer.to : layer.now + gap * 0.16;
        layer.node.style.translate = `0 ${layer.now.toFixed(2)}px`;
        if (!settled) moving = true;
      }
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    const reveal = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach(({ target }, index) => {
            const node = target as HTMLElement;
            node.style.transitionDelay = `${Math.min(index, 5) * 80}ms`;
            node.dataset.reveal = "in";
            reveal.unobserve(node);
          });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const hidden = all(REVEAL).filter((node) => node.getBoundingClientRect().top > window.innerHeight);
    hidden.forEach((node) => {
      node.dataset.reveal = "wait";
      reveal.observe(node);
    });

    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      reveal.disconnect();
      layers.forEach(({ node }) => (node.style.translate = ""));
      hidden.forEach((node) => {
        delete node.dataset.reveal;
        node.style.transitionDelay = "";
      });
    };
  }, []);

  return null;
}
