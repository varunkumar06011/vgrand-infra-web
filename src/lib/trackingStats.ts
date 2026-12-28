/**
 * Turns raw `site_events` rows into the numbers on /admin/tracking.
 * Pure functions, no database or browser, so they can be checked on their own.
 *
 * Events used:
 *   page_view   one per page opened (label = page title)
 *   page_exit   one per page left, label "d=<seconds on screen>;s=<percent scrolled>"
 *   3d_open     the 3D walkthrough was opened
 *   form_submit an enquiry form was sent
 *   everything else (call_click, whatsapp_click, ...) is counted as a click
 */

export type EventRow = {
  event_type: string;
  label: string | null;
  page_path: string | null;
  session_id: string | null;
  device: string | null;
  utm_source: string | null;
  created_at: string;
};

export type Row = { name: string; total: number };
export type PageRow = { path: string; views: number; visitors: number; avgSeconds: number | null; avgScroll: number | null };

export type TrackingSummary = {
  days: number;
  visitors: number;
  pageViews: number;
  avgSeconds: number | null;
  avgScroll: number | null;
  daily: { date: string; visitors: number; pageViews: number }[];
  topPages: PageRow[];
  sources: Row[];
  devices: Row[];
  clicks: Row[];
  funnel: { step: string; visitors: number }[];
};

const NOT_CLICKS = new Set(['page_view', 'page_exit']);
const IST_OFFSET_MS = 330 * 60_000;

/** calendar day in India (the team's day), as YYYY-MM-DD */
const istDay = (iso: string | number) => new Date(new Date(iso).getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);

export function parseExit(label: string | null): { seconds: number; scroll: number } | null {
  const m = label?.match(/^d=(\d{1,5});s=(\d{1,3})$/);
  return m ? { seconds: Number(m[1]), scroll: Math.min(100, Number(m[2])) } : null;
}

const mean = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);

function tally(items: string[]): Row[] {
  const m = new Map<string, number>();
  for (const k of items) m.set(k, (m.get(k) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([name, total]) => ({ name, total }));
}

export function summarize(rows: EventRow[], days: number, now = Date.now()): TrackingSummary {
  const views = rows.filter((r) => r.event_type === 'page_view');
  const sessions = new Set(views.map((r) => r.session_id).filter(Boolean) as string[]);

  // each visitor's source and device come from their first page view
  const first = new Map<string, EventRow>();
  for (const r of [...views].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (r.session_id && !first.has(r.session_id)) first.set(r.session_id, r);
  }

  const exits = rows
    .filter((r) => r.event_type === 'page_exit')
    .map((r) => ({ path: r.page_path || '/', ...parseExit(r.label) }))
    .filter((r): r is { path: string; seconds: number; scroll: number } => r.seconds !== undefined);

  // day by day, including days with no visits
  const dayViews = new Map<string, number>();
  const daySessions = new Map<string, Set<string>>();
  for (const r of views) {
    const d = istDay(r.created_at);
    dayViews.set(d, (dayViews.get(d) ?? 0) + 1);
    if (r.session_id) (daySessions.get(d) ?? daySessions.set(d, new Set()).get(d)!).add(r.session_id);
  }
  const daily: TrackingSummary['daily'] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = istDay(now - i * 86_400_000);
    daily.push({ date: d, visitors: daySessions.get(d)?.size ?? 0, pageViews: dayViews.get(d) ?? 0 });
  }

  const pages = new Map<string, { views: number; sessions: Set<string> }>();
  for (const r of views) {
    const p = r.page_path || '/';
    const e = pages.get(p) ?? { views: 0, sessions: new Set<string>() };
    e.views++;
    if (r.session_id) e.sessions.add(r.session_id);
    pages.set(p, e);
  }
  const topPages: PageRow[] = [...pages.entries()]
    .map(([path, e]) => {
      const ex = exits.filter((x) => x.path === path);
      return { path, views: e.views, visitors: e.sessions.size, avgSeconds: mean(ex.map((x) => x.seconds)), avgScroll: mean(ex.map((x) => x.scroll)) };
    })
    .sort((a, b) => b.views - a.views);

  const by = (type: string) => new Set(rows.filter((r) => r.event_type === type && r.session_id).map((r) => r.session_id as string));
  const visited = (test: (p: string) => boolean) => new Set(views.filter((r) => r.session_id && test(r.page_path || '/')).map((r) => r.session_id as string));
  const inBoth = (a: Set<string>, b: Set<string>) => [...a].filter((x) => b.has(x)).length;
  const project = visited((p) => p.startsWith('/projects/'));
  const tour = by('3d_open');
  const visit = visited((p) => p === '/site-visit');
  const form = by('form_submit');
  const funnel = [
    { step: 'Visited the site', visitors: sessions.size },
    { step: 'Looked at a project', visitors: inBoth(sessions, project) },
    { step: 'Opened the 3D tour', visitors: inBoth(sessions, tour) },
    { step: 'Opened the site visit page', visitors: inBoth(sessions, visit) },
    { step: 'Sent an enquiry', visitors: inBoth(sessions, form) },
  ];

  return {
    days,
    visitors: sessions.size,
    pageViews: views.length,
    avgSeconds: mean(exits.map((x) => x.seconds)),
    avgScroll: mean(exits.map((x) => x.scroll)),
    daily,
    topPages,
    sources: tally([...first.values()].map((r) => r.utm_source || 'direct')),
    devices: tally([...first.values()].map((r) => r.device || 'unknown')),
    clicks: tally(rows.filter((r) => !NOT_CLICKS.has(r.event_type)).map((r) => r.event_type)),
    funnel,
  };
}
