// Shared toolkit for the three service films (reel-web, reel-mobile, reel-ai).
// Same world as reel/film.js: paper / night, two faces, block-built interfaces, giant words.
// Everything here is a pure function of its arguments: no state between frames.
import * as M from '../reel/lib/motion.js';

export { M };
const { W, H, BLEED: B, FORMAT, E, TAU, prog, lerp, clamp, springU, SPRING, font, layout, rrect } = M;

export const C = {
  night: '#0c0c0b', night2: '#1d1d1a', night3: '#272723', paper: '#efeeea', paper2: '#dddcd5',
  ink: '#0e0e0d', mute: '#8b8a85', dot: '#ff5436',
  sky: '#39a7ff', mint: '#3ee0a0', lime: '#c6f432', sun: '#ffc92e', pink: '#ffa8d2', cobalt: '#2b3bff',
};
export const D = (size, w = 400) => font(size, w, 'Display');
export const MONO = (size, w = 400) => font(size, w, 'UI');
export const FONTS = [D(100), D(100, 300), D(100, 500), MONO(40)];

export const P = FORMAT.portrait, Q = FORMAT.square;
export const FW = W + 2 * B;
export const X = P || Q ? 64 : 96;
export const pick = (land, port, sq = port) => (P ? port : Q ? sq : land);
export const logLerp = (a, b, p) => a * (b / a) ** p;
export const WP = E.bezier(0.7, 0, 0.2, 1);

export const box = (ctx, x, y, w, h, r, color) => { rrect(ctx, x, y, w, h, r); ctx.fillStyle = color; ctx.fill(); };
export const disc = (ctx, x, y, r, color) => { if (r <= 0) return; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill(); };
export function fill(ctx, color) { ctx.fillStyle = color; ctx.fillRect(-B, 0, FW, H); }

