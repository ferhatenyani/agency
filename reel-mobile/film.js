// Mobile film: pure function of time. Plan: reel/docs/services-shotlist.md (Mobile).
// Beats 0-12 also ship alone as the 1x1 hover clip, so beat 12 returns to frame 0.
import { M, C, D, FONTS, P, Q, X, pick, box, disc, fill, tick, arrow, rise, say, chip, code, codeLen, screen, phone, whip, WP, fromDot, toDot, dotFrame, endCard, logLerp } from '../reel-services/kit.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, rrect } = M;
const A = C.mint;
const APP = { bg: '#fbfaf7', fg: C.ink, soft: C.paper2, hero: A };
const ICONS = [C.sun, C.sky, C.pink, C.paper, C.dot, C.lime, C.cobalt, C.paper2, C.sun, A, C.pink, C.sky, C.paper, C.lime, C.dot, C.paper2];
const thumb = (ctx, x, y, r, press = 0) => { ctx.save(); ctx.globalAlpha = 0.28; disc(ctx, x, y, r * (1 - 0.15 * press), C.ink); ctx.restore(); };

// ---------------------------------------------------------------- S1 hook (0..4)
const HK = pick([1340, 540, 880, 1010, 420], [540, 760, 1100, 1800, 300], [740, 540, 900, 1030, 270]);
function sceneHook(ctx, u) {
  fill(ctx, C.paper);
  const [cx, cy, h, base, size] = HK;
  rise(ctx, 'Mobile', X - size * 0.05, base, size, A, u, 0.7);
  const drop = springU(u, 0.2, SPRING.bouncy), open = E.inOutCubic(prog(u, 2.1, 2.8));
  phone(ctx, cx, lerp(cy - H, cy, drop), h, APP, {
    rot: (1 - drop) * 0.2,
    draw: (x, y, w, hh) => {
      box(ctx, x, y, w, hh, 0, C.night2);
      const g = w * 0.14, s = (w - g * 5) / 4;
      ICONS.forEach((c, i) => {
        const ix = x + g + (i % 4) * (s + g), iy = y + hh * 0.12 + Math.floor(i / 4) * (s + g * 1.4);
        if (i !== 9) box(ctx, ix, iy, s, s, s * 0.26, c);
      });
      // the tapped icon grows into the app
      const i = 9, ix = x + g + (i % 4) * (s + g), iy = y + hh * 0.12 + Math.floor(i / 4) * (s + g * 1.4);
      const rx = lerp(ix, x, open), ry = lerp(iy, y, open), rw = lerp(s, w, open), rh = lerp(s, hh, open);
      box(ctx, rx, ry, rw, rh, lerp(s * 0.26, 0, open), A);
      if (open > 0.6) screen(ctx, x, y, w, hh, 'phone', APP, { radius: 0, p: (j) => springU(u, 2.7 + j * 0.07, SPRING.snappy), bg: open >= 1 });
    },
  });
  const tap = M.bump(u, 1.9, 0.3);
  const ti = 9, tw = h * 0.48 * 0.92, g = tw * 0.14, s = (tw - g * 5) / 4;
  const tx = cx - tw / 2 + g + (ti % 4) * (s + g) + s / 2, ty = cy - h * 0.46 + h * 0.92 * 0.12 + 2 * (s + g * 1.4) + s / 2;
  const k = prog(u, 1.2, 1.8) * (1 - prog(u, 2.3, 2.8));
  if (k > 0) thumb(ctx, tx + (1 - k) * 200, ty + (1 - k) * 260, h * 0.06, tap);
}

