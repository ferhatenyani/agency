// Agency reel: pure function of time. window.seek(t) paints frame t (see lib/motion.js).
// Timing is in beats (u); docs/shotlist.md is the plan this file follows.
import * as M from './lib/motion.js';

const { W, H, E, TAU, prog, lerp, clamp, springU, springKeys, SPRING, hash01, font, layout, text, fill, rrect } = M;

// The AI chapter (MCP, RAG, evals) sits between the agent and Scale; later scenes keep their own clock.
const LATER = 18;

// Same tokens as src/app/globals.css.
const C = { night: '#0c0c0b', night2: '#1d1d1a', paper: '#efeeea', paper2: '#dddcd5', ink: '#0e0e0d', mute: '#8b8a85', accent: '#e2552b' };
// Film-only colours: the site itself keeps one accent.
const BLUE = '#2b3bff', LIME = '#d4f53c', PINK = '#ffa8d2';
const D = (size, w = 400) => font(size, w, 'Display');
const MONO = (size, w = 400) => font(size, w, 'UI');
const X = 96; // left margin

// The dot: centre, radius. The first and last frames must match for the loop.
const DOT0 = [W / 2, H / 2, 300];

const NOTES_AT = Array.from({ length: 9 }, (_, i) => 3.95 + i * 0.13), TOOLS_AT = [36, 36.5, 37, 37.5, 38];
// [beat, label, sfx, opts]: the sound effects are synthesized from this list (no music).
const HITS = [
  [0.1, 'dot drops', 'pop', { pitch: 'D5' }], [0.35, 'from idea', 'whoosh', { len: 0.35 }], [1.75, 'dot hops', 'boing', { gain: 0.2 }], [2.3, 'to shipped', 'thud+click'],
  [3.95, 'accent field', 'whoosh+sub', { len: 0.6 }],
  ...NOTES_AT.map((b, i) => [b, 'note ' + i, 'tok', { pitch: [220, 247, 196, 262, 208, 233, 185, 277, 175][i], gain: 0.24, pan: [-0.6, 0, 0.6][i % 3] }]),
  [6.4, 'notes sort', 'whoosh', { len: 0.3 }], [6.75, 'sorted', 'thud', { gain: 0.35 }],
  [8.75, 'whip', 'whoosh', { len: 0.45 }], [9, 'design', 'click'],
  [10, 'tiles', 'tok', { pitch: 330 }], [11.25, 'tiles', 'tok', { pitch: 392 }], [12, 'fills', 'pop+tick'], [12.5, 'tiles', 'tok', { pitch: 440 }], [13.4, 'pen click', 'click'],
  [14.7, 'flip', 'whoosh', { len: 0.4 }], [14.9, 'typing code', 'type', { len: 1.6, n: 38 }],
  [18.5, 'pull back', 'whoosh+thud', { len: 0.4 }], [19, 'browser', 'pop', { pitch: 'A4' }], [19.8, 'phone', 'boing', { gain: 0.22 }], [20.1, 'phone lands', 'thud', { gain: 0.3 }],
  [21.5, 'wall', 'impact', { gain: 0.5 }], [23.7, 'whip', 'whoosh', { len: 0.5 }],
  [24, 'agents', 'sub+click'], [26.6, 'sphere folds', 'riser', { len: 0.5, gain: 0.2 }], [26.65, 'prompt', 'pop'], [26.95, 'typing', 'type', { len: 0.95, n: 24 }],
  [29, 'send', 'click+pop', { pitch: 'A5' }], [29.5, 'opens', 'whoosh', { len: 0.4 }], [29.8, 'agent', 'thud'],
  [31.5, 'task 1', 'blip', { pitch: 'D5' }], [32.25, 'task 2', 'blip', { pitch: 'F#5' }], [33, 'task 3', 'blip', { pitch: 'A5' }],
  [34, 'multiply', 'whoosh', { len: 0.7, from: 2400, to: 300 }], [34.75, 'whip', 'whoosh', { len: 0.4 }], [35, 'mcp', 'impact', { gain: 0.45 }],
  ...TOOLS_AT.map((b, i) => [b, 'plug ' + i, 'thud+click', { gain: 0.4, pan: -0.6 + i * 0.3 }]),
  [38.9, 'call', 'whoosh', { len: 0.35 }], [39, 'typing', 'type', { len: 0.45, n: 14 }], [40.1, 'booked', 'bell', { pitch: 'A5', gain: 0.2 }],
  [40.85, 'whip', 'whoosh', { len: 0.45 }], [41.1, 'question', 'pop', { pitch: 'E5' }], [42.6, 'scan', 'whoosh', { len: 0.8, from: 500, to: 3000, gain: 0.22 }],
  [43.4, 'page 1', 'tok', { pitch: 294 }], [43.56, 'page 2', 'tok', { pitch: 349 }], [43.72, 'page 3', 'tok', { pitch: 440 }], [44, 'answer', 'thud+pop'], [44.9, 'caption', 'click'],
  [46.85, 'whip', 'whoosh', { len: 0.45 }], [47.1, 'evals', 'sub+click'], [47.2, 'cells flip', 'type', { len: 1, n: 30, gain: 0.16 }],
  [48, 'pass', 'blip', { pitch: 'D5' }], [48.5, 'pass', 'blip', { pitch: 'D5' }], [49, 'fail', 'thud', { pitch: 130, gain: 0.5 }], [49.5, 'pass', 'blip', { pitch: 'D5' }], [50.75, 'fixed', 'click+bell', { pitch: 'A5', gain: 0.22 }],
  [52.7, 'whip', 'whoosh', { len: 0.45 }], [53, 'bars', 'thud', { gain: 0.35 }], [54.5, 'climb', 'riser', { len: 0.7, gain: 0.2 }], [54.6, 'top', 'click'], [56.85, 'field', 'whoosh', { len: 0.5 }],
  [57.35, 'discover', 'thud+tick'], [58, 'design', 'thud+tick'], [58.65, 'build', 'thud+tick'], [59.3, 'scale', 'thud+tick'],
  [60.75, 'closes', 'whoosh', { len: 0.5, from: 2400, to: 400 }], [61.1, 'full stop', 'impact', { gain: 0.5 }], [65, 'loops', 'whoosh', { len: 0.4, gain: 0.18 }],
];

