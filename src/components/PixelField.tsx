"use client";

import { useEffect, useRef } from "react";
import { pixelField } from "@/content/site";

/**
 * Pixel ribbon (after craft.wild.as, rebuilt for this site).
 * A noise-shaped ribbon of square pixels, quantised into colour bands, with a
 * dithered, eroding edge. The shape is fixed: nothing moves on load or scroll.
 * Only interaction animates it: the cursor pushes pixels aside and leaves a
 * short colour trail, and a press sends a ripple. The canvas sleeps otherwise.
 *
 *  variant "hero": diagonal ribbon, bottom-left to top-right.
 *  variant "band": thin horizontal ribbon, used as a section divider.
 *  tint: hex colour every pixel blends toward (contact form chips).
 */
type Props = {
  variant?: "hero" | "band";
  tint?: string | null;
  className?: string;
  /** hex colours across the ribbon; defaults to pixelField.bands */
  bands?: readonly string[];
  seed?: number;
};

// ---- tiny value noise ------------------------------------------------------
function hash(x: number, y: number, s: number) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const smooth = (t: number) => t * t * (3 - 2 * t);
function noise(x: number, y: number, s: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const a = hash(xi, yi, s);
  const b = hash(xi + 1, yi, s);
  const c = hash(xi, yi + 1, s);
  const d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

type Cell = { x: number; y: number; idx: number; h: number; spark: boolean };

export function PixelField({ variant = "hero", tint = null, className, bands, seed = 7 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tintRef = useRef<string | null>(tint);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    tintRef.current = tint;
    wakeRef.current();
  }, [tint]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = (bands ?? pixelField.bands).map(hexToRgb);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let cell = 16;
    let cols = 0;
    let cells: Cell[] = []; // the fixed ribbon, computed once per size
    let heat = new Float32Array(0); // trail intensity per grid cell
    let tintMix = 0;
    let tintRgb: [number, number, number] | null = null;

    const pointer = { x: -9999, y: -9999, active: false };
    const ripples: { x: number; y: number; t0: number }[] = [];

    function build() {
      const rows = Math.ceil(H / cell);
      cells = [];
      for (let y = 0; y < rows; y++) {
        const v = (y + 0.5) / rows;
        for (let x = 0; x < cols; x++) {
          const u = (x + 0.5) / cols;
          let center: number;
          let thick: number;
          if (variant === "hero") {
            center = 0.92 - u * 0.95 + (noise(u * 2.2, 3.1, seed) - 0.5) * 0.5;
            thick = 0.34 + noise(u * 1.6, 8.3, seed + 1) * 0.42;
          } else {
            center = 0.5 + (noise(u * 3, 1.7, seed) - 0.5) * 0.55;
            thick = 0.42 + noise(u * 2.4, 5.1, seed + 1) * 0.35;
          }
          const d = (v - center) / thick; // -1..1 inside the ribbon
          const ad = Math.abs(d);
          const h = hash(x, y, seed);
          // dithered, eroding edge: the further out, the fewer pixels survive
          const erode = 0.62 + noise(x * 0.35, y * 0.35, seed + 2) * 0.5;
          if (ad > erode + 0.25) continue;
          if (ad > erode && h > 1 - (erode + 0.25 - ad) * 4) continue;
          // sparse holes inside the ribbon read as texture
          if (h < 0.035) continue;

          // band index across the ribbon + noise wobble
          const bandPos = (d + 1) / 2 + (noise(x * 0.18, y * 0.18, seed + 3) - 0.5) * 0.45;
          const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(bandPos * palette.length)));
          cells.push({ x, y, idx, h, spark: ad > erode * 0.8 && h > 0.97 });
        }
      }
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width;
      H = rect.height;
      canvas!.width = Math.max(1, Math.round(W * dpr));
      canvas!.height = Math.max(1, Math.round(H * dpr));
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = W < 640 ? pixelField.cell.mobile : pixelField.cell.desktop;
      if (variant === "band") cell = Math.round(cell * 0.75);
      cols = Math.ceil(W / cell);
      heat = new Float32Array(cols * Math.ceil(H / cell));
      build();
    }

    /** draws one frame; returns true while something is still settling */
    function draw(time: number) {
      let busy = false;
      ctx!.clearRect(0, 0, W, H);

      const target = tintRef.current ? 1 : 0;
      if (tintRef.current) tintRgb = hexToRgb(tintRef.current);
      tintMix = reduced ? target : tintMix + (target - tintMix) * 0.08;
      if (Math.abs(target - tintMix) > 0.005) busy = true;
      else tintMix = target;

      // ripples become heat on the ring they pass through
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const age = (time - r.t0) / 1000;
        if (age > 1.4) {
          ripples.splice(i, 1);
          continue;
        }
        busy = true;
        const radius = age * 520;
        for (const c of cells) {
          const d = Math.hypot(c.x * cell - r.x, c.y * cell - r.y);
          if (Math.abs(d - radius) < cell * 1.2) heat[c.y * cols + c.x] = 1;
        }
      }

      const R = pixelField.cursorRadius;
      const gap = cell > 14 ? 2 : 1.5;

      for (const c of cells) {
        let [cr, cg, cb] = palette[c.spark ? (c.idx + 3) % palette.length : c.idx];
        let px = c.x * cell;
        let py = c.y * cell;
        const i = c.y * cols + c.x;

        // cursor: push pixels outward + heat trail
        if (pointer.active) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < R) {
            const f = (1 - dist / R) ** 2;
            px += (dx / (dist || 1)) * f * cell * 1.6;
            py += (dy / (dist || 1)) * f * cell * 1.6;
            heat[i] = Math.max(heat[i], f);
          }
        }

        const hi = heat[i];
        if (hi > 0.02) {
          // trail flips the pixel to a shifted band colour
          const [tr, tg, tb] = palette[(c.idx + 2) % palette.length];
          cr += (tr - cr) * hi;
          cg += (tg - cg) * hi;
          cb += (tb - cb) * hi;
          heat[i] = hi * (reduced ? 0 : 0.93);
          busy = true;
        } else heat[i] = 0;

        if (tintRgb && tintMix > 0.01) {
          const m = tintMix * (0.55 + c.h * 0.4);
          cr += (tintRgb[0] - cr) * m;
          cg += (tintRgb[1] - cg) * m;
          cb += (tintRgb[2] - cb) * m;
        }

        ctx!.fillStyle = `rgb(${cr | 0} ${cg | 0} ${cb | 0})`;
        ctx!.fillRect(px, py, cell - gap, cell - gap);
      }
      return busy;
    }

    // render loop that only runs while an interaction is settling
    let raf = 0;
    let running = false;
    const loop = (time: number) => {
      if (draw(time)) raf = requestAnimationFrame(loop);
      else running = false;
    };
    const wake = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    wakeRef.current = wake;

    resize();
    draw(performance.now());

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const p = local(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.active = true;
      wake();
    };
    const onLeave = () => {
      pointer.active = false;
      wake(); // let pushed pixels settle back
    };
    const onDown = (e: PointerEvent) => {
      ripples.push({ ...local(e), t0: performance.now() });
      wake();
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    return () => {
      cancelAnimationFrame(raf);
      wakeRef.current = () => {};
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, [variant, bands, seed]);

  return <canvas ref={canvasRef} aria-hidden className={`block h-full w-full touch-pan-y ${className ?? ""}`} />;
}
