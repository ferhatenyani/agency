"use client";

import { useEffect, useRef } from "react";
import { colors, pixelField } from "@/content/site";

/**
 * Pixel field (after craft.wild.as, rebuilt for this site).
 *
 * A grid of square pixels carrying a "heat" value. Heat maps to colour bands
 * (navy → cobalt → sun → orange → pink → lime core), so whatever is hot glows.
 *  - The ribbon: a drifting, noise-driven wave of pixels (diagonal in the hero) with
 *    a dithered, eroding edge; scroll shifts its phase. It sits at a base heat.
 *  - The cursor pours heat into the grid as it moves (a soft gaussian brush
 *    stamped along its path), which paints a glowing thermal trail anywhere
 *    on the canvas and heats the ribbon up where it passes. Heat fades fast.
 *  - A press drops a hot burst and sends a heat ring outward. On touch screens a
 *    tap does this (no hover, and drags/scrolls do nothing).
 *
 *  variant "hero": the canvas covers the whole hero; the pixels fill a lopsided
 *    dumbbell: a blob top-left, a larger blob bottom-right, joined by a narrow
 *    S-curved neck. Cores are solid (with some 2×2 macro pixels) and dissolve
 *    into ordered dither and half-size pixels at the rim; each blob has one
 *    hard-cropped edge, the neck carries travelling dashes, and a few orphan
 *    pixels float outside. The outline itself is never drawn. Copy marked `data-pxsafe` stays clear of pixels. When the visitor goes idle, a pixel mouse-pointer
 *    crawls across, leaves a heat trail and "clicks".
 *  variant "band": horizontal ribbon filling the canvas, used as a divider.
 *  tint: hex colour every pixel blends toward (contact form chips).
 */
