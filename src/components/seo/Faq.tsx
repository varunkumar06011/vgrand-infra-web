export interface FaqItem {
  q: string;
  a: string;
}

/** Visible FAQ plus matching FAQPage JSON-LD (the schema must mirror what is on the page). */
export default function Faq({ items, heading = 'Frequently Asked Questions' }: { items: FaqItem[]; heading?: string }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <section style={{ marginTop: 64 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 3.5vw, 36px)', color: '#1a1a1a', fontWeight: 700, marginBottom: 24 }}>{heading}</h2>
      <div style={{ display: 'grid', gap: 12 }}>
        {items.map((f) => (
          <details key={f.q} style={{ background: '#fff', border: '1px solid #e8d5d5', borderRadius: 8, padding: '16px 20px' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#1a1a1a', fontSize: 16 }}>{f.q}</summary>
            <p style={{ color: '#555', fontSize: 15, lineHeight: 1.8, marginTop: 12, marginBottom: 0 }}>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