// ---------------------------------------------------------------- helpers
const box = (ctx, x, y, w, h, r, color) => { rrect(ctx, x, y, w, h, r); ctx.fillStyle = color; ctx.fill(); };
const disc = (ctx, x, y, r, color) => { if (r <= 0) return; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill(); };
function mark(ctx, x, y, k, color, path) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath();
  path.forEach(([px, py, move]) => (move ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
}
const tick = (ctx, x, y, k, color) => mark(ctx, x, y, k, color, [[-14, 1, 1], [-4, 12], [15, -11]]);
const cross = (ctx, x, y, k, color) => mark(ctx, x, y, k, color, [[-11, -11, 1], [11, 11], [11, -11, 1], [-11, 11]]);
const logLerp = (a, b, p) => a * (b / a) ** p;

// A line of type rising out of its own baseline, glyph by glyph. exit (0..1) drops it back out.
function rise(ctx, str, x, base, size, color, u, u0, { weight = 400, track = -0.045, step = 0.035, exit = 0 } = {}) {
  const f = D(size, weight), L = layout(ctx, str, f, track * size);
  if (u < u0 || exit >= 1) return L;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, base - size * 0.95, W, size * 1.22); ctx.clip();
  ctx.font = f; ctx.fillStyle = color; ctx.textAlign = 'left';
  L.glyphs.forEach((g, i) => {
    const k = springU(u, u0 + i * step, SPRING.snappy);
    ctx.fillText(g.ch, x + g.x, base + (1 - k) * size * 1.15 + E.inCubic(exit) * size * 1.25);
  });
  ctx.restore();
  return L;
}

// Generic interface, drawn from blocks: illustrates "an app", never a client's product.
// p: 0 wireframe only .. 1 filled.
const UI_THEMES = [
  { bg: C.paper, fg: C.ink, soft: C.paper2, hero: C.accent },
  { bg: C.night2, fg: C.paper, soft: '#34342f', hero: C.paper },
  { bg: C.accent, fg: C.paper, soft: '#c44420', hero: C.ink },
  { bg: BLUE, fg: C.paper, soft: '#5462ff', hero: LIME },
  { bg: LIME, fg: C.ink, soft: '#b5d42a', hero: C.ink },
  { bg: PINK, fg: C.ink, soft: '#f58abd', hero: BLUE },
];
function uiBlocks(w, h, kind) {
  const m = w * 0.06, a = [];
  a.push([m, m, w * 0.14, w * 0.028, 'fg', 99], [w - m - w * 0.12, m, w * 0.12, w * 0.028, 'soft', 99]);
  if (h > w) { // phone
    a.push([m, h * 0.11, w * 0.74, h * 0.04, 'fg', 8], [m, h * 0.165, w * 0.5, h * 0.04, 'fg', 8]);
    a.push([m, h * 0.25, w - 2 * m, h * 0.34, 'hero', 26]);
    for (let i = 0; i < 3; i++) a.push([m, h * (0.62 + i * 0.085), w - 2 * m, h * 0.07, 'soft', 18]);
    a.push([m, h * 0.89, w - 2 * m, h * 0.065, 'fg', 99]);
  } else if (kind % 3 === 0) { // landing
    a.push([m, h * 0.24, w * 0.4, h * 0.085, 'fg', 8], [m, h * 0.36, w * 0.31, h * 0.085, 'fg', 8]);
    a.push([m, h * 0.52, w * 0.34, h * 0.03, 'soft', 99], [m, h * 0.58, w * 0.28, h * 0.03, 'soft', 99]);
    a.push([m, h * 0.74, w * 0.19, h * 0.11, 'hero', 99], [w * 0.52, h * 0.2, w * 0.42, h * 0.7, 'hero', 18]);
  } else if (kind % 3 === 1) { // dashboard
    a.push([m, h * 0.2, w * 0.17, h * 0.7, 'soft', 14], [w * 0.27, h * 0.2, w * 0.31, h * 0.25, 'hero', 14], [w * 0.61, h * 0.2, w * 0.33, h * 0.25, 'soft', 14]);
    for (let i = 0; i < 7; i++) { const bh = h * (0.12 + 0.26 * hash01(i, kind + 3)); a.push([w * (0.27 + i * 0.097), h * 0.9 - bh, w * 0.07, bh, i === 4 ? 'hero' : 'fg', 8]); }
  } else { // gallery
    a.push([m, h * 0.2, w * 0.55, h * 0.1, 'fg', 8]);
    for (let i = 0; i < 6; i++) a.push([m + (i % 3) * w * 0.3, h * (0.38 + Math.floor(i / 3) * 0.28), w * 0.28, h * 0.24, i === 1 || i === 5 ? 'hero' : 'soft', 14]);
  }
  return a;
}
function drawUI(ctx, x, y, w, h, kind, theme, { wire = C.mute, radius = 24, draw = () => 1, fillP = () => 1, bg = true } = {}) {
  const T = UI_THEMES[theme];
  ctx.save(); ctx.translate(x, y);
  if (bg) { rrect(ctx, 0, 0, w, h, radius); ctx.fillStyle = T.bg; ctx.fill(); ctx.clip(); }
  uiBlocks(w, h, kind).forEach(([bx, by, bw, bh, c, r], i) => {
    const d = clamp(draw(i)), p = fillP(i);
    if (d > 0 && p < 1) {
      rrect(ctx, bx, by, bw, bh, r);
      const len = 2 * (bw + bh);
      ctx.setLineDash([len * d, len]); ctx.lineWidth = 5; ctx.strokeStyle = wire; ctx.stroke(); ctx.setLineDash([]);
    }
    if (p > 0) { // fills grow from the left edge
      ctx.save(); rrect(ctx, bx, by, bw, bh, r); ctx.clip();
      ctx.fillStyle = T[c]; ctx.fillRect(bx, by, bw * Math.min(1, p), bh);
      if (c === 'hero' && bw > w * 0.25 && p > 0.6) disc(ctx, bx + bw * 0.62, by + bh * 0.5, Math.min(bw, bh) * 0.27 * clamp((p - 0.6) / 0.4), T.soft);
      ctx.restore();
    }
  });
  ctx.restore();
}

