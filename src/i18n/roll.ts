import type { Dictionary } from "./dictionaries";

/**
 * Line-mask roll for language switches, the same gesture as the headline
 * reveals: every visible block of text whose wording changes slides up out of
 * its own box, the language is swapped, and the new words slide up into place.
 *
 * No wrapper markup: each block is its own mask. A `clip-path` moves in step
 * with the `transform`, so the visible window stays pinned to the block's
 * original box while the text travels through it. Only text on screen moves;
 * everything else simply swaps.
 *
 * Elements (and their subtrees) with `data-roll-skip` are left alone.
 */

const OUT = { duration: 320, easing: "cubic-bezier(0.7, 0, 0.84, 0)" };
const IN = { duration: 640, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
const STAGGER = 14; // ms between blocks, top to bottom
const MAX_STAGGER = 180; // the whole cascade stays short on dense screens

// Travel: one block height plus room for descenders. The mask window is the
// block's box widened a little (-0.25em above, -0.3em below, wide sideways)
// so ascenders, descenders and italic overhangs are not cut at rest.
const TRAVEL = "(100% + 0.85em)";
const SIDE = "-50vw";
const REST = `inset(-0.25em ${SIDE} -0.3em ${SIDE})`;

const OUT_FRAMES: Keyframe[] = [
  { transform: "translateY(0)", clipPath: REST },
  { transform: `translateY(calc(-1 * ${TRAVEL}))`, clipPath: `inset(calc(${TRAVEL} - 0.25em) ${SIDE} -0.3em ${SIDE})` },
];
const IN_FRAMES: Keyframe[] = [
  { transform: `translateY(calc(${TRAVEL}))`, clipPath: `inset(-0.25em ${SIDE} calc(${TRAVEL} - 0.3em) ${SIDE})` },
  { transform: "translateY(0)", clipPath: REST },
];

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
    const leaving = collect(changedStrings(from, to));
    const outs = leaving.map((el, i) =>
      el.animate(OUT_FRAMES, { ...OUT, delay: delayFor(i, leaving.length), fill: "forwards" }),
    );
    await Promise.all(outs.map((a) => a.finished.catch(() => {})));

    commit();

    const arriving = collect(changedStrings(to, from));
    // Start the new text below its mask before releasing the old position,
    // so nothing flashes back in place for a frame.
    arriving.forEach((el, i) => el.animate(IN_FRAMES, { ...IN, delay: delayFor(i, arriving.length), fill: "backwards" }));
    outs.forEach((a) => a.cancel());
  } finally {
    running = false;
  }
}
