/**
 * A frozen copy of the page as it is on screen, for the touch-screen page
 * transition (see PageTransition). It plays the role of the View Transitions
 * "old" snapshot: the live page changes route underneath it, then the two are
 * animated against each other.
 *
 * The copy is a DOM clone in a fixed, viewport-sized box, shifted by the scroll
 * offset. The box is transformed, so `position: fixed` elements inside it (the
 * header, the pill nav) stay where they are on screen. Live state a clone loses
 * is copied across: canvas pixels, the current video frame, form values and
 * the current frame of running CSS / motion animations.
 */

const SKIP = new Set(["SCRIPT", "NOSCRIPT", "TEMPLATE", "STYLE", "LINK", "NEXTJS-PORTAL"]);

/** Mark elements that are not part of the page (transition layers, debug log). */
export const SKIP_ATTR = "data-vt-skip";

/** The body's top-level page elements: what is copied, and what is moved. */
export function pageLayers() {
  return [...document.body.children].filter(
    (el): el is HTMLElement => el instanceof HTMLElement && !SKIP.has(el.tagName) && !el.hasAttribute(SKIP_ATTR),
  );
}

export function freezePage(): HTMLElement {
  const layers = pageLayers();

  // Elements whose live state a clone would lose, tagged so their copies can be found.
  const live: Element[] = [];
  for (const l of layers) live.push(...l.querySelectorAll("canvas, video, input, textarea, select"));
  for (const a of document.getAnimations()) {
    const t = a.effect instanceof KeyframeEffect ? a.effect.target : null;
    if (t && layers.some((l) => l.contains(t)) && !live.includes(t)) live.push(t);
  }
  live.forEach((el, i) => el.setAttribute("data-snap", String(i)));

  const box = document.createElement("div");
  box.setAttribute(SKIP_ATTR, "");
  box.setAttribute("aria-hidden", "true");
  box.inert = true;
  box.style.cssText =
    "position:fixed;inset:0;z-index:2147483000;overflow:hidden;pointer-events:none;background:var(--paper);transform:translateZ(0);contain:layout paint;";
  const page = document.createElement("div");
  page.style.cssText = `position:absolute;left:0;right:0;top:${-window.scrollY}px;`;
  for (const l of layers) page.appendChild(l.cloneNode(true));
  live.forEach((el) => el.removeAttribute("data-snap"));

  for (const copy of page.querySelectorAll<HTMLElement>("[data-snap]")) {
    const orig = live[Number(copy.dataset.snap)];
    copy.removeAttribute("data-snap");
    if (orig instanceof HTMLCanvasElement || orig instanceof HTMLVideoElement) {
      const video = orig instanceof HTMLVideoElement;
      const canvas = copy instanceof HTMLCanvasElement ? copy : document.createElement("canvas");
      if (video) {
        // a video would reload (black) in the copy: paint its current frame instead
        canvas.className = copy.className;
        canvas.style.cssText = copy.style.cssText;
        canvas.width = orig.videoWidth || 1;
        canvas.height = orig.videoHeight || 1;
        copy.replaceWith(canvas);
      }
      try {
        if (!video || orig.readyState >= 2) canvas.getContext("2d")?.drawImage(orig, 0, 0);
      } catch {
        // tainted or WebGL without a preserved buffer: leave it blank
      }
    } else if (orig instanceof HTMLInputElement && copy instanceof HTMLInputElement) {
      copy.value = orig.value;
      copy.checked = orig.checked;
    } else if (
      (orig instanceof HTMLTextAreaElement || orig instanceof HTMLSelectElement) &&
      (copy instanceof HTMLTextAreaElement || copy instanceof HTMLSelectElement)
    ) {
      copy.value = orig.value;
    } else if (orig instanceof HTMLElement || orig instanceof SVGElement) {
      // mid-animation: keep the frame that is on screen now
      const cs = getComputedStyle(orig);
      copy.style.transform = cs.transform;
      copy.style.opacity = cs.opacity;
    }
  }
  // no duplicate ids; nothing in the copy animates
  page.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  const still = document.createElement("style");
  still.textContent = `[data-vt-freeze] *, [data-vt-freeze] *::before, [data-vt-freeze] *::after { animation: none !important; transition: none !important; }`;
  box.setAttribute("data-vt-freeze", "");
  box.append(still, page);
  return box;
}