type Props = {
  variant?: "hero" | "band";
  tint?: string | null;
  className?: string;
  /** hex colours from coolest to hottest; defaults to pixelField.bands */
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

/** layout box of `el` relative to `root`, ignoring CSS transforms (reveal animations) */
function layoutRect(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

// classic mouse pointer: 1 = outline, 2 = fill
const ARROW = [
  "1",
  "11",
  "121",
  "1221",
  "12221",
  "122221",
  "1222221",
  "12222221",
  "122222221",
  "1222211111",
  "1221221",
  "121 1221",
  "11  1221",
  "     1221",
  "     111",
];

// 4×4 ordered-dither matrix, thresholds in 0..1
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

const IDLE_MS = 4500; // quiet time before the pixel pointer shows up
const IDLE_GAP = 3500; // pause between two passes
const MIN_HEAT = 0.3; // below this a cell is not drawn
const DECAY = 0.878; // per frame: short, fast-fading trail
const BRUSH_AMT = 0.16; // heat per stamp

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
    const N = palette.length;
    // heat thresholds per colour, coolest first; the last (hottest) band is the core
    const thr = palette.map((_, k) => MIN_HEAT + (k / (N - 1)) * 0.58);
    const colorOf = (v: number) => {
      let k = 0;
      while (k < N - 1 && v >= thr[k + 1]) k++;
      return k;
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hero = variant === "hero";
    const root = hero ? (canvas.closest("section") as HTMLElement | null) : null;

    let W = 0;
    let H = 0;
    let cell = 16;
    let cols = 0;
    let rows = 0;
    let colCenter = new Float32Array(0); // wave centre per column (recomputed per frame)
    let colThick = new Float32Array(0);
    let blocked = new Uint8Array(0); // safe zones: never drawn
    let heat = new Float32Array(0);
    let jitter = new Float32Array(0); // fixed per-cell dither for ragged trail edges
    // hero, per frame: band index, pixel scale (0 normal, 1 half, 2 macro 2×2 origin, 3 covered) and field value
    let rbArr = new Int8Array(0);
    let kindArr = new Uint8Array(0);
    let fArr = new Float32Array(0);
    let tintMix = 0;
    let tintRgb: [number, number, number] | null = null;
    let visible = true;
    let lastInput = performance.now();
    let lastFrame = 0;
    let sig = 6; // brush radius, in cells

    const pointer = { x: -1, y: -1, px: -1, py: -1, active: false };
    const ripples: { x: number; y: number; t0: number }[] = [];
    const bot = { on: false, x: 0, y: 0, px: -1, py: -1, dir: 1, clickX: 0, clicked: false, pauseUntil: 0 };

    /** gaussian heat stamp at canvas px (x, y) */
    function dep(x: number, y: number, amt: number, s: number) {
      const cc = x / cell;
      const cr = y / cell;
      const rad = Math.ceil(s * 1.6);
      const inv = 1 / (2 * s * s * 0.18);
      for (let dr = -rad; dr <= rad; dr++)
        for (let dc = -rad; dc <= rad; dc++) {
          const c = (cc + dc) | 0;
          const r = (cr + dr) | 0;
          if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
          const dx = c + 0.5 - cc;
          const dy = r + 0.5 - cr;
          const w = Math.exp(-(dx * dx + dy * dy) * inv);
          if (w < 0.02) continue;
          const id = r * cols + c;
          heat[id] = Math.min(1, heat[id] + amt * w);
        }
    }

    /** stamp along the path since the last frame, so a fast flick stays continuous */
    function stroke(p: { x: number; y: number; px: number; py: number }, s: number) {
      if (p.px < 0) {
        p.px = p.x;
        p.py = p.y;
      }
      const dx = p.x - p.px;
      const dy = p.y - p.py;
      const steps = Math.max(1, Math.min(48, Math.round(Math.hypot(dx, dy) / (cell * 0.8))));
      for (let k = 1; k <= steps; k++) dep(p.px + (dx * k) / steps, p.py + (dy * k) / steps, BRUSH_AMT, s);
      p.px = p.x;
      p.py = p.y;
    }

    function build() {
      blocked = new Uint8Array(cols * rows);
      if (!root) return;
      const canvasBox = layoutRect(canvas!, root);
      // safe zones with a dithered 1–2 cell falloff
      for (const el of root.querySelectorAll<HTMLElement>("[data-pxsafe]")) {
        if (!el.offsetWidth) continue;
        const r = layoutRect(el, root);
        const x0 = (r.x - canvasBox.x) / cell;
        const y0 = (r.y - canvasBox.y) / cell;
        const x1 = x0 + r.w / cell;
        const y1 = y0 + r.h / cell;
        for (let y = Math.max(0, Math.floor(y0) - 3); y < Math.min(rows, Math.ceil(y1) + 3); y++)
          for (let x = Math.max(0, Math.floor(x0) - 3); x < Math.min(cols, Math.ceil(x1) + 3); x++) {
            const dist = Math.max(Math.max(x0 - (x + 1), x - x1, 0), Math.max(y0 - (y + 1), y - y1, 0));
            if (dist < 0.5 || (dist < 2.5 && hash(x, y, seed + 9) > (dist - 0.5) / 2)) blocked[y * cols + x] = 1;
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
      sig = Math.max(3.5, 96 / cell); // ~100px brush whatever the cell size
      cols = Math.ceil(W / cell);
      rows = Math.ceil(H / cell);
      heat = new Float32Array(cols * rows);
      jitter = new Float32Array(cols * rows);
      rbArr = new Int8Array(cols * rows);
      kindArr = new Uint8Array(cols * rows);
      fArr = new Float32Array(cols * rows);
      colCenter = new Float32Array(cols);
      colThick = new Float32Array(cols);
      for (let i = 0; i < jitter.length; i++) jitter[i] = (hash(i % cols, (i / cols) | 0, seed + 5) - 0.5) * 0.12;
      build();
    }

    /** moves the idle pointer one frame; returns it while it is on screen */
    function stepBot(time: number, dt: number) {
      if (!hero || reduced) return null;
      const idle = !pointer.active && visible && time - lastInput > IDLE_MS;
      if (!bot.on) {
        if (!idle) return null;
        bot.on = true;
        bot.dir = Math.random() < 0.5 ? 1 : -1;
        bot.y = H * (0.2 + Math.random() * 0.5);
        bot.x = bot.dir > 0 ? -cell * 6 : W + cell * 2;
        bot.px = -1;
        bot.clickX = W * (0.3 + Math.random() * 0.4);
        bot.clicked = false;
        bot.pauseUntil = 0;
      }
      if (time < bot.pauseUntil) return bot;
      if (!bot.clicked && (bot.clickX - bot.x) * bot.dir <= 0) {
        bot.clicked = true;
        bot.pauseUntil = time + 520;
        ripples.push({ x: bot.x, y: bot.y, t0: time + 260 });
        return bot;
      }
      bot.x += bot.dir * Math.min(dt, 50) * 0.16;
      bot.y += Math.sin(time / 420) * 0.25;
      if (bot.x > W + cell * 8 || bot.x < -cell * 8) {
        bot.on = false;
        lastInput = time - IDLE_MS + IDLE_GAP;
        return null;
      }
      return bot;
    }

    function drawBot() {
      const s = Math.max(3, Math.round(cell * 0.38));
      const ox = Math.round(bot.x / s) * s;
      const oy = Math.round(bot.y / s) * s;
      const pressed = bot.clicked && performance.now() < bot.pauseUntil;
      for (let r = 0; r < ARROW.length; r++) {
        const row = ARROW[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch === " ") continue;
          ctx!.fillStyle = ch === "1" ? colors.ink : pressed ? colors.lime : "#ffffff";
          ctx!.fillRect(ox + c * s, oy + r * s, s, s);
        }
      }
    }

    /** draws one frame; returns true while something is still settling */
    function draw(time: number) {
      const dt = lastFrame ? time - lastFrame : 16;
      lastFrame = time;
      let busy = false;
      ctx!.clearRect(0, 0, W, H);

      const target = tintRef.current ? 1 : 0;
      if (tintRef.current) tintRgb = hexToRgb(tintRef.current);
      tintMix = reduced ? target : tintMix + (target - tintMix) * 0.08;
      if (Math.abs(target - tintMix) > 0.005) busy = true;
      else tintMix = target;

      // 1. fade, then add this frame's heat
      let warm = false;
      for (let i = 0; i < heat.length; i++) {
        if (heat[i] === 0) continue;
        heat[i] *= reduced ? 0 : DECAY;
        if (heat[i] < 0.003) heat[i] = 0;
        else warm = true;
      }
      if (warm) busy = true;

      if (pointer.active && !reduced) {
        stroke(pointer, sig); // resting cursor keeps a steady hot blob
        busy = true;
      }

      const tip = stepBot(time, dt);
      if (tip) {
        busy = true;
        stroke({ x: tip.x + cell * 0.6, y: tip.y + cell * 1.2, px: tip.px, py: tip.py }, sig * 0.75);
        tip.px = tip.x + cell * 0.6;
        tip.py = tip.y + cell * 1.2;
      }

      // press: heat ring travelling outward
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const age = (time - r.t0) / 1000;
        busy = true;
        if (age < 0) continue;
        if (age > 1.1) {
          ripples.splice(i, 1);
          continue;
        }
        const radius = age * 560;
        const v = 0.95 * (1 - age / 1.1);
        const c0 = Math.max(0, Math.floor((r.x - radius - cell * 2) / cell));
        const c1 = Math.min(cols - 1, Math.ceil((r.x + radius + cell * 2) / cell));
        const r0 = Math.max(0, Math.floor((r.y - radius - cell * 2) / cell));
        const r1 = Math.min(rows - 1, Math.ceil((r.y + radius + cell * 2) / cell));
        for (let y = r0; y <= r1; y++)
          for (let x = c0; x <= c1; x++) {
            const d = Math.hypot((x + 0.5) * cell - r.x, (y + 0.5) * cell - r.y);
            if (Math.abs(d - radius) < cell * 1.1) {
              const id = y * cols + x;
              if (v > heat[id]) heat[id] = v;
            }
          }
      }

      // 2. paint: the shape sits at its band's heat, cursor heat adds on top
      const t = reduced ? 0 : time * pixelField.speed;
      const sp = reduced ? 0 : (canvas!.getBoundingClientRect().top / window.innerHeight) * 0.6;

      // hero shape: a lopsided dumbbell. Two organic blobs (top-left, larger one
      // bottom-right) joined by a narrow S-curved neck. Everything is in px and
      // drifts slowly with t / scroll so the silhouette breathes.
      const wob = (k: number) => (noise(t * 1.5 + k * 3.1, sp + k, seed + 20) - 0.5) * 2; // -1..1
      // Portrait screens (phones, upright tablets) get their own composition: the
      // dumbbell runs top-to-bottom and both masses bleed off the screen edges
      // (top one off the left, bottom one off the right). The edges do the cropping there.
      const portrait = H > W;
      const S = portrait ? W : H; // scale for sideways neck kicks
      const A = portrait
        ? { x: W * (0.06 + wob(1) * 0.015), y: H * (0.36 + wob(2) * 0.008), rx: W * 0.36, ry: H * 0.085 }
        : { x: W * (0.17 + wob(1) * 0.01), y: H * (0.3 + wob(2) * 0.015), rx: W * 0.125, ry: H * 0.17 };
      const B = portrait
        ? { x: W * (0.96 + wob(3) * 0.015), y: H * (0.6 + wob(4) * 0.008), rx: W * 0.4, ry: H * 0.085 }
        : { x: W * (0.8 + wob(3) * 0.01), y: H * (0.72 + wob(4) * 0.015), rx: W * 0.16, ry: H * 0.17 };
      const neckR = portrait ? W * (0.085 + wob(5) * 0.01) : H * (0.065 + wob(5) * 0.008);
      // neck: an uneven, slightly jagged path from A's lower-right to B's upper-left.
      // Each kink is pushed sideways off the straight line, and the width pinches
      // and swells from kink to kink. Kinks jitter slightly over time.
      const P0x = portrait ? A.x + A.rx * 0.55 : A.x + A.rx * 0.75;
      const P0y = portrait ? A.y + A.ry * 0.55 : A.y + A.ry * 0.35;
      const P3x = portrait ? B.x - B.rx * 0.6 : B.x - B.rx * 0.8;
      const P3y = portrait ? B.y - B.ry * 0.55 : B.y - B.ry * 0.35;
      const lx = P3x - P0x, ly = P3y - P0y;
      const ll = Math.hypot(lx, ly) || 1;
      const perpX = -ly / ll, perpY = lx / ll;
      const KS = [0, 0.17, 0.35, 0.5, 0.67, 0.83, 1]; // where the kinks sit along the line
      const KO = [0, 0.04, -0.025, 0.045, -0.015, 0.03, 0]; // sideways kick, × S (kept gentle: uneven, not a bolt)
      const KW = [1.1, 0.75, 1.0, 0.65, 0.95, 0.8, 1.1]; // width at each kink, × neckR
      const SEG = KS.length - 1;
      const nx = new Float32Array(SEG + 1);
      const ny = new Float32Array(SEG + 1);
      for (let k = 0; k <= SEG; k++) {
        const off = S * (KO[k] + (k > 0 && k < SEG ? wob(20 + k) * 0.01 : 0)) * (portrait ? 1.6 : 1);
        nx[k] = P0x + lx * KS[k] + perpX * off;
        ny[k] = P0y + ly * KS[k] + perpY * off;
      }
      let nMinX = Infinity, nMaxX = -Infinity;
      for (let k = 0; k <= SEG; k++) {
        nMinX = Math.min(nMinX, nx[k] - neckR * 2);
        nMaxX = Math.max(nMaxX, nx[k] + neckR * 2);
      }
      type Lobe = { x: number; y: number; rx: number; ry: number };
      const lobe = (px: number, py: number, l: Lobe) => {
        const dx = (px - l.x) / l.rx, dy = (py - l.y) / l.ry;
        return Math.sqrt(dx * dx + dy * dy);
      };
      const L = (dx: number, dy: number, rx: number, ry: number, o: { x: number; y: number }, k: number): Lobe => ({
        x: o.x + W * (dx + wob(k) * 0.012),
        y: o.y + H * (dy + wob(k + 0.5) * 0.015),
        rx: W * rx,
        ry: H * ry,
      });
      const LA1 = portrait ? L(0.2, -0.045, 0.15, 0.05, A, 11) : L(0.1, -0.06, 0.075, 0.11, A, 11); // shoulder up and right
      const LA2 = portrait ? L(0.04, 0.07, 0.17, 0.045, A, 12) : L(-0.07, 0.13, 0.065, 0.1, A, 12); // heel hanging down
      const LB1 = portrait ? L(-0.26, 0.055, 0.15, 0.04, B, 13) : L(-0.12, 0.13, 0.075, 0.08, B, 13); // low foot reaching left
      const LB2 = portrait ? L(-0.1, -0.07, 0.15, 0.045, B, 14) : L(0.05, -0.16, 0.07, 0.09, B, 14); // hump on top
      const LB3 = portrait ? L(-0.02, 0.085, 0.14, 0.035, B, 15) : L(0.14, 0.1, 0.05, 0.07, B, 15); // knuckle underneath
      const LB4 = portrait ? L(0.0, 0.095, 0.24, 0.016, B, 18) : L(0.19, 0.075, 0.075, 0.03, B, 18); // spear, out to the right
      const BITE_A = portrait ? L(0.3, -0.06, 0.08, 0.03, A, 16) : L(-0.12, -0.08, 0.05, 0.07, A, 16); // notch out of the top blob
      const BITE_B = portrait ? L(-0.2, 0.1, 0.07, 0.03, B, 17) : L(0.02, 0.2, 0.06, 0.06, B, 17); // notch out of the bottom blob
      // which part is nearest (0 top blob, 1 bottom blob, 2 neck) and where along the neck (0..1)
      let comp = 0;
      let along = 0;
      /** normalised distance to the shape: < 1 inside, 1 on the outline */
      const field = (px: number, py: number) => {
        const ax = (px - A.x) / A.rx, ay = (py - A.y) / A.ry;
        const bx = (px - B.x) / B.rx, by = (py - B.y) / B.ry;
        // each mass is a cluster of lobes, with a bite taken out, so neither reads as an ellipse
        const fa = Math.min(Math.sqrt(ax * ax + ay * ay), lobe(px, py, LA1), lobe(px, py, LA2));
        const fb = Math.min(Math.sqrt(bx * bx + by * by), lobe(px, py, LB1), lobe(px, py, LB2), lobe(px, py, LB3), lobe(px, py, LB4));
        let f = Math.max(fa, 2 - lobe(px, py, BITE_A));
        comp = 0;
        const fb2 = Math.max(fb, 2 - lobe(px, py, BITE_B));
        if (fb2 < f) {
          f = fb2;
          comp = 1;
        }
        if (px > nMinX && px < nMaxX) {
          let best = Infinity;
          let bestS = 0;
          let bestW = 1;
          for (let k = 0; k < SEG; k++) {
            const sx = nx[k + 1] - nx[k], sy = ny[k + 1] - ny[k];
            const q = Math.max(0, Math.min(1, ((px - nx[k]) * sx + (py - ny[k]) * sy) / (sx * sx + sy * sy)));
            const dx = px - nx[k] - sx * q, dy = py - ny[k] - sy * q;
            const d2 = dx * dx + dy * dy;
            if (d2 < best) {
              best = d2;
              bestS = KS[k] + (KS[k + 1] - KS[k]) * q;
              bestW = KW[k] + (KW[k + 1] - KW[k]) * q;
            }
          }
          const fn = Math.sqrt(best) / (neckR * bestW);
          if (fn < f) {
            f = fn;
            comp = 2;
            along = bestS;
          }
        }
        return f;
      };
      // hard crops: the top blob is sliced flat along its top, the bottom blob dead straight on its right
      // (portrait: no inner crops, the screen edges crop instead)
      const cropTop = portrait ? -Infinity : A.y - A.ry * 0.62;
      // (only the upper part is cropped, so the spear below it pokes out past the cut)
      const cropRight = portrait ? Infinity : B.x + B.rx * 0.74;
      const cropRightUntil = B.y + H * 0.04;
      const shimmer = (noise(t * 6, 0.5, seed + 33) - 0.5) * 0.12;

      if (hero) {
        // pass 1: decide every cell
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const id = y * cols + x;
            rbArr[id] = -1;
            kindArr[id] = 0;
            fArr[id] = 9;
            if (blocked[id]) continue;
            const px = (x + 0.5) * cell;
            const py = (y + 0.5) * cell;
            const h0 = hash(x, y, seed);
            // two octaves of edge noise: big lumps plus a finer ragged fringe
            const f =
              field(px, py) +
              (noise(x * 0.09, y * 0.09 + t * 3, seed + 2) - 0.5) * 0.6 +
              (noise(x * 0.3, y * 0.3 + t * 6, seed + 5) - 0.5) * 0.3;
            const cropped = (comp === 0 && py < cropTop) || (comp === 1 && px > cropRight && py < cropRightUntil);
            let on = false;
            if (f < 1.25 && !cropped) {
              // ordered (Bayer) dither: solid core dissolving into checker patterns at the rim
              const fill = Math.max(0, Math.min(1, (1.2 - f) / 0.75));
              on = BAYER[(y & 3) * 4 + (x & 3)] < fill + shimmer && h0 > 0.04;
              // the neck is a dashed conduit: bands of pixels travel from the top blob to the bottom one
              if (on && comp === 2 && f > 0.25) on = ((along * 16 - time * 0.0005) % 1 + 1) % 1 < 0.58;
              if (on && f > 0.95 && h0 > 0.55) kindArr[id] = 1; // tiny half-pixels on the rim
            } else if (f > 1.4 && f < 3.2 && py > Math.max(96, H * 0.12)) {
              // (never up in the top bar strip)
              // orphans: a few loose pixels and 2–3 pixel clusters drifting well outside the shape
              const cx = (x / 4) | 0;
              const cy = (y / 4) | 0;
              if (hash(cx, cy, seed + 31) > 0.972 && hash(x, y, seed + 32) > 0.6 && noise(x * 0.5, y * 0.5 + t * 10, seed + 34) > 0.35) {
                on = true;
                if (h0 > 0.7) kindArr[id] = 1;
              }
            }
            if (!on) continue;
            fArr[id] = f;
            const pos = noise(x * 0.12 + t * 3, y * 0.12 + sp * 2, seed + 3) * 1.25 - 0.12 + (f - 0.5) * 0.2;
            let rb = Math.max(0, Math.min(N - 1, Math.floor(pos * N)));
            if (f > 0.9 && h0 > 0.97) rb = (rb + 3) % N; // spark pixels near the rim
            rbArr[id] = rb;
          }
        }
        // pass 2: merge some 2×2 groups deep in the cores into macro pixels
        for (let y = 0; y + 1 < rows; y += 2)
          for (let x = 0; x + 1 < cols; x += 2) {
            const a = y * cols + x;
            const ids = [a, a + 1, a + cols, a + cols + 1];
            if (hash(x >> 1, y >> 1, seed + 40) > 0.4) continue;
            if (!ids.every((i) => rbArr[i] >= 0 && fArr[i] < 0.55 && kindArr[i] === 0)) continue;
            kindArr[a] = 2;
            for (let k = 1; k < 4; k++) {
              kindArr[ids[k]] = 3;
              rbArr[ids[k]] = -1;
            }
          }
      }

      if (!hero) {
        for (let x = 0; x < cols; x++) {
          const u = (x + 0.5) / cols;
          colCenter[x] = 0.5 + (noise(u * 3 + t, 1.7 + sp, seed) - 0.5) * 0.55;
          colThick[x] = 0.42 + noise(u * 2.4 - t, 5.1, seed + 1) * 0.35;
        }
      }
      const gap = cell > 14 ? 2 : 1.5;
      for (let y = 0; y < rows; y++) {
        const v0 = (y + 0.5) / rows;
        for (let x = 0; x < cols; x++) {
          const id = y * cols + x;
          if (blocked[id]) continue;
          let rb = -1;
          const h0 = hash(x, y, seed);
          if (hero) rb = rbArr[id];
          else if (h0 >= 0.035) {
            const d = (v0 - colCenter[x]) / colThick[x];
            const ad = Math.abs(d);
            // dithered, eroding edge: the further out, the fewer pixels survive
            const erode = 0.62 + noise(x * 0.35, y * 0.35 + t * 6, seed + 2) * 0.5;
            if (ad <= erode + 0.25 && !(ad > erode && h0 > 1 - (erode + 0.25 - ad) * 4)) {
              const pos = (d + 1) / 2 + (noise(x * 0.18 + t * 3, y * 0.18 + sp * 2, seed + 3) - 0.5) * 0.45;
              rb = Math.max(0, Math.min(N - 1, Math.floor(pos * N)));
              if (ad > erode * 0.8 && h0 > 0.97) rb = (rb + 3) % N; // spark pixels near the edge
            }
          }
          const ht = heat[id];
          let v: number;
          if (rb >= 0) v = thr[rb] + 0.02 + ht * 0.9;
          else {
            if (ht < 0.05) continue;
            v = ht * 0.9 + jitter[id];
            if (v < MIN_HEAT) continue;
          }
          let [cr, cg, cb] = palette[colorOf(v)];
          if (tintRgb && tintMix > 0.01) {
            const m = tintMix * (0.6 + jitter[id] * 3);
            cr += (tintRgb[0] - cr) * m;
            cg += (tintRgb[1] - cg) * m;
            cb += (tintRgb[2] - cb) * m;
          }
          ctx!.fillStyle = `rgb(${cr | 0} ${cg | 0} ${cb | 0})`;
          const kind = hero && rb >= 0 ? kindArr[id] : 0;
          if (kind === 2) ctx!.fillRect(x * cell, y * cell, cell * 2 - gap, cell * 2 - gap);
          else if (kind === 1) {
            const sz = Math.round((cell - gap) / 2);
            const off = jitter[id] > 0 ? cell - gap - sz : 0; // tucked into a corner of its cell
            ctx!.fillRect(x * cell + off, y * cell + (jitter[id] > 0.03 ? 0 : off), sz, sz);
          } else ctx!.fillRect(x * cell, y * cell, cell - gap, cell - gap);
        }
      }

      if (tip) drawBot();
      return busy || (visible && !reduced); // the wave keeps drifting while on screen
    }

    // render loop that only runs while something is moving or cooling down
    let raf = 0;
    let running = false;
    const loop = (time: number) => {
      if (draw(time)) raf = requestAnimationFrame(loop);
      else {
        running = false;
        lastFrame = 0;
      }
    };
    const wake = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    wakeRef.current = wake;

    resize();
    draw(performance.now());
    wake();

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);
    if (root) root.querySelectorAll("[data-pxsafe],[data-pxband]").forEach((el) => ro.observe(el));
    document.fonts?.ready.then(() => {
      resize();
      draw(performance.now());
    });

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    io.observe(canvas);

    const idleTimer =
      hero && !reduced
        ? window.setInterval(() => {
            if (visible && !pointer.active && performance.now() - lastInput > IDLE_MS) wake();
          }, 1000)
        : 0;

    // tracked on the window, so copy layered above the canvas does not block the trail
    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      return { x, y, inside: x >= 0 && y >= 0 && x <= r.width && y <= r.height };
    };
    const onMove = (e: PointerEvent) => {
      lastInput = performance.now();
      if (e.pointerType !== "mouse") return;
      if (bot.on) bot.on = false;
      const p = local(e);
      if (!p.inside) {
        if (pointer.active) {
          pointer.active = false;
          pointer.px = -1;
          wake(); // let the trail cool down
        }
        return;
      }
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.active = true;
      wake();
    };
    const press = (e: PointerEvent) => {
      if (reduced) return;
      const p = local(e);
      if (!p.inside) return;
      if ((e.target as Element | null)?.closest?.("a,button,input,textarea,select,label")) return;
      bot.on = false;
      dep(p.x, p.y, 1, sig * 2.2); // hot burst
      ripples.push({ x: p.x, y: p.y, t0: performance.now() });
      wake();
    };
    // touch / pen: only a clean tap counts, so scrolling or dragging stays quiet
    let tap: { id: number; x: number; y: number; t: number } | null = null;
    const onDown = (e: PointerEvent) => {
      lastInput = performance.now();
      if (e.pointerType === "mouse") return press(e);
      tap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
    };
    const onUp = (e: PointerEvent) => {
      lastInput = performance.now();
      const d = tap;
      tap = null;
      if (!d || d.id !== e.pointerId || e.pointerType === "mouse") return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || e.timeStamp - d.t > 500) return;
      press(e);
    };
    const onCancel = () => {
      tap = null; // the browser took the gesture for scrolling
    };
    const onLeaveWindow = () => {
      pointer.active = false;
      pointer.px = -1;
      wake();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onCancel, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveWindow);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(idleTimer);
      wakeRef.current = () => {};
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
    };
  }, [variant, bands, seed]);

  return <canvas ref={canvasRef} aria-hidden className={`block h-full w-full touch-pan-y ${className ?? ""}`} />;
}
