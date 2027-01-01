/**
 * Lightweight, deduplicated, idle-throttled WebP pre-warmer:
 * - Pre-decodes target WebP images into the browser's native HTTP & image cache with bounded
 *   concurrency so they never compete with initial paint, scroll FPS, or active 60fps animations.
 * - Intentionally does NOT hold permanent JS references to `HTMLImageElement` objects after
 *   `.decode()` finishes, allowing the browser to reclaim off-route GPU bitmaps while still
 *   serving cached URLs instantaneously without VRAM leaks.
 */

const loadedOrQueued = new Set<string>();

export function decodeImageUrl(src: string): Promise<HTMLImageElement | null> {
  if (typeof window === "undefined" || !src) return Promise.resolve(null);

  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    const finish = () => {
      resolve(img);
    };
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Immediately warms a small high-priority set of images (e.g., on card hover or critical hero rig).
 */
export function prewarmImagesImmediate(urls: readonly string[]): void {
  if (typeof window === "undefined") return;
  for (const url of urls) {
    if (!url || loadedOrQueued.has(url)) continue;
    loadedOrQueued.add(url);
    void decodeImageUrl(url);
  }
}

/**
 * Gently pre-warms a larger list of images in small concurrent batches during browser idle frames,
 * returning a cancel callback so unmounting a page immediately stops remaining background fetches.
 */
export function prewarmImagesInIdleBatches(
  urls: readonly string[],
  options?: { concurrency?: number; initialDelayMs?: number }
): () => void {
  if (typeof window === "undefined" || urls.length === 0) return () => {};

  const concurrency = Math.max(1, options?.concurrency ?? 4);
  const initialDelayMs = options?.initialDelayMs ?? 320;
  const queue = urls.filter((u) => Boolean(u) && !loadedOrQueued.has(u));
  if (queue.length === 0) return () => {};

  let cancelled = false;
  let active = 0;
  let cursor = 0;
  let startTimer = 0;
  let idleId = 0;

  const pump = () => {
    if (cancelled) return;
    while (active < concurrency && cursor < queue.length) {
      const url = queue[cursor++];
      if (!url || loadedOrQueued.has(url)) continue;
      loadedOrQueued.add(url);
      active++;
      void decodeImageUrl(url).finally(() => {
        active--;
        if (!cancelled && cursor < queue.length) {
          pump();
        }
      });
    }
  };

  startTimer = window.setTimeout(() => {
    if (cancelled) return;
    const ric = (
      window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      }
    ).requestIdleCallback;
    if (typeof ric === "function") {
      idleId = ric(pump, { timeout: 600 });
    } else {
      pump();
    }
  }, initialDelayMs);

  return () => {
    cancelled = true;
    window.clearTimeout(startTimer);
    const cic = (window as Window & { cancelIdleCallback?: (id: number) => void })
      .cancelIdleCallback;
    if (idleId && typeof cic === "function") {
      cic(idleId);
    }
  };
}