// ---------------------------------------------------------------- S1 hook (0..4)
function sceneHook(ctx, u) {
  fill(ctx, C.night);
  const b1 = 330, b2 = 790;
  const L1 = rise(ctx, 'From idea', X - 8, b1, 230, C.paper, u, 0.08);
  const L2 = rise(ctx, 'to shipped', X - 20, b2, 385, C.paper, u, 1.75);
  const p1 = [X + L1.width + 38, b1 - 28, 28], p2 = [X + L2.width + 40, b2 - 42, 44];
  const [x, y, r] = springKeys(u, [[0, DOT0], [0.1, p1], [1.7, p2]], SPRING.snappy);
  const hop = Math.sin(Math.PI * prog(u, 1.7, 2.3)) * 130;
  const grow = E.inExpo(prog(u, 3.2, 3.98));
  disc(ctx, x, y - hop, grow > 0 ? logLerp(r, 2300, grow) : r, C.accent);
}

// ---------------------------------------------------------------- S2 discover (4..9)
const NOTES = [
  ['slow site', 0], ['no app', 1], ['late replies', 2], ['lost leads', 0], ['paper forms', 1],
  ['copy-paste', 2], ['old CMS', 0], ['bad reviews', 1], ['manual entry', 2],
];
const MESS = [[330, 190, -9], [900, 130, 6], [1500, 220, -5], [620, 360, 11], [1230, 400, -13], [1660, 470, 9], [250, 560, 7], [800, 610, -6], [1380, 640, 4]];
const SCOPES = ['Web platform', 'Mobile app', 'AI agent'];
function sceneDiscover(ctx, u) {
  fill(ctx, C.accent);
  rise(ctx, 'Discover', X - 30, 1040, 480, C.ink, u, 3.7);
  SCOPES.forEach((s, i) => rise(ctx, s, X + i * 592, 178, 84, C.ink, u, 6.6 + i * 0.12, { track: -0.035, step: 0.015 }));
  const row = [0, 0, 0];
  NOTES.forEach(([s, col], i) => {
    const j = row[col]++, u0 = 3.75 + i * 0.13;
    if (u < u0 - 0.2) return;
    const inn = springU(u, u0 - 0.2, { stiffness: 240, damping: 24 }), k = springU(u, 6.4 + i * 0.03, SPRING.snappy);
    const [mx, my, rot] = MESS[i], w = 544, h = 118;
    const x = lerp(mx, X + col * 592 + w / 2, k), y = lerp(lerp(-200, my, inn), 290 + j * 138, k);
    ctx.save(); ctx.translate(x, y); ctx.rotate((lerp(rot + (1 - inn) * 25, 0, k) * Math.PI) / 180);
    const ww = lerp(410, w, k);
    box(ctx, -ww / 2, -h / 2, ww, h, 20, [C.paper, LIME, PINK][col]);
    text(ctx, s, lerp(0, -ww / 2 + 34 + layout(ctx, s, D(62), -1.5).width / 2, k), 21, D(62), C.ink, 'center', -1.5);
    ctx.restore();
  });
}

// ---------------------------------------------------------------- S3 design (9..15)
const TILES = [ // [colour, then x, y, w, h in a 3x3 unit square per state]
  [C.night, [0, 0, 1.5, 3], [0, 0, 3, 1], [1.5, 0, 1.5, 1.5], [0, 0, 1, 3]],
  [C.accent, [1.5, 0, 1.5, 1.5], [0, 1, 1.5, 2], [0, 0, 1.5, 3], [1, 0, 2, 2]],
  [C.paper2, [1.5, 1.5, 1.5, 1.5], [1.5, 1, 1.5, 2], [1.5, 1.5, 1.5, 1.5], [1, 2, 2, 1]],
];
const WIN = { x: 1030, y: 250, w: 820, h: 580 };
function sceneDesign(ctx, u) {
  const open = E.inOutCubic(prog(u, 13.9, 14.55)), split = lerp(W / 2, 0, open);
  fill(ctx, M.mix(BLUE, C.night, open));
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, split, H); ctx.clip(); ctx.translate(split - W / 2, 0);
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W / 2, H);
  TILES.forEach(([c, ...s], i) => {
    const [x, y, w, h] = springKeys(u, [[8, s[0]], [10 + i * 0.06, s[1]], [11.25 + i * 0.06, s[2]], [12.5 + i * 0.06, s[3]]], SPRING.snappy);
    const q = 170;
    box(ctx, 390 + x * q, 60 + y * q, w * q + 0.5, h * q + 0.5, 0, c);
  });
  text(ctx, 'Aa', 370, 980, D(430, lerp(300, 700, 0.5 + 0.5 * Math.sin((u - 9) * 1.6))), C.ink, 'left', -18);
  ctx.save(); ctx.translate(0, H); ctx.rotate(-Math.PI / 2); rise(ctx, 'Design', 50, 300, 330, C.ink, u, 8.5, { weight: 500 }); ctx.restore();
  ctx.restore();
  // the window moves to centre stage, then flips over into code
  const cx = lerp(WIN.x + WIN.w / 2, W / 2, open), cy = lerp(WIN.y + WIN.h / 2, H / 2, open), z = lerp(1, 1.45, open);
  const turn = Math.cos((Math.PI / 2) * E.inQuad(prog(u, 14.45, 14.7)));
  ctx.save(); ctx.translate(cx, cy); ctx.scale(z * turn, z); ctx.translate(-WIN.w / 2, -WIN.h / 2);
  const bgP = springU(u, 12, SPRING.snappy), wire = bgP > 0.5 ? C.mute : C.paper;
  rrect(ctx, 0, 0, WIN.w, WIN.h, 24); ctx.lineWidth = 5; ctx.strokeStyle = wire;
  const len = 2 * (WIN.w + WIN.h); ctx.setLineDash([len * E.inOutCubic(prog(u, 8.3, 9.4)), len]); ctx.stroke(); ctx.setLineDash([]);
  if (bgP > 0) { ctx.save(); rrect(ctx, 0, 0, WIN.w, WIN.h, 24); ctx.clip(); ctx.fillStyle = C.paper; ctx.fillRect(0, WIN.h * (1 - bgP), WIN.w, WIN.h * 1.2); ctx.restore(); }
  drawUI(ctx, 0, 0, WIN.w, WIN.h, 0, 0, { wire, bg: false, draw: (i) => E.inOutCubic(prog(u, 8.7 + i * 0.3, 9.6 + i * 0.3)), fillP: (i) => springU(u, 12.1 + i * 0.12, SPRING.snappy) });
  ctx.restore();
  // pen: the accent dot travels along what it draws
  if (u < 14.2) {
    const [px, py] = springKeys(u, [[8, [60, 40]], [9.5, [300, 190]], [10.2, [230, 330]], [10.9, [160, 460]], [11.5, [770, 130]], [12.1, [770, 520]], [13, [200, 470]]], SPRING.snappy);
    const press = 1 - 0.35 * M.bump(u, 13.4, 0.2);
    disc(ctx, WIN.x + px, WIN.y + py, 24 * press * (1 - prog(u, 13.9, 14.2)), u > 12.9 ? C.ink : C.accent);
  }
}

