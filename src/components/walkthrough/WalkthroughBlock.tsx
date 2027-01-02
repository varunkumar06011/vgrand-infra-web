'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import { Footprints } from 'lucide-react';
import type { PlanId } from '@/components/flat3d/plans';
import PlanModel from './PlanModel';
import FlatGallery from './FlatGallery';

// three.js + the whole walkthrough only load when the visitor gets near this block
const FlatExperience = dynamic(() => import('@/components/flat3d/FlatExperience'), { ssr: false });

type Props = {
  title: string;
  children: ReactNode;
  features: string[];
  /** which plan the picture shows */
  plan: PlanId;
  /** room pictures from the walkthrough; without them the plan grows into a model instead */
  views?: { id: string; name: string; src: string }[];
  buttonLabel?: string;
  ariaLabel: string;
  /** passed on to the walkthrough; its defaults are Elite Homes' two plans */
  experience?: { projectName?: string; plans?: PlanId[]; telugu?: boolean; roomBar?: boolean };
};

/** "Step inside": the floor plan growing into a model, and the button that opens the 3D walkthrough. */
export default function WalkthroughBlock({ title, children, features, plan, views, buttonLabel = 'Enter the 3D home', ariaLabel, experience }: Props) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // fetch the viewer when the block nears the viewport, so pressing the button is instant
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      import('@/components/flat3d/FlatExperience');
      io.disconnect();
    }, { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // lock page scroll while it is open, and let the page's own 3D scenes stand down
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.dispatchEvent(new CustomEvent('flat3d:open', { detail: true }));
    return () => {
      document.body.style.overflow = prev;
      window.dispatchEvent(new CustomEvent('flat3d:open', { detail: false }));
    };
  }, [open]);

  // /projects/<slug>?tour=open: launched from the "Walk through the flat" links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('tour') !== 'open') return;
    wrapRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
    queueMicrotask(() => setOpen(true));
    params.delete('tour');
    const qs = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : ''));
  }, []);

  const close = useCallback(() => setOpen(false), []);

  const enter = (
    <button type="button" onClick={() => setOpen(true)} aria-label={ariaLabel} className="btn btn-primary mt-8 !min-h-[56px] !px-7 !text-[18px]">
      <Footprints size={20} /> {buttonLabel}
    </button>
  );

  return (
    <div ref={wrapRef} className="on-night overflow-hidden bg-night text-white">
      {views ? (
        <div className="container-x py-20 md:py-28">
          <div className="grid gap-x-12 gap-y-7 lg:grid-cols-[1fr_1.15fr] lg:items-end">
            <h2 className="!text-[clamp(38px,5.6vw,84px)] !leading-[0.98]">{title}</h2>
            <div>
              <div className="max-w-[54ch] text-[18px] text-white/85">{children}</div>
              {enter}
            </div>
          </div>
          <FlatGallery views={views} onOpen={() => setOpen(true)} />
          <ul className="grid gap-x-8 text-[16px] text-white/85 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => <li key={f} className="border-b border-white/20 py-3">{f}</li>)}
          </ul>
        </div>
      ) : (
        <div className="container-x grid items-center gap-y-4 py-20 md:py-28 lg:grid-cols-[1fr_1.15fr] lg:gap-x-12">
          <div className="relative z-10">
            <h2>{title}</h2>
            <div className="mt-5 max-w-[54ch] text-[18px] text-white/85">{children}</div>
            {enter}
            <ul className="mt-8 grid gap-x-8 border-t border-white/25 text-[16px] text-white/85 sm:grid-cols-2">
              {features.map((f) => <li key={f} className="border-b border-white/15 py-2.5">{f}</li>)}
            </ul>
          </div>
          <PlanModel plan={plan} className="mx-auto aspect-square w-full max-w-[680px]" />
        </div>
      )}
      {open && typeof document !== 'undefined' && createPortal(<FlatExperience onClose={close} {...experience} />, document.body)}
    </div>
  );
}
