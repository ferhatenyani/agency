import type { Dictionary } from "./dictionaries";

/**
 * Line-mask roll for language switches, the same gesture as the headline
 * reveals: every visible line of text whose wording changes slides up out of
 * its own slot, the language is swapped, and the new words slide up into place.
 *
 * No wrapper markup (React owns the DOM). Each block's rendered lines are
 * measured and turned into a `clip-path: path()` with one band per line. The
 * block travels up by one line pitch, and each band's edge moves in step with
 * it, so every line is masked by its own slot, not by the whole block (which
 * would read as text scrolling up through a paragraph-sized window).
 *
 * Elements (and their subtrees) with `data-roll-skip` are left alone.
 */

const OUT = { duration: 320, easing: "cubic-bezier(0.7, 0, 0.84, 0)" };
const IN = { duration: 640, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
const STAGGER = 14; // ms between blocks, top to bottom
const MAX_STAGGER = 180; // the whole cascade stays short on dense screens

// Room kept around the first/last line so ascenders and descenders are not cut.
const PAD_TOP = 0.25; // em
const PAD_BOTTOM = 0.3; // em

type Band = { top: number; bottom: number };

/**
 * Per-line bands of `el`, in its own (untransformed) px, contiguous from the
 * top of the first line to the bottom of the last.
 */
function lineBands(el: HTMLElement): Band[] | null {
  const box = el.getBoundingClientRect();
  // Ancestors may be scaled: convert screen px back to the element's own px.
  const scale = el.offsetHeight ? box.height / el.offsetHeight : 1;
  if (!scale) return null;

  const rects: Band[] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue?.trim()) continue;
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width && r.height) rects.push({ top: (r.top - box.top) / scale, bottom: (r.bottom - box.top) / scale });
    }
  }
  if (!rects.length) return null;

  // Group text fragments into rendered lines.
  rects.sort((a, b) => a.top - b.top);
  const lines: Band[] = [];
  for (const r of rects) {
    const last = lines[lines.length - 1];
    if (last && (r.top + r.bottom) / 2 < last.bottom) {
      last.top = Math.min(last.top, r.top);
      last.bottom = Math.max(last.bottom, r.bottom);
    } else {
      lines.push({ ...r });
    }
  }

  // Slot boundaries sit halfway between lines; outer edges get descender room.
  const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
  const edges = [Math.min(0, lines[0].top) - PAD_TOP * fs];
  for (let i = 1; i < lines.length; i++) edges.push((lines[i - 1].bottom + lines[i].top) / 2);
  edges.push(Math.max(el.offsetHeight, lines[lines.length - 1].bottom) + PAD_BOTTOM * fs);

  return lines.map((_, i) => ({ top: edges[i], bottom: edges[i + 1] }));
}

/**
 * Keyframes for one block. Travel `T` is the smallest slot height, so it never
 * exceeds any slot. Band k in the element's own coordinates (text moves, so
 * the window is expressed relative to it):
 *   out: [top, bottom] → [bottom, bottom]   while the text rises by T
 *   in:  [top, top]    → [top, bottom]      while the text rises from +T to 0
 * On screen each window stays inside its slot and shows only its own line.
 */
function framesFor(el: HTMLElement): { out: Keyframe[]; in: Keyframe[] } | null {
  const bands = lineBands(el);
  if (!bands) return null;
  const T = Math.min(...bands.map((b) => b.bottom - b.top));
  const x0 = -window.innerWidth;
  const x1 = el.offsetWidth + window.innerWidth;
  const n = (v: number) => Math.round(v * 100) / 100;
  const clip = (span: (b: Band) => [number, number]) =>
    `path("${bands
      .map((b) => {
        const [a, z] = span(b);
        return `M${n(x0)} ${n(a)}H${n(x1)}V${n(z)}H${n(x0)}Z`;
      })
      .join("")}")`;

  const rest = clip((b) => [b.top, b.bottom]);
  return {
    out: [
      { transform: "translateY(0)", clipPath: rest },
      { transform: `translateY(${n(-T)}px)`, clipPath: clip((b) => [b.bottom, b.bottom]) },
    ],
    in: [
      { transform: `translateY(${n(T)}px)`, clipPath: clip((b) => [b.top, b.top]) },
      { transform: "translateY(0)", clipPath: rest },
    ],
  };
}

