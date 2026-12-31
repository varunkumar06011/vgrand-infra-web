/**
 * Runs `cb` once the page has finished loading and the browser has a quiet moment, so heavy,
 * non-essential work (the 3D scenes) never competes with the first paint or with taps and
 * scrolls. Returns a function that cancels it. `maxWait` stops a busy page from delaying
 * the work for ever.
 */
export function whenIdle(cb: () => void, maxWait = 2500): () => void {
  let done = false;
  let idleId: number | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const run = () => { if (!done) { done = true; cb(); } };
  const schedule = () => {
    if (done) return;
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) idleId = w.requestIdleCallback(run, { timeout: maxWait });
    else timer = setTimeout(run, 200);
  };
  const onLoad = () => schedule();
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', onLoad, { once: true });
  return () => {
    done = true;
    window.removeEventListener('load', onLoad);
    if (timer) clearTimeout(timer);
    const w = window as Window & { cancelIdleCallback?: (id: number) => void };
    if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
  };
}

/**
 * Lets the browser handle taps, scrolls and painting before the next piece of a long job.
 * Uses scheduler.yield where it exists, else a message (unlike a timer, a message is not
 * slowed down when the tab is in the background).
 */
export function yieldToMain(): Promise<void> {
  const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (s?.yield) return s.yield();
  return new Promise((resolve) => {
    const ch = new MessageChannel();
    ch.port1.onmessage = () => { ch.port1.close(); resolve(); };
    ch.port2.postMessage(0);
  });
}