// ---------------------------------------------------------------- S2 journeys (4..8)
const STEPS = ['Open', 'Search', 'Book', 'Pay'];
const JP = pick(
  { at: (i) => [300 + i * 440, 620], h: 560, chipY: 230 },
  { at: (i) => [290 + (i % 2) * 500, 650 + Math.floor(i / 2) * 760], h: 560, chipY: null },
  { at: (i) => [150 + i * 260, 620], h: 440, chipY: 220 },
);
function sceneJourney(ctx, u) {
  fill(ctx, C.night);
  rise(ctx, 'Journeys', X - 10, pick(1040, 1840, 1040), pick(200, 150, 140), '#34342f', u, 3.8);
  STEPS.forEach((s, i) => {
    const [x, y] = JP.at(i), k = springU(u, 3.7 + i * 0.25, SPRING.snappy);
    if (k <= 0) return;
    const cy = JP.chipY ?? y - JP.h / 2 - 60;
    chip(ctx, `${i + 1}  ${s}`, x, cy, { size: pick(30, 32, 24), bg: i === 2 ? A : C.paper, fg: C.ink, align: 'center', k });
    phone(ctx, x, y + (1 - k) * 300, JP.h, APP, { body: '#2f2f2a', p: (j) => springU(u, 5.2 + i * 0.3 + j * 0.05, SPRING.snappy) });
    if (i < 3 && !P) arrow(ctx, x + (JP.at(i + 1)[0] - x) / 2, y, E.outCubic(prog(u, 4.3 + i * 0.25, 4.7 + i * 0.25)) * pick(1.3, 1, 0.9), A);
  });
}

// ---------------------------------------------------------------- S3 prototype (8..12)
const PR = pick([960, 700, 1300], [540, 1250, 1700], [560, 900, 1000]);
function scenePrototype(ctx, u) {
  fill(ctx, A);
  rise(ctx, 'Prototype', X - 10, pick(260, 300, 190), pick(230, 170, 150), C.ink, u, 7.8);
  const [cx, cy, h] = PR;
  const drag = E.inOutCubic(prog(u, 8.9, 9.7)), settle = springU(u, 9.75, SPRING.bouncy);
  const sheet = lerp(lerp(0, 0.55, drag), 0.55, settle); // how far the sheet is up (fraction of screen)
  phone(ctx, cx, cy, h, APP, {
    draw: (x, y, w, hh) => {
      screen(ctx, x, y, w, hh, 'phone', APP, { radius: 0 });
      ctx.save(); ctx.globalAlpha = sheet * 0.6; box(ctx, x, y, w, hh, 0, C.ink); ctx.restore();
      const sy = y + hh * (1 - sheet * 0.75) - hh * 0.06;
      box(ctx, x, sy, w, hh, 40, C.paper);
      box(ctx, x + w / 2 - 50, sy + 20, 100, 10, 9, C.paper2);
      for (let i = 0; i < 3; i++) box(ctx, x + 40, sy + 70 + i * 90, w - 80, 66, 16, i === 0 ? A : C.paper2);
    },
  });
  const tx = cx + h * 0.1, ty0 = cy + h * 0.33, ty1 = cy - h * 0.1;
  const k = prog(u, 8.5, 8.9) * (1 - prog(u, 9.9, 10.4));
  if (k > 0) thumb(ctx, tx, lerp(ty0, ty1, drag), h * 0.05, 1 - k);
}

