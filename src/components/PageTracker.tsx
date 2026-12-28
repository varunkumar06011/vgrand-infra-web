'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { track } from '@/lib/visitor';

const MAX_SECONDS = 30 * 60; // a tab left open all day is not 8 hours of reading

/**
 * Records one `page_view` when a page opens and one `page_exit` when it is left, with how long
 * it was on screen and how far down it was scrolled. The exit is stored as "d=<seconds>;s=<percent>"
 * in the event's label, so no database change is needed (see lib/trackingStats.ts).
 * Mounted once in the root layout next to ClickTracker; not mounted on /admin.
 */
export default function PageTracker() {
  const pathname = usePathname();
  const state = useRef({ path: '', shownAt: 0, seconds: 0, scroll: 0, sent: true });

  useEffect(() => {
    const s = state.current;

    const tick = () => {
      if (s.shownAt) {
        s.seconds += (Date.now() - s.shownAt) / 1000;
        s.shownAt = document.visibilityState === 'visible' ? Date.now() : 0;
      }
    };
    const onScroll = () => {
      const h = document.documentElement.scrollHeight;
      if (h > 0) s.scroll = Math.max(s.scroll, Math.min(100, Math.round(((window.scrollY + window.innerHeight) / h) * 100)));
    };
    const sendExit = () => {
      if (s.sent || !s.path) return;
      tick();
      s.sent = true;
      track({ event: 'page_exit', label: `d=${Math.min(MAX_SECONDS, Math.round(s.seconds))};s=${s.scroll}`, page: s.path });
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        tick();
        sendExit();
      } else if (s.sent === false) {
        s.shownAt = Date.now();
      }
    };

    // a new page: close the one before, open this one
    sendExit();
    s.path = pathname;
    s.seconds = 0;
    s.scroll = 0;
    s.shownAt = document.visibilityState === 'visible' ? Date.now() : 0;
    s.sent = false;
    track({ event: 'page_view', label: document.title.slice(0, 100), page: pathname });
    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', sendExit);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', sendExit);
    };
  }, [pathname]);

  return null;
}
