'use client';

import { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { Check, Download, Loader2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { trackFb } from '@/lib/fbq';

interface BrochureDownloadProps {
  brochureUrl: string;
  projectName: string;
}

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

/** Only mounted when Google sign-in is configured: the hook needs its provider around it. */
function GoogleSignIn({ onProfile, onError, busy, setBusy }: {
  onProfile: (p: { name: string; email: string }) => void;
  onError: (message: string) => void;
  busy: boolean;
  setBusy: (b: boolean) => void;
}) {
  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        const profile = await res.json();
        onProfile({ name: profile.name, email: profile.email });
      } catch {
        onError('Google did not share your details. Fill the form in instead.');
      } finally {
        setBusy(false);
      }
    },
    onError: () => {
      onError('Google sign-in did not finish. Fill the form in instead.');
      setBusy(false);
    },
    onNonOAuthError: () => setBusy(false),
  });
  return (
    <>
      <button type="button" onClick={() => { setBusy(true); login(); }} disabled={busy} className="btn btn-ghost w-full bg-white">
        {busy ? <Loader2 className="animate-spin" size={18} /> : <><GoogleIcon /> Continue with Google</>}
      </button>
      <p className="my-5 text-center text-[16px]">or fill in your details</p>
    </>
  );
}

export default function BrochureDownload({ brochureUrl, projectName }: BrochureDownloadProps) {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [googleUser, setGoogleUser] = useState<{ name: string; email: string } | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const googleEnabled = !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const close = () => {
    setShowModal(false);
    setError(null);
    if (success) {
      setSuccess(false);
      setFormData({ name: '', phone: '', email: '' });
      setGoogleUser(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      setError('Enter a 10-digit mobile number.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/brochure-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          project: projectName,
        }),
      });

      const result = await response.json();

      if (result.success) {
        trackFb('Lead', { content_name: projectName, content_category: 'brochure_download' });
        setSuccess(true);
        const link = document.createElement('a');
        link.href = brochureUrl;
        link.download = '';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        setError(result.error || 'Your details were not sent. Try again, or call us.');
      }
    } catch {
      setError('Your details were not sent. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setShowModal(true)} className="btn btn-ghost"><Download size={18} /> Download brochure</button>

      <Modal open={showModal} onClose={close} title="Download brochure" locked={loading || googleLoading}>
        {success ? (
          <div role="status" className="py-6">
            <span className="floor h-14 w-14 border-leaf bg-leaf text-white"><Check size={26} /></span>
            <h2 className="mt-6 !text-[32px]">Your brochure is downloading</h2>
            <p className="mt-3">If it did not start, <a href={brochureUrl} target="_blank" rel="noopener noreferrer" className="link">open the brochure</a>. We have saved your details and will be in touch soon.</p>
            <button type="button" onClick={close} className="btn btn-dark mt-7">Close</button>
          </div>
        ) : (
          <>
            <h2 className="!text-[32px]">Download brochure</h2>
            <p className="mb-6 mt-2">Share your details to get the {projectName} brochure.</p>

            {!googleUser && googleEnabled && (
              <GoogleSignIn
                busy={googleLoading}
                setBusy={setGoogleLoading}
                onError={setError}
                onProfile={(p) => { setError(null); setGoogleUser(p); setFormData((prev) => ({ ...prev, name: p.name, email: p.email })); }}
              />
            )}

            {googleUser && (
              <div className="mb-5 flex items-center gap-4 border-y border-night/25 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{googleUser.name}</span>
                  <span className="block truncate text-[15px]">{googleUser.email}</span>
                </span>
                <button type="button" disabled={loading} onClick={() => { setGoogleUser(null); setFormData((prev) => ({ ...prev, name: '', email: '' })); }} className="link">Change</button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid gap-5" aria-label="Download brochure">
              {!googleUser && (
                <div>
                  <label htmlFor="bd-name" className="field-label">Full name</label>
                  <input type="text" id="bd-name" required autoComplete="name" className="field" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                </div>
              )}
              <div>
                <label htmlFor="bd-phone" className="field-label">Mobile number</label>
                <input type="tel" id="bd-phone" required maxLength={10} inputMode="numeric" autoComplete="tel-national" placeholder="10 digits" className="field" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })} />
              </div>
              {!googleUser && (
                <div>
                  <label htmlFor="bd-email" className="field-label">Email <span className="font-normal">(optional)</span></label>
                  <input type="email" id="bd-email" autoComplete="email" className="field" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                </div>
              )}
              {error && <p role="alert" key={error} className="anim-nudge rounded-[3px] bg-rust-100 px-4 py-3 text-[15px] text-rust-600">{error}</p>}
              <button type="submit" disabled={loading} className="btn btn-primary">
                {loading ? <><Loader2 className="animate-spin" size={18} /> Sending</> : <><Download size={18} /> Download brochure</>}
              </button>
              <p className="text-[15px]">Your details are safe with us. We will only contact you about this project.</p>
            </form>
          </>
        )}
      </Modal>
    </>
  );
}