// ---------------------------------------------------------------- S4 one codebase (12..18)
const CODE = P ? [
  '// BookButton.tsx',
  "import { Pressable, Text }",
  "  from 'react-native'",
  '',
  'export function BookButton(',
  '  { onPress }) {',
  '  return (',
  '    <Pressable onPress={onPress}>',
  '      <Text>Book now</Text>',
  '    </Pressable>)',
  '}',
] : [
  '// BookButton.tsx',
  "import { Pressable, Text } from 'react-native'",
  '',
  'export function BookButton({ onPress }) {',
  '  return (',
  '    <Pressable onPress={onPress}>',
  '      <Text>Book now</Text>',
  '    </Pressable>',
  '  )',
  '}',
];
const CL = codeLen(CODE);
function sceneCode(ctx, u) {
  fill(ctx, C.night);
  const [cx, cy, cw, ch, fs] = pick([560, 120, 800, 560, 27], [64, 300, 952, 700, 29]);
  const k = springU(u, 12.2, SPRING.snappy);
  ctx.save(); ctx.translate(0, (1 - k) * 200);
  code(ctx, cx, cy, cw, ch, CODE, Math.floor(CL * prog(u, 12.7, 15)), { accent: A, fs });
  ctx.restore();
  const split = springU(u, 15.1, SPRING.snappy);
  const sides = pick([[270, 560], [1650, 560]], [[290, 1380], [790, 1380]]), ph = pick(760, 640);
  [['iOS', 0], ['Android', 1]].forEach(([label, i]) => {
    if (split <= 0) return;
    const [x, y] = sides[i], from = P ? [540, 900] : [960, 420];
    const px = lerp(from[0], x, split), py = lerp(from[1], y, split);
    phone(ctx, px, py, ph * lerp(0.4, 1, split), APP, { body: i ? '#3a3a35' : C.ink, p: (j) => springU(u, 15.6 + j * 0.05, SPRING.snappy) });
    chip(ctx, label, px, py + ph / 2 + 50, { size: 28, bg: C.paper, fg: C.ink, align: 'center', k: springU(u, 15.5, SPRING.bouncy) });
  });
  // the native module, written twice where the platform needs it
  const n = springU(u, 16.4, SPRING.snappy);
  if (n > 0 && !P) {
    [['NativeHaptics.swift', 'func impact(_ style:)', 560], ['NativeHaptics.kt', 'fun impact(style: Int)', 980]].forEach(([t, l, x], i) => {
      const q = springU(u, 16.4 + i * 0.2, SPRING.snappy);
      ctx.save(); ctx.translate(0, (1 - q) * 400);
      code(ctx, x, 740, 380, 220, [l], Math.floor(prog(u, 16.7 + i * 0.2, 17.4 + i * 0.2) * l.length), { accent: A, fs: 22, title: t });
      ctx.restore();
    });
  }
  if (P) ['Swift', 'Kotlin'].forEach((s, i) => chip(ctx, s, sides[i][0], 1840, { size: 26, bg: A, fg: C.ink, align: 'center', k: springU(u, 16.4 + i * 0.2, SPRING.bouncy) }));
  rise(ctx, 'One codebase', X, pick(1040, 230), pick(90, 100), C.paper, u, 16.8);
}

// ---------------------------------------------------------------- S5 offline first (18..24)
const QUEUE = ['Save draft', 'Add to cart', 'Send message'];
function sceneOffline(ctx, u) {
  fill(ctx, C.paper);
  const [pcx, pcy, ph] = pick([560, 560, 860], [540, 780, 900]);
  const [qx, qy, qw, qh] = pick([1060, 330, 640, 110], [110, 1330, 860, 100]);
  const online = u > 21.2;
  const sync = (i) => E.inOutCubic(prog(u, 21.4 + i * 0.3, 21.9 + i * 0.3));
  phone(ctx, pcx, pcy, ph, APP, {
    draw: (x, y, w, hh) => {
      screen(ctx, x, y, w, hh, 'phone', APP, { radius: 0 });
      const n = springU(u, 22.6, SPRING.bouncy);
      if (n > 0) {
        const by = lerp(y - 160, y + hh * 0.05, n);
        box(ctx, x + 16, by, w - 32, 120, 26, C.night);
        disc(ctx, x + 66, by + 60, 24, A);
        say(ctx, 'Your order is', x + 110, by + 52, 26, C.paper, { weight: 400 });
        say(ctx, 'on its way', x + 110, by + 86, 26, C.paper, { weight: 300 });
      }
    },
  });
  const st = springU(u, 18.1, SPRING.snappy);
  chip(ctx, online ? 'online' : 'offline', pick(pcx, pcx), pick(pcy - ph / 2 - 70, pcy - ph / 2 - 70), { size: 30, bg: online ? A : C.ink, fg: online ? C.ink : C.paper, align: 'center', k: st * (1 + 0.15 * M.bump(u, 21.25, 0.3)) });
  say(ctx, online ? 'queue.flush()' : 'queue.add(action)', qx, qy - 40, pick(30, 30), C.mute, { mono: true, alpha: prog(u, 18.6, 19) });
  QUEUE.forEach((s, i) => {
    const k = springU(u, 18.7 + i * 0.6, SPRING.snappy), f = sync(i);
    if (k <= 0) return;
    const tx = lerp(qx, pcx - 60, f), ty = lerp(qy + i * (qh + 22), pcy, f), sc = lerp(1, 0.2, f);
    ctx.save(); ctx.translate(tx + (1 - k) * 300, ty); ctx.scale(sc, sc); ctx.globalAlpha = 1 - prog(f, 0.85, 1);
    box(ctx, 0, 0, qw, qh, 20, f > 0 ? A : C.paper2);
    say(ctx, s, 40, qh * 0.62, qh * 0.32, C.ink);
    disc(ctx, qw - 50, qh / 2, 14, f > 0 ? C.ink : C.mute);
    ctx.restore();
  });
  rise(ctx, 'Works offline.', X, pick(1020, 1830), pick(120, 104), C.ink, u, 23);
}

