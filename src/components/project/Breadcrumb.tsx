import Link from 'next/link';

/** Home › Projects › This project, with the matching Google breadcrumb data. */
export default function Breadcrumb({ name, slug }: { name: string; slug: string }) {
  const site = 'https://vgrandgroup.com';
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site },
      { '@type': 'ListItem', position: 2, name: 'Projects', item: `${site}/projects` },
      { '@type': 'ListItem', position: 3, name, item: `${site}/projects/${slug}` },
    ],
  };
  const link = 'inline-flex min-h-[44px] items-center underline underline-offset-4 transition-colors hover:text-rust';
  return (
    <nav aria-label="Breadcrumb" className="text-[16px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <ol className="flex flex-wrap items-center gap-x-2">
        <li><Link href="/" className={link}>Home</Link></li>
        <li aria-hidden>›</li>
        <li><Link href="/projects" className={link}>Projects</Link></li>
        <li aria-hidden>›</li>
        <li aria-current="page" className="font-semibold">{name}</li>
      </ol>
    </nav>
  );
}
