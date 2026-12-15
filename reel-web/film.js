// Web film: pure function of time. Plan: reel/docs/services-shotlist.md (Web).
// Beats 0-12 also ship alone as the 1x1 hover clip, so beat 12 returns to frame 0.
import { M, C, D, FONTS, P, Q, X, pick, box, disc, fill, tick, arrow, rise, say, chip, code, codeLen, screen, browser, phone, whip, WP, fromDot, toDot, dotFrame, endCard, logLerp } from '../reel-services/kit.js';

const { W, H, E, TAU, prog, lerp, clamp, springU, SPRING, rrect } = M;
const A = C.sky; // this film's accent
const PAGE = { bg: '#fbfaf7', fg: C.ink, soft: C.paper2, hero: A };

// ---------------------------------------------------------------- S1 hook (0..4)
const URL = 'your-product.com';
const HOOK = pick([760, 130, 1040, 680, 1010, 760], [70, 300, 940, 900, 1800, 500], [290, 100, 730, 520, 1020, 440]);
function sceneHook(ctx, u) {
  fill(ctx, C.paper);
  const [bx, by, bw, bh, base, size] = HOOK;
  rise(ctx, 'Web', X - size * 0.05, base, size, A, u, 0.7);
  const k = springU(u, 0.35, SPRING.snappy);
  ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.rotate((1 - k) * 0.08 - 0.02); ctx.scale(lerp(0.85, 1, k), lerp(0.85, 1, k)); ctx.translate(-bx - bw / 2, -by - bh / 2);
  browser(ctx, bx, by, bw, bh, PAGE, { url: URL, typed: Math.floor((u - 1) * 13), p: (i) => springU(u, 2.3 + i * 0.07, SPRING.snappy) });
  ctx.restore();
}

// ---------------------------------------------------------------- S2 brief to sitemap (4..8)
const NOTES = [['/', C.paper, -1], ['pricing', C.sun, 0], ['sign-up', C.pink, 0], ['docs', A, 0], ['blog', C.lime, 0], ['api', C.paper2, 3], ['guides', C.paper2, 3]];
const POS = pick(
  [[960, 250], [420, 560], [780, 560], [1140, 560], [1500, 560], [1020, 840], [1300, 840]],
  [[540, 560], [170, 960], [420, 960], [680, 960], [920, 960], [580, 1360], [840, 1360]],
  [[540, 230], [160, 520], [410, 520], [670, 520], [910, 520], [560, 800], [820, 800]],
);
const NS = pick(34, 30, 28);
function sceneMap(ctx, u) {
  fill(ctx, C.night);
  rise(ctx, 'Sitemap', X - 10, pick(1030, 1800, 1030), pick(260, 200, 170), '#34342f', u, 3.8);
  const land = NOTES.map((_, i) => springU(u, 3.7 + i * 0.18, SPRING.snappy));
  // edges draw once the child has landed
  NOTES.forEach(([, , parent], i) => {
    if (parent < 0) return;
    const pp = parent === 0 ? 0 : parent, a = POS[pp], b = POS[i], q = E.outCubic(prog(u, 3.9 + i * 0.18, 4.4 + i * 0.18));
    if (q <= 0) return;
    ctx.beginPath(); ctx.moveTo(a[0], a[1] + NS); const my = (a[1] + b[1]) / 2;
    ctx.bezierCurveTo(a[0], my, b[0], my, lerp(a[0], b[0], q), lerp(a[1] + NS, b[1] - NS, q));
    ctx.lineWidth = 3; ctx.strokeStyle = '#55554e'; ctx.stroke();
  });
  NOTES.forEach(([label, col], i) => {
    const k = land[i]; if (k <= 0) return;
    const sx = -200 - i * 60, sy = pick(140, 260, 140) + (i % 3) * pick(300, 500, 300);
    const x = lerp(sx, POS[i][0], k), y = lerp(sy, POS[i][1], k);
    ctx.save(); ctx.translate(x, y); ctx.rotate((1 - k) * (i % 2 ? 0.6 : -0.5));
    chip(ctx, label, 0, 0, { size: NS, bg: col, fg: C.ink, align: 'center' });
    ctx.restore();
  });
}

