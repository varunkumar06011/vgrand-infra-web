'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';
import { floorOf, floors } from '@/data/nav';
import { MOTION_OK, ScrollTrigger } from '@/lib/gsap';

/** On a page change, start at the top, bring the new page in the way a lift would and re-measure the scroll-linked animations. */
export default function RouteHandler() {
  const pathname = usePathname();
  const shown = useRef(pathname);

  useEffect(() => {
    // not on the first load, only when moving from one page to another
    if (shown.current !== pathname && window.matchMedia(MOTION_OK).matches) {
      // riding up, the next floor comes down into view; riding down, it comes up
      const level = (p: string) => { const f = floorOf(p); return f ? floors.indexOf(f) : -1; };
      const up = level(pathname) > level(shown.current);
      document.querySelector('main')?.animate(
        [{ opacity: 0, transform: `translateY(${up ? -70 : 70}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    }
    shown.current = pathname;

    // Through Lenis, so its own scroll position resets too; a bare scrollTo gets overridden next frame.
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (!window.location.hash) {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo({ top: 0, behavior: 'instant' });
    }
    const id = setTimeout(() => ScrollTrigger.refresh(), 750);
    return () => clearTimeout(id);
  }, [pathname]);

  return null;
}
