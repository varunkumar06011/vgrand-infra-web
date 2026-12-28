'use client';

import { useEffect, useRef, useState } from 'react';
import { AREAS, FLAT_PROJECTS, normalizeFlat } from '@/lib/flatPhotoConfig';

const MAX_SIDE = 1600; // longest edge after shrinking; plenty for a web gallery
const BATCH = 3; // photos per request, so a weak mobile connection still gets through

/** Shrink a phone photo to a JPEG of a few hundred KB (also drops its location data). */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('shrink'))), 'image/jpeg', 0.82));
}

type Status = { kind: 'idle' } | { kind: 'busy'; done: number; total: number } | { kind: 'ok'; saved: number; flat: string } | { kind: 'error'; message: string };

export default function FlatUploadForm({ token }: { token: string }) {
  const [project, setProject] = useState<string>(FLAT_PROJECTS[0].slug);
  const [flat, setFlat] = useState('');
  const [area, setArea] = useState('');
  const [caption, setCaption] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const input = useRef<HTMLInputElement>(null);

  // remember the building between uploads
  useEffect(() => {
    const saved = localStorage.getItem('flat-upload-project');
    if (saved && FLAT_PROJECTS.some((p) => p.slug === saved)) setProject(saved);
  }, []);

  const flatClean = normalizeFlat(flat);
  const busy = status.kind === 'busy';

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!flatClean) return setStatus({ kind: 'error', message: 'Enter the flat number, for example 302.' });
    if (files.length === 0) return setStatus({ kind: 'error', message: 'Choose at least one photo.' });

    localStorage.setItem('flat-upload-project', project);
    setStatus({ kind: 'busy', done: 0, total: files.length });
    try {
      let done = 0;
      for (let i = 0; i < files.length; i += BATCH) {
        const body = new FormData();
        body.set('token', token);
        body.set('project', project);
        body.set('flat', flatClean);
        body.set('area', area);
        body.set('caption', caption);
        for (const f of files.slice(i, i + BATCH)) body.append('photos', await shrink(f), 'photo.jpg');
        const res = await fetch('/api/flat-photos', { method: 'POST', body });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || 'Could not save the photos. Please try again.');
        done += Math.min(BATCH, files.length - i);
        setStatus({ kind: 'busy', done, total: files.length });
      }
      setStatus({ kind: 'ok', saved: files.length, flat: flatClean });
      setFiles([]);
      setCaption('');
      if (input.current) input.current.value = '';
    } catch (err) {
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Something went wrong. Please try again.' });
    }
  }

  const field = 'mt-2 block min-h-[52px] w-full rounded-lg border border-slate-300 bg-white px-4 text-[18px]';

  return (
    <form onSubmit={send} className="mt-10 grid gap-6">
      <label className="block">
        <span className="font-semibold">Building</span>
        <select value={project} onChange={(e) => setProject(e.target.value)} className={field} disabled={busy}>
          {FLAT_PROJECTS.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
        </select>
      </label>

      <label className="block">
        <span className="font-semibold">Flat number</span>
        <input value={flat} onChange={(e) => setFlat(e.target.value)} inputMode="text" autoCapitalize="characters" placeholder="302" maxLength={20} className={field} disabled={busy} />
        {flat && !flatClean && <span className="mt-1 block text-[15px] text-red-600">Use letters, numbers and a dash only, up to 8 characters.</span>}
        {flatClean && flatClean !== flat && <span className="mt-1 block text-[15px]">Will be saved as {flatClean}</span>}
      </label>

      <label className="block">
        <span className="font-semibold">Which part? (optional)</span>
        <select value={area} onChange={(e) => setArea(e.target.value)} className={field} disabled={busy}>
          <option value="">Not specified</option>
          {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </label>

      <label className="block">
        <span className="font-semibold">Note (optional)</span>
        <input value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={300} placeholder="Flooring finished" className={field} disabled={busy} />
      </label>

      <div>
        <span className="font-semibold">Photos</span>
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple
          disabled={busy}
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          className="mt-2 block w-full text-[17px] file:mr-4 file:min-h-[48px] file:rounded-lg file:border-0 file:bg-slate-900 file:px-5 file:font-semibold file:text-white"
        />
        {files.length > 0 && <p className="mt-2 text-[16px]">{files.length} photo{files.length > 1 ? 's' : ''} chosen</p>}
      </div>

      <button type="submit" disabled={busy} className="min-h-[52px] w-full rounded-lg bg-orange-500 text-[18px] font-bold text-white hover:bg-orange-600 disabled:opacity-60">
        {busy ? `Sending ${status.done} of ${status.total}…` : 'Upload photos'}
      </button>

      <div role="status" aria-live="polite">
        {status.kind === 'ok' && <p className="rounded-lg bg-green-50 p-4 font-semibold text-green-700">Done. {status.saved} photo{status.saved > 1 ? 's' : ''} saved for flat {status.flat}. You can send more.</p>}
        {status.kind === 'error' && <p className="rounded-lg bg-red-50 p-4 font-semibold text-red-600">{status.message}</p>}
      </div>
    </form>
  );
}
