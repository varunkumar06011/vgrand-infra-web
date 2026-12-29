import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';
import EstateHero, { type EstateProject } from '@/components/estate/EstateHero';
import FlatWalkthrough from '@/components/walkthrough/FlatWalkthrough';
import WhatsAppButton from '@/components/whatsapp/WhatsAppButton';
import LouvreImage from '@/components/ui/LouvreImage';
import HomeProjects, { type HomeProject } from '@/components/HomeProjects';
import HomeSiteStrip from '@/components/HomeSiteStrip';
import { HOSPITAL } from '@/data/hospital';
import { testimonials } from '@/data/testimonials';
import { hasWalkthrough } from '@/data/tours';
import { getAdminClient } from '@/lib/supabaseAdmin';
import { mergeProjects } from '@/lib/mergeProjects';
import { renderSafeHtml } from '@/lib/safeHtml';
import { splitPrice } from '@/lib/price';
import { SITE_WHATSAPP_NUMBER } from '@/lib/site';

// Served ready-made and refreshed in the background at most once a minute.
export const revalidate = 60;

export const metadata = { alternates: { canonical: 'https://vgrandgroup.com' } };

const faqs = [
  {
    q: 'Is it safe to invest in Ongole real estate in 2026?',
    a: 'Absolutely. With <strong>Ongole property price trends 2026</strong> showing steady growth, especially near the NH-16 highway, investing in <strong>RERA approved projects in Ongole</strong> is a high-yield opportunity. The development of industrial corridors makes the <strong>Prakasam district</strong> a prime location for long-term real estate investment.',
  },
  {
    q: 'How to choose a builder in Ongole for premium flats?',
    a: "Look for <strong>trusted builders in Ongole</strong> with a track record of <strong>high quality construction</strong> and transparent documentation. V Grand Infra stands out among <strong>real estate developers in Andhra Pradesh</strong> for our commitment to 'Zero Compromise' quality and on-time delivery of <strong>ready to move apartments in Ongole</strong>.",
  },
  {
    q: 'What are the best areas to buy flats in Ongole?',
    a: 'Koppolu and areas adjacent to the NH-16 highway are currently the <strong>best areas to buy flats in Ongole</strong> due to their connectivity and infrastructure growth. Our projects offer <strong>premium lifestyle apartments</strong> and <strong>gated community flats under 30 lakhs</strong> in these high-appreciation zones.',
  },
  {
    q: 'Are there affordable apartments in Ongole for middle class families?',
    a: 'Yes, we specialize in <strong>affordable housing in Ongole</strong>. From <strong>2BHK flats near highway</strong> to <strong>budget housing projects</strong>, we offer <strong>ready to move flats in Ongole with amenities</strong> like security, parks, and 24/7 water supply, making luxury living accessible to everyone.',
  },
];

const values = [
  { title: 'Eco-friendly housing', body: 'We focus on building <strong>eco-friendly housing projects in Ongole</strong> with sustainable practices and green spaces.' },
  { title: 'Trusted infrastructure', body: 'As a premier <strong>infrastructure company in Ongole</strong>, we make sure our buildings exceed standard engineering norms.' },
  { title: 'Modern gated community', body: 'Each project is a <strong>modern gated community with security in Ongole</strong>, offering peace of mind for families.' },
  { title: 'EMI and finance', body: 'We provide <strong>low cost flats in Ongole with EMI options</strong>, so your dream home can fit your budget.' },
];

const numbers = [
  { value: '25+', label: 'years of experience' },
  { value: '60+', label: 'apartments built' },
  { value: '3', label: 'projects, all RERA registered' },
  { value: '2025', label: 'V Grand Infra established' },
];

const nextFloors = [
  { floor: '6', title: 'EMI calculator', body: 'Work out the monthly instalment.', href: '/emi-calculator' },
  { floor: '5', title: 'Approvals and RERA', body: 'Registration details for every project.', href: '/approvals' },
  { floor: '7', title: 'Book a site visit', body: 'Walk the site with our team.', href: '/site-visit' },
];

const STILL: Record<string, string> = {
  'elite-homes': '/images/model/elite-homes.webp',
  'v-grand-tripura': '/images/model/tripura.webp',
  'v-grand-healthcare': '/images/model/healthcare.webp',
};

