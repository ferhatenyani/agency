// Agency reel: pure function of time. window.seek(t) paints frame t (see lib/motion.js).
// Timing is in beats (u); docs/shotlist.md is the plan this file follows.
import * as M from './lib/motion.js';

const { W, H, E, TAU, prog, lerp, clamp, springU, springKeys, SPRING, hash01, font, layout, text, fill, rrect } = M;

// Same tokens as src/app/globals.css.
const C = { night: '#0c0c0b', night2: '#1d1d1a', paper: '#efeeea', paper2: '#dddcd5', ink: '#0e0e0d', mute: '#8b8a85', accent: '#e2552b' };
const D = (size, w = 400) => font(size, w, 'Display');
const MONO = (size, w = 400) => font(size, w, 'UI');
const X = 96; // left margin

// The dot: centre, radius. Frame 0 and frame 48 must match for the loop.
const DOT0 = [W / 2, H / 2, 300];

const HITS = [
  [0, 'from idea'], [1.75, 'to shipped'], [4, 'accent field'], [6.5, 'notes sort'], [9, 'design'],
  [12, 'wireframe fills'], [15, 'flip to code'], [18.5, 'pull back'], [19.75, 'phone'], [21.5, 'wall'],
  [24, 'agents'], [27, 'prompt'], [29.5, 'send'], [31.5, 'task 1'], [32.25, 'task 2'], [33, 'task 3'],
  [35, 'scale'], [39, 'process'], [43, 'wordmark'],
];

