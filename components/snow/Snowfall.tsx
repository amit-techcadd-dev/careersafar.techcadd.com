"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Christmas snow: flakes drift down the screen and settle into a drift along
 * the bottom edge. Once enough has settled, a "Build a snowman" button appears;
 * pressing it scoops snow out of the drift and rolls a snowman (base, body,
 * head, then face, arms, scarf and a little Santa hat) standing on it. Up to
 * three snowmen; each one needs the drift to fill up again.
 *
 * One canvas, fixed over the page, ignores the pointer, and sits under the
 * floating buttons and modals (z-50) so nothing becomes unclickable. Flakes
 * are white with a faint navy rim so they still show on white sections.
 * Nothing runs for visitors who ask for reduced motion and it pauses while the
 * tab is hidden. <SnowfallLoader/> decides when (and whether) to load it.
 */

type Flake = { x: number; y: number; r: number; vy: number; drift: number; phase: number; a: number };
type Snowman = { fx: number; born: number; flip: boolean };

const BIN = 4; // width in px of one column of the drift
const MAX_SNOWMEN = 3;
const BUILD_MS = 2200;
const READY_AT = 0.4; // share of the full drift needed before a snowman can be built

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export default function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);
  const buildRef = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const [lift, setLift] = useState(40);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let w = 0;
    let h = 0;
    let maxPile = 30;
    let pile: number[] = [];
    const flakes: Flake[] = [];
    const snowmen: Snowman[] = [];
    let raf = 0;
    let last = 0;
    let shown = false;

    const spawn = (top: boolean): Flake => {
      const r = 1.2 + Math.random() * 2.4;
      return {
        x: Math.random() * w,
        y: top ? -10 - Math.random() * 40 : Math.random() * h,
        r,
        vy: 22 + r * 14 + Math.random() * 14, // px per second, big flakes fall faster
        drift: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        a: 0.55 + Math.random() * 0.4,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const old = pile;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maxPile = w < 640 ? 20 : 30;
      setLift(maxPile + 14);
      const n = Math.ceil(w / BIN) + 1;
      // keep the drift that has built up, stretched to the new width
      pile = Array.from({ length: n }, (_, i) =>
        old.length ? Math.min(maxPile, old[Math.floor((i / n) * old.length)] ?? 0) : 0,
      );
      const count = Math.round(Math.min(110, Math.max(35, w / 14)));
      if (flakes.length > count) flakes.length = count;
      while (flakes.length < count) flakes.push(spawn(false));
    };

    // snow slides off steep steps so the drift looks heaped, not spiky
    const settle = () => {
      for (let i = 1; i < pile.length; i++) {
        const d = pile[i] - pile[i - 1];
        if (Math.abs(d) > 2.5) {
          const m = d * 0.25;
          pile[i] -= m;
          pile[i - 1] += m;
        }
      }
    };

    const land = (x: number, r: number) => {
      const c = Math.round(x / BIN);
      const add = r * 1.5;
      for (let k = -2; k <= 2; k++) {
        const i = c + k;
        if (i < 0 || i >= pile.length) continue;
        pile[i] = Math.min(maxPile, pile[i] + add * (1 - Math.abs(k) * 0.3));
      }
    };

    const fullness = () => {
      let s = 0;
      for (const v of pile) s += v;
      return pile.length ? s / pile.length / maxPile : 0;
    };

    // pick a spot away from the screen edges (floating buttons) and other snowmen
    const spot = () => {
      for (let tries = 0; tries < 30; tries++) {
        const fx = 0.12 + Math.random() * 0.76;
        if (snowmen.every((s) => Math.abs(s.fx - fx) > 0.12)) return fx;
      }
      return 0.2 + Math.random() * 0.6;
    };

    buildRef.current = () => {
      if (snowmen.length >= MAX_SNOWMEN || fullness() < READY_AT) return undefined;
      snowmen.push({ fx: spot(), born: performance.now(), flip: Math.random() < 0.5 });
      // the snow for it comes out of the drift
      for (let i = 0; i < pile.length; i++) pile[i] *= 0.45;
    };

    const drawPile = () => {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < pile.length; i++) ctx.lineTo(i * BIN, h - pile[i]);
      ctx.lineTo(w, h);
      ctx.closePath();
      const top = h - maxPile;
      const g = ctx.createLinearGradient(0, top, 0, h);
      g.addColorStop(0, "rgba(255,255,255,0.97)");
      g.addColorStop(1, "rgba(232,240,252,0.97)");
      ctx.fillStyle = g;
      ctx.shadowColor = "rgba(20,40,100,0.25)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = -1;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      // a soft blue-grey crest so the drift reads on white sections too
      ctx.beginPath();
      for (let i = 0; i < pile.length; i++) {
        const y = h - pile[i];
        if (i === 0) ctx.moveTo(0, y);
        else ctx.lineTo(i * BIN, y);
      }
      ctx.strokeStyle = "rgba(120,150,205,0.55)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    const ball = (x: number, y: number, r: number) => {
      if (r <= 0.5) return undefined;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#dde7f5");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = "rgba(60,90,150,0.45)";
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const dot = (x: number, y: number, r: number, c: string) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    };

    const drawSnowman = (s: Snowman, now: number) => {
      const t = (now - s.born) / BUILD_MS;
      const R = w < 640 ? 13 : 18;
      const x = s.fx * w;
      const ground = h - (pile[Math.round(x / BIN)] ?? 0) + R * 0.25;
      const r1 = R * ease(t / 0.3);
      const r2 = R * 0.7 * ease((t - 0.3) / 0.25);
      const r3 = R * 0.5 * ease((t - 0.55) / 0.2);
      const y1 = ground - r1;
      const y2 = ground - R * 2.45;
      const y3 = ground - R * 3.5;
      const d = s.flip ? -1 : 1;

      // arms behind the body
      if (t > 0.75) {
        const a = ease((t - 0.75) / 0.1);
        ctx.strokeStyle = "#6b4423";
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x - R * 0.55, y2);
        ctx.lineTo(x - R * 0.55 - R * 0.9 * a, y2 - R * 0.55 * a);
        ctx.moveTo(x + R * 0.55, y2);
        ctx.lineTo(x + R * 0.55 + R * 0.9 * a, y2 - R * 0.25 * a);
        ctx.stroke();
      }

      ball(x, y1, r1);
      ball(x, y2, r2);
      ball(x, y3, r3);

      if (t > 0.75) {
        // buttons, eyes, carrot nose
        dot(x, y2 - R * 0.25, R * 0.07, "#1e2333");
        dot(x, y2 + R * 0.12, R * 0.07, "#1e2333");
        dot(x - R * 0.17, y3 - R * 0.08, R * 0.065, "#1e2333");
        dot(x + R * 0.17, y3 - R * 0.08, R * 0.065, "#1e2333");
        ctx.beginPath();
        ctx.moveTo(x, y3 + R * 0.02);
        ctx.lineTo(x + d * R * 0.45, y3 + R * 0.1);
        ctx.lineTo(x, y3 + R * 0.14);
        ctx.closePath();
        ctx.fillStyle = "#f28c28";
        ctx.fill();
      }
      if (t > 0.85) {
        // red scarf
        ctx.fillStyle = "#d42a2a";
        ctx.beginPath();
        ctx.ellipse(x, y3 + R * 0.45, R * 0.48, R * 0.13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(x + d * R * 0.12, y3 + R * 0.45, d * R * 0.16, R * 0.5);
      }
      if (t > 0.95) {
        // little Santa hat, like the one on the logo
        const hb = y3 - R * 0.38;
        ctx.fillStyle = "#d42a2a";
        ctx.beginPath();
        ctx.moveTo(x - R * 0.42, hb);
        ctx.quadraticCurveTo(x - R * 0.05, hb - R * 0.95, x - d * R * 0.65, hb - R * 0.55);
        ctx.lineTo(x + R * 0.42, hb);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x - R * 0.46, hb - R * 0.08, R * 0.92, R * 0.16);
        dot(x - d * R * 0.65, hb - R * 0.55, R * 0.12, "#ffffff");
      }
    };

    const frame = (t: number) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += dt * 1.3;
        f.y += f.vy * dt;
        f.x += Math.sin(f.phase) * f.drift * dt;
        if (f.x < -5) f.x = w + 5;
        else if (f.x > w + 5) f.x = -5;

        const ground = h - (pile[Math.round(f.x / BIN)] ?? 0);
        if (f.y + f.r >= ground) {
          land(f.x, f.r);
          flakes[i] = spawn(true);
          continue;
        }
        // faint navy rim first, so white flakes read on white sections
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r + 0.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(40,70,140,${0.3 * f.a})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${f.a})`;
        ctx.fill();
      }

      settle();
      drawPile();
      const now = performance.now();
      for (const s of snowmen) drawSnowman(s, now);

      const can = snowmen.length < MAX_SNOWMEN && fullness() >= READY_AT;
      if (can !== shown) {
        shown = can;
        setReady(can);
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <canvas
        ref={ref}
        aria-hidden="true"
        style={{ position: "fixed", inset: 0, zIndex: 40, pointerEvents: "none" }}
      />
      {ready && (
        <button
          type="button"
          onClick={() => buildRef.current()}
          style={{
            position: "fixed",
            left: "50%",
            bottom: lift,
            transform: "translateX(-50%)",
            zIndex: 41,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "7px 14px",
            borderRadius: 999,
            border: "1px solid rgba(120,150,205,0.6)",
            background: "rgba(255,255,255,0.95)",
            color: "#0b1d5c",
            font: "600 13px/1.2 system-ui, -apple-system, Segoe UI, sans-serif",
            boxShadow: "0 4px 14px rgba(10,25,80,0.18)",
            cursor: "pointer",
          }}
        >
          <span aria-hidden="true">☃️</span> Build a snowman
        </button>
      )}
    </>
  );
}
