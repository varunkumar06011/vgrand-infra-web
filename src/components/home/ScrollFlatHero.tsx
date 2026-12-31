'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import type Lenis from 'lenis';
import WhatsAppButton from '@/components/whatsapp/WhatsAppButton';
import { SITE_WHATSAPP_NUMBER, SITE_PHONE_TEL } from '@/lib/site';
import type { FlatTourConfig } from '@/data/flatTours';
import { gsap, useGSAP } from '@/lib/gsap';
import { whenIdle } from '@/lib/whenIdle';

// three.js + model are only fetched on the client, after first paint
const FlatScene = dynamic(() => import('./FlatScene'), { ssr: false });

const PLACE = {
  left: 'items-start text-left',
  right: 'items-end text-right',
  center: 'items-center text-center',
} as const;

/**
 * Scroll-pinned 3D intro for a project page. `fallback` is rendered instead when the
 * device can't (or shouldn't) run it: data-saver, low memory, no WebGL. With reduced motion the
 * tour still runs but is toned down: the camera follows the scroll 1:1 and text only fades.
 */
export default function ScrollFlatHero({ tour, projectName, fallback, facts }: {
  tour: FlatTourConfig; projectName: string; fallback: React.ReactNode; facts?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [status, setStatus] = useState<'checking' | 'loading' | 'ready' | 'fallback'>('checking');
  const [calm, setCalm] = useState(false);
  // the full-screen walkthrough is open: hand the graphics memory over to it
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const on = (e: Event) => setPaused(!!(e as CustomEvent<boolean>).detail);
    window.addEventListener('flat3d:open', on);
    return () => window.removeEventListener('flat3d:open', on);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const weak = !!saveData || (mem !== undefined && mem < 3);
    queueMicrotask(() => {
      setCalm(reduced);
      if (weak) setStatus('fallback');
    });
    // the poster shows meanwhile; the 3D scene starts once the page has loaded and is idle,
    // so it never blocks the first taps and scrolls
    if (weak) return;
    return whenIdle(() => setStatus('loading'));
  }, []);

  const usable = status !== 'fallback';
  useGSAP(() => {
    if (!usable || !sectionRef.current) return;
    const rise = calm ? 0 : 32;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (s) => { progressRef.current = s.progress; } },
    });
    const last = tour.chapters.length - 1;
    gsap.utils.toArray<HTMLElement>('[data-chapter]', sectionRef.current).forEach((el, i) => {
      const [a, b] = tour.chapters[i].range;
      const fade = Math.min(0.03, (b - a) / 3);
      if (i > 0) tl.fromTo(el, { autoAlpha: 0, y: rise }, { autoAlpha: 1, y: 0, duration: fade }, a);
      if (i < last) tl.to(el, { autoAlpha: 0, y: -rise, duration: fade }, b - fade);
    });
    tl.fromTo('[data-rail]', { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0);
  }, { dependencies: [usable, calm], scope: sectionRef, revertOnUpdate: true });

  if (!usable) return <>{fallback}</>;

  const lastIdx = tour.chapters.length - 1;
  const skip = (e: React.MouseEvent) => {
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (!lenis) return;
    e.preventDefault();
    lenis.scrollTo('#details', { immediate: true, force: true });
  };

  return (
    <section
      ref={sectionRef}
      style={{ height: `${tour.scrollVh}vh` }}
      className="on-night relative bg-night-900"
      aria-label={`3D tour of the ${projectName} flat`}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
          style={{ backgroundImage: `url('${tour.poster}')`, opacity: status === 'ready' ? 0 : 1 }}
        />
        {status !== 'checking' && !paused && (
          <div className={`absolute inset-0 transition-opacity duration-1000 ${status === 'ready' ? 'opacity-100' : 'opacity-0'}`}>
            <FlatScene
              url={tour.modelUrl}
              plan={tour.plan}
              camPath={tour.camPath}
              lookPath={tour.lookPath}
              shiftKeys={tour.shiftKeys}
              progressRef={progressRef}
              instant={calm}
              onReady={() => setStatus('ready')}
              onError={() => setStatus('fallback')}
            />
          </div>
        )}

        {facts && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 bg-[linear-gradient(180deg,rgba(18,20,48,0.85)_0%,rgba(18,20,48,0)_100%)] px-5 pb-8 pt-4 text-white md:px-10 lg:px-14">
            <p className="min-w-0 text-[16px] font-semibold leading-snug md:text-[18px]">{facts}</p>
            <div className="pointer-events-auto flex shrink-0 gap-2 lg:mr-6">
              <a href={`tel:${SITE_PHONE_TEL}`} aria-label="Call us" className="btn btn-outline !min-h-[44px] !px-3.5 !py-2">Call</a>
              <Link href="/site-visit" className="btn btn-primary !min-h-[44px] !px-3.5 !py-2">Book a visit</Link>
            </div>
          </div>
        )}

        {tour.chapters.map((c, i) => {
          const Title = i === 0 ? 'h1' : 'h2';
          return (
            <div
              key={c.title}
              data-chapter
              className={`pointer-events-none absolute inset-0 flex flex-col justify-end text-white ${i ? 'invisible opacity-0' : ''} ${PLACE[c.align]}`}
            >
              {/* a pool of night behind the words, so they read against any room */}
              <div className={`w-full px-5 pb-[calc(var(--dock)+76px)] pt-40 md:px-10 lg:px-14 lg:pb-24 ${PLACE[c.align]} flex flex-col bg-[linear-gradient(0deg,rgba(18,20,48,0.92)_0%,rgba(18,20,48,0.7)_52%,rgba(18,20,48,0)_100%)]`}>
                <Title className="max-w-[16ch] !text-[clamp(32px,5vw,76px)]">
                  {c.title}
                  {i === 0 && <span className="sr-only">, {projectName} by V Grand Infra, Ongole</span>}
                </Title>
                <p className="lede mt-4 max-w-[44ch] font-medium">{c.text}</p>
                {i === lastIdx && (
                  <div className="pointer-events-auto mt-7 flex flex-wrap justify-center gap-3">
                    <a href={tour.ctaHref} className="btn btn-primary">{tour.ctaLabel}</a>
                    <Link href="/site-visit" className="btn btn-light">Book a site visit</Link>
                    <WhatsAppButton variant="pill" phoneNumber={SITE_WHATSAPP_NUMBER} />
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <div className="absolute inset-x-0 bottom-dock flex items-center justify-between gap-6 px-5 py-5 text-[16px] font-semibold text-white md:px-10 lg:px-14">
          <span role="status">{status === 'ready' ? 'Scroll to walk' : 'Preparing the 3D flat'}</span>
          <a href="#details" onClick={skip} className="py-2 underline underline-offset-4 lg:mr-16">Skip to price and details</a>
        </div>
        <div aria-hidden className="absolute right-0 top-0 h-full w-1 bg-white/25">
          <div data-rail className="h-full w-full origin-top scale-y-0 bg-rust" />
        </div>
      </div>
    </section>
  );
}
