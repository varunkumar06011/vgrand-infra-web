'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * A muted preview clip that only starts downloading when it is about to scroll into view, so
 * a page with many clips does not fetch all of them (and their first frames) up front.
 * It is the same `<video>` as before; the tile's own background shows until it is loaded.
 */
export default function LazyVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { queueMicrotask(() => setNear(true)); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); }
    }, { rootMargin: '700px 700px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <video ref={ref} src={near ? src : undefined} preload="metadata" muted playsInline className={className} />;
}
