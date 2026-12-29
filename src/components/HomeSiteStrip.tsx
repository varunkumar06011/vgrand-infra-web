import Image from 'next/image';
import Link from 'next/link';

const SHOTS = [
  { src: '/images/site-1.webp', alt: 'Site overview: our ongoing project in Koppolu, Ongole', caption: 'Site overview' },
  { src: '/images/site-2.webp', alt: 'Construction progress: structural work advancing', caption: 'Construction progress' },
  { src: '/images/site-3.webp', alt: 'Quality materials sourced for lasting strength', caption: 'Quality materials' },
  { src: '/images/site-4.webp', alt: 'The site team at work', caption: 'On-site activity' },
];

/** Four pictures from the site, straight to the full site updates. */
export default function HomeSiteStrip() {
  return (
    <section className="pb-4 pt-6 md:pb-10">
      <div className="container-x">
        <h2 className="max-w-[18ch]">From the site</h2>
        <ul className="mt-8 grid grid-cols-2 gap-3 md:mt-10 md:grid-cols-4">
          {SHOTS.map((s) => (
            <li key={s.src}>
              <span className="relative block aspect-[4/3] overflow-hidden bg-haze-200">
                <Image src={s.src} alt={s.alt} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
              </span>
              <span className="mt-2 block text-[16px]">{s.caption}</span>
            </li>
          ))}
        </ul>
        <Link href="/construction-updates" className="btn btn-ghost mt-8">See all site updates</Link>
      </div>
    </section>
  );
}
