'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Maximize2 } from 'lucide-react';

type View = { id: string; name: string; src: string };

/** A large picture of one room at a time, with the rooms to choose from underneath. */
export default function FlatGallery({ views, onOpen }: { views: View[]; onOpen: () => void }) {
  const [now, setNow] = useState(0);

  return (
    <div className="mt-12 md:mt-16">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[3px] bg-night-900 md:aspect-[16/10]">
        {views.map((v, i) => (
          <Image
            key={v.id}
            src={v.src}
            alt={`3D render of the 3 BHK: ${v.name.toLowerCase()}`}
            aria-hidden={i !== now}
            fill
            sizes="(max-width: 1280px) 100vw, 1170px"
            className={`object-cover transition-[opacity,transform] duration-700 motion-reduce:transition-none ${i === now ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0'}`}
          />
        ))}
        <button type="button" onClick={onOpen} className="btn btn-light absolute bottom-4 right-4 !min-h-[44px] !px-4 !py-2 md:bottom-6 md:right-6">
          <Maximize2 size={17} aria-hidden /> Walk around in 3D
        </button>
        <p className="absolute left-4 top-4 rounded-[3px] bg-night-900/75 px-2.5 py-1 text-[13px] md:left-6 md:top-6">3D render, furniture for illustration</p>
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-2 md:grid md:grid-cols-5 md:gap-3" role="group" aria-label="Choose a room">
        {views.map((v, i) => (
          <button key={v.id} type="button" onClick={() => setNow(i)} aria-pressed={i === now} className="group w-[38%] shrink-0 text-left md:w-auto">
            <span className={`relative block aspect-[16/10] overflow-hidden rounded-[3px] border-2 transition-colors ${i === now ? 'border-timber-300' : 'border-transparent group-hover:border-white/50'}`}>
              <Image src={v.src} alt="" fill sizes="(max-width: 768px) 40vw, 230px" className={`object-cover transition-opacity ${i === now ? '' : 'opacity-70 group-hover:opacity-100'}`} />
            </span>
            <span className="mt-2 block text-[15px] font-semibold">{v.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
