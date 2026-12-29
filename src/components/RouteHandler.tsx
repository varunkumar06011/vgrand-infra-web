'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';
import { ScrollTrigger } from '@/lib/gsap';

/** On a page change, start at the top and re-measure the scroll-linked animations. */
export default function RouteHandler() {
  const pathname = usePathname();

  useEffect(() => {
    // Through Lenis, so its own scroll position resets too; a bare scrollTo gets overridden next frame.
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (!window.location.hash) {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo({ top: 0, behavior: 'instant' });
    }
    const id = setTimeout(() => ScrollTrigger.refresh(), 150);
    return () => clearTimeout(id);
  }, [pathname]);

  return null;
}
