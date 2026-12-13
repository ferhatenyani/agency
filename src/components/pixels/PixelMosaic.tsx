"use client";

import { useEffect, useRef } from "react";
import { pixels } from "@/content/site";
import { cellProgress, clamp01, hash, noise1, palette, PixelCanvas, prefersReduced } from "./engine";

/**
 * Hero mosaic: a jagged diagonal ribbon of colour bands, the reel's wipe
 * frozen at its midpoint.
 *  - load:   wipes in along the diagonal
 *  - scroll: wipes back out as the hero leaves the viewport
 *  - hover:  cells near the cursor shrink away (a soft pixel lens that trails)
 *  - click:  a ripple ring travels out and shifts every cell it crosses to
 *            the next colour band
 */
export function PixelMosaic({ start = true, seed = 4, className }: { start?: boolean; seed?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !start) return;
    const reduced = prefersReduced();
    const pal = palette();
    const born = performance.now();

    let order = new Float32Array(0); // wipe order
    let band = new Uint8Array(0); // base colour band
    let shift = new Uint8Array(0); // click ripples add to this
    let lens = new Float32Array(0); // hover shrink amount (decays)
    let alive = new Uint8Array(0); // inside the ribbon?
    const ripples: { x: number; y: number; t0: number; hit: Uint8Array }[] = [];
    const ptr = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, on: false };

    const pc = new PixelCanvas(
      canvas,
      (w) => (w < 640 ? pixels.cell.mobile : pixels.cell.desktop),
      (now) => {
        const { ctx, cols, rows, W, H, cell } = pc;
        const r = canvas.getBoundingClientRect();
        const pin = reduced ? 1 : clamp01((now - born) / 1500);
        const pout = clamp01(-r.top / (r.height + window.innerHeight * 0.3));
        let busy = pin < 1;

        // eased pointer (14islands-style lag)
        ptr.x += (ptr.tx - ptr.x) * 0.18;
        ptr.y += (ptr.ty - ptr.y) * 0.18;
        const R = cell * 5;

        ctx.clearRect(0, 0, W, H);
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const i = y * cols + x;
            if (!alive[i]) continue;
            const o = order[i];
            let s = cellProgress(pin, o, 0.55, 0.35) * (1 - cellProgress(pout, o, 0.55, 0.3));
            if (s <= 0.01) continue;

            if (ptr.on) {
              const d = Math.hypot((x + 0.5) * cell - ptr.x, (y + 0.5) * cell - ptr.y);
              if (d < R) lens[i] = Math.max(lens[i], (1 - d / R) ** 1.5);
            }
            if (lens[i] > 0.005) {
              s *= 1 - lens[i] * 0.85;
              lens[i] *= reduced ? 0 : 0.9;
              busy = true;
            }
            pc.square(x, y, s, pal[(band[i] + shift[i]) % pal.length]);
          }
        }

        // ripples: shift colour band of each cell the ring crosses (once)
        for (let k = ripples.length - 1; k >= 0; k--) {
          const rp = ripples[k];
          const radius = ((now - rp.t0) / 1000) * 900;
          if (radius > Math.hypot(W, H)) {
            ripples.splice(k, 1);
            continue;
          }
          busy = true;
          for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
              const i = y * cols + x;
              if (rp.hit[i] || !alive[i]) continue;
              const d = Math.hypot((x + 0.5) * cell - rp.x, (y + 0.5) * cell - rp.y);
              if (d < radius) {
                rp.hit[i] = 1;
                shift[i] = (shift[i] + 1) % pal.length;
                lens[i] = 1; // pop: cell collapses and regrows in its new colour
              }
            }
          }
        }

        if (ptr.on && (Math.abs(ptr.tx - ptr.x) > 0.5 || Math.abs(ptr.ty - ptr.y) > 0.5)) busy = true;
        return busy;
      },
      (g) => {
        const { cols, rows } = g;
        const n = cols * rows;
        order = new Float32Array(n);
        band = new Uint8Array(n);
        shift = new Uint8Array(n);
        lens = new Float32Array(n);
        alive = new Uint8Array(n);
        for (let y = 0; y < rows; y++) {
          const v = (y + 0.5) / rows;
          for (let x = 0; x < cols; x++) {
            const u = (x + 0.5) / cols;
            const j = hash(x, y, seed);
            // ribbon rising from bottom-left to top-right, wobbling edges
            const center = 0.95 - u * 0.9 + (noise1(u * 4, seed) - 0.5) * 0.35;
            const half = 0.3 + noise1(u * 3 + 7, seed + 1) * 0.22;
            const d = Math.abs(v - center) / half;
            const edge = 0.75 + j * 0.35; // jagged, dithered edge
            const i = y * cols + x;
            alive[i] = d < edge && j > 0.03 ? 1 : 0;
            order[i] = clamp01(u * 0.7 + (1 - v) * 0.3 + j * 0.18 - 0.05);
            // colour bands across the ribbon, like the reel transitions
            const bp = ((v - center) / half + 1) / 2 + (j - 0.5) * 0.22;
            band[i] = Math.max(0, Math.min(pal.length - 1, Math.floor(bp * pal.length)));
          }
        }
      },
    );

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const p = local(e);
      if (!ptr.on) {
        ptr.x = p.x;
        ptr.y = p.y;
      }
      ptr.tx = p.x;
      ptr.ty = p.y;
      ptr.on = true;
      pc.wake();
    };
    const onLeave = () => {
      ptr.on = false;
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      ripples.push({ ...p, t0: performance.now(), hit: new Uint8Array(pc.cols * pc.rows) });
      pc.wake();
    };
    const onScroll = () => pc.wake();
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    pc.wake();

    return () => {
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
      pc.destroy();
    };
  }, [start, seed]);

  return <canvas ref={ref} aria-hidden className={`block h-full w-full cursor-crosshair touch-pan-y ${className ?? ""}`} />;
}