// ---------------------------------------------------------------- helpers
const box = (ctx, x, y, w, h, r, color) => { rrect(ctx, x, y, w, h, r); ctx.fillStyle = color; ctx.fill(); };
const disc = (ctx, x, y, r, color) => { if (r <= 0) return; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill(); };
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
  { bg: C.paper2, fg: C.ink, soft: '#c6c5bd', hero: C.night2 },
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
function drawUI(ctx, x, y, w, h, kind, theme, { radius = 24, draw = () => 1, fillP = () => 1, bg = true } = {}) {
  const T = UI_THEMES[theme];
  ctx.save(); ctx.translate(x, y);
  if (bg) { rrect(ctx, 0, 0, w, h, radius); ctx.fillStyle = T.bg; ctx.fill(); ctx.clip(); }
  uiBlocks(w, h, kind).forEach(([bx, by, bw, bh, c, r], i) => {
    const d = clamp(draw(i)), p = fillP(i);
    if (d > 0 && p < 1) {
      rrect(ctx, bx, by, bw, bh, r);
      const len = 2 * (bw + bh);
      ctx.setLineDash([len * d, len]); ctx.lineWidth = 5; ctx.strokeStyle = C.mute; ctx.stroke(); ctx.setLineDash([]);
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
  const size = 318, b1 = 470, b2 = 860;
  const L1 = rise(ctx, 'From idea', X - 14, b1, size, C.paper, u, 0.08);
  const L2 = rise(ctx, 'to shipped', X - 14, b2, size, C.paper, u, 1.75);
  const p1 = [X + L1.width + 44, b1 - 36, 38], p2 = [X + L2.width + 44, b2 - 36, 38];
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
  rise(ctx, 'Discover', X - 10, 1000, 270, C.ink, u, 3.7);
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
    box(ctx, -ww / 2, -h / 2, ww, h, 20, C.paper);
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
  fill(ctx, C.night);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, split, H); ctx.clip(); ctx.translate(split - W / 2, 0);
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W / 2, H);
  TILES.forEach(([c, ...s], i) => {
    const [x, y, w, h] = springKeys(u, [[8, s[0]], [10 + i * 0.06, s[1]], [11.25 + i * 0.06, s[2]], [12.5 + i * 0.06, s[3]]], SPRING.snappy);
    const q = 182;
    box(ctx, X + x * q, 96 + y * q, w * q + 0.5, h * q + 0.5, 0, c);
  });
  text(ctx, 'Aa', 700, 250, D(190, lerp(300, 700, 0.5 + 0.5 * Math.sin((u - 9) * 1.6))), C.ink, 'left', -8);
  rise(ctx, 'Design', X - 10, 1000, 270, C.ink, u, 8.5);
  ctx.restore();
  // the window moves to centre stage, then flips over into code
  const cx = lerp(WIN.x + WIN.w / 2, W / 2, open), cy = lerp(WIN.y + WIN.h / 2, H / 2, open), z = lerp(1, 1.45, open);
  const turn = Math.cos((Math.PI / 2) * E.inQuad(prog(u, 14.45, 14.7)));
  ctx.save(); ctx.translate(cx, cy); ctx.scale(z * turn, z); ctx.translate(-WIN.w / 2, -WIN.h / 2);
  const bgP = springU(u, 12, SPRING.snappy);
  rrect(ctx, 0, 0, WIN.w, WIN.h, 24); ctx.lineWidth = 5; ctx.strokeStyle = C.mute;
  const len = 2 * (WIN.w + WIN.h); ctx.setLineDash([len * E.inOutCubic(prog(u, 8.3, 9.4)), len]); ctx.stroke(); ctx.setLineDash([]);
  if (bgP > 0) { ctx.save(); rrect(ctx, 0, 0, WIN.w, WIN.h, 24); ctx.clip(); ctx.fillStyle = C.paper; ctx.fillRect(0, WIN.h * (1 - bgP), WIN.w, WIN.h * 1.2); ctx.restore(); }
  drawUI(ctx, 0, 0, WIN.w, WIN.h, 0, 0, { bg: false, draw: (i) => E.inOutCubic(prog(u, 8.7 + i * 0.3, 9.6 + i * 0.3)), fillP: (i) => springU(u, 12.1 + i * 0.12, SPRING.snappy) });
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
  const cx = lerp(lerp(W / 2, W / 2 + 40, prog(u, 15, 16.2)), X + CW * 0.34, back), cy = lerp(H / 2 + 120 * prog(u, 15, 16) + scrollY, 385, back);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(z * turn, z); ctx.translate(-CW / 2, -CH / 2);
  drawCode(ctx, CW, CH, n); ctx.restore();
  if (back > 0) {
    rise(ctx, 'Build', X - 10, 1000, 270, C.paper, u, 18.6);
    const a = springU(u, 18.9, SPRING.snappy), b = springU(u, 19.75, SPRING.bouncy);
    const fl = (i, s) => springU(u, s + i * 0.07, SPRING.snappy);
    if (a > 0) drawUI(ctx, lerp(W + 60, 1030, a), 100, 794, 570, 0, 0, { fillP: (i) => fl(i, 19.1) });
    if (b > 0) {
      ctx.save(); ctx.translate(1480, lerp(H + 420, 690, b)); ctx.rotate((1 - b) * 0.5);
      box(ctx, -165, -345, 330, 690, 52, C.night); drawUI(ctx, -153, -333, 306, 666, 0, 2, { radius: 42, fillP: (i) => fl(i, 20) });
      ctx.restore();
    }
  }
}
function sceneWall(ctx, u) {
  const z = logLerp(2.5, 1, E.outQuint(prog(u, 21.5, 22.9)));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const cols = [[-60, 560, 350], [530, 330, 640], [890, 560, 350], [1480, 330, 640]], gap = 30;
  cols.forEach(([x, w, h], c) => {
    const pitch = h + gap, dir = c % 2 ? -1 : 1;
    const s = dir * (u - 21.5) * 150 + c * 170 + dir * E.inExpo(prog(u, 23.2, 24)) * 900;
    const o = ((s % pitch) + pitch) % pitch, base = Math.floor(s / pitch);
    for (let r = -2; r < 5; r++) {
      const id = r - base + 400 + c * 7;
      drawUI(ctx, x, r * pitch + o, w, h, id, (id + c) % 4, { radius: w < 400 ? 42 : 22 });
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
  fill(ctx, C.paper);
  const ex = prog(u, 26, 26.5);
  rise(ctx, 'AI', X - 10, 530, 360, C.ink, u, 23.5, { exit: ex });
  rise(ctx, 'agents', X - 10, 870, 360, C.ink, u, 23.9, { exit: ex });
  const col = E.inCubic(prog(u, 25.95, 26.6)), grow = springU(u, 23.2, SPRING.gentle);
  const R = 350 * grow * (1 - col), a = (u - 24) * 0.55, ca = Math.cos(a), sa = Math.sin(a);
  const cx = lerp(1475, BTN[0], col), cy = lerp(540, BTN[1], col);
  const band = ((u - 24) * 0.9) % 2.6 - 1.3; // a lit band sweeps down the sphere
  SPH.forEach(([x, y, z]) => {
    const x1 = x * ca + z * sa, z1 = z * ca - x * sa, near = Math.exp(-(((y - band) / 0.2) ** 2));
    const d = 1 + 0.035 * Math.sin(y * 5 + u * 2.4) * Math.cos(x * 3 - u) + 0.05 * near, s = 1 / (1.9 - z1 * 0.6) * 1.5;
    disc(ctx, cx + x1 * d * R * s, cy + y * d * R * s, (2.2 + 4.2 * (z1 + 1) / 2 + 4 * near) * (z1 < -0.3 ? 0.7 : 1), near > 0.35 ? C.accent : z1 < -0.2 ? '#b5b4ad' : C.ink);
  });
  disc(ctx, cx, cy, 46 * E.inCubic(col), C.accent);
}

// ---------------------------------------------------------------- S5b prompt (27..30)
const PROMPT = ['Reply to every new lead', 'and book the call.'];
const HUB = [840, 430, 130];
function scenePrompt(ctx, u) {
  fill(ctx, C.paper);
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
const TASKS = [['Reply written', 150, 31.5], ['Call booked', 430, 32.25], ['CRM updated', 710, 33]];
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
  TASKS.forEach(([s, y, at]) => {
    const k = springU(u, at - 0.4, SPRING.snappy), d = springU(u, at, SPRING.bouncy);
    if (k <= 0) return;
    const x = lerp(W + 40, 1290, k);
    box(ctx, x, y - 70, 560, 140, 28, d > 0 ? C.paper : C.night2);
    text(ctx, s, x + 130, y + 24, D(64), d > 0 ? C.ink : C.mute, 'left', -2);
    disc(ctx, x + 68, y, 32, d > 0 ? C.accent : '#34342f');
    if (d > 0) { ctx.save(); ctx.translate(x + 68, y); ctx.scale(d, d); ctx.beginPath(); ctx.moveTo(-14, 1); ctx.lineTo(-4, 12); ctx.lineTo(15, -11); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.paper; ctx.stroke(); ctx.restore(); }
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

// ---------------------------------------------------------------- S6 scale (35..39)
function sceneScale(ctx, u) {
  fill(ctx, C.paper);
  const n = 12, gap = 18, bw = (W - 2 * X - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const g = (i + 1) / n, low = 60 + 60 * hash01(i, 5);
    const h = springKeys(u, [[33, 0], [34.2 + i * 0.03, low], [35 + i * 0.05, 70 + 330 * g * (0.75 + 0.25 * hash01(i, 8))], [36.5 + i * 0.05, 90 + 850 * g * g]], SPRING.snappy);
    const x = X + i * (bw + gap), last = i === n - 1, f = last ? E.inOutCubic(prog(u, 38.3, 38.98)) : 0;
    ctx.fillStyle = last ? C.accent : i % 3 === 1 ? C.paper2 : C.ink;
    if (last) { const hh = lerp(h, H, f); ctx.fillRect(lerp(x, 0, f), H - hh, lerp(bw, W, f), hh); }
    else ctx.fillRect(x, H - h, bw, h);
  }
  if (u < 38.6) rise(ctx, 'Scale', X - 10, 330, 270, C.ink, u, 34.5, { exit: prog(u, 38.1, 38.6) });
}

// ---------------------------------------------------------------- S7 process (39..43)
const STEPS = [['Discover', 'a clear scope', 39.4], ['Design', 'tested early', 40.1], ['Build', 'weekly releases', 40.8], ['Scale', 'support once live', 41.5]];
function sceneProcess(ctx, u) {
  fill(ctx, C.accent);
  const size = 236, track = -0.045 * size;
  STEPS.forEach(([s, d, at], i) => {
    const base = 236 + i * 244, inn = springU(u, 38.45 + i * 0.07, SPRING.snappy);
    const x = X - 10 + (1 - inn) * -900, L = layout(ctx, s, D(size), track);
    ctx.font = D(size); ctx.letterSpacing = `${track}px`; ctx.textAlign = 'left';
    ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.strokeText(s, x, base);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 10, base - size, (L.width + 40) * E.outCubic(prog(u, at, at + 0.45)), size * 1.3); ctx.clip();
    ctx.fillStyle = C.ink; ctx.fillText(s, x, base); ctx.restore(); ctx.letterSpacing = '0px';
    const k = springU(u, at + 0.05, SPRING.snappy);
    if (k > 0) text(ctx, d, lerp(W + 700, W - X, k), base - 14, D(84), C.paper, 'right', -2.5);
  });
}

// ---------------------------------------------------------------- S8 end (43..48)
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
    else if (u < 34.95) whip(ctx, w(34.45, 34.95), 1, 0, () => sceneAgent(ctx, u), () => sceneScale(ctx, u));
    else if (u < 39) sceneScale(ctx, u);
    else if (u < 42.4) sceneProcess(ctx, u);
    else if (u < 43.1) { // the process field closes down to the dot
      sceneEnd(ctx, u);
      const s = E.inOutCubic(prog(u, 42.4, 43.1)), r = logLerp(1150, 54, s);
      const L = layout(ctx, 'agency', D(440), -0.045 * 440);
      ctx.save(); ctx.beginPath(); ctx.arc(lerp(W / 2, X - 16 + L.width + 66, s), lerp(H / 2, 548, s), r, 0, TAU); ctx.clip(); sceneProcess(ctx, u); ctx.restore();
    } else sceneEnd(ctx, u);
  },
});
