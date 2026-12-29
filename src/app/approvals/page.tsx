import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/ui/PageHero';
import { approvals, buyerChecklist } from '@/data/approvals';
import { SITE_PHONE_TEL, SITE_PHONE_DISPLAY } from '@/lib/site';

export const metadata: Metadata = {
  title: 'RERA Registration & Approvals | V Grand Infra',
  description:
    'V Grand Infra and its projects, Elite Homes, Tripura and V Grand Healthcare, are RERA registered. View registration details and what to check before you buy.',
  alternates: { canonical: 'https://vgrandgroup.com/approvals' },
};

export default function ApprovalsPage() {
  return (
    <>
      <PageHero
        title="Every V Grand project is RERA registered"
        intro="V Grand Infra is the registered developer, and Elite Homes, Tripura and V Grand Healthcare are registered under it. Check the details yourself."
      />

      <section className="pb-24 pt-2 md:pb-32">
        <div className="container-x">
          <h2 className="sr-only">Registrations</h2>
          <ul className="border-t border-night">
            {approvals.map((a) => (
              <li key={a.entity} className="grid gap-x-10 gap-y-3 border-b border-night/30 py-7 md:grid-cols-[1.1fr_1fr_auto] md:items-center md:py-9">
                <div>
                  <h3 className="!text-[clamp(25px,2.8vw,40px)]">{a.entity}</h3>
                  {a.note && <p className="mt-1.5 text-[17px]">{a.note}</p>}
                </div>
                <div>
                  <span className="block text-[16px]">Registration number</span>
                  {a.reraNo
                    ? <span className="block text-[clamp(22px,2.1vw,30px)] font-semibold tabular-nums leading-tight">{a.reraNo}</span>
                    : <span className="block text-[18px]">Being added. <a href={`tel:${SITE_PHONE_TEL}`} className="link">Call us</a> for a copy.</span>}
                </div>
                {a.slug ? <Link href={`/projects/${a.slug}`} aria-label={`See ${a.entity}`} className="btn btn-ghost w-fit">See project</Link> : <span />}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section on-night bg-night text-white">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-12 lg:self-start">
            <h2>Four things to check on any property</h2>
            <p className="lede mt-6 max-w-[38ch]">Whoever you buy from, verify these. We are happy for you to check ours.</p>
          </div>
          <div>
            <ul className="border-t border-white/50">
              {buyerChecklist.map((c) => (
                <li key={c.title} className="border-b border-white/25 py-6">
                  <h3>{c.title}</h3>
                  <p className="mt-2 max-w-[58ch] text-[18px]">{c.body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[18px]">
              You can also look up any project on the <a href="https://rera.ap.gov.in" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4 hover:text-timber-300">Andhra Pradesh RERA website</a>.
            </p>
            <p className="mt-4 text-[18px]">
              Want a copy of any document? Call <a href={`tel:${SITE_PHONE_TEL}`} className="font-semibold underline underline-offset-4 hover:text-timber-300">{SITE_PHONE_DISPLAY}</a> or <Link href="/contact" className="font-semibold underline underline-offset-4 hover:text-timber-300">send us a message</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
