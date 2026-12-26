import PageHero from '@/components/ui/PageHero';
import LeadForm from '@/components/ui/LeadForm';
import WhatsAppButton from '@/components/whatsapp/WhatsAppButton';
import {
  SITE_PHONE_DISPLAY, SITE_PHONE_TEL, SITE_EMAIL, SITE_ADDRESS_LINES, SITE_MAPS_URL,
  SITE_HOURS, SITE_WHATSAPP_NUMBER,
} from '@/lib/site';

export const metadata = {
  title: 'Contact V Grand Infra | Book Site Visit | Ongole',
  description: 'Contact V Grand Infra to book a free site visit for Elite Homes, Tripura or V Grand Healthcare in Ongole. Call +91 90301 43333 or WhatsApp us.',
  keywords: 'contact v grand infra, book site visit ongole, flat enquiry ongole, apartment booking ongole, v grand infra phone number',
  alternates: { canonical: 'https://vgrandgroup.com/contact' },
};

export default function ContactPage() {
  const rows = [
    { label: 'Call', node: <a href={`tel:${SITE_PHONE_TEL}`} className="link">{SITE_PHONE_DISPLAY}</a> },
    { label: 'Email', node: <a href={`mailto:${SITE_EMAIL}`} className="link break-all">{SITE_EMAIL}</a> },
    { label: 'Visit', node: <a href={SITE_MAPS_URL} target="_blank" rel="noopener noreferrer" className="link">{SITE_ADDRESS_LINES.join(', ')}</a> },
    { label: 'Hours', node: <span className="font-semibold">{SITE_HOURS}</span> },
  ];

  return (
    <>
      <PageHero title="Talk to our team in Ongole" intro="Whether your question is about our projects, pricing or locations, our team is ready to help." />

      <section className="pb-24 pt-10 md:pb-36">
        <div className="container-x grid gap-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <div>
            <h2 className="mb-6 !text-[clamp(28px,2.9vw,42px)]">Send us a message</h2>
            <LeadForm source="contact_page" submitLabel="Send message" />
          </div>
          <div>
            <h2 className="mb-6 !text-[clamp(28px,2.9vw,42px)]">Our office</h2>
            <dl className="border-t border-night">
              {rows.map((r) => (
                <div key={r.label} className="grid grid-cols-[72px_1fr] gap-4 border-b border-night/25 py-4 text-[18px]">
                  <dt>{r.label}</dt>
                  <dd>{r.node}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7"><WhatsAppButton variant="pill" phoneNumber={SITE_WHATSAPP_NUMBER} /></div>
            <iframe
              title="V Grand Infra office location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3841.5!2d80.0476!3d15.5057!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4b6a6b6a6b6a6b%3A0x0!2zT25nb2xl!5e0!3m2!1sen!2sin!4v1"
              className="mt-10 block h-[300px] w-full border-0 bg-haze-200"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </>
  );
}
