import type { Metadata } from 'next';
import Link from 'next/link';
import { getGalleryProjects, type GalleryProject } from '@/lib/constructionGallery';
import { istDate, istDay } from '@/lib/istTime';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Construction Updates | V Grand Infra',
  description: 'See daily construction progress photos of V Grand Infra projects in Ongole, project by project, with the date and time of every update.',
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
    <main style={{ background: '#fff5f5', minHeight: '100vh', paddingTop: 100 }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 20px 80px' }}>
        <p style={{ color: '#C0392B', fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', fontWeight: 700, marginBottom: 12 }}>Site Progress</p>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px, 5vw, 44px)', color: '#1a1a1a', fontWeight: 700, marginBottom: 16 }}>Construction Updates</h1>
        <p style={{ color: '#555', fontSize: 15, lineHeight: 1.6, maxWidth: 650, marginBottom: 40 }}>
          Fresh photos from our sites, project by project. Pick a project to see its latest progress and browse earlier days.
        </p>

        {failed && <p role="alert" style={{ color: '#C0392B' }}>Construction updates are unavailable right now. Please try again shortly.</p>}

        {!failed && !projects.length && (
          <p style={{ color: '#555', textAlign: 'center', padding: '60px 0' }}>Construction updates will appear here soon.</p>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 24 }}>
          {projects.map((p) => (
            <Link
              key={p.slug}
              href={`/construction-updates/${p.slug}`}
              style={{ display: 'block', background: '#fff', border: '1px solid #f0e0e0', borderRadius: 12, overflow: 'hidden', textDecoration: 'none', color: 'inherit', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}
            >
              <div style={{ aspectRatio: '4 / 3', background: '#eee' }}>
                {p.cover_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover_url} alt={`Latest ${p.name} construction photo`} loading="lazy" decoding="async" width={480} height={360} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                )}
              </div>
              <div style={{ padding: '16px 18px 20px' }}>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 20, fontWeight: 700, color: '#1a1a1a', marginBottom: 8 }}>{p.name}</h2>
                <p style={{ fontSize: 13, color: '#555', lineHeight: 1.5 }}>
                  {p.latest_taken_at
                    ? `Latest update: ${istDay(p.latest_taken_at)}, ${istDate(p.latest_taken_at)}`
                    : 'First photos coming soon'}
                </p>
                <p style={{ fontSize: 12, color: '#C0392B', fontWeight: 700, marginTop: 10, letterSpacing: 1, textTransform: 'uppercase' }}>
                  {p.count} {p.count === 1 ? 'photo' : 'photos'} · View gallery →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
