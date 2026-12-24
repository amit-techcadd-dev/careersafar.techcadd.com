"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Snowfall = dynamic(() => import("./Snowfall"), { ssr: false });

/** December, and the first ten days of January. */
function inSnowSeason(d = new Date()) {
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 10);
}

/**
 * Loads the snow only in season, never for reduced-motion visitors, and only
 * once the page has loaded and the browser is idle — so it adds nothing to the
 * first paint or the page's speed scores.
 */
export default function SnowfallLoader() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!inSnowSeason()) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    let idle = 0;
    let timer = 0;
    const go = () => {
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(() => setShow(true), { timeout: 3000 });
      else timer = window.setTimeout(() => setShow(true), 1500);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });

    return () => {
      window.removeEventListener("load", go);
      if (idle) window.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  return show ? <Snowfall /> : null;
}
