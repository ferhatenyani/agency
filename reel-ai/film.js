// AI film: pure function of time. Plan: reel/docs/services-shotlist.md (AI).
// Beats 0-12 also ship alone as the 1x1 hover clip, so beat 12 returns to frame 0.
import { M, C, D, MONO, FONTS, P, Q, X, pick, box, disc, fill, tick, cross, arrow, rise, say, chip, code, codeLen, whip, WP, fromDot, toDot, dotFrame, endCard } from '../reel-services/kit.js';

const { W, H, E, TAU, prog, lerp, clamp, springU, SPRING, rrect, hash01 } = M;
const A = C.lime;

// ---------------------------------------------------------------- S1 hook (0..4)
const ASK = 'Summarise this contract';
const ANSWER = ['Three points need your review:', '- renewal is automatic', '- liability is capped', '- data stays in the EU'];
const HK = pick([760, 200, 1060, 560, 1010, 900, 36], [64, 300, 952, 640, 1800, 760, 34], [330, 110, 690, 480, 1040, 640, 26]);
function sceneHook(ctx, u) {
  fill(ctx, C.night);
  const [x, y, w, h, base, size, fs] = HK;
  rise(ctx, 'AI', X - size * 0.06, base, size, A, u, 0.6, { weight: 300 });
  const k = springU(u, 0.3, SPRING.snappy);
  ctx.save(); ctx.translate(0, (1 - k) * 220);
  box(ctx, x, y, w, h, 32, C.paper);
  box(ctx, x + 32, y + 32, w - 64, fs * 3, fs * 1.5, '#fbfaf7');
  const n = Math.floor(prog(u, 0.9, 1.9) * ASK.length);
  const tw = say(ctx, ASK.slice(0, n), x + 32 + fs * 1.2, y + 32 + fs * 1.85, fs * 1.05, C.ink);
  if (u < 2) { ctx.fillStyle = C.ink; ctx.fillRect(x + 36 + fs * 1.2 + tw, y + 32 + fs * 0.9, 3, fs * 1.2); }
  disc(ctx, x + w - 32 - fs * 1.5, y + 32 + fs * 1.5, fs * 1.05, u > 1.9 ? A : C.paper2);
  // the answer streams in, token by token
  const words = ANSWER.map((l) => l.split(' '));
  const total = words.flat().length, shown = Math.floor(prog(u, 2.1, 3.7) * total);
  let c = 0;
  words.forEach((ws, i) => {
    const line = ws.filter(() => c++ < shown).join(' ');
    say(ctx, line, x + 32, y + 32 + fs * 3 + fs * 2.2 + i * fs * 1.9, fs * (i === 0 ? 1.15 : 1), C.ink, { weight: i === 0 ? 400 : 300 });
  });
  ctx.restore();
}

