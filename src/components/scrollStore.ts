/** Scroll positions remembered per path for back/forward (see ScrollReset). */
export const SCROLL_STORE = "scroll-positions";

export function readScrollStore(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(SCROLL_STORE) ?? "{}");
  } catch {
    return {};
  }
}
