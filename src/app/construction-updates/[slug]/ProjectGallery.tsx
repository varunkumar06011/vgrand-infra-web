'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import PageHero from '@/components/ui/PageHero';
import Lightbox, { type Shot } from '@/components/ui/Lightbox';
import type { GalleryPhoto } from '@/lib/constructionGallery';
import { istDate, istDateKey, istDay, istTime } from '@/lib/istTime';

type Props = {
  slug: string;
  name: string;
  initialPhotos: GalleryPhoto[];
  initialHasMore: boolean;
};

export default function ProjectGallery({ slug, name, initialPhotos, initialHasMore }: Props) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const request = useRef(0); // ignores an answer that arrives after the filters changed
  const closeLightbox = useCallback(() => setOpen(null), []);

  const load = useCallback(
    async (append: boolean, f: string, t: string, offset: number) => {
      const id = ++request.current;
      setLoading(true);
      setError('');
      try {
        const qs = new URLSearchParams({ project: slug, offset: String(offset) });
        if (f) qs.set('from', f);
        if (t) qs.set('to', t);
        const res = await fetch(`/api/construction-gallery?${qs}`);
        if (!res.ok) throw new Error('failed');
        const data = await res.json();
        if (id !== request.current) return;
        setPhotos((prev) => (append ? [...prev, ...data.photos] : data.photos));
        setHasMore(!!data.has_more);
      } catch {
        if (id === request.current) setError('Could not load photos. Please try again.');
      } finally {
        if (id === request.current) setLoading(false);
      }
    },
    [slug]
  );

  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return; // the server already rendered the first page
    }
    load(false, from, to, 0);
  }, [from, to, load]);

  const days = useMemo(() => {
    const groups: { key: string; label: string; items: { photo: GalleryPhoto; index: number }[] }[] = [];
    photos.forEach((photo, index) => {
      const key = istDateKey(photo.taken_at);
      let group = groups[groups.length - 1];
      if (!group || group.key !== key) {
        group = { key, label: `${istDay(photo.taken_at)}, ${istDate(photo.taken_at)}`, items: [] };
        groups.push(group);
      }
      group.items.push({ photo, index });
    });
    return groups;
  }, [photos]);

  const filtered = !!(from || to);

  const shots: Shot[] = useMemo(() => photos.map((p) => ({
    src: p.image_url,
    alt: p.caption || `${name} construction update, ${istDate(p.taken_at)}`,
    caption: (
      <>
        <strong className="block">{istDay(p.taken_at)}, {istDate(p.taken_at)}, {istTime(p.taken_at)}</strong>
        {[p.category, p.caption].filter(Boolean).join('. ')}
      </>
    ),
  })), [photos, name]);

  const more = hasMore && !loading;
  const onIndex = (i: number) => {
    setOpen(i);
    if (i >= photos.length - 3 && more) load(true, from, to, photos.length);
  };

  return (
    <>
      <PageHero title={name} intro="Construction updates, newest first.">
        <Link href="/construction-updates" className="link mt-6 inline-flex items-center gap-2"><ArrowLeft size={18} /> All projects</Link>
      </PageHero>
      <div className="container-x pb-24 md:pb-36">
        <div className="mb-14 grid items-end gap-4 border-y border-night/30 py-6 sm:grid-cols-[200px_200px_auto]">
          <div>
            <label htmlFor="cg-from" className="field-label">From date</label>
            <input id="cg-from" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="cg-to" className="field-label">To date</label>
            <input id="cg-to" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className="field" />
          </div>
          <button type="button" onClick={() => { setFrom(''); setTo(''); }} disabled={!filtered} className="btn btn-ghost w-fit">Clear dates</button>
        </div>

        {error && <p role="alert" className="mb-6 bg-rust-100 px-4 py-3 text-rust-600">{error}</p>}

        {!photos.length && !loading && !error && (
          <p className="py-10 text-[20px]">{filtered ? 'No photos for these dates. Try a wider range.' : 'Photos from the site will appear here soon.'}</p>
        )}

        {days.map((day) => (
          <section key={day.key} className="mb-16" aria-label={day.label}>
            <h2 className="mb-5 !text-[clamp(22px,2.1vw,30px)]">{day.label}</h2>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 xl:grid-cols-4">
              {day.items.map(({ photo, index }) => (
                <li key={photo.id} className="min-w-0">
                  <button type="button" onClick={() => onIndex(index)} aria-label={`Open photo taken at ${istTime(photo.taken_at)}`} className="group block w-full text-left">
                    <span className="block aspect-[4/3] overflow-hidden bg-haze-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.thumb_url}
                        alt={photo.caption || `${name} construction update, ${istDate(photo.taken_at)}`}
                        loading="lazy"
                        decoding="async"
                        width={480}
                        height={360}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </span>
                    <span className="mt-2 flex justify-between gap-3 text-[16px]"><strong>{istTime(photo.taken_at)}</strong><span className="truncate">{photo.category}</span></span>
                    {photo.caption && <span className="line-clamp-2 text-[16px] [overflow-wrap:anywhere]">{photo.caption}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {hasMore && (
          <button type="button" disabled={loading} onClick={() => load(true, from, to, photos.length)} className="btn btn-dark">
            {loading ? 'Loading' : 'View earlier updates'}
          </button>
        )}
      </div>

      {open !== null && photos[open] && <Lightbox shots={shots} index={open} onIndex={onIndex} onClose={closeLightbox} more={hasMore} />}
    </>
  );
}