// ---------------------------------------------------------------- S2 find the use case (4..8)
const FLOW = ['Email in', 'Read PDF', 'Copy to CRM', 'Draft reply', 'Send'];
const FL = pick(
  { at: (i) => [110 + i * 350, 470], w: 310, h: 150, fs: 32 },
  { at: (i) => [140, 420 + i * 250], w: 800, h: 170, fs: 40 },
  { at: (i) => [40 + i * 205, 480], w: 185, h: 130, fs: 22 },
);
function sceneFlow(ctx, u) {
  fill(ctx, C.paper);
  rise(ctx, 'Find the use case', X, pick(1000, 1800, 1000), pick(110, 86, 74), C.ink, u, 3.9);
  FLOW.forEach((s, i) => {
    const [x, y] = FL.at(i), k = springU(u, 3.7 + i * 0.15, SPRING.snappy), hot = i === 2 && u > 5.4;
    if (k <= 0) return;
    if (i > 0) {
      const [px, py] = FL.at(i - 1), q = E.outCubic(prog(u, 3.9 + i * 0.15, 4.3 + i * 0.15));
      ctx.beginPath();
      if (P) { ctx.moveTo(px + FL.w / 2, py + FL.h); ctx.lineTo(px + FL.w / 2, lerp(py + FL.h, y, q)); }
      else { ctx.moveTo(px + FL.w, py + FL.h / 2); ctx.lineTo(lerp(px + FL.w, x, q), y + FL.h / 2); }
      ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    const pulse = hot ? 1 + 0.04 * Math.sin((u - 5.4) * TAU) : 1;
    ctx.save(); ctx.translate(x + FL.w / 2, y + FL.h / 2 + (1 - k) * 120); ctx.scale(pulse, pulse);
    box(ctx, -FL.w / 2, -FL.h / 2, FL.w, FL.h, 22, hot ? A : '#fbfaf7');
    rrect(ctx, -FL.w / 2, -FL.h / 2, FL.w, FL.h, 22); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
    say(ctx, s, 0, FL.fs * 0.35, FL.fs, C.ink, { align: 'center' });
    ctx.restore();
    if (i === 2) {
      say(ctx, 'manual, 20 times a day', x + FL.w / 2, y + FL.h + FL.fs * 1.6, FL.fs * 0.7, C.mute, { mono: true, align: 'center', alpha: prog(u, 4.8, 5.2) });
      chip(ctx, 'automate this', x + FL.w / 2, y - FL.fs * 1.6, { size: FL.fs * 0.8, bg: C.ink, fg: A, align: 'center', k: springU(u, 5.5, SPRING.bouncy) });
    }
  });
}

// ---------------------------------------------------------------- S3 data (8..12)
const DOCS = pick([150, 230], [150, 260], [70, 230]);
const CLOUD = pick([1330, 540, 340], [540, 1260, 330], [760, 600, 230]);
const NCH = 24;
const chunkTarget = (i) => { const a = hash01(i, 4) * TAU, r = Math.sqrt(hash01(i, 8)) * CLOUD[2]; return [CLOUD[0] + Math.cos(a) * r, CLOUD[1] + Math.sin(a) * r * 0.8]; };
function sceneData(ctx, u) {
  fill(ctx, C.night);
  const dw = pick(220, 230, 150), dh = dw * 1.3, gap = dw * 0.25;
  say(ctx, 'embed(chunk)', CLOUD[0], CLOUD[1] - CLOUD[2] - 60, pick(32, 32, 26), C.mute, { mono: true, align: 'center', alpha: prog(u, 8.8, 9.2) });
  // background index dots, already there
  for (let i = 0; i < 90; i++) {
    const a = hash01(i, 21) * TAU, r = Math.sqrt(hash01(i, 22)) * CLOUD[2];
    disc(ctx, CLOUD[0] + Math.cos(a) * r, CLOUD[1] + Math.sin(a) * r * 0.8, 6 * springU(u, 7.8 + i * 0.006, SPRING.snappy), '#3a3a35');
  }
  for (let d = 0; d < 3; d++) {
    const dx = DOCS[0] + d * (P ? dw + gap : 0) + (P ? 0 : d * 30), dy = DOCS[1] + (P ? 0 : d * 40);
    const k = springU(u, 7.7 + d * 0.12, SPRING.snappy);
    for (let c = 0; c < 8; c++) {
      const i = d * 8 + c, f = E.inOutCubic(prog(u, 8.9 + i * 0.05, 9.6 + i * 0.05));
      const sx = dx + dw * 0.1, sy = dy + dh * (0.1 + c * 0.1), [tx, ty] = chunkTarget(i);
      const x = lerp(sx, tx, f), y = lerp(sy, ty, f), w = lerp(dw * 0.8, 16, f), h = lerp(dh * 0.05, 16, f);
      if (f === 0 && k > 0) { if (c === 0) box(ctx, dx, dy + (1 - k) * 300, dw, dh, 14, C.paper); }
      if (k > 0) box(ctx, x, y + (f === 0 ? (1 - k) * 300 : 0), w, h, lerp(4, 8, f), f > 0.9 ? A : f > 0 ? C.paper2 : '#c9c8c0');
    }
  }
}

// ---------------------------------------------------------------- S4 RAG (12..18)
const QUESTION = 'Can we cancel early?';
function sceneRag(ctx, u) {
  fill(ctx, C.night);
  const [cx, cy, r] = pick([1240, 540, 380], [540, 900, 380]);
  const qk = springU(u, 12.3, SPRING.snappy);
  const [qx, qy] = pick([X + 20, 250], [X + 20, 300]);
  chip(ctx, QUESTION, qx, qy, { size: pick(36, 34), bg: C.paper, fg: C.ink, mono: false, k: qk });
  for (let i = 0; i < 140; i++) {
    const a = hash01(i, 31) * TAU, rr = Math.sqrt(hash01(i, 32)) * r;
    disc(ctx, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8, 7, '#45453f');
  }
  // the question becomes a vector; its nearest chunks light up
  const v = [cx - r * 0.15, cy - r * 0.1], f = E.inOutCubic(prog(u, 12.9, 13.7));
  const near = [[0.22, -0.3], [-0.38, 0.18], [0.1, 0.32]].map(([a, b]) => [v[0] + a * r, v[1] + b * r]);
  near.forEach((p, i) => {
    const q = E.outCubic(prog(u, 13.8 + i * 0.2, 14.3 + i * 0.2));
    if (q <= 0) return;
    ctx.beginPath(); ctx.moveTo(v[0], v[1]); ctx.lineTo(lerp(v[0], p[0], q), lerp(v[1], p[1], q)); ctx.lineWidth = 3; ctx.strokeStyle = A; ctx.stroke();
    disc(ctx, p[0], p[1], 18 * springU(u, 14.2 + i * 0.2, SPRING.bouncy), A);
    say(ctx, `${i + 1}`, p[0], p[1] + 9, 22, C.ink, { mono: true, align: 'center', alpha: q });
  });
  disc(ctx, lerp(qx + 60, v[0], f), lerp(qy, v[1], f), 20 * (f > 0 ? 1 : 0), C.dot);
  say(ctx, 'top_k = 3', v[0], v[1] - 46, 26, C.mute, { mono: true, align: 'center', alpha: prog(u, 13.7, 14) });
  // the answer, with its sources
  const ak = springU(u, 15.2, SPRING.snappy);
  if (ak > 0) {
    const [ax, ay, aw, ah] = pick([X, 640, 780, 330], [64, 1340, 952, 380]);
    ctx.save(); ctx.translate(0, (1 - ak) * 300);
    box(ctx, ax, ay, aw, ah, 30, C.paper);
    say(ctx, 'Yes, with written notice', ax + 40, ay + 80, 42, C.ink);
    say(ctx, 'before the renewal date.', ax + 40, ay + 132, 42, C.ink, { weight: 300 });
    [['[1] contract.pdf  p.4', 0], ['[2] terms.pdf  p.2', 1]].forEach(([s, i]) => chip(ctx, s, ax + 40, ay + 210 + i * 64, { size: 22, bg: A, fg: C.ink, k: springU(u, 15.8 + i * 0.25, SPRING.bouncy) }));
    ctx.restore();
  }
  rise(ctx, 'RAG', pick(1500, 700), pick(1000, 300), pick(200, 170), A, u, 16.2);
}

// ---------------------------------------------------------------- S5 agent loop (18..24)
const LOOP = ['plan', 'call tool', 'observe', 'decide'];
const TOOLS = ['crm.search', 'calendar.next', 'email.draft'];
const CALL1 = ['{', '  "tool": "crm.search",', '  "input": {', '    "email": "lead@example.com"', '  }', '}'];
const CALL2 = ['{', '  "tool": "email.draft",', '  "input": {', '    "to": "lead@example.com",', '    "tone": "short"', '  }', '}'];
function sceneAgent(ctx, u) {
  fill(ctx, C.night);
  const [cx, cy, R] = pick([560, 560, 330], [540, 640, 330]);
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU * E.outCubic(prog(u, 17.8, 18.6))); ctx.lineWidth = 3; ctx.strokeStyle = '#45453f'; ctx.stroke();
  const t = prog(u, 18.6, 23.4) * 2; // twice round the loop
  LOOP.forEach((s, i) => {
    const a = -Math.PI / 2 + (i / 4) * TAU, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    const on = Math.floor((t % 1) * 4) === i && t > 0 && t < 2;
    chip(ctx, s, x, y, { size: 28, bg: on ? A : C.night3, fg: on ? C.ink : C.paper, align: 'center', k: springU(u, 17.8 + i * 0.12, SPRING.snappy) });
  });
  const a = -Math.PI / 2 + (t % 1) * TAU;
  if (u > 18.6 && u < 23.4) disc(ctx, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 14, C.dot);
  say(ctx, t < 1 ? 'step 1' : 'step 2', cx, cy + 12, 34, C.paper, { mono: true, align: 'center', alpha: prog(u, 18.6, 19) });
  // the tool call itself, over MCP
  const [jx, jy, jw, jh] = pick([1020, 140, 780, 480], [64, 1100, 952, 520]);
  const second = u > 21;
  const L = second ? CALL2 : CALL1, n = Math.floor(prog(u, second ? 21.1 : 18.9, second ? 22.4 : 20.3) * codeLen(L));
  code(ctx, jx, jy, jw, jh, L, n, { accent: A, fs: pick(28, 28), title: 'MCP tool call' });
  TOOLS.forEach((s, i) => {
    const used = (i === 0 && u > 19.2) || (i === 2 && u > 21.3);
    chip(ctx, s, pick(1020 + i * 270, 64 + i * 320), pick(720, 1720), { size: 24, bg: used ? A : C.night3, fg: used ? C.ink : C.mute, k: springU(u, 18.2 + i * 0.12, SPRING.snappy) });
  });
}