// ---------------------------------------------------------------- S6 device testing (24..30)
function sceneDevices(ctx, u) {
  fill(ctx, C.night);
  const cols = pick(7, 4), rows = pick(2, 4), gx = pick(290, 270), gy = pick(500, 470), h0 = pick(400, 380);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.07); ctx.translate(-W / 2, -H / 2);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, x = pick(90, 140) + c * gx + (r % 2) * pick(140, 0), y = pick(300, 300) + r * gy;
    const h = h0 * (0.82 + 0.3 * M.hash01(i, 9)), k = springU(u, 23.7 + i * 0.03, SPRING.snappy);
    const flip = E.inOutCubic(prog(u, 25 + i * 0.12, 25.4 + i * 0.12));
    const sx = Math.abs(Math.cos(flip * Math.PI)), filled = flip > 0.5;
    ctx.save(); ctx.translate(x, y + (1 - k) * 400); ctx.scale(sx || 0.02, 1);
    phone(ctx, 0, 0, h, APP, { body: filled ? C.paper : '#2f2f2a', p: () => (filled ? 1 : 0) });
    ctx.restore();
    if (filled) tick(ctx, x, y + h / 2 + 50, springU(u, 25.4 + i * 0.12, SPRING.bouncy), A);
  }
  ctx.restore();
  const b = springU(u, 27.6, SPRING.snappy);
  if (b > 0) {
    const w = pick(760, 860), x = W / 2 - w / 2, y = pick(470, 860);
    ctx.save(); ctx.translate(0, (1 - b) * 300);
    box(ctx, x, y, w, 150, 34, A);
    say(ctx, 'Beta build', x + 50, y + 70, 44, C.ink);
    say(ctx, 'sent to testers', x + 50, y + 116, 30, C.ink, { mono: true });
    ctx.restore();
  }
}