// ---------------------------------------------------------------- S3 design system (8..12)
const SW = [C.ink, C.paper, C.dot, C.cobalt];
const DS = pick(
  { sw: [230, 250, 170, 62], aa: [1000, 430, 260], bars: [230, 600, 70], card: [1260, 560, 640, 400] },
  { sw: [200, 480, 225, 80], aa: [90, 900, 300], bars: [100, 1180, 80], card: [540, 1150, 880, 580] },
  { sw: [200, 200, 225, 66], aa: [100, 520, 240], bars: [120, 690, 64], card: [540, 600, 820, 520] },
);
function sceneDesign(ctx, u) {
  fill(ctx, A);
  const out = E.inCubic(prog(u, 9.7, 10.2));
  const [sx, sy, step, r] = DS.sw;
  SW.forEach((c, i) => {
    const k = springU(u, 7.7 + i * 0.1, SPRING.bouncy) * (1 - out);
    disc(ctx, sx + i * step, sy, r * k, c);
  });
  const [ax, ab, as] = DS.aa;
  let x = ax;
  [1, 0.58, 0.35].forEach((f, i) => {
    const k = springU(u, 7.9 + i * 0.12, SPRING.snappy) * (1 - out);
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = clamp(k); say(ctx, 'Aa', x, ab + (1 - k) * 60, as * f, C.ink, { track: -0.04 }); ctx.restore();
    ctx.font = D(as * f); x += ctx.measureText('Aa').width + as * 0.18;
  });
  const [bx, by, bstep] = DS.bars;
  [4, 8, 16, 32, 64].forEach((s, i) => {
    const k = E.outCubic(prog(u, 8.1 + i * 0.1, 8.6 + i * 0.1)) * (1 - out);
    if (k <= 0) return;
    box(ctx, bx, by + i * bstep * 0.62, s * pick(9, 10, 9) * k, bstep * 0.38, 6, C.ink);
    say(ctx, `${s}`, bx + s * pick(9, 10, 9) * k + 18, by + i * bstep * 0.62 + bstep * 0.32, bstep * 0.32, C.ink, { mono: true, alpha: k });
  });
  // tokens snap into one component: a card with a heading and a button
  const k = springU(u, 9.9, SPRING.snappy);
  if (k > 0) {
    const [cx, cy, cw, ch] = DS.card;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((1 - k) * -0.25); ctx.scale(k, k);
    box(ctx, -cw / 2, -ch / 2, cw, ch, 36, C.paper);
    const pad = cw * 0.08;
    say(ctx, 'Pricing that', -cw / 2 + pad, -ch / 2 + ch * 0.3, ch * 0.13, C.ink, { weight: 300 });
    say(ctx, 'scales with you', -cw / 2 + pad, -ch / 2 + ch * 0.45, ch * 0.13, C.ink, { weight: 300 });
    box(ctx, -cw / 2 + pad, -ch / 2 + ch * 0.55, cw * 0.5, ch * 0.05, 99, C.paper2);
    const press = 1 - 0.06 * M.bump(u, 10.9, 0.25);
    ctx.save(); ctx.translate(-cw / 2 + pad + cw * 0.2, ch * 0.3); ctx.scale(press, press);
    chip(ctx, 'Get started', 0, 0, { size: ch * 0.06, bg: C.ink, fg: C.paper, mono: false, align: 'center' });
    ctx.restore();
    disc(ctx, cw / 2 - pad - ch * 0.08, ch / 2 - pad - ch * 0.02, ch * 0.08, C.dot);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- S4 build (12..18)
const CODE = P ? [
  '// app/(site)/page.tsx',
  "import { getPage }",
  "  from '@/lib/cms'",
  '',
  'export default async',
  '  function Page() {',
  "  const page =",
  "    await getPage('home')",
  '  return <Hero',
  '    title={page.title} />',
  '}',
] : [
  '// app/(site)/page.tsx',
  "import { getPage } from '@/lib/cms'",
  "import { Hero, Sections } from '@/components'",
  '',
  'export default async function Page() {',
  "  const page = await getPage('home')",
  '  return (<>',
  '    <Hero title={page.title} />',
  '    <Sections blocks={page.sections} />',
  '  </>)',
  '}',
];
const CL = codeLen(CODE);
const SCHEMA = [['title', 'text'], ['hero', 'image'], ['sections', 'blocks[]']];
function sceneBuild(ctx, u) {
  fill(ctx, C.night);
  rise(ctx, 'Build', pick(X - 20, X - 10), pick(1050, 300), pick(380, 280), A, u, 12.6);
  const [cx, cy, cw, ch, fs] = pick([150, 150, 1080, 640, 32], [64, 380, 952, 720, 29]);
  const k = springU(u, 12.2, SPRING.snappy);
  ctx.save(); ctx.translate(0, (1 - k) * 200); ctx.globalAlpha = clamp(k);
  code(ctx, cx, cy, cw, ch, CODE, Math.floor(CL * prog(u, 12.8, 15.6)), { accent: A, fs });
  ctx.restore();
  // the CMS schema feeds the page
  const [sx, sy, sw, sh] = pick([1300, 150, 520, 330], [64, 1150, 450, 340]);
  const s = springU(u, 15.3, SPRING.snappy);
  if (s > 0) {
    ctx.save(); ctx.translate((1 - s) * 700, 0);
    box(ctx, sx, sy, sw, sh, 26, C.paper);
    say(ctx, 'CMS schema / page', sx + 36, sy + 62, pick(26, 24), C.mute, { mono: true });
    SCHEMA.forEach(([f, t], i) => {
      const y = sy + 130 + i * pick(66, 70), q = springU(u, 15.6 + i * 0.15, SPRING.snappy);
      say(ctx, f, sx + 36, y, pick(32, 30), C.ink, { mono: true, alpha: q });
      chip(ctx, t, sx + sw - 36, y - 10, { size: pick(22, 21), bg: A, fg: C.ink, align: 'right', k: q });
    });
    ctx.restore();
  }
  const [px, py, pw, ph] = pick([1300, 520, 520, 330], [560, 1150, 456, 340]);
  const b = springU(u, 16, SPRING.snappy);
  if (b > 0) {
    ctx.save(); ctx.translate(0, (1 - b) * 500);
    browser(ctx, px, py, pw, ph, PAGE, { url: 'localhost:3000', p: (i) => springU(u, 16.4 + i * 0.06, SPRING.snappy) });
    ctx.restore();
    const f = E.outCubic(prog(u, 16.2, 16.8));
    if (P) arrow(ctx, sx + sw + 24, sy + sh / 2, f, A); else arrow(ctx, sx + sw / 2, sy + sh + 20, 0, A);
  }
}

// ---------------------------------------------------------------- S5 ship pipeline (18..24)
const STEPS = ['branch', 'pull request', 'types', 'tests', 'a11y', 'perf', 'preview', 'deploy'];
const CHECK = (i) => i >= 2 && i <= 5;
const reach = (i) => 18.6 + i * 0.5;
function sceneShip(ctx, u) {
  fill(ctx, C.paper);
  const cmd = '$ git push origin feat/pricing';
  const n = Math.floor(prog(u, 17.7, 18.5) * cmd.length);
  say(ctx, cmd.slice(0, n), X, pick(210, 330), pick(42, 34), C.ink, { mono: true });
  const pos = (i) => (P ? [190, 560 + i * 165] : [150 + i * 232, 560]);
  const t = clamp((u - 18.6) / 0.5, 0, STEPS.length - 1);
  const a = pos(0), z = pos(STEPS.length - 1), grow = E.outCubic(prog(u, 17.9, 18.7));
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(lerp(a[0], z[0], grow), lerp(a[1], z[1], grow));
  ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
  STEPS.forEach((s, i) => {
    const [x, y] = pos(i), k = springU(u, 17.8 + i * 0.06, SPRING.snappy), done = u >= reach(i);
    if (k <= 0) return;
    disc(ctx, x, y, 30 * k, C.ink); disc(ctx, x, y, 25 * k, done ? A : C.paper);
    if (done && CHECK(i)) tick(ctx, x, y, springU(u, reach(i), SPRING.bouncy) * 1.1, C.ink);
    const ly = P ? y + 12 : y + (i % 2 ? -70 : 92);
    say(ctx, s, P ? x + 62 : x, ly, pick(30, 36), done ? C.ink : C.mute, { mono: true, align: P ? 'left' : 'center', alpha: k });
  });
  // the change itself travels down the rail, settling on each step
  if (u > 18.4) {
    const i0 = Math.floor(t), f = E.inOutCubic(t - i0), p0 = pos(i0), p1 = pos(Math.min(i0 + 1, STEPS.length - 1));
    disc(ctx, lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f), 14, C.dot);
  }
  rise(ctx, 'Shipped.', pick(X - 10, X - 8), pick(1010, 1880), pick(280, 210), C.ink, u, 22.6);
}

// ---------------------------------------------------------------- S6 quality (24..30)
const Q6 = pick(
  { d: [100, 150, 900, 560], t: [1050, 150, 420, 560], ph: [1660, 430, 560], lab: 790, chips: [100, 940] },
  { d: [64, 300, 952, 540], t: [64, 900, 520, 640], ph: [800, 1220, 640], lab: 1600, chips: [64, 1700] },
);
const CHECKS = ['contrast AA', 'keyboard', 'screen reader', 'Core Web Vitals'];
function sceneQuality(ctx, u) {
  fill(ctx, C.paper2);
  const fp = (s) => (i) => springU(u, s + i * 0.05, SPRING.snappy);
  const [dx, dy, dw, dh] = Q6.d, [tx, ty, tw, th] = Q6.t, [phx, phy, phh] = Q6.ph;
  const k = (s) => springU(u, s, SPRING.snappy);
  ctx.save(); ctx.globalAlpha = clamp(k(23.6)); browser(ctx, dx, dy + (1 - k(23.6)) * 80, dw, dh, PAGE, { p: fp(23.8) }); ctx.restore();
  ctx.save(); ctx.globalAlpha = clamp(k(23.7)); browser(ctx, tx, ty + (1 - k(23.7)) * 80, tw, th, PAGE, { kind: 'docs', p: fp(24) }); ctx.restore();
  phone(ctx, phx, phy + (1 - k(23.8)) * 200, phh, PAGE, { p: fp(24.2) });
  [['1440', dx, dy + dh], ['768', tx, ty + th], ['390', phx - phh * 0.24, phy + phh / 2]].forEach(([s, x, y], i) => {
    say(ctx, s, x, (P ? y : Q6.lab) + 50, pick(28, 30), C.ink, { mono: true, alpha: k(24.2 + i * 0.1) });
  });
  // keyboard focus hops through the nav of the desktop page
  if (u > 25.8 && u < 28.6) {
    const bh = Math.max(54, dh * 0.09);
    const hop = Math.min(4, Math.floor((u - 25.8) / 0.55)) + 1, f = E.outCubic(prog((u - 25.8) % 0.55, 0, 0.25));
    const rect = (j) => { const w = dw, h = dh - bh, m = w * 0.06; const r = j === 4 ? [w - m - w * 0.1, h * 0.065, w * 0.1, h * 0.06] : [w * (0.5 + (j - 1) * 0.1), h * 0.085, w * 0.07, h * 0.022]; return [dx + r[0], dy + bh + r[1], r[2], r[3]]; };
    const r0 = rect(Math.max(1, hop - 1)), r1 = rect(hop), q = hop === 1 ? 1 : f;
    const r = r0.map((v, i) => lerp(v, r1[i], q));
    rrect(ctx, r[0] - 10, r[1] - 10, r[2] + 20, r[3] + 20, 14); ctx.lineWidth = 5; ctx.strokeStyle = C.dot; ctx.stroke();
  }
  let x = Q6.chips[0], y = Q6.chips[1];
  CHECKS.forEach((s, i) => {
    const q = springU(u, 27.2 + i * 0.3, SPRING.bouncy);
    const w = chip(ctx, `    ${s}`, x, y, { size: pick(28, 30), bg: C.ink, fg: C.paper, k: q });
    tick(ctx, x + pick(34, 36), y, q * 0.9, C.lime);
    x += w + 16;
    if (P && i === 1) { x = Q6.chips[0]; y += 90; }
  });
}

// ---------------------------------------------------------------- S7 handover (30..36)
const OLD = 'Build faster', NEW = 'Ship every week';
function sceneHandover(ctx, u) {
  fill(ctx, C.night);
  const [ex, ey, ew, eh] = pick([110, 170, 720, 520], [64, 300, 952, 470]);
  const [bx, by, bw, bh] = pick([930, 130, 880, 600], [64, 850, 952, 640]);
  const k = springU(u, 29.65, SPRING.snappy);
  ctx.save(); ctx.translate(-(1 - k) * 600, 0);
  box(ctx, ex, ey, ew, eh, 28, C.paper);
  say(ctx, 'CMS / Home', ex + 40, ey + 66, 26, C.mute, { mono: true });
  say(ctx, 'Headline', ex + 40, ey + 150, 30, C.ink, { mono: true });
  box(ctx, ex + 40, ey + 180, ew - 80, 100, 18, '#fbfaf7');
  const erase = prog(u, 30.8, 31.3), type = prog(u, 31.4, 32.8);
  const shown = type > 0 ? NEW.slice(0, Math.floor(NEW.length * type)) : OLD.slice(0, Math.ceil(OLD.length * (1 - erase)));
  const tw = say(ctx, shown, ex + 70, ey + 248, 46, C.ink, { weight: 300 });
  if (u < 33) { ctx.fillStyle = A; ctx.fillRect(ex + 76 + tw, ey + 206, 4, 50); }
  const press = 1 - 0.08 * M.bump(u, 33.1, 0.25);
  ctx.save(); ctx.translate(ex + ew - 140, ey + eh - 80); ctx.scale(press, press);
  chip(ctx, 'Publish', 0, 0, { size: 30, bg: A, fg: C.ink, align: 'center' });
  ctx.restore();
  ctx.restore();
  // the live site picks it up
  const b = springU(u, 29.8, SPRING.snappy);
  ctx.save(); ctx.translate((1 - b) * 900, 0);
  browser(ctx, bx, by, bw, bh, PAGE, { url: URL, p: () => 1 });
  const bar = Math.max(54, bh * 0.09), hx = bx + bw * 0.06, hy = by + bar + (bh - bar) * 0.26, hw = bw * 0.42;
  box(ctx, hx - 6, hy - 6, hw + 12, (bh - bar) * 0.24 + 12, 10, PAGE.bg);
  const sw = E.inOutCubic(prog(u, 33.3, 33.8)), fs = (bh - bar) * 0.1;
  ctx.save(); ctx.beginPath(); ctx.rect(hx - 6, hy - 6, hw + 12, (bh - bar) * 0.24 + 12); ctx.clip();
  const lines = (s) => s.split(' ').reduce((a, w) => { const l = a[a.length - 1]; if (l && (l + ' ' + w).length <= 10) a[a.length - 1] = l + ' ' + w; else a.push(w); return a; }, []);
  lines(OLD).forEach((l, i) => say(ctx, l, hx, hy + fs * (1 + i * 1.05) - sw * 220, fs, C.ink, { weight: 300 }));
  lines(NEW).forEach((l, i) => say(ctx, l, hx, hy + fs * (1 + i * 1.05) + (1 - sw) * 220, fs, C.ink, { weight: 300 }));
  ctx.restore();
  ctx.restore();
  rise(ctx, 'Your code. Your repo.', X, pick(1000, 1720), pick(118, 92), C.paper, u, 34);
}

// ---------------------------------------------------------------- timeline
const draw = (ctx, u) => {
  const w = (a, b) => WP(prog(u, a, b));
  if (u < 0.9) return fromDot(ctx, prog(u, 0, 0.9), A, () => sceneHook(ctx, u));
  if (u < 3.6) return sceneHook(ctx, u);
  if (u < 4.1) return whip(ctx, w(3.6, 4.1), 1, 0, () => sceneHook(ctx, u), () => sceneMap(ctx, u));
  if (u < 7.6) return sceneMap(ctx, u);
  if (u < 8.1) return whip(ctx, w(7.6, 8.1), 0, 1, () => sceneMap(ctx, u), () => sceneDesign(ctx, u));
  if (u < 11.2) return sceneDesign(ctx, u);
  if (u < 12) return toDot(ctx, prog(u, 11.2, 12), A, () => sceneDesign(ctx, u));
  if (u < 12.9) return fromDot(ctx, prog(u, 12, 12.9), A, () => sceneBuild(ctx, u));
  if (u < 17.6) return sceneBuild(ctx, u);
  if (u < 18.1) return whip(ctx, w(17.6, 18.1), 0, 1, () => sceneBuild(ctx, u), () => sceneShip(ctx, u));
  if (u < 23.6) return sceneShip(ctx, u);
  if (u < 24.1) return whip(ctx, w(23.6, 24.1), 1, 0, () => sceneShip(ctx, u), () => sceneQuality(ctx, u));
  if (u < 29.6) return sceneQuality(ctx, u);
  if (u < 30.1) return whip(ctx, w(29.6, 30.1), 0, -1, () => sceneQuality(ctx, u), () => sceneHandover(ctx, u));
  if (u < 35.6) return sceneHandover(ctx, u);
  if (u < 36.1) return whip(ctx, w(35.6, 36.1), -1, 0, () => sceneHandover(ctx, u), () => endCard(ctx, u, 35.7, 'Web', A));
  if (u < 39.1) return endCard(ctx, u, 35.7, 'Web', A);
  return toDot(ctx, prog(u, 39.1, 40), A, () => endCard(ctx, u, 35.7, 'Web', A));
};

M.film({ fonts: FONTS, draw: (ctx, u) => (u >= 40 ? dotFrame(ctx, A) : draw(ctx, u)) });
