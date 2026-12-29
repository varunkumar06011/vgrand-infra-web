import Link from 'next/link';
import LouvreImage from '@/components/ui/LouvreImage';
import { hasWalkthrough } from '@/data/tours';
import { splitPrice } from '@/lib/price';

interface Project {
  slug: string;
  name: string;
  location: string;
  type: string;
  status: string;
  area?: string;
  handover?: string;
  startingPrice: string;
  description: string;
  image: string;
}

const EMPTY = /coming soon|to be announced|contact for/i;

/** One project on the projects page: a wide picture and its facts, sides swapping row by row. */
export default function ProjectRow({ project, index }: { project: Project; index: number }) {
  const price = splitPrice(project.startingPrice);
  const facts = [
    ['Price', price.main], ['Area', project.area], ['Handover', project.handover], ['Status', project.status],
  ].filter(([, v]) => v && !EMPTY.test(v)) as [string, string][];
  const hospital = project.slug === 'v-grand-healthcare';

  return (
    <article className="grid items-end gap-x-14 gap-y-8 lg:grid-cols-12">
      <Link href={`/projects/${project.slug}`} aria-label={`See ${project.name}`} className={`group lg:col-span-8 ${index % 2 ? 'lg:order-2' : ''}`}>
        <LouvreImage src={project.image} alt={hospital ? `Artist's impression of ${project.name}` : `${project.name}, ${project.location}`} sizes="(max-width: 1024px) 100vw, 60vw" className="aspect-[4/3] md:aspect-[16/10]" />
      </Link>
      <div className="lg:col-span-4">
        <h2 className="!text-[clamp(32px,3.4vw,50px)]"><Link href={`/projects/${project.slug}`} className="transition-colors hover:text-rust">{project.name}</Link></h2>
        <p className="mt-2 text-[18px] font-medium">{project.type}, {project.location}</p>
        <p className="mt-4 line-clamp-4">{project.description}</p>
        <dl className="mt-5 border-t border-night">
          {facts.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-b border-night/25 py-2.5">
              <dt>{k}</dt>
              <dd className="text-right font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/projects/${project.slug}`} className="btn btn-primary">See {project.name}</Link>
          {hasWalkthrough(project.slug) && <Link href={`/projects/${project.slug}?tour=open`} className="btn btn-ghost">Walk through the flat</Link>}
          {!hospital && <Link href="/site-visit" className="btn btn-ghost">Book a site visit</Link>}
        </div>
      </div>
    </article>
  );
}
