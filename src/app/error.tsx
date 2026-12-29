'use client';

import PageHero from '@/components/ui/PageHero';
import { SITE_PHONE_DISPLAY, SITE_PHONE_TEL } from '@/lib/site';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <PageHero title="Something went wrong" intro="The page did not load properly. Please try again. If it keeps happening, call us and we will help.">
      <div className="mb-[24vh] mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">Try again</button>
        <a href={`tel:${SITE_PHONE_TEL}`} className="btn btn-ghost">Call {SITE_PHONE_DISPLAY}</a>
      </div>
    </PageHero>
  );
}
