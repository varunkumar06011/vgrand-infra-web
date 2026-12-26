'use client';

import { useRef } from 'react';
import { usePathname } from 'next/navigation';
import { floorOf, floors } from '@/data/nav';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

/** The indicator above the lift doors: rolls up to the floor this page is on when you arrive. */
export default function FloorSign({ className = '' }: { className?: string }) {
  const here = floorOf(usePathname());
  const reel = useRef<HTMLSpanElement>(null);
  const at = here ? floors.indexOf(here) : -1;

  useGSAP(() => {
    if (at < 1 || !window.matchMedia(MOTION_OK).matches) return;
    gsap.from(reel.current, { yPercent: (-Math.max(0, at - 3) * 100) / floors.length, duration: 1.1, ease: 'power3.inOut' });
  }, { dependencies: [at] });

  if (!here) return null;
  return (
    <span aria-hidden className={`floor h-[1em] w-[1em] overflow-hidden !border-[0.018em] text-night ${className}`}>
      <span className="block h-[0.5em] overflow-hidden text-[1em] leading-none">
        <span ref={reel} className="block text-[0.5em] font-semibold leading-none [font-stretch:120%]" style={{ transform: `translateY(${(-at * 100) / floors.length}%)` }}>
          {floors.map((f) => <span key={f.floor} className="block h-[1em] text-center">{f.floor}</span>)}
        </span>
      </span>
    </span>
  );
}