// ---------------------------------------------------------------- S4 build (15..24)
const CODE = [
  'export async function onNewLead(lead) {',
  '  const slot = await calendar.next();',
  '  const reply = await agent.write(lead);',
  '',
  '  await Promise.all([',
  '    inbox.send(lead.email, reply),',
  '    calendar.book(slot, lead),',
  '  ]);',
  '}',
];
const KEYWORDS = /\b(export|async|function|const|await|return)\b/g;
const CODE_LEN = CODE.join('\n').length;
const CODE_BG = '#272723';
function drawCode(ctx, w, h, n) {
  box(ctx, 0, 0, w, h, 34, CODE_BG);
  const fs = 46, lh = 78, x0 = 70, y0 = (h - lh * CODE.length) / 2 + 56;
  ctx.font = MONO(fs); const cw = ctx.measureText('0').width;
  let left = n, cx = x0, cy = y0;
  CODE.forEach((line, i) => {
    if (left < 0) return;
    const s = line.slice(0, left), y = y0 + i * lh;
    ctx.textAlign = 'left'; ctx.fillStyle = C.paper; ctx.fillText(s, x0, y);
    for (const m of line.matchAll(KEYWORDS)) { // repaint keywords in accent
      const k = s.slice(m.index, m.index + m[0].length); if (!k) continue;
      ctx.fillStyle = CODE_BG; ctx.fillRect(x0 + m.index * cw - 1, y - 42, k.length * cw + 2, 58);
      ctx.fillStyle = C.accent; ctx.fillText(k, x0 + m.index * cw, y);
    }
    cx = x0 + s.length * cw; cy = y; left -= line.length + 1;
  });
  ctx.fillStyle = C.accent; ctx.fillRect(cx + 4, cy - 42, 24, 54);
  return cy;
}
const CW = 1300, CH = 840;
function sceneBuild(ctx, u) {
  fill(ctx, C.night);
  if (u >= 21.5) return sceneWall(ctx, u);
  const n = Math.floor(CODE_LEN * prog(u, 14.1, 18.2));
  const back = springU(u, 18.5, SPRING.snappy);
  const turn = Math.sin((Math.PI / 2) * E.outQuad(prog(u, 14.7, 14.95)));
  const z = lerp(lerp(1.05, 1.36, E.outCubic(prog(u, 14.8, 16))), 0.68, back);
  const scrollY = lerp(0, -250, E.inOutSine(prog(u, 15.8, 18.2))) * (1 - back);
  const cx = lerp(lerp(W / 2, W / 2 + 40, prog(u, 15, 16.2)), X + CW * 0.31, back), cy = lerp(H / 2 + 120 * prog(u, 15, 16) + scrollY, 330, back);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(lerp(-0.075, -0.03, back)); ctx.scale(z * turn, z); ctx.translate(-CW / 2, -CH / 2);
  if (back > 0) { ctx.restore(); rise(ctx, 'Build', X - 40, 1030, 640, LIME, u, 18.55); ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.03); ctx.scale(z, z); ctx.translate(-CW / 2, -CH / 2); }
  drawCode(ctx, CW, CH, n); ctx.restore();
  if (back > 0) {
    const a = springU(u, 18.9, SPRING.snappy), b = springU(u, 19.75, SPRING.bouncy);
    const fl = (i, s) => springU(u, s + i * 0.07, SPRING.snappy);
    if (a > 0) drawUI(ctx, lerp(W + 60, 900, a), 70, 860, 600, 0, 3, { fillP: (i) => fl(i, 19.1) });
    if (b > 0) {
      ctx.save(); ctx.translate(1600, lerp(H + 420, 660, b)); ctx.rotate(0.09 + (1 - b) * 0.5);
      box(ctx, -165, -345, 330, 690, 52, C.night); drawUI(ctx, -153, -333, 306, 666, 0, 5, { radius: 42, fillP: (i) => fl(i, 20) });
      ctx.restore();
    }
  }
}
function sceneWall(ctx, u) {
  const z = logLerp(2.5, 1, E.outQuint(prog(u, 21.5, 22.9)));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.2); ctx.scale(z * 1.16, z * 1.16); ctx.translate(-W / 2, -H / 2);
  const cols = [[-420, 330, 640], [-60, 560, 350], [530, 330, 640], [890, 560, 350], [1480, 330, 640], [1840, 560, 350]], gap = 30;
  cols.forEach(([x, w, h], c) => {
    const pitch = h + gap, dir = c % 2 ? -1 : 1;
    const s = dir * (u - 21.5) * 150 + c * 170 + dir * E.inExpo(prog(u, 23.2, 24)) * 900;
    const o = ((s % pitch) + pitch) % pitch, base = Math.floor(s / pitch);
    for (let r = -3; r < 6; r++) {
      const id = r - base + 400 + c * 7;
      drawUI(ctx, x, r * pitch + o, w, h, id, (id + c) % UI_THEMES.length, { radius: w < 400 ? 42 : 22 });
    }
  });
  ctx.restore();
}

