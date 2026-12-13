// Shared pixel-wipe engine. Same maths as the reel's PixelWipe (video/src):
// square cells grow/shrink around their centre, ordered along a diagonal
// with a little deterministic jitter, coloured in diagonal bands.

import { colors, pixels, type ColorKey } from "@/content/site";

export function hash(x: number, y: number, s = 1) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export function noise1(x: number, s = 1) {
  const i = Math.floor(x);
  const f = x - i;
  const t = f * f * (3 - 2 * f);
  return hash(i, 0, s) * (1 - t) + hash(i + 1, 0, s) * t;
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** the reel's "SNAP" curve, bezier(0.7, 0, 0.2, 1) approximated */
export const snap = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** progress of one cell inside a global wipe progress p (0..1) */
export function cellProgress(p: number, order: number, spread = 0.6, width = 0.3) {
  return snap(clamp01((p - order * spread) / width));
}

export const palette = () => pixels.palette.map((k) => colors[k]);
export const hex = (k: ColorKey) => colors[k];

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Canvas sized to its CSS box with DPR handling. `onFrame` returns true while
 * it still needs frames; the loop sleeps otherwise and `wake()` restarts it.
 */
export class PixelCanvas {
  ctx: CanvasRenderingContext2D;
  W = 0;
  H = 0;
  cell = 20;
  cols = 0;
  rows = 0;
  private raf = 0;
  private running = false;
  private ro: ResizeObserver;

  constructor(
    public canvas: HTMLCanvasElement,
    private cellFor: (w: number) => number,
    private onFrame: (now: number) => boolean,
    private onResize?: (pc: PixelCanvas) => void,
  ) {
    this.ctx = canvas.getContext("2d")!;
    this.ro = new ResizeObserver(() => {
      this.resize();
      this.wake();
    });
    this.ro.observe(canvas);
    this.resize();
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = r.width;
    this.H = r.height;
    this.canvas.width = Math.max(1, Math.round(this.W * dpr));
    this.canvas.height = Math.max(1, Math.round(this.H * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cell = this.cellFor(this.W);
    this.cols = Math.ceil(this.W / this.cell);
    this.rows = Math.ceil(this.H / this.cell);
    this.onResize?.(this);
  }

  /** draw one square cell at grid (x, y), scaled around its centre */
  square(x: number, y: number, scale: number, color: string) {
    if (scale <= 0.01) return;
    const c = this.cell;
    const s = c * Math.min(scale, 1.04);
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x * c + (c - s) / 2, y * c + (c - s) / 2, s, s);
  }

  wake() {
    if (this.running) return;
    this.running = true;
    const loop = (now: number) => {
      const more = this.onFrame(now);
      if (more) this.raf = requestAnimationFrame(loop);
      else this.running = false;
    };
    this.raf = requestAnimationFrame(loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.running = false;
    this.ro.disconnect();
  }
}
