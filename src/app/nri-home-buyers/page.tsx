import Link from 'next/link';
import { projects } from '@/data/projects';
import WhatsAppButton from '@/components/whatsapp/WhatsAppButton';
import Faq from '@/components/seo/Faq';

const elite = projects.find((p) => p.slug === 'elite-homes')!;

export const metadata = {
  title: 'NRI Home Buyers | Buy a Flat in Ongole from Abroad',
  description: 'Buy a flat in Ongole from the USA, UK or the Gulf: live video walkthroughs on WhatsApp, SBI home loan help and step-by-step guidance from V Grand Infra.',
  alternates: { canonical: '/nri-home-buyers' },
  openGraph: {
    title: 'Buy a Flat in Ongole from Abroad | V Grand Infra',
    description: 'Video walkthroughs on WhatsApp, SBI home loan help and guidance for NRI buyers.',
    url: '/nri-home-buyers',
    type: 'website',
    images: [{ url: '/images/ban a.png', alt: 'Elite Homes, Koppolu, Ongole' }],
  },
};

const red = '#C0392B';
const h2 = { fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 3.5vw, 36px)', color: '#1a1a1a', fontWeight: 700, marginBottom: 20, lineHeight: 1.3 };
const p = { color: '#555', fontSize: 16, lineHeight: 1.85, marginBottom: 16 };

const steps = [
  ['Message us on WhatsApp', 'From any country, at any time. Tell us what you are looking for and when you plan to buy.'],
  ['Live video walkthrough', 'Our team walks you through the flat, the amenities and the site on a WhatsApp video call, at a time that suits your time zone.'],
  ['Loan and documents', 'We work with State Bank of India and guide you through the home loan and the documents you need. The bank makes the final loan decision.'],
  ['Registration', 'Our team explains your options for registration, whether you travel to India or authorise a family member, so nothing is missed.'],
];

const faqs = [
  { q: 'Can NRIs buy a flat in India?', a: 'Yes. Non-Resident Indians and Overseas Citizens of India can buy residential property in India. Our team explains the process for your situation.' },
  { q: 'Do I have to travel to Ongole to see the flat?', a: 'No. We do live video walkthroughs on WhatsApp so you can see the flat, the amenities and the construction progress from abroad.' },
  { q: 'Can I get a home loan as an NRI?', a: 'We work with State Bank of India and help with the eligibility check and paperwork. The bank makes the final decision.' },
  { q: 'Which project suits NRI buyers?', a: `Most NRI families choose Elite Homes, a gated community of ${elite.area} 3BHK apartments in Koppolu, Ongole, next to NH-16, RERA ${elite.rera}, with handover in ${elite.handover}.` },
  { q: 'How do I get updates on construction?', a: 'We share construction photos and videos on WhatsApp, and the latest updates are on our gallery page.' },
];

export default function NriPage() {
  return (
    <main style={{ background: '#fff5f5', minHeight: '100vh', paddingTop: 80 }}>
      <div style={{ background: '#1a1a1a', padding: '72px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <p style={{ color: red, fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', fontWeight: 700, marginBottom: 12 }}>For NRI families</p>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(32px, 5vw, 56px)', color: '#fff', fontWeight: 700, lineHeight: 1.2, marginBottom: 20, maxWidth: 820 }}>
            Buy a Flat in Ongole from Abroad
          </h1>
          <p style={{ color: '#ccc', fontSize: 17, lineHeight: 1.85, maxWidth: 700, marginBottom: 28 }}>
            Living in the USA, UK, the Gulf or anywhere else? See your future home in Ongole on a live video call, get help with your SBI home loan, and let our team guide every step.
          </p>
          <WhatsAppButton variant="pill" phoneNumber="919030143333" title="Book a video walkthrough" leadProject="Elite Homes" leadNote="NRI page: video walkthrough request" />
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '64px 24px' }}>
        <h2 style={h2}>How it works</h2>
        <ol style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16, padding: 0, listStyle: 'none' }}>
          {steps.map(([t, d], i) => (
            <li key={t} style={{ background: '#fff', border: '1px solid #e8d5d5', borderRadius: 8, padding: 20 }}>
              <div style={{ color: red, fontWeight: 800, fontSize: 28 }}>{i + 1}</div>
              <div style={{ fontWeight: 700, color: '#1a1a1a', margin: '6px 0' }}>{t}</div>
              <p style={{ ...p, marginBottom: 0, fontSize: 15 }}>{d}</p>
            </li>
          ))}
        </ol>

        <Faq items={faqs} heading="NRI buyers: common questions" />

        <p style={{ ...p, marginTop: 48 }}>
          See <Link href="/3bhk-flats-in-ongole" style={{ color: red }}>3BHK flats in Ongole</Link>, <Link href="/projects/elite-homes" style={{ color: red }}>Elite Homes</Link>, or <Link href="/contact" style={{ color: red }}>contact us</Link>.
        </p>
      </div>
    </main>
  );
}