/** Strings (or the fixed parts of `{template}` strings) that differ between two dictionaries. */
function changedStrings(from: unknown, to: unknown, out = new Set<string>()): Set<string> {
  if (typeof from === "string") {
    if (from !== to) {
      for (const part of from.split(/\{\w+\}/)) {
        const s = part.trim();
        if (s.length > 1) out.add(s);
      }
    }
  } else if (from && typeof from === "object") {
    for (const key of Object.keys(from)) {
      changedStrings((from as Record<string, unknown>)[key], (to as Record<string, unknown> | undefined)?.[key], out);
    }
  }
  return out;
}

/** Visible blocks of text containing any of `strings`, outermost only, top to bottom. */
function collect(strings: Set<string>): HTMLElement[] {
  if (!strings.size) return [];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const found = new Set<HTMLElement>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.nodeValue?.trim()) continue;
    let el = node.parentElement;
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
    // Transforms do not apply to inline boxes: move the nearest block-level box.
    while (el && el !== document.body && getComputedStyle(el).display === "inline") el = el.parentElement;
    if (!el || el === document.body || found.has(el)) continue;
    if (el.closest("[data-roll-skip], script, style, noscript")) continue;
    const text = el.textContent ?? "";
    for (const s of strings) {
      if (text.includes(s)) {
        found.add(el);
        break;
      }
    }
  }

  const outermost = [...found].filter((el) => {
    for (let p = el.parentElement; p; p = p.parentElement) if (found.has(p)) return false;
    return true;
  });
  return outermost
    .map((el) => ({ el, top: el.getBoundingClientRect().top }))
    .sort((a, b) => a.top - b.top)
    .map((x) => x.el);
}

/** i-th block's delay: STAGGER apart, squeezed so the cascade never exceeds MAX_STAGGER. */
function delayFor(i: number, count: number) {
  return count > 1 ? i * Math.min(STAGGER, MAX_STAGGER / (count - 1)) : 0;
}

let running = false;

/**
 * Rolls the visible copy from `from` to `to`. `commit` must apply the new
 * language to the DOM synchronously (flushSync). Falls back to a plain swap
 * for reduced motion or a switch already in flight.
 */
export async function rollLocale(from: Dictionary, to: Dictionary, commit: () => void) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || running || typeof Element.prototype.animate !== "function") {
    commit();
    return;
  }
  running = true;
  try {
    // Measure everything first, then start: no layout reads between animate() calls.
    const leaving = collect(changedStrings(from, to))
      .map((el) => ({ el, frames: framesFor(el) }))
      .filter((x) => x.frames);
    const outs = leaving.map(({ el, frames }, i) =>
      el.animate(frames!.out, { ...OUT, delay: delayFor(i, leaving.length), fill: "forwards" }),
    );
    await Promise.all(outs.map((a) => a.finished.catch(() => {})));

    commit();

    // Measured while the old roll still holds its transform; bands are taken
    // relative to the element's own box, so a pure translate does not matter.
    const arriving = collect(changedStrings(to, from))
      .map((el) => ({ el, frames: framesFor(el) }))
      .filter((x) => x.frames);
    // Start the new text below its mask before releasing the old position,
    // so nothing flashes back in place for a frame.
    arriving.forEach(({ el, frames }, i) =>
      el.animate(frames!.in, { ...IN, delay: delayFor(i, arriving.length), fill: "backwards" }),
    );
    outs.forEach((a) => a.cancel());
  } finally {
    running = false;
  }
}