// ---------------------------------------------------------------- S7 store release (30..36)
const REL = ['build', 'review', 'live'];
function sceneRelease(ctx, u) {
  fill(ctx, A);
  const pos = (i) => (P ? [180, 420 + i * 250] : [260 + i * 560, 260]);
  REL.forEach((s, i) => {
    const [x, y] = pos(i), k = springU(u, 29.7 + i * 0.6, SPRING.snappy);
    if (i > 0) {
      const a = pos(i - 1), q = E.outCubic(prog(u, 29.9 + i * 0.6, 30.3 + i * 0.6));
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(lerp(a[0], x, q), lerp(a[1], y, q)); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    disc(ctx, x, y, 34 * k, C.ink);
    if (k > 0.5) tick(ctx, x, y, springU(u, 30 + i * 0.6, SPRING.bouncy), A);
    say(ctx, s, P ? x + 70 : x, P ? y + 12 : y + 90, 34, C.ink, { mono: true, align: P ? 'left' : 'center', alpha: clamp(k) });
  });
  const st = [['App Store', 0], ['Google Play', 1]];
  st.forEach(([s, i]) => {
    const k = springU(u, 31.8 + i * 0.25, SPRING.bouncy);
    chip(ctx, s, pick(1500, 180) + (P ? i * 380 : 0), pick(200 + i * 120, 1080), { size: 34, bg: C.ink, fg: C.paper, k, mono: false });
  });
  // crash-free sessions: a line that climbs and stays up (shape only, no figures)
  const g = E.outCubic(prog(u, 32.3, 34.5)), x0 = -M.BLEED, x1 = W + M.BLEED, base = pick(980, 1840), top = pick(560, 1660);
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const t = i / 60; if (t > g) break;
    const x = lerp(x0, x1, t), y = lerp(base, top, 1 - (1 - t) ** 3) + Math.sin(t * 22) * 8 * (1 - t);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  say(ctx, 'crash-free sessions', X, pick(top - 30, top - 40), 28, C.ink, { mono: true, alpha: prog(u, 33, 33.5) });
  rise(ctx, 'Live.', pick(X - 10, X - 10), pick(800, 1560), pick(320, 240), C.ink, u, 33.4);
}

// ---------------------------------------------------------------- timeline
const draw = (ctx, u) => {
  const w = (a, b) => WP(prog(u, a, b));
  if (u < 0.9) return fromDot(ctx, prog(u, 0, 0.9), A, () => sceneHook(ctx, u));
  if (u < 3.6) return sceneHook(ctx, u);
  if (u < 4.1) return whip(ctx, w(3.6, 4.1), 1, 0, () => sceneHook(ctx, u), () => sceneJourney(ctx, u));
  if (u < 7.6) return sceneJourney(ctx, u);
  if (u < 8.1) return whip(ctx, w(7.6, 8.1), 0, -1, () => sceneJourney(ctx, u), () => scenePrototype(ctx, u));
  if (u < 11.2) return scenePrototype(ctx, u);
  if (u < 12) return toDot(ctx, prog(u, 11.2, 12), A, () => scenePrototype(ctx, u));
  if (u < 12.9) return fromDot(ctx, prog(u, 12, 12.9), A, () => sceneCode(ctx, u));
  if (u < 17.6) return sceneCode(ctx, u);
  if (u < 18.1) return whip(ctx, w(17.6, 18.1), 1, 0, () => sceneCode(ctx, u), () => sceneOffline(ctx, u));
  if (u < 23.6) return sceneOffline(ctx, u);
  if (u < 24.1) return whip(ctx, w(23.6, 24.1), 0, 1, () => sceneOffline(ctx, u), () => sceneDevices(ctx, u));
  if (u < 29.6) return sceneDevices(ctx, u);
  if (u < 30.1) return whip(ctx, w(29.6, 30.1), -1, 0, () => sceneDevices(ctx, u), () => sceneRelease(ctx, u));
  if (u < 35.6) return sceneRelease(ctx, u);
  if (u < 36.1) return whip(ctx, w(35.6, 36.1), 0, -1, () => sceneRelease(ctx, u), () => endCard(ctx, u, 35.7, 'Mobile', A));
  if (u < 39.1) return endCard(ctx, u, 35.7, 'Mobile', A);
  return toDot(ctx, prog(u, 39.1, 40), A, () => endCard(ctx, u, 35.7, 'Mobile', A));
};

M.film({ fonts: FONTS, draw: (ctx, u) => (u >= 40 ? dotFrame(ctx, A) : draw(ctx, u)) });
