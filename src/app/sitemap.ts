import type { MetadataRoute } from 'next';
import { getAdminClient } from '@/lib/supabaseAdmin';
import { projects as staticProjects } from '@/data/projects';

const SITE = 'https://vgrandgroup.com';

// Rebuilt at most once an hour, so new projects appear without a deploy.
export const revalidate = 3600;

/** Every public page, with project pages read from the same table the site renders. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let slugs: { slug: string; updated?: string | null }[] = [];
  try {
    const { data } = await getAdminClient().from('projects').select('*');
    slugs = (data ?? []).map((p: { slug: string; updated_at?: string | null; created_at?: string | null }) => ({ slug: p.slug, updated: p.updated_at ?? p.created_at }));
  } catch {
    // Database unreachable at build time: fall back to the projects bundled with the site.
  }
  if (!slugs.length) slugs = staticProjects.map((p) => ({ slug: p.slug }));

  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly' | 'yearly' = 'monthly') => ({ url: `${SITE}${path}`, lastModified: now, changeFrequency, priority });

  return [
    page('', 1, 'weekly'),
    page('/projects', 0.9, 'weekly'),
    ...slugs.map((p) => ({
      url: `${SITE}/projects/${p.slug}`,
      lastModified: p.updated ? new Date(p.updated) : now,
      changeFrequency: 'weekly' as const,
      priority: p.slug === 'elite-homes' ? 0.95 : 0.8,
    })),
    page('/3bhk-flats-in-ongole', 0.9, 'monthly'),
    page('/nri-home-buyers', 0.7, 'monthly'),
    page('/gallery', 0.6, 'weekly'),
    page('/about', 0.6),
    page('/contact', 0.7),
    page('/privacy-policy', 0.2, 'yearly'),
    page('/terms-and-conditions', 0.2, 'yearly'),
  ];
}
