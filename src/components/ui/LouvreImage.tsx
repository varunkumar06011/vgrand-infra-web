'use client';

import { useRef } from 'react';
import Image, { type ImageProps } from 'next/image';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

/**
 * A picture behind timber slats that turn open the first time it is reached, like the screens on
 * Elite Homes. Without JavaScript or with reduced motion the slats are simply open.
 * The parent sets the size (position relative + height or aspect ratio is applied through className).
 */
export default function LouvreImage({ className = '', slats = 14, ...img }: ImageProps & { slats?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el || !window.matchMedia(MOTION_OK).matches) return;
    // already on screen when the page opened: leave it alone rather than hide it again
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    const slatsEl = el.querySelector('.louvre');
    gsap.set(slatsEl, { visibility: 'visible' });
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 72%', once: true } })
      .fromTo(el.querySelectorAll('i'), { rotateY: 0 }, { rotateY: 90, duration: 1, ease: 'power2.inOut', stagger: 0.045 })
      // edge-on slats still show a sliver near the sides, because of the perspective
      .to(slatsEl, { autoAlpha: 0, duration: 0.25 }, '-=0.3');
  }, { scope: ref });

  return (
    <div ref={ref} className={`relative overflow-hidden bg-haze-200 ${className}`}>
      <Image {...img} alt={img.alt} fill className="object-cover" />
      <div className="louvre" aria-hidden>
        {Array.from({ length: slats }, (_, i) => <i key={i} />)}
      </div>
    </div>
  );
}
