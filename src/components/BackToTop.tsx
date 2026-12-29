'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * A "back to top" button. It shows only when the visitor scrolls UP after going a long way down,
 * so it never sits on top of the text they are reading.
 */
export default function BackToTop() {
  const [show, setShow] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    last.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const far = y > Math.max(900, window.innerHeight * 1.2);
      if (!far) setShow(false);
      else if (y < last.current - 12) setShow(true);
      else if (y > last.current + 12) setShow(false);
      last.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!show) return null;

  const goTop = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: { duration?: number }) => void } }).__lenis;
    if (lenis) lenis.scrollTo(0, { duration: 1 });
    else window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    setShow(false);
  };

  return (
    <button
      type="button"
      onClick={goTop}
      aria-label="Back to top"
      className="on-night fixed bottom-[calc(var(--dock)+12px)] right-3 z-[900] grid h-11 w-11 place-items-center rounded-[3px] bg-night/90 text-white shadow-[0_10px_24px_-8px_rgba(18,20,48,0.55)] transition-colors hover:bg-night-700 lg:bottom-24 lg:right-6 lg:h-12 lg:w-12"
    >
      <ArrowUp size={22} aria-hidden />
    </button>
  );
}
