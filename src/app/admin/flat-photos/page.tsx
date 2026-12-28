'use client';

import React, { useCallback, useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { FLAT_PROJECTS } from '@/lib/flatPhotoConfig';

type Row = { id: number; project_slug: string; flat_no: string; area: string | null; caption: string | null; image_url: string; hidden: boolean; created_at: string };

const projectName = (slug: string) => FLAT_PROJECTS.find((p) => p.slug === slug)?.name ?? slug;
const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });

export default function FlatPhotosAdmin() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [flat, setFlat] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/flat-photos/manage', { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status === 401 ? 'Please sign in again.' : 'Could not load the photos.');
      setRows((await res.json()).photos);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the photos.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function hide(r: Row) {
    const res = await fetch('/api/flat-photos/manage', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: r.id, hidden: !r.hidden }) });
    if (res.ok) setRows((all) => all?.map((x) => (x.id === r.id ? { ...x, hidden: !r.hidden } : x)) ?? null);
    else setError('Could not update the photo.');
  }

  async function remove(r: Row) {
    if (!window.confirm(`Delete this photo of flat ${r.flat_no} for good? It cannot be undone.`)) return;
    const res = await fetch(`/api/flat-photos/manage?id=${r.id}`, { method: 'DELETE' });
    if (res.ok) setRows((all) => all?.filter((x) => x.id !== r.id) ?? null);
    else setError('Could not delete the photo.');
  }

  const shown = (rows ?? []).filter((r) => !flat.trim() || r.flat_no.includes(flat.trim().toUpperCase()));

  return (
    <AdminLayout title="Flat photos">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">Photos sent from site. Hide one to take it off the website, or delete it for good. Newest first.</p>
        <input
          value={flat}
          onChange={(e) => setFlat(e.target.value)}
          placeholder="Find a flat, e.g. 302"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          aria-label="Find a flat"
        />
      </div>
      {error && <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {rows && shown.length === 0 && <p className="text-sm text-slate-500">No photos {flat ? 'for that flat' : 'yet'}.</p>}

      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {shown.map((r) => (
          <li key={r.id} className={`overflow-hidden rounded-xl border bg-white shadow-sm ${r.hidden ? 'border-amber-300' : 'border-slate-200'}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={r.image_url} alt={`Flat ${r.flat_no}`} loading="lazy" className={`aspect-[4/3] w-full object-cover ${r.hidden ? 'opacity-40' : ''}`} />
            <div className="p-3 text-sm">
              <p className="font-semibold text-slate-800">{projectName(r.project_slug)}, flat {r.flat_no}{r.hidden && <span className="ml-2 text-xs font-bold uppercase text-amber-600">Hidden</span>}</p>
              <p className="text-slate-500">{[r.area, when(r.created_at)].filter(Boolean).join(' · ')}</p>
              {r.caption && <p className="mt-1 text-slate-600">{r.caption}</p>}
              <div className="mt-3 flex gap-2">
                <button onClick={() => hide(r)} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">{r.hidden ? 'Show' : 'Hide'}</button>
                <button onClick={() => remove(r)} className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </AdminLayout>
  );
}
