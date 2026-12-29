'use client';

import { useState } from 'react';
import Image from 'next/image';
import Lightbox from '@/components/ui/Lightbox';
import type { ProjectPhoto } from '@/data/projectPhotos';

/** A row of photos you swipe sideways; tap one to see it large. */
export default function PhotoStrip({ photos }: { photos: ProjectPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="min-w-0">
      <ul className="-mx-5 flex snap-x snap-mandatory scroll-pl-5 gap-3 md:scroll-pl-0 overflow-x-auto px-5 pb-3 md:mx-0 md:px-0" data-lenis-prevent>
        {photos.map((p, i) => (
          <li key={p.src} className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[38%]">
            <button type="button" onClick={() => setOpen(i)} className="block w-full text-left" aria-label={`Open photo: ${p.caption}`}>
              <span className="relative block aspect-[4/3] overflow-hidden bg-haze-200">
                <Image src={p.src} alt={p.alt} fill sizes="(max-width: 640px) 78vw, 40vw" className="object-cover" />
              </span>
              <span className="mt-2 block text-[16px]">{p.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <Lightbox
          shots={photos.map((p) => ({ src: p.src, alt: p.alt, caption: p.caption }))}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
