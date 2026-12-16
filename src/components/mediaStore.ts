/**
 * Service media, downloaded in full while the loader counts and kept in memory as
 * blob URLs. A <video> pointed at a blob plays instantly and never re-buffers,
 * whatever the browser does with its own media cache (iOS Safari keeps very
 * little). Anything not loaded (yet) falls back to its normal URL.
 */

const blobs = new Map<string, string>();
const pending = new Map<string, Promise<void>>();

/** The in-memory copy of `path` if it has been downloaded, else `path` itself. */
export function mediaSrc(path: string) {
  return blobs.get(path) ?? path;
}

/** What this screen plays: phones get the portrait films, fine pointers the hover loops too. */
export function serviceMedia(slugs: readonly string[]) {
  const phone = window.matchMedia("(max-width: 767px)").matches;
  const hover = window.matchMedia("(pointer: fine)").matches;
  const list: string[] = [];
  for (const s of slugs) {
    list.push(`/services/${s}${phone ? "-mobile" : ""}.jpg`);
    list.push(`/services/${s}${phone ? "-mobile" : ""}.mp4`);
    if (hover) list.push(`/services/${s}-hover.mp4`);
  }
  return list;
}

/**
 * Download every path, reporting overall progress (0..1) by bytes received.
 * Resolves when all are in (failures are skipped: they stay on their URL).
 */
export function preloadMedia(paths: string[], onProgress?: (p: number) => void) {
  const loaded = new Map<string, number>();
  const total = new Map<string, number>();
  const report = () => {
    if (!onProgress) return;
    let got = 0;
    let all = 0;
    for (const p of paths) {
      const t = total.get(p);
      const l = loaded.get(p) ?? 0;
      // size unknown until the headers arrive: count the file as one unit
      if (t) {
        got += Math.min(l, t) / t;
      } else if (blobs.has(p)) got += 1;
      all += 1;
    }
    onProgress(all ? got / all : 1);
  };

  const one = (path: string) => {
    if (blobs.has(path)) return Promise.resolve();
    let job = pending.get(path);
    if (!job) {
      job = (async () => {
        const res = await fetch(path);
        if (!res.ok || !res.body) throw new Error(`${res.status} ${path}`);
        const type = res.headers.get("content-type") ?? "";
        const size = Number(res.headers.get("content-length")) || 0;
        if (size) total.set(path, size);
        const reader = res.body.getReader();
        const chunks: Uint8Array<ArrayBuffer>[] = [];
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          got += value.byteLength;
          loaded.set(path, got);
          report();
        }
        blobs.set(path, URL.createObjectURL(new Blob(chunks, { type })));
      })().finally(() => pending.delete(path));
      pending.set(path, job);
    }
    return job
      .catch(() => {})
      .finally(() => {
        // done (or failed): this file counts as complete
        total.set(path, 1);
        loaded.set(path, 1);
        report();
      });
  };

  report();
  return Promise.all(paths.map(one)).then(() => undefined);
}