function mark(ctx, x, y, k, color, path, lw = 7) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath();
  path.forEach(([px, py, move]) => (move ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
}
export const tick = (ctx, x, y, k, color) => mark(ctx, x, y, k, color, [[-14, 1, 1], [-4, 12], [15, -11]]);
export const cross = (ctx, x, y, k, color) => mark(ctx, x, y, k, color, [[-11, -11, 1], [11, 11], [11, -11, 1], [-11, 11]]);
export const arrow = (ctx, x, y, k, color) => mark(ctx, x, y, k, color, [[-16, 0, 1], [16, 0], [4, -12, 1], [16, 0], [4, 12]], 5);

// A line of type rising out of its own baseline, glyph by glyph. exit (0..1) drops it back out.
export function rise(ctx, str, x, base, size, color, u, u0, { weight = 400, track = -0.045, step = 0.035, exit = 0, align = 'left' } = {}) {
  const f = D(size, weight), L = layout(ctx, str, f, track * size);
  if (u < u0 || exit >= 1) return L;
  const x0 = align === 'center' ? x - L.width / 2 : align === 'right' ? x - L.width : x;
  ctx.save();
  ctx.beginPath(); ctx.rect(-B, base - size * 0.95, FW, size * 1.22); ctx.clip();
  ctx.font = f; ctx.fillStyle = color; ctx.textAlign = 'left';
  L.glyphs.forEach((g, i) => {
    const k = springU(u, u0 + i * step, SPRING.snappy);
    ctx.fillText(g.ch, x0 + g.x, base + (1 - k) * size * 1.15 + E.inCubic(exit) * size * 1.25);
  });
  ctx.restore();
  return L;
}

// Plain text helpers
export function say(ctx, str, x, y, size, color, { weight = 400, align = 'left', mono = false, track = -0.02, alpha = 1 } = {}) {
  if (alpha <= 0) return 0;
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.font = mono ? MONO(size, weight) : D(size, weight); ctx.fillStyle = color; ctx.textAlign = align;
  ctx.letterSpacing = `${mono ? 0 : track * size}px`;
  ctx.fillText(str, x, y);
  const w = ctx.measureText(str).width; ctx.restore();
  return w;
}
// Pill label; k scales it in from its own centre. Returns its width.
export function chip(ctx, str, x, y, { size = 30, bg = C.ink, fg = C.paper, k = 1, mono = true, pad = 0.75, align = 'left' } = {}) {
  ctx.save(); ctx.font = mono ? MONO(size) : D(size); const tw = ctx.measureText(str).width; ctx.restore();
  const w = tw + size * pad * 2, h = size * 1.9, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  if (k <= 0) return w;
  ctx.save(); ctx.translate(x0 + w / 2, y); ctx.scale(k, k);
  box(ctx, -w / 2, -h / 2, w, h, h / 2, bg);
  ctx.font = mono ? MONO(size) : D(size); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(str, 0, size * 0.36);
  ctx.restore();
  return w;
}

// ------------------------------------------------------------------ code card
// lines: strings; n: characters typed so far; keywords repaint in `accent`.
const KW = /\b(export|default|async|function|const|await|return|import|from|type|if|for|of|new|true|false)\b/g;
const STR = /(['"`]).*?\1/g;
export function code(ctx, x, y, w, h, lines, n, { accent = C.sky, fs = 40, lh = 1.75, title = '', caret = true } = {}) {
  box(ctx, x, y, w, h, 30, C.night3);
  const top = title ? 92 : 64;
  if (title) {
    [0, 1, 2].forEach((i) => disc(ctx, x + 44 + i * 30, y + 46, 9, '#45453f'));
    say(ctx, title, x + 150, y + 56, fs * 0.62, C.mute, { mono: true });
  }
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.font = MONO(fs); const cw = ctx.measureText('0').width, L = fs * lh;
  let left = n, cx = x + 50, cy = y + top + fs;
  lines.forEach((line, i) => {
    if (left < 0) return;
    const s = line.slice(0, Math.max(0, left)), yy = y + top + fs + i * L, x0 = x + 50;
    ctx.fillStyle = C.paper; ctx.textAlign = 'left'; ctx.fillText(s, x0, yy);
    const paint = (re, col) => { for (const m of line.matchAll(re)) { const k = s.slice(m.index, m.index + m[0].length); if (!k) continue; ctx.fillStyle = C.night3; ctx.fillRect(x0 + m.index * cw - 1, yy - fs * 0.9, k.length * cw + 2, fs * 1.25); ctx.fillStyle = col; ctx.fillText(k, x0 + m.index * cw, yy); } };
    paint(STR, C.mint === accent ? C.sun : C.mint); paint(KW, accent);
    if (line.trim().startsWith('//')) { ctx.fillStyle = C.night3; ctx.fillRect(x0 - 1, yy - fs * 0.9, s.length * cw + 2, fs * 1.25); ctx.fillStyle = C.mute; ctx.fillText(s, x0, yy); }
    cx = x0 + s.length * cw; cy = yy; left -= line.length + 1;
  });
  if (caret && left < 40) { ctx.fillStyle = accent; ctx.fillRect(cx + 4, cy - fs * 0.85, fs * 0.5, fs * 1.1); }
  ctx.restore();
}
export const codeLen = (lines) => lines.join('\n').length;

// ------------------------------------------------------------------ generic interfaces
// Block-built page or app screen: illustrates "a product", never a client's.
// kind: 'landing' | 'docs' | 'app' | 'phone'. p(i): fill progress per block (0 = wire, 1 = filled).
export function blocks(w, h, kind) {
  const m = w * 0.06, a = [];
  if (kind === 'phone') {
    a.push([m, h * 0.06, w * 0.3, h * 0.025, 'fg', 99], [w - m - w * 0.14, h * 0.06, w * 0.14, h * 0.025, 'soft', 99]);
    a.push([m, h * 0.12, w * 0.74, h * 0.045, 'fg', 8], [m, h * 0.18, w * 0.5, h * 0.045, 'fg', 8]);
    a.push([m, h * 0.27, w - 2 * m, h * 0.3, 'hero', 26]);
    for (let i = 0; i < 3; i++) a.push([m, h * (0.61 + i * 0.085), w - 2 * m, h * 0.07, 'soft', 18]);
    a.push([m, h * 0.885, w - 2 * m, h * 0.065, 'fg', 99]);
    return a;
  }
  a.push([m, h * 0.07, w * 0.12, h * 0.05, 'fg', 99]);
  for (let i = 0; i < 3; i++) a.push([w * (0.5 + i * 0.1), h * 0.085, w * 0.07, h * 0.022, 'soft', 99]);
  a.push([w - m - w * 0.1, h * 0.065, w * 0.1, h * 0.06, 'hero', 99]);
  if (kind === 'landing') {
    a.push([m, h * 0.26, w * 0.42, h * 0.1, 'fg', 8], [m, h * 0.39, w * 0.32, h * 0.1, 'fg', 8]);
    a.push([m, h * 0.56, w * 0.36, h * 0.03, 'soft', 99], [m, h * 0.62, w * 0.28, h * 0.03, 'soft', 99]);
    a.push([m, h * 0.74, w * 0.17, h * 0.1, 'hero', 99], [w * 0.52, h * 0.24, w * 0.42, h * 0.64, 'hero', 18]);
  } else if (kind === 'docs') {
    a.push([m, h * 0.22, w * 0.2, h * 0.7, 'soft', 14]);
    a.push([w * 0.32, h * 0.24, w * 0.4, h * 0.08, 'fg', 8]);
    for (let i = 0; i < 5; i++) a.push([w * 0.32, h * (0.38 + i * 0.07), w * (0.55 - (i % 2) * 0.12), h * 0.03, 'soft', 99]);
    a.push([w * 0.32, h * 0.76, w * 0.58, h * 0.14, 'hero', 14]);
  } else {
    a.push([m, h * 0.22, w * 0.17, h * 0.7, 'soft', 14], [w * 0.27, h * 0.22, w * 0.31, h * 0.25, 'hero', 14], [w * 0.61, h * 0.22, w * 0.33, h * 0.25, 'soft', 14]);
    for (let i = 0; i < 7; i++) { const bh = h * (0.12 + 0.26 * M.hash01(i, 5)); a.push([w * (0.27 + i * 0.097), h * 0.9 - bh, w * 0.07, bh, i === 4 ? 'hero' : 'fg', 8]); }
  }
  return a;
}
export function screen(ctx, x, y, w, h, kind, T, { p = () => 1, radius = 24, wire = C.mute, bg = true } = {}) {
  ctx.save(); ctx.translate(x, y);
  if (bg) { rrect(ctx, 0, 0, w, h, radius); ctx.fillStyle = T.bg; ctx.fill(); ctx.clip(); }
  blocks(w, h, kind).forEach(([bx, by, bw, bh, c, r], i) => {
    const q = clamp(p(i));
    if (q < 1) { rrect(ctx, bx, by, bw, bh, r); ctx.lineWidth = Math.max(2, w / 260); ctx.strokeStyle = wire; ctx.stroke(); }
    if (q > 0) { ctx.save(); rrect(ctx, bx, by, bw, bh, r); ctx.clip(); ctx.fillStyle = T[c]; ctx.fillRect(bx, by, bw * q, bh); ctx.restore(); }
  });
  ctx.restore();
}
// Browser window with a typed address. `typed` = chars of url shown.
export function browser(ctx, x, y, w, h, T, { url = '', typed = 1e9, kind = 'landing', p = () => 1, bar = C.paper2 } = {}) {
  const bh = Math.max(54, h * 0.09);
  box(ctx, x, y, w, h, 26, T.bg);
  ctx.save(); rrect(ctx, x, y, w, h, 26); ctx.clip();
  ctx.fillStyle = bar; ctx.fillRect(x, y, w, bh);
  [0, 1, 2].forEach((i) => disc(ctx, x + bh * 0.55 + i * bh * 0.42, y + bh / 2, bh * 0.12, C.mute));
  box(ctx, x + bh * 1.9, y + bh * 0.2, w * 0.5, bh * 0.6, bh * 0.3, T.bg);
  const s = url.slice(0, typed);
  const tw = say(ctx, s, x + bh * 2.25, y + bh * 0.64, bh * 0.36, C.ink, { mono: true });
  if (typed < url.length + 6) { ctx.fillStyle = C.ink; ctx.fillRect(x + bh * 2.3 + tw, y + bh * 0.32, 3, bh * 0.38); }
  screen(ctx, x, y + bh, w, h - bh, kind, T, { p, bg: false });
  ctx.restore();
}
// Phone: body + screen. (cx, cy) centre, h height.
export function phone(ctx, cx, cy, h, T, { p = () => 1, rot = 0, s = 1, body = C.night, draw } = {}) {
  const w = h * 0.48;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  box(ctx, -w / 2, -h / 2, w, h, w * 0.16, body);
  const i = w * 0.04, sw = w - 2 * i, sh = h - 2 * i;
  ctx.save(); rrect(ctx, -sw / 2, -sh / 2, sw, sh, w * 0.13); ctx.clip();
  if (draw) draw(-sw / 2, -sh / 2, sw, sh); else screen(ctx, -sw / 2, -sh / 2, sw, sh, 'phone', T, { p, bg: true, radius: 0 });
  ctx.restore();
  box(ctx, -w * 0.15, -h / 2 + i + h * 0.012, w * 0.3, h * 0.03, 99, body); // island
  ctx.restore();
}

// ------------------------------------------------------------------ transitions
// Whip between two shots, both on screen: a leaves as b arrives.
export function whip(ctx, p, dx, dy, a, b) {
  ctx.save(); ctx.translate(-dx * p * FW, -dy * p * H); a(); ctx.restore();
  ctx.save(); ctx.translate(dx * (1 - p) * FW, dy * (1 - p) * H);
  ctx.beginPath(); ctx.rect(-B, 0, FW, H); ctx.clip(); b(); ctx.restore();
}
// The loop point: every film starts and ends on its accent field with the tomato dot in the centre.
export const DOT_R = pick(120, 110, 90);
const BIG = Math.hypot(FW, H) * 0.6;
export function dotFrame(ctx, bg) { fill(ctx, bg); disc(ctx, W / 2, H / 2, DOT_R, C.dot); }
// p 0 -> dot only, 1 -> scene fully open. The scene grows out of the dot.
export function fromDot(ctx, p, bg, scene) {
  if (p >= 1) return scene();
  fill(ctx, bg);
  if (p <= 0) return disc(ctx, W / 2, H / 2, DOT_R, C.dot);
  const r = logLerp(DOT_R, BIG, E.inOutCubic(p));
  ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, TAU); ctx.clip();
  scene();
  ctx.globalAlpha = 1 - E.outCubic(prog(p, 0, 0.5)); fill(ctx, C.dot); // the dot's colour drains as it opens
  ctx.restore();
}
export const toDot = (ctx, p, bg, scene) => fromDot(ctx, 1 - p, bg, scene);

// End card: the service word, the wordmark, then back to the dot.
export function endCard(ctx, u, u0, word, accent, fg = C.ink) {
  fill(ctx, accent);
  let size = pick(560, 400, 400);
  const Lw = layout(ctx, word, D(size), -0.045 * size).width;
  if (Lw > W - 2 * X) size *= (W - 2 * X) / Lw;
  rise(ctx, word, X - pick(30, 20), pick(640, 900), size, fg, u, u0);
  const k = springU(u, u0 + 0.9, SPRING.snappy);
  if (k > 0) {
    ctx.save(); ctx.globalAlpha = clamp(k);
    say(ctx, 'agency', X, pick(900, 1180), pick(120, 110), fg, { track: -0.045 });
    ctx.restore();
  }
}
