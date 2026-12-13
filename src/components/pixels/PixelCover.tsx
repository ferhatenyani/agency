"use client";

import { useEffect, useRef } from "react";
import { cellProgress, clamp01, hash, palette, PixelCanvas, prefersReduced } from "./engine";

/**
 * Pixel overlay for a card or row. Listens on its parent element, never
 * blocks clicks.
 *  reveal: starts as a solid block of `color` and wipes away diagonally the
 *          first time it scrolls into view (replaces a clip-path reveal)
 *  hover "trail": cells light up under an eased cursor and fade behind it
 *  hover "flood": the whole surface floods from the entry point and drains
 *          toward the exit point
 *  click:  a ring of cells pops outward from the press point
 */
export function PixelCover({
  color,
  reveal = false,
  hover = "trail",
  cell = 14,
  className,
}: {
  color: string;
  reveal?: boolean;
  hover?: "trail" | "flood" | "none";
  cell?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const reduced = prefersReduced();
    const pal = palette();

    let order = new Float32Array(0); // diagonal order (reveal)
    let accent = new Uint8Array(0); // a few cells in other palette colours
    let heat = new Float32Array(0); // trail / ripple
    let revealT0 = reveal ? Infinity : -Infinity;
    const flood = { dir: 0 as 0 | 1 | -1, x: 0, y: 0, t0: 0 };
    const ripples: { x: number; y: number; t0: number }[] = [];
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: false };

    const pc = new PixelCanvas(
      canvas,
      (w) => (w < 640 ? Math.round(cell * 0.85) : cell),
      (now) => {
        const { ctx, cols, rows, W, H, cell: c } = pc;
        ctx.clearRect(0, 0, W, H);
        let busy = false;

        const pr = reduced ? (revealT0 === Infinity ? 0 : 1) : clamp01((now - revealT0) / 1100);
        // keep running through the reveal, including its short start delay
        if (Number.isFinite(revealT0) && pr < 1) busy = true;

        ptr.x += (ptr.tx - ptr.x) * 0.2;
        ptr.y += (ptr.ty - ptr.y) * 0.2;
        const R = c * 3.2;
        const maxD = Math.hypot(W, H);
        const pf = flood.dir ? clamp01((now - flood.t0) / (reduced ? 1 : 650)) : 0;
        if (flood.dir && pf < 1) busy = true;

        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const i = y * cols + x;
            const cx = (x + 0.5) * c;
            const cy = (y + 0.5) * c;

            // reveal: solid until in view, then wipe out along the diagonal
            let s = revealT0 === Infinity ? 1 : 1 - cellProgress(pr, order[i], 0.6, 0.35);

            if (hover === "flood" && flood.dir) {
              const d = Math.hypot(cx - flood.x, cy - flood.y) / maxD + hash(x, y, 9) * 0.12;
              const f = cellProgress(pf, d, 0.75, 0.3);
              s = Math.max(s, flood.dir === 1 ? f : 1 - f);
            }

            if (hover === "trail" && ptr.on) {
              const d = Math.hypot(cx - ptr.x, cy - ptr.y);
              if (d < R) heat[i] = Math.max(heat[i], 1 - d / R);
            }
            for (const rp of ripples) {
              const radius = ((now - rp.t0) / 1000) * 700;
              if (Math.abs(Math.hypot(cx - rp.x, cy - rp.y) - radius) < c) heat[i] = 1;
            }
            if (heat[i] > 0.01) {
              s = Math.max(s, heat[i]);
              heat[i] *= reduced ? 0 : 0.88;
              busy = true;
            }
            pc.square(x, y, s, accent[i] < 255 ? pal[accent[i]] : color);
          }
        }

        for (let k = ripples.length - 1; k >= 0; k--) {
          if (((now - ripples[k].t0) / 1000) * 700 > maxD + c) ripples.splice(k, 1);
          else busy = true;
        }
        if (ptr.on && hover === "trail") busy = true;
        return busy;
      },
      (g) => {
        const { cols, rows } = g;
        order = new Float32Array(cols * rows);
        accent = new Uint8Array(cols * rows);
        heat = new Float32Array(cols * rows);
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const j = hash(x, y, 3);
            order[y * cols + x] = clamp01((x / cols) * 0.7 + (1 - y / rows) * 0.3 + j * 0.18 - 0.05);
            accent[y * cols + x] = j > 0.93 ? Math.floor(hash(x, y, 4) * pal.length) : 255;
          }
        }
      },
    );

    // reveal on first view
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && revealT0 === Infinity) {
          revealT0 = performance.now() + 120;
          pc.wake();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    if (reveal) io.observe(host);

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const p = local(e);
      ptr.x = ptr.tx = p.x;
      ptr.y = ptr.ty = p.y;
      ptr.on = true;
      if (hover === "flood") Object.assign(flood, { dir: 1, ...p, t0: performance.now() });
      pc.wake();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const p = local(e);
      ptr.tx = p.x;
      ptr.ty = p.y;
      pc.wake();
    };
    const onLeave = (e: PointerEvent) => {
      ptr.on = false;
      if (hover === "flood" && flood.dir === 1) Object.assign(flood, { dir: -1, ...local(e), t0: performance.now() });
      pc.wake();
    };
    const onDown = (e: PointerEvent) => {
      ripples.push({ ...local(e), t0: performance.now() });
      // touch: a tap toggles the flood
      if (hover === "flood" && e.pointerType !== "mouse") {
        Object.assign(flood, { dir: flood.dir === 1 ? -1 : 1, ...local(e), t0: performance.now() });
      }
      pc.wake();
    };
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);
    pc.wake();

    return () => {
      io.disconnect();
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      pc.destroy();
    };
  }, [color, reveal, hover, cell]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className ?? ""}`} />;
}
