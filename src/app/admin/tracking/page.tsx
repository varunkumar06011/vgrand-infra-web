'use client';

import React, { useCallback, useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import MetricCard from '@/components/admin/MetricCard';
import { Users, Eye, Clock, ArrowDownToLine, MessageSquare, Contact } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { PageRow, Row, TrackingSummary } from '@/lib/trackingStats';

type Summary = TrackingSummary & { leads: { total: number; bySource: Row[] }; truncated: boolean; events: number };

const RANGES = [
  { days: 1, label: 'Today' },
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
];

const CLICK_NAMES: Record<string, string> = {
  call_click: 'Call button',
  whatsapp_click: 'WhatsApp',
  directions_click: 'Directions / Maps',
  form_submit: 'Form submitted',
  '3d_open': '3D walkthrough opened',
  brochure_click: 'Brochure',
  email_click: 'Email',
  outbound_click: 'Link to another site',
  link_click: 'Page link',
  button_click: 'Other button',
};

const time = (s: number | null) => (s === null ? '–' : s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`);

function Bars({ rows, label = (n: string) => n, limit = 8 }: { rows: Row[]; label?: (n: string) => string; limit?: number }) {
  const max = Math.max(1, ...rows.map((r) => r.total));
  if (rows.length === 0) return <p className="text-sm text-slate-500">Nothing yet.</p>;
  return (
    <ul className="space-y-2">
      {rows.slice(0, limit).map((r) => (
        <li key={r.name} className="text-sm">
          <div className="flex justify-between text-slate-700">
            <span className="truncate pr-3">{label(r.name)}</span>
            <span className="font-semibold tabular-nums">{r.total.toLocaleString()}</span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-slate-100">
            <div className="h-1.5 rounded-full bg-emerald-600" style={{ width: `${(r.total / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

const Card = ({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) => (
  <div className={`rounded-xl border border-slate-200 bg-white p-6 shadow-sm ${className}`}>
    <h3 className="mb-4 font-bold text-slate-800">{title}</h3>
    {children}
  </div>
);

export default function TrackingPage() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (d: number) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/track/summary?days=${d}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status === 401 ? 'Please sign in again.' : 'Could not load the numbers.');
      setData(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the numbers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(days);
  }, [days, load]);

  const forms = data?.clicks.find((c) => c.name === 'form_submit')?.total ?? 0;
  const top = data?.funnel[0]?.visitors || 0;

  return (
    <AdminLayout title="Website tracking">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">Who visits the website, what they look at, and where they leave. Times are India time.</p>
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1" role="group" aria-label="Date range">
          {RANGES.map((r) => (
            <button
              key={r.days}
              onClick={() => setDays(r.days)}
              aria-pressed={days === r.days}
              className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${days === r.days ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {data && data.events === 0 && !loading && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          No visits recorded for this period yet. If the site has been live for a while, run <code className="rounded bg-white px-1">supabase_lead_tracking.sql</code> in Supabase once; numbers appear from then on.
        </div>
      )}
      {data?.truncated && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          This period has a very large number of events, so only the first part is counted. Pick a shorter range for exact numbers.
        </div>
      )}

      <div className={`transition-opacity ${loading ? 'opacity-50' : ''}`}>
        <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <MetricCard title="Visitors" value={data ? data.visitors.toLocaleString() : '...'} icon={Users} color="blue" />
          <MetricCard title="Pages viewed" value={data ? data.pageViews.toLocaleString() : '...'} icon={Eye} color="purple" />
          <MetricCard title="Time on a page" value={data ? time(data.avgSeconds) : '...'} icon={Clock} color="green" />
          <MetricCard title="How far people scroll" value={data && data.avgScroll !== null ? `${data.avgScroll}%` : '–'} icon={ArrowDownToLine} color="orange" />
          <MetricCard title="Enquiries sent" value={data ? forms.toLocaleString() : '...'} icon={MessageSquare} color="green" />
          <MetricCard title="Leads saved" value={data ? data.leads.total.toLocaleString() : '...'} icon={Contact} color="blue" />
        </div>

        <Card title="Visitors each day" className="mb-8">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.daily ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} fontSize={12} tick={{ fill: '#64748b' }} tickFormatter={(d: string) => d.slice(5)} minTickGap={16} />
                <YAxis axisLine={false} tickLine={false} fontSize={12} tick={{ fill: '#64748b' }} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }} />
                <Bar dataKey="visitors" name="Visitors" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pageViews" name="Pages viewed" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="mb-8 grid gap-8 lg:grid-cols-2">
          <Card title="Where visitors drop off">
            <ol className="space-y-3">
              {(data?.funnel ?? []).map((f, i, all) => {
                const pct = top ? Math.round((f.visitors / top) * 100) : 0;
                const prev = i > 0 ? all[i - 1].visitors : 0;
                return (
                  <li key={f.step} className="text-sm">
                    <div className="flex justify-between text-slate-700">
                      <span>{f.step}</span>
                      <span className="font-semibold tabular-nums">
                        {f.visitors.toLocaleString()} <span className="font-normal text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
                    </div>
                    {i > 0 && prev > 0 && f.visitors <= prev && (
                      <p className="mt-0.5 text-xs text-slate-400">{Math.round((f.visitors / prev) * 100)}% of the step above</p>
                    )}
                  </li>
                );
              })}
            </ol>
          </Card>

          <Card title="What visitors tapped">
            <Bars rows={data?.clicks ?? []} label={(n) => CLICK_NAMES[n] ?? n} />
          </Card>
        </div>

        <Card title="Pages people open" className="mb-8">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="pb-3">Page</th>
                  <th className="pb-3 text-right">Views</th>
                  <th className="pb-3 text-right">Visitors</th>
                  <th className="pb-3 text-right">Time</th>
                  <th className="pb-3 text-right">Scrolled</th>
                </tr>
              </thead>
              <tbody>
                {(data?.topPages ?? []).slice(0, 15).map((p: PageRow) => (
                  <tr key={p.path} className="border-t border-slate-100 text-slate-700">
                    <td className="py-2.5 pr-4 font-medium">{p.path}</td>
                    <td className="py-2.5 text-right tabular-nums">{p.views.toLocaleString()}</td>
                    <td className="py-2.5 text-right tabular-nums">{p.visitors.toLocaleString()}</td>
                    <td className="py-2.5 text-right tabular-nums">{time(p.avgSeconds)}</td>
                    <td className="py-2.5 text-right tabular-nums">{p.avgScroll === null ? '–' : `${p.avgScroll}%`}</td>
                  </tr>
                ))}
                {data && data.topPages.length === 0 && (
                  <tr><td colSpan={5} className="py-3 text-slate-500">Nothing yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid gap-8 md:grid-cols-3">
          <Card title="Where visitors came from">
            <Bars rows={data?.sources ?? []} />
          </Card>
          <Card title="Phone or computer">
            <Bars rows={data?.devices ?? []} label={(n) => (n === 'mobile' ? 'Phone' : n === 'desktop' ? 'Computer' : n)} />
          </Card>
          <Card title="Leads by source">
            <Bars rows={data?.leads.bySource ?? []} />
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
