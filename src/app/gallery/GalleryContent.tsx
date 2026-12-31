'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';
import Lightbox, { isVideo, type Shot } from '@/components/ui/Lightbox';
import LazyVideo from '@/components/ui/LazyVideo';

const items: { src: string; title: string; desc: string; span: string }[] = [
  { src: '/images/site-1.webp', title: 'Site overview', desc: 'Our ongoing project in Koppolu, Ongole', span: 'md:col-span-8 md:row-span-2' },
  { src: '/images/WhatsApp Video 2026-07-09 at 11.45.24.mp4', title: 'Site walkthrough', desc: 'Progress from the ground, July 2026', span: 'md:col-span-4 md:row-span-2' },
  { src: '/images/site-2.webp', title: 'Construction progress', desc: 'Structural work advancing with precision engineering', span: 'md:col-span-5' },
  { src: '/images/site-3.webp', title: 'Quality materials', desc: 'Premium grade materials sourced for lasting strength', span: 'md:col-span-7' },
  { src: '/images/site-4.webp', title: 'On-site activity', desc: 'A skilled team building with dedication and care', span: 'md:col-span-7' },
  { src: '/images/site-5.webp', title: 'Project milestone', desc: 'Another step closer to your dream home', span: 'md:col-span-5' },
];

export default function GalleryContent() {
  const [open, setOpen] = useState<number | null>(null);
  const shots: Shot[] = items.map((i) => ({ src: i.src, alt: `${i.title}. ${i.desc}`, caption: <><strong className="block">{i.title}</strong>{i.desc}</> }));

  return (
    <div className="container-x pb-24 md:pb-36">
      <ul className="grid gap-3 md:auto-rows-[260px] md:grid-cols-12 xl:auto-rows-[310px]">
        {items.map((item, i) => (
          <li key={item.src} className={item.span}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open ${item.title}`} className="on-night group relative block aspect-[4/3] h-full w-full overflow-hidden bg-night text-left text-white md:aspect-auto">
              {isVideo(item.src) ? (
                <>
                  <LazyVideo src={item.src} className="absolute inset-0 h-full w-full object-cover" />
                  <span aria-hidden className="absolute left-5 top-5 grid h-14 w-14 place-items-center rounded-full bg-rust"><Play size={22} fill="currentColor" /></span>
                </>
              ) : (
                <Image src={item.src} alt={item.title} fill sizes="(max-width: 768px) 100vw, 60vw" loading={i === 0 ? 'eager' : 'lazy'} className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              )}
              <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(18,20,48,0.92),rgba(18,20,48,0.7)_55%,rgba(18,20,48,0))] px-5 pb-4 pt-14">
                <span className="block text-[21px] font-semibold leading-tight">{item.title}</span>
                <span className="block text-[16px]">{item.desc}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox shots={shots} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
