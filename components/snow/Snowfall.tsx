"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Christmas snow: flakes drift down the screen and settle into a drift along
 * the bottom edge. Visitors can play with it: press on the drift and drag to
 * roll a snowball (it grows as it rolls through the snow and takes that snow
 * out of the drift), let go to drop it, and drop one ball on top of another to
 * stack them. Three balls stacked make a snowman, who gets a face, stick arms,
 * buttons, a red scarf and a little Santa hat like the one on the logo.
 *
 * One canvas, fixed over the page, ignores the pointer, and sits under the
 * floating buttons and modals (z-50) so nothing becomes unclickable. The
 * pointer is read from window listeners, which only take over a press that
 * starts on the snow and not on a link, button or form field. Nothing runs for
 * visitors who ask for reduced motion and it pauses while the tab is hidden.
 * <SnowfallLoader/> decides when (and whether) to load it.
 */

type Flake = { x: number; y: number; r: number; vy: number; drift: number; phase: number; a: number };
type Ball = {
  x: number;
  y: number;
  r: number;
  vy: number;
  on: Ball | null; // the ball this one sits on; null on the ground
  held: boolean;
  falling: boolean;
  spin: number;
  flip: boolean;
  made: number; // when it became the head of a snowman, 0 if it isn't one
};

const BIN = 4; // width in px of one column of the drift
const MAX_BALLS = 12;
const HINT_AT = 0.2; // share of the full drift before the "how to" hint shows
const INTERACTIVE = "a,button,input,textarea,select,label,summary,iframe,video,[role='button'],[contenteditable='true']";

