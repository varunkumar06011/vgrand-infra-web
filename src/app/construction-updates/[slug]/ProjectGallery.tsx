'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryPhoto } from '@/lib/constructionGallery';
import { istDate, istDateKey, istDay, istTime } from '@/lib/istTime';

type Props = {
  slug: string;
  name: string;
  initialPhotos: GalleryPhoto[];
  initialHasMore: boolean;
};

const inputStyle: React.CSSProperties = {
  border: '1.5px solid #e0d0d0',
  borderRadius: 6,
  padding: '10px 12px',
  fontSize: 14,
  color: '#1a1a1a',
  background: '#fff',
  outline: 'none',
  fontFamily: 'inherit',
  width: '100%',
  minHeight: 44,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 10,
  letterSpacing: '2px',
  textTransform: 'uppercase',
  color: '#C0392B',
  fontWeight: 700,
  marginBottom: 6,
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

  return (
    <main style={{ background: '#fff5f5', minHeight: '100vh', paddingTop: 100 }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 20px 80px' }}>
        <Link
          href="/construction-updates"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#C0392B', fontSize: 13, fontWeight: 600, textDecoration: 'none', marginBottom: 20 }}
        >
          <ArrowLeft size={16} /> All projects
        </Link>

        <p style={{ color: '#C0392B', fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', fontWeight: 700, marginBottom: 10 }}>Construction Updates</p>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(26px, 5vw, 42px)', color: '#1a1a1a', fontWeight: 700, marginBottom: 24 }}>{name}</h1>

        {/* Date filters */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 12,
            alignItems: 'end',
            background: '#fff',
            border: '1px solid #f0e0e0',
            borderRadius: 10,
            padding: 16,
            marginBottom: 28,
          }}
        >
          <div>
            <label htmlFor="cg-from" style={labelStyle}>From date</label>
            <input id="cg-from" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label htmlFor="cg-to" style={labelStyle}>To date</label>
            <input id="cg-to" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} style={inputStyle} />
          </div>
          <button
            type="button"
            onClick={() => { setFrom(''); setTo(''); }}
            disabled={!filtered}
            style={{
              minHeight: 44, borderRadius: 6, border: '1.5px solid #C0392B', background: 'transparent', color: '#C0392B',
              fontWeight: 600, fontSize: 13, cursor: filtered ? 'pointer' : 'default', opacity: filtered ? 1 : 0.4,
            }}
          >
            Clear dates
          </button>
        </div>

        {error && <p role="alert" style={{ color: '#C0392B', marginBottom: 16 }}>{error}</p>}

        {!photos.length && !loading && !error && (
          <p style={{ color: '#555', textAlign: 'center', padding: '60px 0' }}>
            {filtered ? 'No photos for these dates.' : 'Photos from the site will appear here soon.'}
          </p>
        )}

        {days.map((day) => (
          <section key={day.key} style={{ marginBottom: 36 }} aria-label={day.label}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 16, color: '#1a1a1a', fontWeight: 700, marginBottom: 14, paddingBottom: 8, borderBottom: '2px solid #C0392B', display: 'inline-block' }}>
              {day.label}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 230px), 1fr))', gap: 16 }}>
              {day.items.map(({ photo, index }) => (
                <figure key={photo.id} style={{ margin: 0, background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #f0e0e0', minWidth: 0 }}>
                  <button
                    type="button"
                    onClick={() => setOpen(index)}
                    aria-label={`Open photo taken at ${istTime(photo.taken_at)}`}
                    style={{ display: 'block', width: '100%', padding: 0, border: 0, background: '#eee', cursor: 'zoom-in', position: 'relative', aspectRatio: '4 / 3' }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.thumb_url}
                      alt={photo.caption || `${name} construction update, ${istDate(photo.taken_at)}`}
                      loading="lazy"
                      decoding="async"
                      width={480}
                      height={360}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <span style={{ position: 'absolute', left: 8, bottom: 8, background: 'rgba(26,26,26,0.78)', color: '#fff', fontSize: 12, fontWeight: 600, padding: '3px 8px', borderRadius: 4 }}>
                      {istTime(photo.taken_at)}
                    </span>
                  </button>
                  {(photo.category || photo.caption) && (
                    <figcaption style={{ padding: '10px 12px' }}>
                      {photo.category && <span style={{ display: 'block', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#C0392B', fontWeight: 700 }}>{photo.category}</span>}
                      {photo.caption && (
                        <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: 13, color: '#444', marginTop: 4, lineHeight: 1.45, overflowWrap: 'anywhere' }}>
                          {photo.caption}
                        </span>
                      )}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        ))}

        {hasMore && (
          <div style={{ textAlign: 'center' }}>
            <button
              type="button"
              disabled={loading}
              onClick={() => load(true, from, to, photos.length)}
              style={{ background: '#C0392B', color: '#fff', border: 0, borderRadius: 6, padding: '13px 28px', fontWeight: 600, fontSize: 14, cursor: 'pointer', opacity: loading ? 0.6 : 1, minHeight: 44 }}
            >
              {loading ? 'Loading…' : 'View earlier updates'}
            </button>
          </div>
        )}
      </div>

      {open !== null && photos[open] && (
        <Lightbox
          photos={photos}
          index={open}
          onIndex={setOpen}
          onClose={closeLightbox}
          canLoadMore={hasMore && !loading}
          onNearEnd={() => load(true, from, to, photos.length)}
        />
      )}
    </main>
  );
}

function Lightbox({ photos, index, onIndex, onClose, canLoadMore, onNearEnd }: {
  photos: GalleryPhoto[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  canLoadMore: boolean;
  onNearEnd: () => void;
}) {
  const photo = photos[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const last = index === photos.length - 1;

  const step = useCallback((d: number) => {
    const next = index + d;
    if (next >= 0 && next < photos.length) onIndex(next);
  }, [index, photos.length, onIndex]);

  useEffect(() => {
    if (index >= photos.length - 3 && canLoadMore) onNearEnd();
  }, [index, photos.length, canLoadMore, onNearEnd]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, step]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => { document.body.style.overflow = previous; };
  }, []);

  // Warm the neighbouring photos so swiping feels instant.
  useEffect(() => {
    [photos[index + 1], photos[index - 1]].forEach((p) => { if (p) new Image().src = p.image_url; });
  }, [index, photos]);

  const arrow: React.CSSProperties = {
    position: 'absolute', top: '50%', transform: 'translateY(-50%)', width: 48, height: 48, borderRadius: '50%',
    border: 0, background: 'rgba(255,255,255,0.14)', color: '#fff', display: 'grid', placeItems: 'center', cursor: 'pointer',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Construction photo"
      data-lenis-prevent
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      }}
      style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(10,10,10,0.95)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '56px 12px 12px' }}
    >
      <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" style={{ ...arrow, top: 12, right: 12, transform: 'none' }}>
        <X size={24} />
      </button>
      <span style={{ position: 'absolute', top: 24, left: 16, color: '#ddd', fontSize: 13 }}>{index + 1} / {photos.length}{canLoadMore ? '+' : ''}</span>

      {index > 0 && <button type="button" onClick={() => step(-1)} aria-label="Previous photo" style={{ ...arrow, left: 8 }}><ChevronLeft size={26} /></button>}
      {!last && <button type="button" onClick={() => step(1)} aria-label="Next photo" style={{ ...arrow, right: 8 }}><ChevronRight size={26} /></button>}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={photo.id}
        src={photo.image_url}
        alt={photo.caption || 'Construction update'}
        decoding="async"
        style={{ maxWidth: '100%', maxHeight: 'calc(100vh - 170px)', objectFit: 'contain', borderRadius: 4, background: '#111' }}
      />
      <div style={{ color: '#fff', textAlign: 'center', marginTop: 14, maxWidth: 720, padding: '0 8px' }}>
        <div style={{ fontWeight: 700, fontSize: 15 }}>{istDay(photo.taken_at)}, {istDate(photo.taken_at)} · {istTime(photo.taken_at)}</div>
        {photo.category && <div style={{ color: '#f0a79f', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', marginTop: 4 }}>{photo.category}</div>}
        {photo.caption && <p style={{ color: '#ddd', fontSize: 14, marginTop: 6, lineHeight: 1.5, overflowWrap: 'anywhere' }}>{photo.caption}</p>}
      </div>
    </div>
  );
}
