"use client";

import { useEffect, useRef } from "react";
import { pixels } from "@/content/site";
import { cellProgress, hash, noise1, palette, PixelCanvas } from "./engine";

/**
 * Scroll-scrubbed pixel curtain between a light and a dark section (the reel's
 * wipe, driven by scroll instead of time). Coloured cells lead the edge and
 * settle into `fill`, so at full progress the strip is a solid block that
 * joins the dark section seamlessly.
 *
 *  mode "cover":   sits at the bottom of a light section; fills up from the
 *                  bottom as it scrolls in (light -> dark).
 *  mode "uncover": sits at the top of a light section after a dark one;
 *                  starts solid and clears from the top as it scrolls up.
 */
export function PixelCurtain({
  mode = "cover",
  fill = "#0c0c0b",
  seed = 1,
  className,
}: {
  mode?: "cover" | "uncover";
  fill?: string;
  seed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const pal = palette();
    let order = new Float32Array(0);
    let band = new Uint8Array(0);
    let last = -1;

    const pc = new PixelCanvas(
      canvas,
      (w) => (w < 640 ? pixels.cell.mobile : pixels.cell.desktop),
      () => {
        const r = canvas.getBoundingClientRect();
        const vh = window.innerHeight;
        // 0 when the strip enters the bottom of the viewport, 1 when it is 25% from the top
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75 + r.height)));
        if (Math.abs(p - last) < 0.001) return false;
        last = p;
        const { ctx, cols, rows, W, H } = pc;
        ctx.clearRect(0, 0, W, H);
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const i = y * cols + x;
            const o = order[i];
            let s = cellProgress(p, o, 0.5, 0.22);
            if (mode === "uncover") s = 1 - s;
            if (s <= 0.01) continue;
            // the leading edge is colourful, settled cells take the fill colour
            const settled = mode === "cover" ? p - o * 0.5 > 0.42 : p - o * 0.5 < 0.04;
            pc.square(x, y, s, settled ? fill : pal[band[i]]);
          }
        }
        return false;
      },
      (g) => {
        const { cols, rows } = g;
        order = new Float32Array(cols * rows);
        band = new Uint8Array(cols * rows);
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const fromEdge = mode === "cover" ? 1 - y / Math.max(1, rows - 1) : y / Math.max(1, rows - 1);
            const wave = noise1(x * 0.18, seed) * 0.35;
            const j = hash(x, y, seed);
            order[y * cols + x] = Math.min(1, fromEdge * 0.6 + wave + j * 0.15);
            band[y * cols + x] = Math.floor(((x / cols + j * 0.25) % 1) * pal.length);
          }
        }
        last = -1;
      },
    );

    const onScroll = () => pc.wake();
    window.addEventListener("scroll", onScroll, { passive: true });
    pc.wake();
    return () => {
      window.removeEventListener("scroll", onScroll);
      pc.destroy();
    };
  }, [mode, fill, seed]);

  return <canvas ref={ref} aria-hidden className={`block h-full w-full ${className ?? ""}`} />;
}