// ---------------------------------------------------------------- S5a agents: dot sphere (24..27)
const N = 1100, SPH = Array.from({ length: N }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963;
  return [r * Math.cos(a), y, r * Math.sin(a)];
});
const BTN = [1580, 690];
function sceneSphere(ctx, u) {
  fill(ctx, LIME);
  const ex = prog(u, 26, 26.5);
  rise(ctx, 'AI', X - 40, 690, 900, C.ink, u, 23.5, { exit: ex });
  rise(ctx, 'agents', X - 10, 985, 330, C.ink, u, 23.9, { exit: ex });
  const col = E.inCubic(prog(u, 25.95, 26.6)), grow = springU(u, 23.2, SPRING.gentle);
  const R = 385 * grow * (1 - col), a = (u - 24) * 0.55, ca = Math.cos(a), sa = Math.sin(a);
  const cx = lerp(1410, BTN[0], col), cy = lerp(540, BTN[1], col);
  const band = ((u - 24) * 0.9) % 2.6 - 1.3; // a lit band sweeps down the sphere
  SPH.forEach(([x, y, z]) => {
    const x1 = x * ca + z * sa, z1 = z * ca - x * sa, near = Math.exp(-(((y - band) / 0.2) ** 2));
    const d = 1 + 0.035 * Math.sin(y * 5 + u * 2.4) * Math.cos(x * 3 - u) + 0.05 * near, s = 1 / (1.9 - z1 * 0.6) * 1.5;
    disc(ctx, cx + x1 * d * R * s, cy + y * d * R * s, (2.2 + 4.2 * (z1 + 1) / 2 + 4 * near) * (z1 < -0.3 ? 0.7 : 1), near > 0.35 ? BLUE : z1 < -0.2 ? '#93ad22' : C.ink);
  });
  disc(ctx, cx, cy, 46 * E.inCubic(col), C.accent);
}

// ---------------------------------------------------------------- S5b prompt (27..30)
const PROMPT = ['Reply to every new lead', 'and book the call.'];
const HUB = [840, 430, 130];
function scenePrompt(ctx, u) {
  fill(ctx, LIME);
  const k = springU(u, 26.6, SPRING.snappy), go = E.inOutCubic(prog(u, 29.2, 29.7));
  const w0 = 1500, h0 = 520, x0 = 210, y0 = 270;
  const x = lerp(lerp(BTN[0], x0, k), -60, go), y = lerp(lerp(BTN[1], y0, k), -60, go);
  box(ctx, x, y, lerp(w0 * k, W + 120, go), lerp(h0 * k, H + 120, go), lerp(48, 0, go), C.night);
  let left = Math.floor(PROMPT.join('').length * prog(u, 26.95, 28.9));
  if (u > 26.9) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    let cxr = x0 + 80, cyr = 430;
    PROMPT.forEach((l, i) => {
      if (left < 0 || (i && left === 0)) return;
      const s = l.slice(0, left); left -= l.length;
      ctx.globalAlpha = 1 - prog(u, 29.2, 29.35);
      text(ctx, s, x0 + 80, 430 + i * 144, D(124), C.paper, 'left', -4.5);
      ctx.font = D(124); ctx.letterSpacing = '-4.5px'; cxr = x0 + 80 + ctx.measureText(s).width; ctx.letterSpacing = '0px'; cyr = 430 + i * 144;
    });
    if (u < 29.3) { ctx.fillStyle = C.accent; ctx.fillRect(cxr + 8, cyr - 98, 12, 122); }
    ctx.restore();
  }
  // the send button is the dot; pressed, it becomes the agent
  const [bx, by, br] = springKeys(u, [[26, [...BTN, 46]], [26.7, [...BTN, 62]], [29, [...BTN, 46]], [29.2, HUB]], SPRING.snappy);
  disc(ctx, bx, by, br, C.accent);
  if (u > 26.8 && u < 29.2) {
    ctx.strokeStyle = C.paper; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by + 24); ctx.lineTo(bx, by - 24); ctx.moveTo(bx - 20, by - 4); ctx.lineTo(bx, by - 24); ctx.lineTo(bx + 20, by - 4); ctx.stroke();
  }
}