// ---------------------------------------------------------------- S6 guardrails (24..30)
function sceneGuard(ctx, u) {
  fill(ctx, C.paper);
  const [x, y, w, h] = pick([X, 140, 980, 640], [64, 300, 952, 760]);
  const k = springU(u, 23.7, SPRING.snappy);
  ctx.save(); ctx.translate(0, (1 - k) * 200);
  box(ctx, x, y, w, h, 30, '#fbfaf7');
  say(ctx, 'Draft / to: lead', x + 40, y + 66, 26, C.mute, { mono: true });
  const mask = E.outCubic(prog(u, 25.2, 25.8));
  const lines = [['Hi Ana, thanks for your call.', null], ['Reach me at ', 'ana@client.co'], ['or on ', '+33 6 12 34 56 78'], ['I have booked Thursday 10:00.', null]];
  lines.forEach(([a, pii], i) => {
    const yy = y + 160 + i * 84, ww = say(ctx, a, x + 40, yy, 40, C.ink, { weight: 300 });
    if (pii) {
      const pw = say(ctx, pii, x + 40 + ww, yy, 40, C.ink, { weight: 300 });
      if (mask > 0) { box(ctx, x + 36 + ww, yy - 36, (pw + 8) * mask, 48, 8, C.ink); }
      if (mask >= 1) say(ctx, i === 1 ? '[email]' : '[phone]', x + 48 + ww, yy - 2, 28, A, { mono: true });
    }
  });
  ctx.restore();
  say(ctx, 'redact(pii)', x + w - 40, y + 66, 26, C.ink, { mono: true, align: 'right', alpha: prog(u, 25, 25.3) });
  // sending needs a human
  const ap = springU(u, 26.4, SPRING.snappy);
  if (ap > 0) {
    const [ax, ay, aw, ah] = pick([1160, 300, 660, 380], [64, 1160, 952, 380]);
    ctx.save(); ctx.translate(0, (1 - ap) * 260);
    box(ctx, ax, ay, aw, ah, 30, C.night);
    say(ctx, 'Send this email?', ax + 44, ay + 90, 46, C.paper);
    say(ctx, 'needs approval', ax + 44, ay + 140, 26, C.mute, { mono: true });
    const press = 1 - 0.08 * M.bump(u, 28.3, 0.25), done = u > 28.4;
    ctx.save(); ctx.translate(ax + 44 + 120, ay + ah - 80); ctx.scale(press, press);
    chip(ctx, done ? '    Approved' : 'Approve', 0, 0, { size: 30, bg: A, fg: C.ink, align: 'center' });
    if (done) tick(ctx, -62, 0, springU(u, 28.4, SPRING.bouncy) * 0.9, C.ink);
    ctx.restore();
    chip(ctx, 'Edit', ax + 44 + 330, ay + ah - 80, { size: 30, bg: C.night3, fg: C.paper, align: 'center' });
    ctx.restore();
  }
  rise(ctx, 'Human in the loop.', X, pick(1010, 1800), pick(110, 86), C.ink, u, 28.6);
}

