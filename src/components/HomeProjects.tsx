import Link from 'next/link';
import LouvreImage from '@/components/ui/LouvreImage';

export interface HomeProject {
  slug: string;
  name: string;
  line: string;
  facts: string[];
  image: string;
  alt: string;
}

/** The three projects as a ruled list with a photo each, straight under the opening. */
export default function HomeProjects({ projects }: { projects: HomeProject[] }) {
  if (!projects.length) return null;
  return (
    <section className="section pb-10 md:pb-16">
      <div className="container-x">
        <h2 className="max-w-[18ch]">Our projects</h2>
        <ul className="mt-10 border-t border-night md:mt-14">
          {projects.map((p) => (
            <li key={p.slug} className="grid items-center gap-x-12 gap-y-6 border-b border-night/25 py-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-10">
              <Link href={`/projects/${p.slug}`} aria-label={`See ${p.name}`} className="block">
                <LouvreImage src={p.image} alt={p.alt} sizes="(max-width: 768px) 100vw, 40vw" className="aspect-[16/10]" />
              </Link>
              <div>
                <h3 className="!text-[clamp(28px,3vw,42px)]"><Link href={`/projects/${p.slug}`} className="transition-colors hover:text-rust">{p.name}</Link></h3>
                <p className="mt-2 text-[18px] font-medium">{p.line}</p>
                {p.facts.length > 0 && <p className="mt-3 text-[18px] tabular-nums">{p.facts.join('  ·  ')}</p>}
                <Link href={`/projects/${p.slug}`} className="btn btn-primary mt-6">See {p.name}</Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
