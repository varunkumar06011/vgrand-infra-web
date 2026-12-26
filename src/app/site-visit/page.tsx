import type { Metadata } from 'next';
import PageHero from '@/components/ui/PageHero';
import LeadForm from '@/components/ui/LeadForm';
import { SITE_PHONE_DISPLAY, SITE_PHONE_TEL, SITE_ADDRESS_LINES, SITE_MAPS_URL, SITE_HOURS } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Book a Site Visit | V Grand Infra Ongole',
  description:
    'Book a free site visit to see V Grand Infra projects in Ongole and Koppolu. Pick a date and time that suits you and our team will take you around.',
  alternates: { canonical: 'https://vgrandgroup.com/site-visit' },
};

const steps = [
  { title: 'Pick a date', body: 'Choose the project, a day and a time slot that works for you.' },
  { title: 'We confirm', body: 'Our team calls to confirm and shares the exact location.' },
  { title: 'Walk the ground', body: 'See the construction quality yourself and ask us anything. No pressure.' },
];

export default function SiteVisitPage() {
  return (
    <>
      <PageHero title="Book a free site visit" intro="Walk any of our projects in Ongole, look at the construction quality and talk to our team. No obligation." />

      <section className="pb-24 pt-10 md:pb-36">
        <div className="container-x grid gap-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <div>
            <h2 className="mb-6 !text-[clamp(28px,2.9vw,42px)]">Request your visit</h2>
            <LeadForm source="site_visit" withVisitSlot submitLabel="Book my visit" />
          </div>

          <div>
            <h2 className="mb-6 !text-[clamp(28px,2.9vw,42px)]">What happens next</h2>
            <ol className="border-t border-night">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-5 border-b border-night/25 py-5">
                  <span aria-hidden className="floor h-12 w-12 text-[20px]">{i + 1}</span>
                  <span>
                    <span className="block text-[21px] font-semibold leading-tight">{s.title}</span>
                    <span className="mt-1 block">{s.body}</span>
                  </span>
                </li>
              ))}
            </ol>
            <h3 className="mt-12">Prefer to talk first?</h3>
            <p className="mt-3 text-[clamp(26px,2.6vw,38px)] font-semibold leading-none tracking-tight tabular-nums [font-stretch:112%]"><a href={`tel:${SITE_PHONE_TEL}`} className="transition-colors hover:text-rust">{SITE_PHONE_DISPLAY}</a></p>
            <p className="mt-3">{SITE_HOURS}</p>
            <p className="mt-1"><a href={SITE_MAPS_URL} target="_blank" rel="noopener noreferrer" className="link">{SITE_ADDRESS_LINES.join(', ')}</a></p>
          </div>
        </div>
      </section>
    </>
  );
}