// ---------------------------------------------------------------- S5c agent at work (30..35)
const TASKS = [['Reply written', 150, 31.5, LIME, C.ink], ['Call booked', 430, 32.25, PINK, C.ink], ['CRM updated', 710, 33, BLUE, C.paper]];
const curve = (a, b, p) => { // point on a horizontal-tangent bezier
  const mx = (a[0] + b[0]) / 2, q = 1 - p;
  return [q ** 3 * a[0] + 3 * q * q * p * mx + 3 * q * p * p * mx + p ** 3 * b[0], q ** 3 * a[1] + 3 * q * q * p * a[1] + 3 * q * p * p * b[1] + p ** 3 * b[1]];
};
function edge(ctx, a, b, p) {
  if (p <= 0) return;
  ctx.beginPath(); ctx.moveTo(...a);
  for (let i = 1; i <= 40; i++) ctx.lineTo(...curve(a, b, (p * i) / 40));
  ctx.lineWidth = 4; ctx.strokeStyle = '#55544e'; ctx.stroke();
}
function graph(ctx, u) {
  const inBox = [X, 360, 470, 140], a = [X + 470, HUB[1]];
  edge(ctx, a, HUB, E.outCubic(prog(u, 29.9, 30.4)));
  TASKS.forEach(([, y, at]) => edge(ctx, HUB, [1290, y], E.outCubic(prog(u, at - 0.85, at - 0.2))));
  // packets keep running along the wires
  for (let k = 0; k < 4; k++) { const p = ((u - 30.4) * 0.9 + k / 4) % 1; if (u > 30.4 + k * 0.25) disc(ctx, ...curve(a, HUB, p), 10, C.accent); }
  TASKS.forEach(([, y, at]) => { for (let k = 0; k < 3; k++) if (u > at - 0.3 + k * 0.3) disc(ctx, ...curve(HUB, [1290, y], ((u - at) * 0.9 + k / 3 + 1) % 1), 10, C.accent); });
  const kin = springU(u, 29.6, SPRING.snappy);
  box(ctx, lerp(-600, inBox[0], kin), inBox[1], inBox[2], inBox[3], 28, C.night2);
  text(ctx, 'New lead', lerp(-600, inBox[0], kin) + 44, 452, D(72), C.paper, 'left', -2);
  // the agent: the dot, with a turning ring
  const beat = 1 + 0.05 * TASKS.reduce((s, t) => s + M.wobble(u - t[2], 1.6, 4), 0);
  ctx.save(); ctx.translate(HUB[0], HUB[1]); ctx.scale(beat, beat);
  disc(ctx, 0, 0, 172, C.night);
  ctx.rotate(u * 0.5); ctx.setLineDash([26, 20]); ctx.lineWidth = 5; ctx.strokeStyle = C.accent;
  ctx.beginPath(); ctx.arc(0, 0, 160 * springU(u, 29.7, SPRING.bouncy), 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.rotate(-u * 0.5); disc(ctx, 0, 0, HUB[2], C.accent);
  if (u > 29.75) text(ctx, 'Agent', 0, 24, D(74, 500), C.ink, 'center', -2);
  ctx.restore();
  TASKS.forEach(([s, y, at, bg, fg]) => {
    const k = springU(u, at - 0.4, SPRING.snappy), d = springU(u, at, SPRING.bouncy);
    if (k <= 0) return;
    const x = lerp(W + 40, 1290, k);
    box(ctx, x, y - 70, 560, 140, 28, d > 0 ? bg : C.night2);
    text(ctx, s, x + 130, y + 24, D(64), d > 0 ? fg : C.mute, 'left', -2);
    disc(ctx, x + 68, y, 32, d > 0 ? C.ink : '#34342f');
    tick(ctx, x + 68, y, d, C.paper);
  });
}
function sceneAgent(ctx, u) {
  fill(ctx, C.night);
  // one agent, then a floor of them: pull back in log space
  const p = E.inOutCubic(prog(u, 33.5, 34.6)), z = logLerp(1, 0.3, p);
  ctx.save(); ctx.translate(W / 2, lerp(0, H / 2 - 430 * z, p)); ctx.scale(z, z); ctx.translate(-W / 2, 0);
  const reach = p > 0 ? 2 : 0;
  for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) {
    ctx.save(); ctx.translate(i * 2060 + (j % 2 ? 700 : 0), j * 960);
    graph(ctx, i || j ? u + 0.37 * ((i + 2 * j + 6) % 3) : u); ctx.restore();
  }
  ctx.restore();
  rise(ctx, 'AI agents that do the work', X - 4, 990, 150, C.paper, u, 29.9, { step: 0.02, exit: prog(u, 33.2, 33.7) });
}

// ---------------------------------------------------------------- S5d MCP and tools (34.5..41)
const TOOLS = [['Inbox', PINK, 36], ['Calendar', LIME, 36.5], ['CRM', C.paper, 37], ['Database', C.accent, 37.5], ['Payments', PINK, 38]];
const CALL = 'calendar.book({ lead, slot })';
function sceneMcp(ctx, u) {
  fill(ctx, BLUE);
  ctx.save();
  TOOLS.forEach(([, , at], i) => M.shake(ctx, u, at, 9, 3 + i));
  rise(ctx, 'One plug for every tool', X, 108, 84, C.paper, u, 34.9, { track: -0.03, step: 0.012 });
  rise(ctx, 'MCP', X - 40, 695, 760, LIME, u, 34.4, { weight: 500, step: 0.12 });
  // the rail every tool plugs into
  ctx.fillStyle = C.ink; ctx.fillRect(-40, 770, (W + 80) * E.outCubic(prog(u, 34.8, 35.7)), 92);
  TOOLS.forEach(([s, color, at], i) => {
    const x = X + i * 349, w = 331, k = springU(u, at - 0.3, SPRING.snappy);
    if (k <= 0) return;
    const y = lerp(H + 160, 884, k);
    ctx.fillStyle = color; ctx.fillRect(x + 96, y - 70, 34, 90); ctx.fillRect(x + w - 130, y - 70, 34, 90);
    box(ctx, x, y, w, 260, 26, color);
    text(ctx, s, x + w / 2, y + 122, D(70, 500), C.ink, 'center', -2);
  });
  for (let k = 0; k < 6; k++) if (u > 36 + k * 0.2) disc(ctx, (((u - 36) * 0.35 + k / 6) % 1) * (W + 60) - 30, 846, 9, LIME);
  ctx.restore();
  // one call going through it
  const c = springU(u, 38.75, SPRING.snappy);
  if (c > 0) {
    ctx.save(); ctx.translate(lerp(W * 1.7, W / 2, c), 430); ctx.rotate(-0.07);
    box(ctx, -790, -190, 1580, 380, 36, C.night);
    const s = CALL.slice(0, Math.floor(CALL.length * prog(u, 39, 39.9)));
    text(ctx, s, -700, -22, MONO(82), C.paper);
    const ok = springU(u, 40.1, SPRING.bouncy);
    if (ok > 0) { disc(ctx, -662, 98, 40 * ok, LIME); tick(ctx, -662, 98, ok * 1.2, C.ink); text(ctx, 'Booked', -596, 128, D(92), LIME, 'left', -3); }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- S5e RAG (41..47)
const PICKS = { 19: 0, 28: 1, 37: 2 }, GRID_ROT = -0.17;
function sheet(ctx, x, y, rot, z, color, seed) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(z, z);
  box(ctx, -75, -98, 150, 196, 10, color);
  ctx.fillStyle = C.ink; ctx.fillRect(-56, -74, 70, 12);
  for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.35; ctx.fillRect(-56, -42 + i * 24, 60 + 52 * hash01(i, seed), 7); }
  ctx.restore();
}
function sceneRag(ctx, u) {
  fill(ctx, PINK);
  const scan = lerp(-760, 760, E.inOutSine(prog(u, 41.8, 43.3))), late = [];
  for (let i = 0; i < 48; i++) {
    const lx = (i % 8 - 3.5) * 176, ly = (Math.floor(i / 8) - 2.5) * 222, seen = scan > lx, near = Math.exp(-(((scan - lx) / 90) ** 2)) * (u > 41.8 && u < 43.4 ? 1 : 0);
    const cs = Math.cos(GRID_ROT), sn = Math.sin(GRID_ROT), x = 1690 + lx * cs - ly * sn, y = 470 + lx * sn + ly * cs;
    const pick = PICKS[i];
    if (pick !== undefined) { late.push([i, x, y, pick, seen]); continue; }
    sheet(ctx, x, y - near * 22, GRID_ROT, 1 + near * 0.16, near > 0.4 ? C.paper : M.mix(C.paper, PINK, seen ? 0.45 : 0.1), i);
  }
  rise(ctx, 'RAG', X - 34, 1020, 500, C.ink, u, 40.8, { weight: 500, step: 0.1 });
  const q = springU(u, 41.05, SPRING.snappy), a = springU(u, 43.9, SPRING.snappy);
  box(ctx, lerp(-1100, X, q), 70, 960, 140, 36, C.ink);
  text(ctx, 'Can I switch plans mid-year?', lerp(-1100, X, q) + 44, 162, D(70), C.paper, 'left', -2);
  if (a > 0) {
    ctx.save(); ctx.translate(X, 240); ctx.scale(1, Math.max(a, 0.001)); box(ctx, 0, 0, 960, 350, 36, BLUE); ctx.restore();
    rise(ctx, 'Yes, from your', X + 44, 384, 124, C.paper, u, 44.1, { step: 0.015 });
    rise(ctx, 'next invoice.', X + 44, 516, 124, C.paper, u, 44.3, { step: 0.015 });
  }
  // the three matching pages leave the pile and back the answer
  late.forEach(([i, x, y, n, seen]) => {
    const k = springU(u, 43.4 + n * 0.16, SPRING.snappy);
    sheet(ctx, lerp(x, 850 + n * 96, k), lerp(y, 530 + n * 14, k), lerp(GRID_ROT, -0.16 + n * 0.17, k), lerp(seen ? 1.2 : 1, 0.95, k), seen ? LIME : C.paper, i);
  });
  const c = springU(u, 44.8, SPRING.snappy);
  if (c > 0) { const x = lerp(W + 40, 1060, c); box(ctx, x, 850, 900, 150, 36, C.accent); text(ctx, 'Answers from your own docs', x + 44, 945, D(60), C.ink, 'left', -2); }
}