// ---------------------------------------------------------------- S7 evals (30..38)
const FAIL = [5, 14, 27];
function sceneEvals(ctx, u) {
  fill(ctx, C.night);
  const cols = pick(10, 6), rows = pick(4, 6), cs = pick(118, 130), gx = pick(X + 40, 90), gy = pick(250, 520);
  const v3 = u > 34;
  say(ctx, v3 ? 'prompt v3' : 'prompt v2', gx, gy - 60, 34, C.paper, { mono: true, alpha: prog(u, 29.8, 30.2) });
  say(ctx, v3 ? 're-run: all passing' : '3 regressions caught', gx + cols * cs, gy - 60, 28, v3 ? A : C.dot, { mono: true, align: 'right', alpha: prog(u, v3 ? 36 : 32, v3 ? 36.4 : 32.4) });
  for (let i = 0; i < cols * rows; i++) {
    const c = i % cols, r = Math.floor(i / cols), x = gx + c * cs, y = gy + r * cs;
    const run = prog(u, 30.4 + i * 0.04, 30.7 + i * 0.04), rerun = prog(u, 34.3 + i * 0.03, 34.6 + i * 0.03);
    const fail = FAIL.includes(i % (cols * rows)) && rerun < 0.5;
    const k = springU(u, 29.8 + i * 0.01, SPRING.snappy);
    const flip = v3 && FAIL.includes(i) ? Math.abs(Math.cos(rerun * Math.PI)) : 1;
    ctx.save(); ctx.translate(x + cs / 2, y + cs / 2); ctx.scale(k * flip, k);
    box(ctx, -cs * 0.42, -cs * 0.42, cs * 0.84, cs * 0.84, 16, run <= 0 ? C.night3 : fail ? C.dot : A);
    if (run > 0) (fail ? cross : tick)(ctx, 0, 0, run, C.ink);
    ctx.restore();
  }
  rise(ctx, 'Evals', pick(1360, X), pick(1010, 1800), pick(200, 220), A, u, 31, { align: P ? 'left' : 'left' });
}

