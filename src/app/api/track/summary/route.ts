import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabaseAdmin';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/auth';
import { summarize, type EventRow } from '@/lib/trackingStats';

export const dynamic = 'force-dynamic';

const PAGE = 1000; // the most rows the database returns in one request
const MAX_ROWS = 100_000; // stop here so one page load cannot run for minutes

/**
 * Admin only: everything the /admin/tracking dashboard shows, for the last N days (1 to 365).
 * Sign-in is checked here on the server, not only in the page.
 */
export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user) return unauthorizedResponse();

  const days = Math.min(Math.max(Number(request.nextUrl.searchParams.get('days')) || 7, 1), 365);
  // start of the Indian day `days - 1` days ago, so "7 days" means today plus the 6 before it
  const since = new Date(Date.now() + 330 * 60_000);
  since.setUTCHours(0, 0, 0, 0);
  const sinceIso = new Date(since.getTime() - 330 * 60_000 - (days - 1) * 86_400_000).toISOString();

  const db = getAdminClient();
  const rows: EventRow[] = [];
  let truncated = false;
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db
      .from('site_events')
      .select('event_type, label, page_path, session_id, device, utm_source, created_at')
      .gte('created_at', sinceIso)
      .order('created_at', { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) {
      console.error('Tracking summary error:', error.message);
      return NextResponse.json({ error: 'Could not read tracking data.' }, { status: 500 });
    }
    rows.push(...((data ?? []) as EventRow[]));
    if (!data || data.length < PAGE) break;
    if (rows.length >= MAX_ROWS) {
      truncated = true;
      break;
    }
  }

  // leads by where the visitor came from; older databases may not have the source column yet
  let leads: { total: number; bySource: { name: string; total: number }[] } = { total: 0, bySource: [] };
  const withSource = await db.from('leads').select('utm_source').gte('created_at', sinceIso).limit(5000);
  const plain = withSource.error ? await db.from('leads').select('id').gte('created_at', sinceIso).limit(5000) : null;
  const leadRows = ((withSource.error ? plain?.data : withSource.data) ?? []) as { utm_source?: string | null }[];
  const counts = new Map<string, number>();
  for (const l of leadRows) {
    const k = withSource.error ? 'not recorded' : l.utm_source || 'direct';
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  leads = { total: leadRows.length, bySource: [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, total]) => ({ name, total })) };

  return NextResponse.json({ ...summarize(rows, days), leads, truncated, events: rows.length });
}
