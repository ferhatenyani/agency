"use client";

import { useEffect, useRef, useState } from "react";
import { pixelField } from "@/content/site";

/**
 * The headline arrives as loose pixels in the ribbon's colours, which fly in
 * and snap into the letterforms, then hand over to the real text.
 * (craft.wild.as dissolves its title into pixels; here the pixels assemble.)
 *
 * Works on whatever text the children render: every visible text run is
 * redrawn into an offscreen canvas with its own computed font and colour,
 * then sampled on a coarse grid to get the target pixels.
 */
export function PixelAssemble({
  children,
  className,
  start,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  /** play once this turns true (e.g. when the intro loader is done) */
  start: boolean;
  delay?: number;
}) {
  const textRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"wait" | "fly" | "done">("wait");
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!start || phase !== "wait") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => setPhase(reduced ? "done" : "fly"), reduced ? 0 : delay * 1000);
    return () => window.clearTimeout(t);
  }, [start, delay, phase]);

  useEffect(() => {
    if (phase !== "fly" || !canvas) return;
    const el = textRef.current;
    const ctx = canvas.getContext("2d");
    if (!el || !ctx) {
      setPhase("done");
      return;
    }
    let raf = 0;
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (cancelled) return;
      const box = el.getBoundingClientRect();
      const g = window.innerWidth < 640 ? 5 : 8; // pixel size
      const cols = Math.ceil(box.width / g);
      const rows = Math.ceil(box.height / g);

      // 1. redraw every visible text run, at its own font, into a 1:1 offscreen canvas
      const off = document.createElement("canvas");
      off.width = Math.ceil(box.width);
      off.height = Math.ceil(box.height);
      const oc = off.getContext("2d", { willReadFrequently: true });
      if (!oc) return setPhase("done");
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const text = n.textContent ?? "";
        if (!text.trim() || !n.parentElement) continue;
        const cs = getComputedStyle(n.parentElement);
        oc.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        oc.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
        oc.fillStyle = cs.color;
        oc.textBaseline = "alphabetic";
        const ascent = oc.measureText(text).fontBoundingBoxAscent;
        range.selectNodeContents(n);
        const rects = range.getClientRects();
        if (rects.length === 0) continue;
        if (rects.length === 1) {
          const r = rects[0];
          oc.fillText(text.trim(), r.left - box.left, r.top - box.top + ascent);
        } else {
          // wrapped run: place character by character
          for (let i = 0; i < text.length; i++) {
            if (!text[i].trim()) continue;
            range.setStart(n, i);
            range.setEnd(n, i + 1);
            const r = range.getBoundingClientRect();
            oc.fillText(text[i], r.left - box.left, r.top - box.top + ascent);
          }
        }
      }

      // 2. sample the letterforms on the pixel grid
      const data = oc.getImageData(0, 0, off.width, off.height).data;
      const bands = pixelField.bands;
      type P = { sx: number; sy: number; tx: number; ty: number; d: number; band: string; c: string };
      const pts: P[] = [];
      const vh = window.innerHeight;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = Math.min(off.width - 1, Math.round(c * g + g / 2));
          const y = Math.min(off.height - 1, Math.round(r * g + g / 2));
          const k = (y * off.width + x) * 4;
          if (data[k + 3] < 110) continue;
          const tx = box.left + c * g;
          const ty = box.top + r * g;
          // start somewhere in the ribbon above the headline
          const sx = Math.random() * window.innerWidth;
          const sy = Math.max(0, box.top - vh * (0.15 + Math.random() * 0.45));
          pts.push({
            sx,
            sy,
            tx,
            ty,
            d: (c / cols) * 0.45 + Math.random() * 0.3,
            band: bands[(Math.random() * bands.length) | 0],
            c: `rgb(${data[k]} ${data[k + 1]} ${data[k + 2]})`,
          });
        }
      }

      // 3. fly in
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const scroll0 = window.scrollY;
      const DUR = 0.95; // seconds per pixel
      const t0 = performance.now();
      const ease = (t: number) => 1 - (1 - t) ** 4;
      const snap = (v: number) => Math.round(v / g) * g;

      const frame = (now: number) => {
        const t = (now - t0) / 1000;
        const dy = scroll0 - window.scrollY;
        ctx.clearRect(0, 0, window.innerWidth, vh);
        let all = true;
        for (const p of pts) {
          const k = Math.max(0, Math.min(1, (t - p.d) / DUR));
          if (k < 1) all = false;
          const e = ease(k);
          const x = k >= 1 ? p.tx : snap(p.sx + (p.tx - p.sx) * e);
          const y = k >= 1 ? p.ty : snap(p.sy + (p.ty - p.sy) * e);
          ctx.fillStyle = k > 0.8 ? p.c : p.band;
          ctx.fillRect(x, y + dy, g - 1, g - 1);
        }
        if (all) {
          setPhase("done");
          return;
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [phase, canvas]);

  return (
    <>
      <div
        ref={textRef}
        className={className}
        // the settled pixels sit exactly on the letterforms, so the swap to crisp text is instant
        style={{ opacity: phase === "done" ? 1 : 0 }}
      >
        {children}
      </div>
      {phase === "fly" && (
        <canvas
          ref={setCanvas}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-40 h-full w-full"
        />
      )}
    </>
  );
}