export default function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [hint, setHint] = useState(false);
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
    let maxR = 30;
    let pile: number[] = [];
    const flakes: Flake[] = [];
    const balls: Ball[] = [];
    let held: Ball | null = null;
    let offX = 0;
    let offY = 0;
    let cursor = "";
    let raf = 0;
    let last = 0;
    let hinted = false;
    let hintTimer = 0;
    const root = document.documentElement;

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
      maxR = w < 640 ? 20 : 30;
      setLift(maxPile + 14);
      const n = Math.ceil(w / BIN) + 1;
      // keep the drift that has built up, stretched to the new width
      pile = Array.from({ length: n }, (_, i) =>
        old.length ? Math.min(maxPile, old[Math.floor((i / n) * old.length)] ?? 0) : 0,
      );
      for (const b of balls) b.x = Math.min(w - b.r, Math.max(b.r, b.x));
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

    // take snow out of the drift across [x - half, x + half]
    const scoop = (x: number, half: number, amount: number) => {
      const a = Math.max(0, Math.floor((x - half) / BIN));
      const b = Math.min(pile.length - 1, Math.ceil((x + half) / BIN));
      for (let i = a; i <= b; i++) pile[i] = Math.max(0, pile[i] - amount);
    };

    const pileAt = (x: number) => pile[Math.round(x / BIN)] ?? 0;
    const groundY = (x: number) => h - pileAt(x);

    const fullness = () => {
      let s = 0;
      for (const v of pile) s += v;
      return pile.length ? s / pile.length / maxPile : 0;
    };

    const level = (b: Ball): number => (b.on ? level(b.on) + 1 : 0);
    const hasAbove = (b: Ball) => balls.some((o) => o.on === b);
    const restY = (b: Ball) => (b.on ? b.on.y - b.on.r * 0.78 - b.r * 0.78 : groundY(b.x) - b.r * 0.8);
    const topOf = (b: Ball): Ball => {
      const up = balls.find((o) => o.on === b && !o.held);
      return up ? topOf(up) : b;
    };

    const ballAt = (x: number, y: number) => {
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (!b.held && Math.hypot(b.x - x, b.y - y) <= b.r + 5) return b;
      }
      return null;
    };
    const onSnow = (x: number, y: number) => pileAt(x) >= 3 && y >= groundY(x) - 6;

    const setCursor = (c: string) => {
      if (c === cursor) return;
      cursor = c;
      root.style.cursor = c;
    };

    const isInteractive = (t: EventTarget | null) => t instanceof Element && t.closest(INTERACTIVE) !== null;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (held || isInteractive(e.target)) return;
      const x = e.clientX;
      const y = e.clientY;
      const hit = ballAt(x, y);
      if (hit) {
        held = topOf(hit); // lift the top ball off its stack
        held.on = null;
        held.made = 0;
      } else if (onSnow(x, y) && balls.length < MAX_BALLS) {
        const r = 5;
        held = { x, y: groundY(x) - r * 0.8, r, vy: 0, on: null, held: false, falling: false, spin: 0, flip: Math.random() < 0.5, made: 0 };
        balls.push(held);
        scoop(x, 8, 4);
      } else {
        return;
      }
      held.held = true;
      held.falling = false;
      offX = x - held.x;
      offY = y - held.y;
      // the ball being dragged is drawn last, on top of the others
      balls.splice(balls.indexOf(held), 1);
      balls.push(held);
      e.preventDefault();
      root.style.userSelect = "none";
      setCursor("grabbing");
      if (hintTimer) window.clearTimeout(hintTimer);
      hintTimer = 0;
      setHint(false);
    };

    const onMove = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      if (!held) {
        setCursor(!isInteractive(e.target) && (ballAt(x, y) || onSnow(x, y)) ? "grab" : "");
        return;
      }
      const b = held;
      const nx = Math.min(w - b.r, Math.max(b.r, x - offX));
      const floor = groundY(nx) - b.r * 0.8;
      const ny = Math.min(y - offY, floor);
      const moved = nx - b.x;
      // rolling along the drift picks up snow and the ball grows
      if (ny >= floor - 1 && moved !== 0 && b.r < maxR) {
        const depth = Math.min(1, pileAt(nx) / (maxPile * 0.35));
        if (depth > 0) {
          const grow = Math.abs(moved) * 0.045 * depth;
          b.r = Math.min(maxR, b.r + grow);
          scoop(nx, b.r * 0.8, grow * 2.2);
        }
      }
      b.spin += moved / b.r;
      b.x = nx;
      b.y = Math.min(ny, groundY(nx) - b.r * 0.8);
    };

    const onUp = () => {
      if (!held) return;
      const b = held;
      held = null;
      b.held = false;
      // dropped over another ball: stack it (snowmen are three balls tall)
      let best: Ball | null = null;
      for (const o of balls) {
        if (o === b || o.held || o.falling || hasAbove(o) || level(o) >= 2) continue;
        if (b.y >= o.y || Math.abs(o.x - b.x) > (o.r + b.r) * 0.65) continue;
        if (!best || Math.abs(o.x - b.x) < Math.abs(best.x - b.x)) best = o;
      }
      b.on = best;
      if (best) b.x = best.x;
      b.falling = true;
      b.vy = 0;
      root.style.userSelect = "";
      setCursor("");
    };

    // stop the page from scrolling under a finger that is rolling a snowball
    const onTouchMove = (e: TouchEvent) => {
      if (held && e.cancelable) e.preventDefault();
    };
    const onSelect = (e: Event) => {
      if (held) e.preventDefault();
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

    const dot = (x: number, y: number, r: number, c: string) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    };

    const drawBall = (b: Ball) => {
      const { x, y, r } = b;
      if (b.held) {
        ctx.shadowColor = "rgba(20,40,100,0.3)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#dde7f5");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = "rgba(60,90,150,0.45)";
      ctx.lineWidth = 1;
      ctx.stroke();
      // a faint swirl that turns as the ball rolls
      if (r > 7) {
        ctx.beginPath();
        ctx.arc(x, y, r * 0.55, b.spin, b.spin + 1.1);
        ctx.strokeStyle = "rgba(140,165,210,0.45)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    // face, arms, buttons, scarf and hat on a stack of three
    const dress = (head: Ball, now: number) => {
      const mid = head.on;
      if (!mid) return undefined;
      const T = head.r;
      const M = mid.r;
      const x = head.x;
      const y = head.y;
      const d = head.flip ? -1 : 1;

      ctx.strokeStyle = "#6b4423";
      ctx.lineWidth = Math.max(1.4, M * 0.09);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(mid.x - M * 0.85, mid.y - M * 0.1);
      ctx.lineTo(mid.x - M * 2, mid.y - M * 0.75);
      ctx.moveTo(mid.x - M * 1.6, mid.y - M * 0.5);
      ctx.lineTo(mid.x - M * 1.75, mid.y - M * 0.95);
      ctx.moveTo(mid.x + M * 0.85, mid.y - M * 0.1);
      ctx.lineTo(mid.x + M * 2, mid.y - M * 0.4);
      ctx.moveTo(mid.x + M * 1.6, mid.y - M * 0.3);
      ctx.lineTo(mid.x + M * 1.85, mid.y - M * 0.75);
      ctx.stroke();

      dot(mid.x, mid.y - M * 0.3, Math.max(1.2, M * 0.1), "#1e2333");
      dot(mid.x, mid.y + M * 0.15, Math.max(1.2, M * 0.1), "#1e2333");
      dot(x - T * 0.33, y - T * 0.15, Math.max(1.1, T * 0.12), "#1e2333");
      dot(x + T * 0.33, y - T * 0.15, Math.max(1.1, T * 0.12), "#1e2333");
      ctx.beginPath();
      ctx.moveTo(x, y + T * 0.04);
      ctx.lineTo(x + d * T * 0.95, y + T * 0.2);
      ctx.lineTo(x, y + T * 0.3);
      ctx.closePath();
      ctx.fillStyle = "#f28c28";
      ctx.fill();

      // red scarf where the head meets the body
      ctx.fillStyle = "#d42a2a";
      ctx.beginPath();
      ctx.ellipse(x, y + T * 0.85, T * 0.95, T * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x + d * T * 0.3, y + T * 0.85, d * T * 0.3, T * 0.9);

      // little Santa hat, like the one on the logo
      const hb = y - T * 0.72;
      ctx.fillStyle = "#d42a2a";
      ctx.beginPath();
      ctx.moveTo(x - T * 0.82, hb);
      ctx.quadraticCurveTo(x - T * 0.1, hb - T * 1.9, x - d * T * 1.3, hb - T * 1.1);
      ctx.lineTo(x + T * 0.82, hb);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - T * 0.9, hb - T * 0.16, T * 1.8, T * 0.32);
      dot(x - d * T * 1.3, hb - T * 1.1, T * 0.24, "#ffffff");

      // a little sparkle when the snowman is finished
      const age = now - head.made;
      if (age < 900) {
        const k = age / 900;
        ctx.fillStyle = `rgba(255,214,90,${1 - k})`;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const dist = T * (1.6 + k * 2.2);
          dot(x + Math.cos(a) * dist, y - T * 0.6 + Math.sin(a) * dist, 2.2 * (1 - k) + 0.6, ctx.fillStyle);
        }
      }
      return undefined;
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

        const ground = groundY(f.x);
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
      // lower balls first, so each one can rest on the one below it
      const order = balls.filter((b) => !b.held).sort((a, b) => level(a) - level(b));
      for (const b of order) {
        const target = restY(b);
        if (b.falling) {
          b.vy += 1800 * dt;
          b.y += b.vy * dt;
          if (b.y >= target) {
            b.y = target;
            b.falling = false;
            b.vy = 0;
          }
        } else {
          b.y = target; // ride the drift as it grows or is scooped
        }
        const isHead = !b.falling && level(b) === 2 && !hasAbove(b);
        if (isHead && !b.made) b.made = now;
        else if (!isHead) b.made = 0;
      }
      for (const b of order) drawBall(b);
      for (const b of order) if (b.made) dress(b, now);
      if (held) drawBall(held);

      if (!hinted && fullness() >= HINT_AT) {
        hinted = true;
        setHint(true);
        hintTimer = window.setTimeout(() => setHint(false), 9000);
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
    window.addEventListener("pointerdown", onDown, { passive: false });
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("blur", onUp);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("selectstart", onSelect);
    return () => {
      stop();
      if (hintTimer) window.clearTimeout(hintTimer);
      root.style.cursor = "";
      root.style.userSelect = "";
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", onUp);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("selectstart", onSelect);
    };
  }, []);

  return (
    <>
      <canvas
        ref={ref}
        aria-hidden="true"
        style={{ position: "fixed", inset: 0, zIndex: 40, pointerEvents: "none" }}
      />
      {hint && (
        <div
          role="status"
          style={{
            position: "fixed",
            left: "50%",
            bottom: lift,
            transform: "translateX(-50%)",
            zIndex: 41,
            maxWidth: "min(92vw, 420px)",
            padding: "7px 14px",
            borderRadius: 999,
            border: "1px solid rgba(120,150,205,0.6)",
            background: "rgba(255,255,255,0.95)",
            color: "#0b1d5c",
            font: "600 13px/1.3 system-ui, -apple-system, Segoe UI, sans-serif",
            textAlign: "center",
            boxShadow: "0 4px 14px rgba(10,25,80,0.18)",
            pointerEvents: "none",
          }}
        >
          <span aria-hidden="true">☃️</span> Drag the snow to roll a snowball, then stack three to build a snowman
        </div>
      )}
    </>
  );
}
