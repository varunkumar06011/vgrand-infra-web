'use client';

import { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { navProjects } from '@/data/nav';
import { trackFb } from '@/lib/fbq';
import WhatsAppButton from '@/components/whatsapp/WhatsAppButton';
import { SITE_PHONE_DISPLAY, SITE_PHONE_TEL, SITE_WHATSAPP_NUMBER } from '@/lib/site';

interface LeadFormProps {
  /** Stored in leads.source so you can tell where a lead came from. */
  source: string;
  /** Show preferred date + time-slot fields (site-visit booking). */
  withVisitSlot?: boolean;
  submitLabel?: string;
  defaultProject?: string;
}

const slots = ['Morning (9:30 – 12:30)', 'Afternoon (12:30 – 3:30)', 'Evening (3:30 – 6:30)'];

const optional = <span className="font-normal text-night/75">(optional)</span>;

export default function LeadForm({ source, withVisitSlot, submitLabel = 'Send enquiry', defaultProject }: LeadFormProps) {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name') || '').trim();
    const phone = String(f.get('phone') || '').replace(/\D/g, '').slice(-10);
    const email = String(f.get('email') || '').trim();
    const project = String(f.get('project') || '');
    let message = String(f.get('message') || '').trim();

    if (!name) return setError('Enter your name.');
    if (!/^\d{10}$/.test(phone)) return setError('Enter a 10-digit mobile number so we can call you back.');

    if (withVisitSlot) {
      const date = String(f.get('date') || '');
      const slot = String(f.get('slot') || '');
      message = `Site visit request: ${date || 'date flexible'}, ${slot}.${message ? ' ' + message : ''}`;
    }

    setState('loading');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email: email || undefined, project, message, source }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Something went wrong.');
      trackFb('Lead', { content_name: project || undefined, content_category: source });
      setState('done');
    } catch (err: any) {
      setError(err.message || 'Your request was not sent. Try again, or call us.');
      setState('idle');
    }
  }

  if (state === 'done') {
    return (
      <div role="status" className="border-t border-night py-10">
        <span className="floor h-14 w-14 border-leaf bg-leaf text-white"><Check size={26} /></span>
        <h3 className="mt-6 !text-[30px]">Thank you, we have it</h3>
        <p className="mt-3 max-w-[46ch] text-[18px]">Our team will call you shortly to confirm. For anything urgent, call or WhatsApp us directly.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`tel:${SITE_PHONE_TEL}`} className="btn btn-dark">Call {SITE_PHONE_DISPLAY}</a>
          <WhatsAppButton variant="pill" phoneNumber={SITE_WHATSAPP_NUMBER} />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" aria-label={submitLabel} noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${source}-name`} className="field-label">Full name</label>
          <input id={`${source}-name`} name="name" required maxLength={200} autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor={`${source}-phone`} className="field-label">Mobile number</label>
          <input id={`${source}-phone`} name="phone" required inputMode="tel" autoComplete="tel" placeholder="10 digits" className="field" />
        </div>
      </div>
      <div>
        <label htmlFor={`${source}-email`} className="field-label">Email {optional}</label>
        <input id={`${source}-email`} name="email" type="email" maxLength={200} autoComplete="email" placeholder="you@example.com" className="field" />
      </div>
      <div>
        <label htmlFor={`${source}-project`} className="field-label">Project of interest</label>
        <select id={`${source}-project`} name="project" defaultValue={defaultProject ?? ''} className="field">
          <option value="">General enquiry</option>
          {navProjects.map((p) => (
            <option key={p.slug} value={p.name}>{p.name} ({p.note})</option>
          ))}
        </select>
      </div>

      {withVisitSlot && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={`${source}-date`} className="field-label">Preferred date</label>
            <input id={`${source}-date`} name="date" type="date" min={today} className="field" />
          </div>
          <div>
            <label htmlFor={`${source}-slot`} className="field-label">Time slot</label>
            <select id={`${source}-slot`} name="slot" className="field">
              {slots.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      )}

      <div>
        <label htmlFor={`${source}-message`} className="field-label">Message {optional}</label>
        <textarea id={`${source}-message`} name="message" rows={4} maxLength={2000} className="field" />
      </div>

      {error && <p key={error} role="alert" className="anim-nudge rounded-[3px] bg-rust-100 px-4 py-3 text-[16px] text-rust-600">{error}</p>}

      <button type="submit" disabled={state === 'loading'} className="btn btn-primary w-full sm:w-fit">
        {state === 'loading' ? <><Loader2 size={16} className="animate-spin" /> Sending</> : submitLabel}
      </button>
    </form>
  );
}