// ---------------------------------------------------------------- S5f evals (47..53)
const CHECKS = [['right facts', 48], ['right tool', 48.5], ['right tone', 49], ['safe data', 49.5]], RERUN = 50.75;
function sceneEvals(ctx, u) {
  fill(ctx, C.night);
  for (let i = 0; i < 81; i++) {
    const c = i % 9, r = Math.floor(i / 9), bad = hash01(i, 21) < 0.16;
    const k = prog(u, 46.7 + (c + r) * 0.13, 47.1 + (c + r) * 0.13), k2 = bad ? prog(u, RERUN - 0.2 + r * 0.05, RERUN + 0.2 + r * 0.05) : 0;
    const flip = Math.abs(Math.cos(Math.PI * (k + k2))), color = k < 0.5 ? C.night2 : bad && k2 < 0.5 ? C.accent : i % 7 === 3 ? PINK : i % 11 === 5 ? BLUE : LIME;
    const x = 900 + c * 120, y = r * 120;
    box(ctx, x + 60 - 55 * flip, y + 5, 110 * flip, 110, 14, color);
    if (k >= 0.5 && bad && k2 < 0.5) cross(ctx, x + 60, y + 60, flip * 1.5, C.ink);
  }
  rise(ctx, 'Evals', X - 20, 320, 350, C.paper, u, 46.8, { weight: 500 });
  CHECKS.forEach(([s, at], i) => {
    const y = 500 + i * 118, fail = i === 2 && u < RERUN, k = springU(u, at, SPRING.bouncy), fix = i === 2 ? springU(u, RERUN, SPRING.bouncy) : 0;
    rise(ctx, s, X + 110, y, 100, k > 0 ? C.paper : C.mute, u, 47.2 + i * 0.1, { track: -0.03, step: 0.015 });
    disc(ctx, X + 36, y - 32, 38 * k, fail ? C.accent : LIME);
    if (fail) cross(ctx, X + 36, y - 32, k * 1.1, C.ink); else tick(ctx, X + 36, y - 32, fix || k, C.ink);
  });
  rise(ctx, 'Tested before it ships', X, 1010, 78, LIME, u, 50.9, { track: -0.03, step: 0.012 });
}

// ---------------------------------------------------------------- S6 scale (35..39, shifted by LATER)
function sceneScale(ctx, u) {
  fill(ctx, C.paper);
  rise(ctx, 'Scale', X - 30, 480, 560, C.ink, u, 34.4, { weight: 500, exit: prog(u, 38, 38.5) });
  const n = 12, gap = 18, bw = (W - 2 * X - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const g = (i + 1) / n, low = 60 + 60 * hash01(i, 5);
    const h = springKeys(u, [[33, 0], [34.2 + i * 0.03, low], [35 + i * 0.05, 70 + 330 * g * (0.75 + 0.25 * hash01(i, 8))], [36.5 + i * 0.05, 90 + 850 * g * g]], SPRING.snappy);
    const x = X + i * (bw + gap), last = i === n - 1, f = last ? E.inOutCubic(prog(u, 38.3, 38.98)) : 0;
    ctx.fillStyle = last ? C.accent : [C.ink, BLUE, PINK, LIME][i % 4];
    if (last) { const hh = lerp(h, H, f); ctx.fillRect(lerp(x, 0, f), H - hh, lerp(bw, W, f), hh); }
    else ctx.fillRect(x, H - h, bw, h);
  }
}

