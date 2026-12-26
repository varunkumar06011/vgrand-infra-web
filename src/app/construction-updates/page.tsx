import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/ui/PageHero';
import { getGalleryProjects, type GalleryProject } from '@/lib/constructionGallery';
import { istDate, istDay } from '@/lib/istTime';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Construction Updates | V Grand Infra',
  description: 'See daily construction progress photos of V Grand Infra projects in Ongole, project by project, with the date and time of every update.',
  alternates: { canonical: 'https://vgrandgroup.com/construction-updates' },
  openGraph: { title: 'Construction Updates | V Grand Infra', type: 'website' },
};

export default async function ConstructionUpdatesPage() {
  let projects: GalleryProject[] = [];
  let failed = false;
  try {
    projects = await getGalleryProjects();
  } catch {
    failed = true;
  }

  return (
    <>
      <PageHero title="Site updates" intro="Fresh construction photos, project by project. Pick a project to see its latest progress and look back at earlier days." />
      <div className="container-x pb-24 md:pb-36">
        {failed && (
          <p role="alert" className="border-t border-night py-8 text-[20px]">
            Site updates cannot be loaded right now. Try again shortly, or see the <Link href="/gallery" className="link">gallery</Link>.
          </p>
        )}
        {!failed && !projects.length && (
          <p className="border-t border-night py-8 text-[20px]">The first site photos will appear here soon. Until then, see the <Link href="/gallery" className="link">gallery</Link>.</p>
        )}

        <ul className="grid gap-x-5 gap-y-14 md:grid-cols-2">
          {projects.map((p) => (
            <li key={p.slug}>
              <Link href={`/construction-updates/${p.slug}`} className="group block">
                <span className="block aspect-[4/3] overflow-hidden bg-haze-200">
                  {p.cover_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.cover_url} alt={`Latest ${p.name} construction photo`} loading="lazy" decoding="async" width={480} height={360} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  )}
                </span>
                <h2 className="mt-5 !text-[clamp(26px,2.6vw,38px)] transition-colors group-hover:text-rust">{p.name}</h2>
                <p className="mt-2 text-[18px]">
                  {p.latest_taken_at ? `Latest: ${istDay(p.latest_taken_at)}, ${istDate(p.latest_taken_at)}` : 'First photos coming soon'}
                  <span className="block">{p.count} {p.count === 1 ? 'photo' : 'photos'}</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
