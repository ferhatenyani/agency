"use client";

import { useEffect, useRef } from "react";
import { colors, pixelField, type ColorKey } from "@/content/site";

/**
 * Pixel ribbon (after craft.wild.as, rebuilt for this site).
 * A noise-driven ribbon of square pixels, quantised into the signal colours,
 * with a dithered, eroding edge. The cursor pushes pixels aside and leaves a
 * short colour trail; a tap sends a ripple; scroll shifts the wave phase.
 *
 *  variant "hero": diagonal ribbon, bottom-left to top-right.
 *  variant "band": thin horizontal ribbon, used as a section divider.
 *  tint: when set, every pixel blends toward that colour (contact form chips).
 */
type Props = {
  variant?: "hero" | "band";
  tint?: ColorKey | null;
  className?: string;
  /** colour order across the ribbon; defaults to pixelField.bands */
  bands?: ColorKey[];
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

export function PixelField({ variant = "hero", tint = null, className, bands, seed = 7 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tintRef = useRef<ColorKey | null>(tint);

  useEffect(() => {
    tintRef.current = tint;
  }, [tint]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = (bands ?? pixelField.bands).map((k) => hexToRgb(colors[k]));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let cell = 16;
    let cols = 0;
    let rows = 0;
    let heat = new Float32Array(0); // trail intensity per cell
    let tintMix = 0;

    const pointer = { x: -9999, y: -9999, active: false };
    const ripples: { x: number; y: number; t0: number }[] = [];

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width;
      H = rect.height;
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = W < 640 ? pixelField.cell.mobile : pixelField.cell.desktop;
      if (variant === "band") cell = Math.round(cell * 0.75);
      cols = Math.ceil(W / cell);
      rows = Math.ceil(H / cell);
      heat = new Float32Array(cols * rows);
    }

    function scrollPhase() {
      const r = canvas!.getBoundingClientRect();
      return (r.top / window.innerHeight) * 0.6;
    }

    function draw(time: number) {
      const t = reduced ? 0 : time * pixelField.speed;
      const sp = reduced ? 0 : scrollPhase();
      ctx!.clearRect(0, 0, W, H);

      const target = tintRef.current ? 1 : 0;
      tintMix += (target - tintMix) * 0.08;
      const tintRgb = tintRef.current ? hexToRgb(colors[tintRef.current]) : null;

      // ripples become heat on the ring they pass through
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const age = (time - r.t0) / 1000;
        if (age > 1.4) {
          ripples.splice(i, 1);
          continue;
        }
        const radius = age * 520;
        const c0 = Math.max(0, Math.floor((r.x - radius) / cell));
        const c1 = Math.min(cols - 1, Math.ceil((r.x + radius) / cell));
        const r0 = Math.max(0, Math.floor((r.y - radius) / cell));
        const r1 = Math.min(rows - 1, Math.ceil((r.y + radius) / cell));
        for (let y = r0; y <= r1; y++) {
          for (let x = c0; x <= c1; x++) {
            const d = Math.hypot(x * cell - r.x, y * cell - r.y);
            if (Math.abs(d - radius) < cell * 1.2) heat[y * cols + x] = 1;
          }
        }
      }

      const R = pixelField.cursorRadius;
      const gap = cell > 14 ? 2 : 1.5;

      for (let y = 0; y < rows; y++) {
        const v = (y + 0.5) / rows;
        for (let x = 0; x < cols; x++) {
          const u = (x + 0.5) / cols;
          let center: number;
          let thick: number;
          if (variant === "hero") {
            center = 0.92 - u * 0.95 + (noise(u * 2.2 + t, 3.1 + sp, seed) - 0.5) * 0.5;
            thick = 0.34 + noise(u * 1.6 - t * 0.7, 8.3, seed + 1) * 0.42;
          } else {
            center = 0.5 + (noise(u * 3 + t, 1.7 + sp, seed) - 0.5) * 0.55;
            thick = 0.42 + noise(u * 2.4 - t, 5.1, seed + 1) * 0.35;
          }
          const d = (v - center) / thick; // -1..1 inside the ribbon
          const ad = Math.abs(d);
          const h = hash(x, y, seed);
          // dithered, eroding edge: the further out, the fewer pixels survive
          const erode = 0.62 + noise(x * 0.35, y * 0.35 + t * 6, seed + 2) * 0.5;
          if (ad > erode + 0.25) continue;
          if (ad > erode && h > 1 - (erode + 0.25 - ad) * 4) continue;
          // sparse holes inside the ribbon read as texture
          if (h < 0.035) continue;

          // band index across the ribbon + noise wobble
          const bandPos = (d + 1) / 2 + (noise(x * 0.18 + t * 3, y * 0.18 + sp * 2, seed + 3) - 0.5) * 0.45;
          let idx = Math.floor(bandPos * palette.length);
          idx = Math.max(0, Math.min(palette.length - 1, idx));
          let [cr, cg, cb] = palette[idx];
          // a few spark pixels near the edge
          if (ad > erode * 0.8 && h > 0.97) [cr, cg, cb] = palette[(idx + 3) % palette.length];

          let px = x * cell;
          let py = y * cell;

          // cursor: push pixels outward + heat trail
          if (pointer.active) {
            const dx = px - pointer.x;
            const dy = py - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < R) {
              const f = (1 - dist / R) ** 2;
              px += (dx / (dist || 1)) * f * cell * 1.6;
              py += (dy / (dist || 1)) * f * cell * 1.6;
              const i = y * cols + x;
              heat[i] = Math.max(heat[i], f);
            }
          }

          const hi = heat[y * cols + x];
          if (hi > 0.02) {
            // trail flips the pixel to a shifted band colour
            const [tr, tg, tb] = palette[(idx + 2) % palette.length];
            cr += (tr - cr) * hi;
            cg += (tg - cg) * hi;
            cb += (tb - cb) * hi;
            heat[y * cols + x] = hi * (reduced ? 0 : 0.93);
          }

          if (tintRgb && tintMix > 0.01) {
            const m = tintMix * (0.55 + h * 0.4);
            cr += (tintRgb[0] - cr) * m;
            cg += (tintRgb[1] - cg) * m;
            cb += (tintRgb[2] - cb) * m;
          }

          ctx!.fillStyle = `rgb(${cr | 0} ${cg | 0} ${cb | 0})`;
          ctx!.fillRect(px, py, cell - gap, cell - gap);
        }
      }
    }

    let raf = 0;
    let visible = false;
    const loop = (time: number) => {
      draw(time);
      if (visible && !reduced) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };

    resize();
    draw(0);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else cancelAnimationFrame(raf);
    });
    io.observe(canvas);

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
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      ripples.push({ x: p.x, y: p.y, t0: performance.now() });
      if (reduced) draw(performance.now());
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, [variant, bands, seed]);

  return <canvas ref={canvasRef} aria-hidden className={`block h-full w-full touch-pan-y ${className ?? ""}`} />;
}
