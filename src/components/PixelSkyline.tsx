"use client";

import { useEffect, useRef } from "react";
import { colors, services } from "@/content/site";
import { fmt, useI18n } from "@/i18n/I18nProvider";

/**
 * Footer skyline: building blocks keep dropping in and stacking into a
 * little pixel city. Click it and every block flies out of the city and
 * sorts itself into what we build (WEB · MOBILE · AI), holds, then the
 * city flickers away and starts building again.
 * (Our take on craft.wild.as's footer Tetris: decorative, no game.)
 */

// footprint of the blocks that drop in: slabs, towers and panels, not tetrominoes
const BLOCKS: [number, number][] = [
  [2, 1], [3, 1], [4, 1], [6, 1], [2, 2], [3, 2], [1, 3], [2, 3], [4, 2],
];

function hash(a: number) {
  const n = Math.sin(a * 12.9898) * 43758.5453;
  return n - Math.floor(n);
}

type Piece = { x: number; y: number; w: number; h: number; c: number };
type Mover = { sx: number; sy: number; tx: number; ty: number; d: number; from: string; to: string };

export function PixelSkyline({
  palette,
  className,
}: {
  /** block colours (hex) */
  palette: readonly string[];
  className?: string;
}) {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sortRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let cell = 10;
    let cols = 0;
    let rows = 0;
    let grid = new Int8Array(0); // 0 = empty, else palette index + 1
    let pieces: Piece[] = [];
    let phase: "build" | "flicker" | "sort" | "hold" = "build";
    let phaseT = 0;
    let tick = 0;
    let movers: Mover[] = [];
    let visible = true;
    let raf = 0;

    const col = (i: number) => palette[(i - 1) % palette.length];

    /** a few low buildings to start from */
    function seed() {
      grid = new Int8Array(cols * rows);
      let x = 0;
      while (x < cols) {
        const w = 3 + Math.floor(Math.random() * 5);
        if (Math.random() < 0.3) {
          x += w;
          continue;
        }
        const h = 1 + Math.floor(Math.random() * rows * 0.4);
        const c = 1 + Math.floor(Math.random() * palette.length);
        for (let cx = x; cx < Math.min(cols, x + w); cx++)
          for (let r = rows - h; r < rows; r++) grid[r * cols + cx] = c;
        x += w + (Math.random() < 0.5 ? 1 : 0);
      }
      pieces = [];
    }

    function hit(p: Piece, dy: number) {
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++) {
          const gx = p.x + x;
          const gy = p.y + y + dy;
          if (gy >= rows) return true;
          if (gy >= 0 && grid[gy * cols + gx]) return true;
        }
      return false;
    }

    function spawn() {
      const cap = Math.max(2, Math.round(cols / 30));
      if (pieces.length >= cap) return;
      const [w, h] = BLOCKS[(Math.random() * BLOCKS.length) | 0];
      pieces.push({
        x: (Math.random() * (cols - w + 1)) | 0,
        y: -h,
        w,
        h,
        c: 1 + Math.floor(Math.random() * palette.length),
      });
    }

    function stepBuild() {
      const still: Piece[] = [];
      let top = rows;
      for (const p of pieces) {
        if (hit(p, 1)) {
          for (let y = 0; y < p.h; y++)
            for (let x = 0; x < p.w; x++) {
              const gy = p.y + y;
              if (gy >= 0) grid[gy * cols + p.x + x] = p.c;
              top = Math.min(top, gy);
            }
        } else {
          p.y++;
          still.push(p);
        }
      }
      pieces = still;
      if (top <= 2) {
        phase = "flicker";
        phaseT = 0;
      }
      if (Math.random() < 0.35) spawn();
    }

    function drawCell(x: number, y: number, fill: string) {
      ctx!.fillStyle = fill;
      ctx!.fillRect(x, y, cell - 1, cell - 1);
    }

    function drawCity(flick = 0) {
      const fk = Math.floor(flick * 30);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const g = grid[r * cols + c];
          if (!g) continue;
          if (flick > 0 && hash(c * 7.1 + r * 3.3 + fk * 2.7) < flick) continue;
          drawCell(c * cell, r * cell, col(g));
          // lit windows
          if (hash(c * 3.7 + r * 9.1) < 0.08) {
            ctx!.fillStyle = "rgb(255 255 255 / 0.55)";
            ctx!.fillRect(c * cell + 2, r * cell + 2, cell - 5, cell - 5);
          }
        }
      if (flick === 0) for (const p of pieces) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
        if (p.y + y >= 0) drawCell((p.x + x) * cell, (p.y + y) * cell, col(p.c));
      }
    }

    /** targets: the service names rendered as pixel type, sized to fit */
    function wordTargets() {
      // Pixel lettering: the same short names in every language
      const label = services.map((s) => s.slug.toUpperCase());
      const sep = "  ";
      const text = label.join(sep);
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const oc = off.getContext("2d", { willReadFrequently: true })!;
      let fs = Math.floor(rows * 0.72);
      const font = (s: number) => `700 ${s}px ui-monospace, Menlo, Consolas, monospace`;
      oc.font = font(fs);
      while (fs > 5 && oc.measureText(text).width > cols * 0.92) oc.font = font(--fs);
      const total = oc.measureText(text).width;
      let x = (cols - total) / 2;
      const out: { x: number; y: number; c: string }[] = [];
      oc.textBaseline = "middle";
      label.forEach((word, i) => {
        oc.clearRect(0, 0, cols, rows);
        oc.fillStyle = "#000";
        oc.fillText(word, x, rows / 2 + 1);
        const d = oc.getImageData(0, 0, cols, rows).data;
        const c = colors[services[i].color];
        for (let y = 0; y < rows; y++)
          for (let xx = 0; xx < cols; xx++) if (d[(y * cols + xx) * 4 + 3] > 120) out.push({ x: xx, y, c });
        x += oc.measureText(word + sep).width;
      });
      return out;
    }

    function startSort() {
      if (phase === "sort" || phase === "hold" || !cols) return;
      // every block in the city (and in the air) becomes a loose pixel
      const loose: { x: number; y: number; c: string }[] = [];
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) if (grid[r * cols + c]) loose.push({ x: c, y: r, c: col(grid[r * cols + c]) });
      for (const p of pieces) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++)
        if (p.y + y >= 0) loose.push({ x: p.x + x, y: p.y + y, c: col(p.c) });
      loose.sort(() => Math.random() - 0.5);
      const targets = wordTargets();
      movers = targets.map((t, i) => {
        // short on pixels? extras rise up from the ground
        const s = loose[i] ?? { x: (Math.random() * cols) | 0, y: rows, c: col(1 + ((Math.random() * palette.length) | 0)) };
        return { sx: s.x, sy: s.y, tx: t.x, ty: t.y, d: (t.x / cols) * 0.35 + Math.random() * 0.25, from: s.c, to: t.c };
      });
      grid = new Int8Array(cols * rows);
      pieces = [];
      phase = reduced ? "hold" : "sort";
      phaseT = performance.now();
      if (reduced) render(performance.now());
    }
    sortRef.current = startSort;

    function drawMovers(now: number) {
      const t = reduced ? 9 : (now - phaseT) / 1000;
      let done = true;
      for (const m of movers) {
        const k = Math.max(0, Math.min(1, (t - m.d) / 0.8));
        if (k < 1) done = false;
        const e = 1 - (1 - k) ** 3;
        const x = Math.round(m.sx + (m.tx - m.sx) * e);
        const y = Math.round(m.sy + (m.ty - m.sy) * e);
        drawCell(x * cell, y * cell, k > 0.75 ? m.to : m.from);
      }
      return done;
    }

    function render(now: number) {
      ctx!.clearRect(0, 0, W, H);
      if (phase === "build") drawCity();
      else if (phase === "flicker") {
        phaseT += 0.04;
        drawCity(Math.min(1, phaseT));
        if (phaseT >= 1) {
          seed();
          phase = "build";
        }
      } else if (phase === "sort") {
        if (drawMovers(now)) {
          phase = "hold";
          phaseT = now;
        }
      } else {
        drawMovers(now);
        if (!reduced && now - phaseT > 3200) {
          // pour the letters back into the grid, then flicker them out
          for (const m of movers) {
            const idx = palette.findIndex((p) => p === m.from);
            grid[m.ty * cols + m.tx] = idx >= 0 ? idx + 1 : 1;
          }
          movers = [];
          phase = "flicker";
          phaseT = 0;
        }
      }
    }

    function size() {
      const r = canvas!.getBoundingClientRect();
      if (r.width < 2) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = r.height;
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = W < 640 ? 7 : 10;
      cols = Math.ceil(W / cell);
      rows = Math.floor(H / cell);
      phase = "build";
      movers = [];
      seed();
      render(performance.now());
    }

    const loop = (now: number) => {
      if (visible) {
        tick++;
        if (phase === "build" && tick % 4 === 0) stepBuild();
        render(now);
      }
      raf = requestAnimationFrame(loop);
    };

    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(canvas);
    if (!reduced) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      sortRef.current = () => {};
    };
  }, [palette]);

  return (
    <button
      type="button"
      onClick={() => sortRef.current()}
      aria-label={fmt(t.contact.skylineAria, { list: services.map((s) => t.services.items[s.slug].title).join(", ") })}
      className={`group relative block w-full cursor-pointer ${className ?? ""}`}
    >
      <canvas ref={canvasRef} aria-hidden className="block h-full w-full" />
      <span className="meta pointer-events-none absolute top-0 end-[var(--gutter)] text-night-mute opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        {t.contact.clickToSort}
      </span>
    </button>
  );
}
