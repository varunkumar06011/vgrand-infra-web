'use client';

import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export const isVideo = (url: string) => /\.(mp4|webm|mov|mkv|avi)(\?.*)?$/i.test(url);

export type Shot = { src: string; alt: string; caption?: ReactNode };

/** Full-screen viewer for photos and site videos: arrow keys, swipe, Escape. */
export default function Lightbox({ shots, index, onIndex, onClose, more = false }: {
  shots: Shot[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  /** there are more photos still to load after the last one */
  more?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const shot = shots[index];

  const step = useCallback((d: number) => {
    const next = index + d;
    if (next >= 0 && next < shots.length) onIndex(next);
  }, [index, shots.length, onIndex]);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  // Fetch the neighbouring photos so stepping feels instant.
  useEffect(() => {
    [shots[index + 1], shots[index - 1]].forEach((s) => { if (s && !isVideo(s.src)) new Image().src = s.src; });
  }, [index, shots]);

  const round = 'absolute grid h-12 w-12 place-items-center rounded-full border border-white/60 bg-night-900 text-white transition-colors hover:bg-white hover:text-night';

  return (
    <dialog
      ref={ref}
      aria-label="Photo viewer"
      data-lenis-prevent
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      }}
      className="on-night m-0 h-[100dvh] max-h-none w-screen max-w-none bg-night-900 p-0 text-white"
    >
      <div className="flex h-full flex-col" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="flex h-20 shrink-0 items-center px-5 text-[17px] font-semibold tabular-nums">{index + 1} of {shots.length}{more ? '+' : ''}</div>
        <div className="grid min-h-0 flex-1 place-items-center px-3 md:px-24" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          {isVideo(shot.src) ? (
            <video key={shot.src} src={shot.src} controls autoPlay muted playsInline className="max-h-full max-w-full" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={shot.src} src={shot.src} alt={shot.alt} decoding="async" className="max-h-full max-w-full object-contain" />
          )}
        </div>
        <div className="grid min-h-[96px] shrink-0 content-center px-20 py-4 text-center text-[17px]">{shot.caption ?? shot.alt}</div>
      </div>
      <button type="button" onClick={onClose} aria-label="Close" className={`${round} right-4 top-4`}><X size={22} /></button>
      {index > 0 && <button type="button" onClick={() => step(-1)} aria-label="Previous" className={`${round} bottom-6 left-4 md:bottom-auto md:left-6 md:top-1/2 md:-translate-y-1/2`}><ChevronLeft size={24} /></button>}
      {index < shots.length - 1 && <button type="button" onClick={() => step(1)} aria-label="Next" className={`${round} bottom-6 right-4 md:bottom-auto md:right-6 md:top-1/2 md:-translate-y-1/2`}><ChevronRight size={24} /></button>}
    </dialog>
  );
}
