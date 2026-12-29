'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Lightbox from '@/components/ui/Lightbox';
import type { FlatPhoto } from '@/lib/flatPhotoConfig';

const ALL = '';
const date = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

/** Photos uploaded from site, newest first; pick a flat to see just that flat. */
export default function FlatPhotos({ photos, projectName }: { photos: FlatPhoto[]; projectName: string }) {
  const [flat, setFlat] = useState(ALL);
  const [open, setOpen] = useState<number | null>(null);

  const flats = useMemo(() => {
    const m = new Map<string, number>();
    photos.forEach((p) => m.set(p.flat, (m.get(p.flat) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
  }, [photos]);

  const shown = flat === ALL ? photos.slice(0, 12) : photos.filter((p) => p.flat === flat);
  const label = (p: FlatPhoto) => `Flat ${p.flat}${p.area ? `, ${p.area}` : ''}`;

  const chip = (active: boolean) =>
    `min-h-[44px] rounded-[3px] border px-4 text-[16px] font-semibold transition-colors ${active ? 'border-night bg-night text-white' : 'border-night/40 hover:border-rust hover:text-rust'}`;

  return (
    <div>
      <div role="group" aria-label="Choose a flat" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={flat === ALL} onClick={() => setFlat(ALL)} className={chip(flat === ALL)}>Latest</button>
        {flats.map(([f, n]) => (
          <button key={f} type="button" aria-pressed={flat === f} onClick={() => setFlat(f)} className={chip(flat === f)}>
            Flat {f} <span className="font-normal opacity-70">({n})</span>
          </button>
        ))}
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {shown.map((p, i) => (
          <li key={p.id}>
            <button type="button" onClick={() => setOpen(i)} className="group block w-full text-left">
              <span className="relative block aspect-[4/3] overflow-hidden bg-haze">
                <Image src={p.url} alt={`${projectName}, ${label(p)}`} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </span>
              <span className="mt-2 block text-[16px] font-semibold">{label(p)}</span>
              <span className="block text-[15px] text-night/80">{date(p.createdAt)}</span>
            </button>
          </li>
        ))}
      </ul>

      {open !== null && (
        <Lightbox
          shots={shown.map((p) => ({ src: p.url, alt: `${projectName}, ${label(p)}`, caption: `${label(p)} · ${date(p.createdAt)}${p.caption ? ` · ${p.caption}` : ''}` }))}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
