'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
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
    `min-h-[44px] rounded-md border px-4 text-[15px] font-semibold transition-colors ${active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 hover:border-orange-500 hover:text-orange-600'}`;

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
              <span className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
                <Image src={p.url} alt={`${projectName}, ${label(p)}`} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </span>
              <span className="mt-2 block text-[15px] font-semibold text-slate-800">{label(p)}</span>
              <span className="block text-[13px] text-slate-500">{date(p.createdAt)}</span>
            </button>
          </li>
        ))}
      </ul>

      {open !== null && shown[open] && (
        <div role="dialog" aria-modal="true" aria-label="Flat photo" className="fixed inset-0 z-[100] flex flex-col bg-black/90 p-4" onClick={() => setOpen(null)}>
          <div className="flex items-center justify-between text-white">
            <span className="text-sm">{label(shown[open])} · {date(shown[open].createdAt)}{shown[open].caption ? ` · ${shown[open].caption}` : ''}</span>
            <button type="button" onClick={() => setOpen(null)} className="min-h-[44px] px-4 text-2xl" aria-label="Close">×</button>
          </div>
          <div className="relative mt-2 flex-1" onClick={(e) => e.stopPropagation()}>
            <Image src={shown[open].url} alt={`${projectName}, ${label(shown[open])}`} fill sizes="100vw" className="object-contain" />
          </div>
          {shown.length > 1 && (
            <div className="mt-2 flex justify-center gap-3" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => setOpen((open - 1 + shown.length) % shown.length)} className="min-h-[44px] rounded-md bg-white/15 px-5 text-white">Previous</button>
              <button type="button" onClick={() => setOpen((open + 1) % shown.length)} className="min-h-[44px] rounded-md bg-white/15 px-5 text-white">Next</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
