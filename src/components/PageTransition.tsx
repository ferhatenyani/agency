"use client";

import { useLenis } from "lenis/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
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
 * Touch screens and browsers without the API get a sliding paper sheet instead
 * (see navigate); reduced motion gets a plain navigation.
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
  const sheet = useRef<HTMLDivElement>(null); // fallback transition, see navigate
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

      // No View Transitions (iOS Safari before 18, older Firefox, in-app
      // browsers): a paper sheet slides over the page (up going forward, down
      // going back), the route changes under it, then it lifts off the new page.
      // Touch screens use it too: their browser toolbars show and hide while the
      // page scrolls, and a View Transition is aborted by Chrome ("Viewport size
      // changed") when that happens between its two snapshots.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      if (!document.startViewTransition || touch) {
        dbg(`sheet transition (VT api: ${!!document.startViewTransition}, touch: ${touch})`);
        const el = sheet.current;
        try {
          if (!el) return change();
          const from = back ? "translateY(-100%)" : "translateY(100%)";
          el.style.visibility = "visible";
          await el.animate([{ transform: from }, { transform: "translateY(0)" }], {
            duration: 600,
            easing: "cubic-bezier(0.7, 0, 0.2, 1)",
            fill: "forwards",
          }).finished;
          const landed = new Promise<void>((r) => (arrived.current = r));
          setCovered(true);
          change();
          await Promise.race([landed, wait(TIMEOUT)]);
          await wait(50); // let the new page's effects run
          place(back);
          setCovered(false);
          await el.animate([{ transform: "translateY(0)" }, { transform: back ? "translateY(100%)" : "translateY(-100%)" }], {
            duration: 700,
            easing: "cubic-bezier(0.7, 0, 0.2, 1)",
            fill: "forwards",
          }).finished;
        } finally {
          if (el) {
            el.getAnimations().forEach((a) => a.cancel());
            el.style.visibility = "hidden";
          }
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
      <div
        ref={sheet}
        aria-hidden
        className="pointer-events-none invisible fixed inset-x-0 -top-[10vh] z-[90] h-[120lvh] bg-paper shadow-[0_-24px_60px_rgb(14_14_13/0.14)]"
      />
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
