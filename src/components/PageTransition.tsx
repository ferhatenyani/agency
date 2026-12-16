"use client";

import { useLenis } from "lenis/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { freezePage, pageLayers, SKIP_ATTR } from "./freezePage";
import { readScrollStore } from "./scrollStore";

/**
 * Page-over-page transitions, built on the View Transitions API.
 *
 * The browser freezes a picture of the current page, the route changes and is
 * scrolled into place underneath, then the two are animated by CSS (globals.css):
 * - forward: the new page rises over the old one, which drifts up and dims;
 * - back (`html.vt-back`): the reverse, the current page falls away and
 *   uncovers the previous one, already at the spot it was left.
 * Entrance reveals on the new page are held (`useCovered`) until the slide
 * starts, so they play as the page rises.
 *
 * Touch screens and browsers without the API get the same motion built by hand:
 * a frozen DOM copy of the current page (freezePage) stands in for the browser's
 * picture, and the live page is moved with the Web Animations API. Chrome on
 * Android aborts View Transitions when its toolbar resizes the viewport, which
 * this does not care about. Reduced motion gets a plain navigation.
 */

const TIMEOUT = 2500; // ms, give up waiting for the route and animate anyway

type Go = { href: string } | { back: true };

type TransitionState = {
  covered: boolean;
  navigate: (go: Go) => void;
};

const TransitionContext = createContext<TransitionState>({ covered: false, navigate: () => {} });

/** true while the new page is prepared off screen; entrance reveals wait for it. */
export function useCovered() {
  return useContext(TransitionContext).covered;
}

