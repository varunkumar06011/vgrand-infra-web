import type { NextRequest } from 'next/server';

/*
 * Sends the website's leads and taps to the CatGPT CRM (POST {CATGPT_API_URL}/webhooks/website/lead|event).
 *
 * Needs two server settings; without them nothing here does anything and the routes keep saving to
 * Supabase exactly as before:
 *   CATGPT_API_URL        e.g. https://your-catgpt-api.up.railway.app
 *   CATGPT_WEBSITE_TOKEN  the same secret as WEBSITE_LEAD_TOKEN on the CatGPT API
 *
 * Every function answers true only when CatGPT accepted the data. The routes send to CatGPT AND save to
 * Supabase (so the admin Leads page keeps working); a lead only fails if both fail.
 */

const TIMEOUT_MS = 4000;

const base = () => process.env.CATGPT_API_URL?.trim().replace(/\/+$/, '');
const token = () => process.env.CATGPT_WEBSITE_TOKEN?.trim();

export const catgptConfigured = () => Boolean(base() && token());

async function post(path: 'lead', body: Record<string, unknown>): Promise<boolean> {
  if (!catgptConfigured()) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${base()}/webhooks/website/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-website-token': token()! },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) console.error(`[catgpt] ${path} answered ${res.status}`);
    return res.ok;
  } catch (error) {
    console.error(`[catgpt] ${path} failed:`, error instanceof Error ? error.message : error);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

const drop = <T extends Record<string, unknown>>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined && v !== ''));

export type CatgptLead = {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  message?: string | null;
  project?: string | null;
  /** which form: 'Web Form', 'enquire_now', 'brochure_download', 'consent_popup' ... */
  form?: string | null;
  consent?: boolean;
  consentText?: string | null;
};

/** A form lead, sent to the CRM. */
export function sendLeadToCatgpt(request: NextRequest, lead: CatgptLead): Promise<boolean> {
  return post('lead', drop({ ...lead, page: request.headers.get('referer') }));
}
