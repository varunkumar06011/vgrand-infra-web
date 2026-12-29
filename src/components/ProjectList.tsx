'use client';

import { useMemo, useState } from 'react';
import ProjectRow from '@/components/ProjectRow';

const statusTabs = ['All', 'Ongoing', 'Upcoming', 'Completed'] as const;
const typeTabs = [
  { label: 'All types', value: 'all' },
  { label: '3 BHK', value: '3 bhk' },
  { label: '2 BHK', value: '2 bhk' },
  { label: 'Gated community', value: 'gated' },
  { label: 'Hospital', value: 'hospital' },
];

export default function ProjectList({ projects }: { projects: any[] }) {
  const [status, setStatus] = useState<(typeof statusTabs)[number]>('All');
  const [type, setType] = useState('all');

  const filtered = useMemo(
    () => projects.filter((p) => {
      const statusMatch = status === 'All' || (p.status || '').toLowerCase() === status.toLowerCase();
      const about = `${p.type || ''} ${p.description || ''}`.toLowerCase();
      const typeMatch = type === 'all' || (type === 'gated' ? about.includes('gated') : (p.type || '').toLowerCase().includes(type));
      return statusMatch && typeMatch;
    }),
    [projects, status, type]
  );

  const tab = (on: boolean) => `min-h-[44px] border-b-2 px-0.5 text-[17px] font-semibold transition-colors ${on ? 'border-rust text-night' : 'border-transparent text-night/75 hover:text-night'}`;

  return (
    <>
      <div className="mb-14 flex flex-wrap gap-x-14 gap-y-1 border-b border-night/25 md:mb-20">
        <div className="flex flex-wrap gap-x-6" role="group" aria-label="Filter by status">
          {statusTabs.map((s) => <button key={s} type="button" onClick={() => setStatus(s)} aria-pressed={status === s} className={tab(status === s)}>{s}</button>)}
        </div>
        <div className="flex flex-wrap gap-x-6" role="group" aria-label="Filter by type">
          {typeTabs.map((t) => <button key={t.value} type="button" onClick={() => setType(t.value)} aria-pressed={type === t.value} className={tab(type === t.value)}>{t.label}</button>)}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16">
          <p className="text-[24px] font-semibold">No projects match those filters.</p>
          <button type="button" onClick={() => { setStatus('All'); setType('all'); }} className="btn btn-dark mt-6">Clear filters</button>
        </div>
      ) : (
        <div className="grid gap-24 md:gap-36">
          {filtered.map((p, i) => <ProjectRow key={p.slug} project={p} index={i} />)}
        </div>
      )}
    </>
  );
}
