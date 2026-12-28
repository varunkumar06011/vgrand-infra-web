import { Plus } from 'lucide-react';
import type { Faq } from '@/data/projectFaqs';

export default function ProjectFaq({ faqs, name }: { faqs: Faq[]; name: string }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <div className="-mt-2 border-t border-night/40" aria-label={`Questions about ${name}`}>
        {faqs.map((f) => (
          <details key={f.q} className="group border-b border-night/25">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-[19px] font-semibold leading-snug transition-colors hover:text-rust md:text-[21px] [&::-webkit-details-marker]:hidden">
              {f.q}
              <Plus aria-hidden size={22} className="mt-0.5 shrink-0 transition-transform duration-300 group-open:rotate-45" />
            </summary>
            <p className="max-w-[62ch] pb-6 text-[18px]">{f.a}</p>
          </details>
        ))}
      </div>
    </>
  );
}