// ---------------------------------------------------------------- S7 process (39..43, shifted by LATER)
const STEPS = [['Discover', 'a clear scope', 39.35, C.accent, C.ink], ['Design', 'tested early', 40, BLUE, C.paper], ['Build', 'weekly releases', 40.65, LIME, C.ink], ['Scale', 'support once live', 41.3, PINK, C.ink]];
function sceneProcess(ctx, u) {
  fill(ctx, C.accent);
  // four bands; the step being told takes the room
  const flat = [270, 270, 270, 270], open = (n) => flat.map((_, i) => (i === n ? 630 : 150));
  const hs = springKeys(u, [[38, flat], ...STEPS.map(([, , at], i) => [at, open(i)]), [42.05, flat]], SPRING.snappy);
  let y = 0;
  STEPS.forEach(([s, d, at, bg, fg], i) => {
    const h = hs[i], inn = springU(u, 38.5 + i * 0.1, SPRING.snappy), x = (i % 2 ? 1 : -1) * (1 - inn) * W;
    const big = clamp((h - 270) / 360), size = Math.min(h * 0.84, 430), base = y + h / 2 + size * 0.35 + big * 70;
    ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, h + 1); ctx.clip(); ctx.translate(x, 0);
    ctx.fillStyle = bg; ctx.fillRect(0, y, W, h + 1);
    text(ctx, s, X - size * 0.05, base, D(size, 500), fg, 'left', -0.045 * size);
    const ds = lerp(Math.min(84, h * 0.4), 100, big);
    if (u > at) text(ctx, d, W - X, lerp(y + h / 2 + ds * 0.34, y + 120, big), D(ds), fg, 'right', -0.03 * ds);
    ctx.restore(); y += h;
  });
}

// ---------------------------------------------------------------- S8 end (43..48, shifted by LATER)
function sceneEnd(ctx, u) {
  fill(ctx, C.night);
  const size = 440, base = 600, ex = prog(u, 46.9, 47.5);
  const L = layout(ctx, 'agency', D(size), -0.045 * size), x = X - 16;
  rise(ctx, 'agency', x, base, size, C.paper, u, 42.4, { exit: ex });
  rise(ctx, 'Web, mobile and AI agents,', X, 800, 92, C.paper, u, 43.7, { track: -0.03, step: 0.012, exit: ex });
  rise(ctx, 'from idea to shipped.', X, 905, 92, C.mute, u, 44.1, { track: -0.03, step: 0.012, exit: ex });
  // field -> full stop -> frame 0
  const stop = [x + L.width + 66, base - 52, 54], s = E.inOutCubic(prog(u, 42.4, 43.1)), p = E.inOutCubic(prog(u, 47, 47.95));
  disc(ctx, lerp(lerp(W / 2, stop[0], s), DOT0[0], p), lerp(lerp(H / 2, stop[1], s), DOT0[1], p), p > 0 ? logLerp(54, DOT0[2], p) : logLerp(1150, 54, s), C.accent);
}

// Whip between two shots, both on screen: a leaves as b arrives.
function whip(ctx, p, dx, dy, a, b) {
  ctx.save(); ctx.translate(-dx * p * W, -dy * p * H); a(); ctx.restore();
  ctx.save(); ctx.translate(dx * (1 - p) * W, dy * (1 - p) * H);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); b(); ctx.restore();
}
const WP = E.bezier(0.7, 0, 0.2, 1);

function drawLater(ctx, u) {
  if (u < 39) sceneScale(ctx, u);
  else if (u < 42.4) sceneProcess(ctx, u);
  else {
    sceneEnd(ctx, u);
    if (u >= 43.1) return;
    // the process bands close down to the dot
    const s = E.inOutCubic(prog(u, 42.4, 43.1)), r = logLerp(1150, 54, s), L = layout(ctx, 'agency', D(440), -0.045 * 440);
    ctx.save(); ctx.beginPath(); ctx.arc(lerp(W / 2, X - 16 + L.width + 66, s), lerp(H / 2, 548, s), r, 0, TAU); ctx.clip();
    sceneProcess(ctx, u); ctx.globalAlpha = prog(s, 0.35, 0.8); fill(ctx, C.accent); ctx.restore();
  }
}

M.film({
  fonts: [D(100), D(100, 300), D(100, 500), MONO(40)],
  hits: HITS,
  draw(ctx, u) {
    const w = (a, b) => WP(prog(u, a, b));
    if (u < 4) sceneHook(ctx, u);
    else if (u < 8.4) sceneDiscover(ctx, u);
    else if (u < 9) whip(ctx, w(8.4, 9), 1, 0, () => sceneDiscover(ctx, u), () => sceneDesign(ctx, u));
    else if (u < 14.7) sceneDesign(ctx, u);
    else if (u < 23.4) sceneBuild(ctx, u);
    else if (u < 24) whip(ctx, w(23.4, 24), 0, 1, () => sceneBuild(ctx, u), () => sceneSphere(ctx, u));
    else if (u < 26.6) sceneSphere(ctx, u);
    else if (u < 29.7) scenePrompt(ctx, u);
    else if (u < 34.45) sceneAgent(ctx, u);
    else if (u < 34.95) whip(ctx, w(34.45, 34.95), 1, 0, () => sceneAgent(ctx, u), () => sceneMcp(ctx, u));
    else if (u < 40.6) sceneMcp(ctx, u);
    else if (u < 41.1) whip(ctx, w(40.6, 41.1), 0, -1, () => sceneMcp(ctx, u), () => sceneRag(ctx, u));
    else if (u < 46.6) sceneRag(ctx, u);
    else if (u < 47.1) whip(ctx, w(46.6, 47.1), -1, 0, () => sceneRag(ctx, u), () => sceneEvals(ctx, u));
    else if (u < 52.45) sceneEvals(ctx, u);
    else if (u < 52.95) whip(ctx, w(52.45, 52.95), 0, 1, () => sceneEvals(ctx, u), () => sceneScale(ctx, u - LATER));
    else drawLater(ctx, u - LATER);
  },
});
