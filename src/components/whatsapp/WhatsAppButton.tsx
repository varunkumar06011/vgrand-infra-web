'use client';

import React from 'react';
import { trackFb } from '@/lib/fbq';

interface WhatsAppButtonProps {
  phoneNumber?: string;
  message?: string;
  variant?: 'floating' | 'inline' | 'banner' | 'pill' | 'dock';
  projectName?: string | null;
  title?: string;
  showText?: boolean;
  /** Optional override for the lead `project` field sent to /api/leads */
  leadProject?: string;
  /** Optional override for the lead `message` field sent to /api/leads */
  leadNote?: string;
}

// WhatsApp SVG Component
const WhatsAppIcon = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  phoneNumber = '919010363636', // Default V Grand Number
  message = "hi i want flat in your project can u please call me",
  variant = "floating",
  projectName = null,
  title,
  showText = true,
  leadProject,
  leadNote,
}) => {
  const encodedMsg = encodeURIComponent(
    projectName
      ? `hi i want flat in *${projectName}* project can u please call me`
      : message
  );

  const waUrl = `https://wa.me/${phoneNumber}?text=${encodedMsg}`;

  const handleCapture = (e: React.MouseEvent) => {
    e.preventDefault();
    trackFb('Contact', { content_name: leadProject || projectName || 'General Interest', content_category: 'whatsapp' });

    // Saved in the background. WhatsApp opens straight away: browsers block a new tab that opens
    // after waiting for the network.
    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        name: 'Anonymous (WhatsApp)',
        phone: phoneNumber,
        project: leadProject || projectName || 'General Interest',
        message: leadNote || `Interest initiated from ${variant} button`,
        source: 'WhatsApp Web'
      }),
    }).catch((err) => console.error('Lead capture failed:', err));

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const green = 'bg-[#0f7a3d] text-white hover:bg-[#0b6231]';

  if (variant === 'dock') {
    return (
      <button type="button" onClick={handleCapture} aria-label="Chat on WhatsApp" className={`grid w-[52px] shrink-0 place-items-center ${green}`}>
        <WhatsAppIcon size={24} />
      </button>
    );
  }

  // Wide screens only: on phones the same button is in the dock
  if (variant === 'floating') {
    return (
      <button type="button" onClick={handleCapture} aria-label="Chat on WhatsApp" className={`fixed bottom-6 right-6 z-50 hidden h-14 w-14 place-items-center rounded-full shadow-[0_10px_24px_-8px_rgba(18,20,48,0.55)] transition-colors lg:grid ${green}`}>
        <WhatsAppIcon size={26} />
      </button>
    );
  }

  if (variant === 'inline' || variant === 'pill') {
    return (
      <button type="button" onClick={handleCapture} className={`btn ${green}`}>
        <WhatsAppIcon size={19} />
        {showText && ((variant === 'pill' && title) || 'WhatsApp us')}
      </button>
    );
  }

  // Banner: a full-width row
  return (
    <button type="button" onClick={handleCapture} className={`flex w-full items-center justify-between gap-6 rounded-[3px] px-6 py-6 text-left transition-colors md:px-8 ${green}`}>
      <span>
        <span className="block text-[21px] font-semibold leading-snug md:text-[25px]">{title || 'Enquire on WhatsApp'}</span>
        <span className="mt-1 block text-[16px] text-white/90">Our team responds within 2 hours</span>
      </span>
      <WhatsAppIcon size={34} />
    </button>
  );
};

export default WhatsAppButton;
