'use client';

import React, { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { trackFb } from '@/lib/fbq';

interface EnquireModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EMPTY = { name: '', phone: '', interested_flat: '' };

export default function EnquireModal({ isOpen, onClose }: EnquireModalProps) {
  const [formData, setFormData] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const close = () => {
    onClose();
    setError(null);
    if (success) { setSuccess(false); setFormData(EMPTY); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{10}$/.test(formData.phone)) {
      setError('Enter a 10-digit mobile number so we can call you back.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/save-enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, source: 'enquire_now' }),
      });
      const result = await response.json();
      if (result.success) {
        trackFb('Lead', { content_name: formData.interested_flat || undefined, content_category: 'enquire_now' });
        setSuccess(true);
      } else {
        setError(result.error || 'Your enquiry was not sent. Try again, or call us.');
      }
    } catch {
      setError('Your enquiry was not sent. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={isOpen} onClose={close} title="Enquire now" locked={loading}>
      {success ? (
        <div role="status" className="py-8">
          <span className="floor h-14 w-14 text-leaf"><Check size={26} /></span>
          <h2 className="mt-6 !text-[32px]">Enquiry sent</h2>
          <p className="mt-3">Thank you. Our team will call you back soon.</p>
          <button type="button" onClick={close} className="btn btn-dark mt-7">Close</button>
        </div>
      ) : (
        <>
          <h2 className="!text-[32px]">Enquire now</h2>
          <p className="mt-2 text-night/80">Leave your details and the project you are interested in.</p>
          <form onSubmit={handleSubmit} className="mt-7 grid gap-5" aria-label="Enquire now">
            <div>
              <label htmlFor="name" className="field-label">Full name</label>
              <input type="text" id="name" required autoComplete="name" className="field" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </div>
            <div>
              <label htmlFor="phone" className="field-label">Mobile number</label>
              <input type="tel" id="phone" required maxLength={10} inputMode="numeric" autoComplete="tel-national" className="field" placeholder="10 digits" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })} />
            </div>
            <div>
              <label htmlFor="property" className="field-label">Project</label>
              <select id="property" required className="field" value={formData.interested_flat} onChange={(e) => setFormData({ ...formData, interested_flat: e.target.value })}>
                <option value="" disabled>Choose a project</option>
                <option value="Elite">Elite Homes (3 BHK)</option>
                <option value="Tripura">Tripura (2 BHK)</option>
                <option value="V Grand Healthcare">V Grand Healthcare (hospital)</option>
              </select>
            </div>
            {error && <p role="alert" key={error} className="anim-nudge rounded-[3px] bg-rust-100 px-4 py-3 text-[15px] text-rust-600">{error}</p>}
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? <><Loader2 className="animate-spin" size={18} /> Sending</> : 'Send enquiry'}
            </button>
          </form>
        </>
      )}
    </Modal>
  );
}