export default async function Home() {
  // Fall back to the built-in project data if the database is unreachable or not configured.
  let dbProjects: any[] | null = null;
  try {
    const { data } = await getAdminClient().from('projects').select('*').order('created_at', { ascending: false });
    dbProjects = data;
  } catch (err) {
    console.error('Home: could not load projects from Supabase, using static data', err);
  }

  // The model has exactly these three buildings; anything else added later is on /projects.
  const inModel: EstateProject[] = mergeProjects(dbProjects)
    .filter((p: any) => STILL[p.slug])
    .map((p: any) => p.slug === 'v-grand-healthcare'
      ? {
          slug: p.slug, name: p.name, still: STILL[p.slug],
          line: `A 150-bed hospital coming up in ${p.location?.includes('Bhagyanagar') ? p.location : 'Bhagyanagar, Ongole'}`,
          facts: HOSPITAL.facts.filter((f) => f.label !== 'Location' && f.label !== 'Status').concat({ label: 'Emergency care', value: '24×7' }, { label: 'Specialities planned', value: String(HOSPITAL.specialities.length) }),
          note: "Artist's impression. The final design may differ.",
        }
      : {
          slug: p.slug, name: p.name, still: STILL[p.slug],
          line: `${p.type} in ${p.location}`,
          facts: [
            { label: 'Price', value: splitPrice(p.startingPrice).main },
            { label: 'Area', value: p.area },
            { label: 'Handover', value: p.handover },
            { label: 'Status', value: p.status },
          ].filter((f) => f.value),
          note: splitPrice(p.startingPrice).note,
          walk: hasWalkthrough(p.slug),
        });

  const listed: HomeProject[] = mergeProjects(dbProjects)
    .filter((p: any) => STILL[p.slug])
    .map((p: any) => {
      const hospital = p.slug === 'v-grand-healthcare';
      const price = splitPrice(p.startingPrice).main;
      const real = (v?: string) => (v && !/coming soon|to be announced|contact for/i.test(v) ? v : '');
      return {
        slug: p.slug,
        name: p.name,
        line: `${p.type}, ${p.location}`,
        facts: hospital ? [real(p.status)].filter(Boolean) : [real(price), real(p.status), real(p.handover) ? `Handover ${p.handover}` : ''].filter(Boolean),
        image: p.image,
        alt: hospital ? `Artist's impression of ${p.name}` : `${p.name}, ${p.location}`,
      };
    });

  const siteUrl = 'https://vgrandgroup.com';
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'V Grand Infra',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/projects?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }} />

      <EstateHero projects={inModel} />

      {/* Walk inside: carries on from the night at the end of the model */}
      <FlatWalkthrough />

      <HomeProjects projects={listed} />

      <HomeSiteStrip />

      {/* Who is building */}
      <section className="section">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
            <div>
              <h2>The infrastructure company Prakasam district trusts</h2>
              <p className="lede mt-8 max-w-[60ch]">
                V Grand Infra, led by T. Vinod Kumar, has grown into one of the <strong>top real estate developers in Ongole</strong>. Built on 25+ years of cross-industry expertise, we are the preferred choice for families who want <strong>high quality construction in Ongole</strong>.
              </p>
              <p className="mt-5 max-w-[60ch] text-[18px]">
                Our mission is to deliver premium <strong>residential projects in Ongole</strong> at honest prices, starting with <strong>Elite Homes</strong>, the first gated community in Koppolu near the NH-16 highway. As <strong>trusted builders in Ongole</strong>, we put structural integrity and long-term value first in every home.
              </p>
              <Link href="/about" className="btn btn-dark mt-9">Read our story</Link>
            </div>
            <figure className="w-full max-w-[420px] lg:justify-self-end">
              <LouvreImage src="/images/founder.webp" alt="Vinod Kumar Talasila, founder of V Grand Infra" sizes="(max-width: 1024px) 90vw, 420px" slats={9} className="aspect-[4/5]" />
              <figcaption className="mt-3 text-[16px]">Vinod Kumar Talasila, founder</figcaption>
            </figure>
          </div>
          <dl className="mt-16 border-t border-night md:mt-24">
            {numbers.map((n) => (
              <div key={n.label} className="grid grid-cols-[minmax(130px,0.42fr)_1fr] items-baseline gap-6 border-b border-night/25 py-4 md:py-5">
                <dd className="order-first text-[clamp(34px,4.4vw,64px)] font-semibold leading-none tabular-nums tracking-tight [font-stretch:116%]">{n.value}</dd>
                <dt className="text-[18px] md:text-[22px]">{n.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* What you get */}
      <section className="section bg-haze">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <h2 className="lg:sticky lg:top-16 lg:self-start">What you get when you buy from V Grand Infra</h2>
          <div>
            {values.map((v) => (
              <div key={v.title} className="border-t border-night/40 py-8 first:pt-6 md:py-10">
                <h3>{v.title}</h3>
                <p className="mt-3 max-w-[56ch] text-[18px]">{renderSafeHtml(v.body)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Appears automatically once real testimonials are added to src/data/testimonials.ts */}
      {testimonials.length > 0 && (
        <section className="section">
          <div className="container-x">
            <h2>In their own words</h2>
            <div className="mt-12 grid gap-x-14 gap-y-12 md:grid-cols-2">
              {testimonials.map((t) => (
                <figure key={t.name}>
                  <blockquote className="text-[24px] font-medium leading-snug">“{t.quote}”</blockquote>
                  <figcaption className="mt-4 text-[16px]"><strong>{t.name}</strong>, {t.role ?? t.project}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* The other floors people usually want next */}
      <section className="section">
        <div className="container-x">
          <h2 className="max-w-[18ch]">Take the lift to</h2>
          <ul className="mt-10 border-t border-night">
            {nextFloors.map((t) => (
              <li key={t.href} className="border-b border-night/25">
                <Link href={t.href} className="group flex items-center gap-5 py-6 md:gap-8 md:py-8">
                  <span aria-hidden className="floor h-14 w-14 text-[24px] transition-colors group-hover:border-rust group-hover:bg-rust group-hover:text-white md:h-[72px] md:w-[72px] md:text-[32px]">{t.floor}</span>
                  <span className="grid flex-1 gap-1 md:grid-cols-[1fr_1fr] md:items-baseline md:gap-8">
                    <span className="text-[22px] font-semibold leading-tight [font-stretch:112%] md:text-[34px]">{t.title}</span>
                    <span className="text-[17px] md:text-[18px]">{t.body}</span>
                  </span>
                  <ArrowRight aria-hidden size={26} className="shrink-0 transition-transform duration-300 group-hover:translate-x-1.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-haze">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <h2 className="lg:sticky lg:top-16 lg:self-start">Ongole real estate, your questions answered</h2>
          <div className="border-t border-night/40">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-night/25">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-[20px] font-semibold leading-snug transition-colors hover:text-rust md:text-[22px] [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus aria-hidden size={24} className="mt-0.5 shrink-0 transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <p className="max-w-[62ch] pb-7 text-[18px]">{renderSafeHtml(f.a)}</p>
              </details>
            ))}
            <div className="mt-10">
              <WhatsAppButton variant="banner" phoneNumber={SITE_WHATSAPP_NUMBER} title="Ask us anything about buying in Ongole" />
            </div>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="on-night relative isolate overflow-hidden bg-night text-white">
        <Image src="/images/elite-homes.webp" alt="Elite Homes, Koppolu, at dusk" fill sizes="100vw" className="-z-10 object-cover object-[50%_35%]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(18,20,48,0.94)_0%,rgba(18,20,48,0.72)_38%,rgba(18,20,48,0)_78%)]" />
        <div className="container-x flex min-h-[min(860px,92svh)] flex-col justify-end pb-16 pt-[46vh] md:pb-20">
          <h2 className="max-w-[14ch] !text-[clamp(36px,5.4vw,80px)]">Visit Elite Homes in Koppolu</h2>
          <p className="lede mt-5 max-w-[58ch]">
            Looking for <strong>flats in Ongole for sale</strong>? See our <strong>new housing projects in Ongole 2026</strong> and secure your investment in the <strong>best infrastructure projects in Ongole</strong>.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/site-visit" className="btn btn-primary">Book a site visit</Link>
            <WhatsAppButton variant="pill" phoneNumber={SITE_WHATSAPP_NUMBER} />
          </div>
        </div>
      </section>
    </>
  );
}