// ---------------------------------------------------------------- S8 production (38..44)
const SPANS = [['request', 0, 1, C.ink], ['retrieve', 0.04, 0.22, C.sky], ['model', 0.24, 0.6, A], ['tool: crm.search', 0.6, 0.74, C.sun], ['model', 0.76, 0.98, A]];
function sceneProd(ctx, u) {
  fill(ctx, C.paper);
  const [x, y, w, rh] = pick([X + 300, 180, 1300, 74], [64, 320, 952, 90]);
  say(ctx, 'trace', X, y - 40, 30, C.mute, { mono: true, alpha: prog(u, 37.8, 38.2) });
  SPANS.forEach(([s, a, b, col], i) => {
    const g = E.outCubic(prog(u, 38.2 + i * 0.3, 38.9 + i * 0.3)), yy = y + i * rh;
    if (!P) say(ctx, s, X, yy + rh * 0.55, 26, C.ink, { mono: true, alpha: g > 0 ? 1 : 0 });
    if (g <= 0) return;
    box(ctx, x + a * w, yy + rh * 0.15, (b - a) * w * g, rh * 0.6, 10, col);
    if (P) say(ctx, s, x + a * w + 14, yy + rh * 0.55, 22, col === C.ink ? C.paper : C.ink, { mono: true });
  });
  // two flat lines: latency and cost per request, watched over time
  [['latency', 0], ['cost / request', 1]].forEach(([s, i]) => {
    const [lx, ly, lw, lh] = pick([X + i * 880, 680, 800, 260], [64, 900 + i * 420, 952, 300]);
    const g = E.outCubic(prog(u, 40 + i * 0.4, 42 + i * 0.4));
    box(ctx, lx, ly, lw, lh, 26, '#fbfaf7');
    say(ctx, s, lx + 30, ly + 50, 26, C.mute, { mono: true });
    ctx.beginPath();
    for (let j = 0; j <= 40; j++) {
      const t = j / 40; if (t > g) break;
      const px = lx + 30 + t * (lw - 60), py = ly + lh * 0.62 + Math.sin(j * 1.7 + i) * 6 * hash01(j, 3 + i);
      j ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  });
  rise(ctx, 'In production.', X, pick(1020, 1820), pick(100, 90), C.ink, u, 42.4);
}

// ---------------------------------------------------------------- timeline
const draw = (ctx, u) => {
  const w = (a, b) => WP(prog(u, a, b));
  if (u < 0.9) return fromDot(ctx, prog(u, 0, 0.9), A, () => sceneHook(ctx, u));
  if (u < 3.6) return sceneHook(ctx, u);
  if (u < 4.1) return whip(ctx, w(3.6, 4.1), 1, 0, () => sceneHook(ctx, u), () => sceneFlow(ctx, u));
  if (u < 7.6) return sceneFlow(ctx, u);
  if (u < 8.1) return whip(ctx, w(7.6, 8.1), 0, 1, () => sceneFlow(ctx, u), () => sceneData(ctx, u));
  if (u < 11.2) return sceneData(ctx, u);
  if (u < 12) return toDot(ctx, prog(u, 11.2, 12), A, () => sceneData(ctx, u));
  if (u < 12.9) return fromDot(ctx, prog(u, 12, 12.9), A, () => sceneRag(ctx, u));
  if (u < 17.6) return sceneRag(ctx, u);
  if (u < 18.1) return whip(ctx, w(17.6, 18.1), 1, 0, () => sceneRag(ctx, u), () => sceneAgent(ctx, u));
  if (u < 23.6) return sceneAgent(ctx, u);
  if (u < 24.1) return whip(ctx, w(23.6, 24.1), 0, 1, () => sceneAgent(ctx, u), () => sceneGuard(ctx, u));
  if (u < 29.6) return sceneGuard(ctx, u);
  if (u < 30.1) return whip(ctx, w(29.6, 30.1), -1, 0, () => sceneGuard(ctx, u), () => sceneEvals(ctx, u));
  if (u < 37.6) return sceneEvals(ctx, u);
  if (u < 38.1) return whip(ctx, w(37.6, 38.1), 0, -1, () => sceneEvals(ctx, u), () => sceneProd(ctx, u));
  if (u < 43.6) return sceneProd(ctx, u);
  if (u < 44.1) return whip(ctx, w(43.6, 44.1), 1, 0, () => sceneProd(ctx, u), () => endCard(ctx, u, 43.7, 'AI', A));
  if (u < 47.1) return endCard(ctx, u, 43.7, 'AI', A);
  return toDot(ctx, prog(u, 47.1, 48), A, () => endCard(ctx, u, 43.7, 'AI', A));
};

M.film({ fonts: FONTS, draw: (ctx, u) => (u >= 48 ? dotFrame(ctx, A) : draw(ctx, u)) });
