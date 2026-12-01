import Link from 'next/link';
import { projects } from '@/data/projects';
import WhatsAppButton from '@/components/whatsapp/WhatsAppButton';
import Faq from '@/components/seo/Faq';

const elite = projects.find((p) => p.slug === 'elite-homes')!;

export const metadata = {
  title: '3BHK Flats in Ongole | Gated Community | Elite Homes',
  description: `${elite.area} 3BHK flats in a gated community in Koppolu, Ongole, next to NH-16. Pool, gym, clubhouse. RERA ${elite.rera}. Book a site visit.`,
  alternates: { canonical: '/3bhk-flats-in-ongole' },
  openGraph: {
    title: '3BHK Flats in Ongole | Elite Homes, Koppolu',
    description: `Gated community 3BHK apartments in Koppolu, Ongole, next to NH-16. RERA ${elite.rera}.`,
    url: '/3bhk-flats-in-ongole',
    type: 'website',
    images: [{ url: '/images/ban a.png', alt: 'Elite Homes, 3BHK flats in Koppolu, Ongole' }],
  },
};

const red = '#C0392B';
const eyebrow = { color: red, fontSize: 11, letterSpacing: 3, textTransform: 'uppercase' as const, fontWeight: 700, marginBottom: 12 };
const h2 = { fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 3.5vw, 36px)', color: '#1a1a1a', fontWeight: 700, marginBottom: 20, lineHeight: 1.3 };
const p = { color: '#555', fontSize: 16, lineHeight: 1.85, marginBottom: 16 };

const faqs = [
  { q: 'Where are these 3BHK flats in Ongole?', a: 'Elite Homes is on Koppolu Road near Dreams School in Koppolu, Ongole, Andhra Pradesh, adjacent to the NH-16 Chennai to Vijayawada highway.' },
  { q: 'What is the size of each 3BHK flat?', a: `Each apartment is a ${elite.area} 3BHK. Both East and West facing flats are available.` },
  { q: 'Is Elite Homes RERA registered?', a: `Yes. Elite Homes is registered with Andhra Pradesh RERA under number ${elite.rera}.` },
  { q: 'When is handover?', a: `Handover is planned for ${elite.handover}. You can see the latest construction photos on the project page and in our gallery.` },
  { q: 'What amenities does the gated community have?', a: `${elite.amenities.join(', ')}.` },
  { q: 'Can I get a home loan?', a: 'Yes. We work with State Bank of India (SBI) and our team helps you with eligibility and paperwork. The bank makes the final loan decision.' },
  { q: 'Can NRIs buy a flat here?', a: 'Yes. NRIs can book a live video walkthrough on WhatsApp, and our team guides them through documents, home loans and registration. See our page for NRI home buyers.' },
  { q: 'How do I book a site visit?', a: 'Message us on WhatsApp or call +91 90301 43333. Weekend visits are the most popular, so booking a day ahead helps.' },
];

export default function ThreeBhkOngolePage() {
  return (
    <main style={{ background: '#fff5f5', minHeight: '100vh', paddingTop: 80 }}>
      <div style={{ background: '#1a1a1a', padding: '72px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <p style={eyebrow}>Elite Homes by V Grand Infra · Koppolu, Ongole</p>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(32px, 5vw, 56px)', color: '#fff', fontWeight: 700, lineHeight: 1.2, marginBottom: 20, maxWidth: 820 }}>
            3BHK Flats in Ongole in a Gated Community
          </h1>
          <p style={{ color: '#ccc', fontSize: 17, lineHeight: 1.85, maxWidth: 700, marginBottom: 28 }}>
            {elite.description} Every home is a {elite.area} 3BHK, East or West facing, next to the NH-16 highway. RERA {elite.rera}. Handover {elite.handover}.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <WhatsAppButton variant="pill" phoneNumber="919030143333" projectName="Elite Homes" title="Book a site visit on WhatsApp" leadProject="Elite Homes" leadNote="From the 3BHK flats in Ongole page" />
            <Link href="/projects/elite-homes" style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.4)', borderRadius: 999, padding: '12px 22px', fontWeight: 600, textDecoration: 'none' }}>
              See Elite Homes →
            </Link>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '64px 24px' }}>
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 48 }}>
          <div>
            <p style={eyebrow}>Location</p>
            <h2 style={h2}>Koppolu, next to NH-16</h2>
            <p style={p}>
              Elite Homes is on Koppolu Road near Dreams School, right next to the NH-16 Chennai to Vijayawada highway, so Ongole town, the highway and schools are close by. It is the first gated community in Koppolu.
            </p>
          </div>
          <div>
            <p style={eyebrow}>The homes</p>
            <h2 style={h2}>60 apartments, 5 floors</h2>
            <ul style={{ ...p, paddingLeft: 20 }}>
              <li>{elite.area} 3BHK, East and West facing</li>
              <li>RCC framed structure, UPVC windows, vitrified tile flooring</li>
              <li>6-passenger lift with generator backup</li>
              <li>AP RERA registered: {elite.rera}</li>
              <li>Handover: {elite.handover}</li>
            </ul>
          </div>
        </section>

        <section style={{ marginTop: 56 }}>
          <p style={eyebrow}>Gated community living</p>
          <h2 style={h2}>Amenities</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
            {elite.amenities.map((a) => (
              <div key={a} style={{ background: '#fff', border: '1px solid #e8d5d5', borderRadius: 8, padding: '16px 18px', fontWeight: 600, color: '#1a1a1a' }}>{a}</div>
            ))}
          </div>
        </section>

        <section style={{ marginTop: 56 }}>
          <p style={eyebrow}>Built to last</p>
          <h2 style={h2}>Specifications</h2>
          <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            {Object.entries(elite.specs).map(([k, v]) => (
              <div key={k} style={{ background: '#fff', border: '1px solid #e8d5d5', borderRadius: 8, padding: '14px 18px' }}>
                <dt style={{ color: red, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{k}</dt>
                <dd style={{ color: '#333', margin: '6px 0 0', lineHeight: 1.6 }}>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section style={{ marginTop: 56, background: '#1a1a1a', borderRadius: 12, padding: '36px 28px', color: '#fff' }}>
          <h2 style={{ ...h2, color: '#fff' }}>Home loan help with SBI</h2>
          <p style={{ ...p, color: '#ccc' }}>
            We work with State Bank of India. Our team checks your eligibility and handles the paperwork with you; the bank makes the final decision. NRIs can do everything over WhatsApp, including a live video walkthrough. <Link href="/nri-home-buyers" style={{ color: '#fff', textDecoration: 'underline' }}>Read how NRI buying works</Link>.
          </p>
        </section>

        <Faq items={faqs} heading="3BHK flats in Ongole: questions buyers ask" />

        <p style={{ ...p, marginTop: 48 }}>
          Also see our other <Link href="/projects" style={{ color: red }}>projects in Ongole</Link>, the latest <Link href="/gallery" style={{ color: red }}>construction updates</Link>, or <Link href="/contact" style={{ color: red }}>contact us</Link> to book a site visit.
        </p>
      </div>
    </main>
  );
}