export function usePageTransition() {
  return useContext(TransitionContext).navigate;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

// Snapshot transition: the same motion as the View Transition CSS (globals.css).
const SLIDE: KeyframeAnimationOptions = { duration: 950, easing: "cubic-bezier(0.7, 0, 0.2, 1)" };
const DRIFT = 0.12; // of the viewport height, as -12vh
const DIM = 0.78; // brightness of the page underneath

/**
 * On-screen log for testing on a real phone: open any page with ?debug once
 * (?debug=off clears it). Shows what the transition decided and why.
 */
function dbg(msg: string) {
  if (typeof window === "undefined") return;
  const q = new URLSearchParams(window.location.search).get("debug");
  if (q === "off") sessionStorage.removeItem("debug");
  else if (q !== null) sessionStorage.setItem("debug", "1");
  if (sessionStorage.getItem("debug") !== "1") return;
  let box = document.getElementById("vt-debug");
  if (!box) {
    box = document.createElement("pre");
    box.id = "vt-debug";
    box.setAttribute(SKIP_ATTR, "");
    box.style.cssText =
      "position:fixed;left:0;right:0;bottom:0;max-height:40vh;overflow:auto;margin:0;padding:8px;z-index:2147483647;background:#000c;color:#7f7;font:11px/1.4 monospace;pointer-events:none;white-space:pre-wrap";
    document.body.appendChild(box);
  }
  box.textContent += `${Math.round(performance.now())}ms ${msg}\n`;
  box.scrollTop = box.scrollHeight;
}

export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const busy = useRef(false);
  const [covered, setCovered] = useState(false);
  useEffect(() => dbg(`ready | ua: ${navigator.userAgent.slice(0, 110)}`), []);

  // Resolved once the new route has rendered.
  const arrived = useRef<(() => void) | null>(null);
  useEffect(() => {
    arrived.current?.();
    arrived.current = null;
  }, [pathname]);

  /**
   * Put the new page at its final scroll position before the browser captures
   * it. Rendering (and requestAnimationFrame) is paused during the swap, so this
   * runs synchronously rather than waiting on ScrollReset's frame.
   */
  const place = useCallback(
    (back: boolean) => {
      const saved = back ? readScrollStore()[window.location.pathname] : undefined;
      const hash = window.location.hash;
      const el = hash ? document.querySelector(hash) : null;
      const y = saved ?? (el instanceof HTMLElement ? el.getBoundingClientRect().top + window.scrollY : 0);
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(y, { immediate: true, force: true });
      } else {
        window.scrollTo(0, y);
      }
    },
    [lenis],
  );

  const navigate = useCallback(
    async (go: Go) => {
      const back = !("href" in go);
      if (!back && go.href === window.location.pathname + window.location.hash) return;
      const change = () => (back ? router.back() : router.push(go.href, { scroll: false }));

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      dbg(
        `go ${"href" in go ? go.href : "back"} | VT api: ${!!document.startViewTransition} | reduce: ${reduce} | busy: ${busy.current} | lenis: ${!!lenis}`,
      );
      if (busy.current || reduce) {
        dbg("plain navigation (busy or reduced motion)");
        change();
        return;
      }
      busy.current = true;

      // Snapshot transition, for browsers without View Transitions (iOS Safari
      // before 18, older Firefox, in-app browsers) and for touch screens: their browser toolbars show and hide while the
      // page scrolls, and a View Transition is aborted by Chrome ("Viewport size
      // changed") when that happens between its two snapshots.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      if (!document.startViewTransition || touch) {
        const t0 = performance.now();
        let frozen: HTMLElement | null = null;
        let dim: HTMLElement | null = null;
        let changed = false;
        try {
          frozen = freezePage();
          document.body.appendChild(frozen);
          dbg(`snapshot transition (VT api: ${!!document.startViewTransition}, touch: ${touch}) | copy ${Math.round(performance.now() - t0)}ms`);

          const landed = new Promise<void>((r) => (arrived.current = r));
          setCovered(true);
          changed = true;
          change();
          await Promise.race([landed, wait(TIMEOUT)]);
          await wait(0); // let the new page's effects run
          place(back);
          await nextFrame();
          dbg(`new page ready ${Math.round(performance.now() - t0)}ms`);

          const h = window.innerHeight;
          const drift = h * DRIFT;
          const layers = pageLayers();
          const run: Animation[] = [];
          // add to transforms the page already has (e.g. motion's)
          const move = (from: number) =>
            layers.forEach((l) =>
              run.push(l.animate([{ transform: `translateY(${from}px)` }, { transform: "translateY(0)" }], { ...SLIDE, composite: "add" })),
            );

          if (!back) {
            // the new page rises over the copy, which drifts up and dims; the
            // copy is clipped to the part the rising page has not yet covered
            // (computed in its own, drifting coordinates)
            move(h);
            run.push(
              frozen.animate(
                [
                  { transform: "translateY(0)", filter: "brightness(1)", clipPath: "inset(0 0 0 0)" },
                  { transform: `translateY(${-drift}px)`, filter: `brightness(${DIM})`, clipPath: `inset(0 0 ${h - drift}px 0)` },
                ],
                SLIDE,
              ),
            );
          } else {
            // the copy falls away and uncovers the previous page, which settles
            // back from its drift and dim
            dim = document.createElement("div");
            dim.setAttribute(SKIP_ATTR, "");
            dim.style.cssText = "position:fixed;inset:0;z-index:2147482999;pointer-events:none;background:#0e0e0d;";
            document.body.insertBefore(dim, frozen);
            frozen.style.boxShadow = "0 -24px 60px rgb(14 14 13 / 0.14)";
            move(-drift);
            run.push(dim.animate([{ opacity: 1 - DIM }, { opacity: 0 }], SLIDE));
            run.push(frozen.animate([{ transform: "translateY(0)" }, { transform: `translateY(${h}px)` }], SLIDE));
          }
          setCovered(false); // entrance reveals play as the page slides in
          await Promise.all(run.map((a) => a.finished));
          dbg(`done ${Math.round(performance.now() - t0)}ms`);
        } catch (e) {
          dbg(`snapshot transition failed: ${(e as Error)?.message}`);
          if (!changed) change();
        } finally {
          frozen?.remove();
          dim?.remove();
          setCovered(false);
          busy.current = false;
        }
        return;
      }
      const root = document.documentElement;
      root.classList.toggle("vt-back", back);

      // The callback runs after the old page has been captured.
      const vt = document.startViewTransition(async () => {
        const landed = new Promise<void>((r) => (arrived.current = r));
        setCovered(true);
        change();
        await Promise.race([landed, wait(TIMEOUT)]);
        await wait(0); // let the new page's effects run
        place(back);
      });

      vt.ready.then(
        () => {
          dbg("VT ready: animation running");
          setCovered(false);
        },
        (e) => {
          dbg(`VT ready REJECTED: ${e?.name} ${e?.message}`);
          setCovered(false);
        },
      );
      try {
        await vt.finished;
        dbg("VT finished");
      } catch (e) {
        dbg(`VT finished REJECTED: ${(e as Error)?.name}`);
      } finally {
        root.classList.remove("vt-back");
        setCovered(false);
        busy.current = false;
      }
    },
    [router, place, lenis],
  );

  return (
    <TransitionContext.Provider value={{ covered, navigate }}>
      {children}
    </TransitionContext.Provider>
  );
}

/**
 * A next/link that plays the page transition. Modified clicks (new tab, etc.)
 * keep the browser's default behaviour.
 */
export function TransitionLink({ href, onClick, ...rest }: React.ComponentProps<typeof Link> & { href: string }) {
  const navigate = usePageTransition();
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate({ href });
      }}
      {...rest}
    />
  );
}
