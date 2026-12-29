import { projects as staticProjects } from '@/data/projects';

/** Display order on the site. Anything not listed sorts after, in its original order. */
const PRIORITY = ['elite-homes', 'v-grand-tripura', 'v-grand-healthcare'];

/**
 * Not shown in lists or menus: the site presents three projects. Their pages still open by address,
 * so old links and ads keep working. Remove a slug here to list that project again.
 */
const UNLISTED = ['v-grand-gateway', 'green-valley'];

const IMAGE: Record<string, string> = {
  'elite-homes': '/images/elite-homes.webp',
  'v-grand-tripura': '/images/tripura-dusk.webp',
  'v-grand-healthcare': '/images/group/hospital/concept-front.webp',
};
/** Our own photo of a project without lettering baked in, else what the database has. */
export const projectImage = (slug: string, fallback: string) => IMAGE[slug] ?? fallback;

/**
 * Normalises Supabase rows to the card shape and appends any project that exists in
 * src/data/projects.ts but has not been inserted into the DB yet (e.g. a newly added project).
 */
export function mergeProjects(dbProjects: any[] | null | undefined) {
  const fromDb = (dbProjects ?? []).filter((p: any) => !UNLISTED.includes(p.slug)).map((p: any) => ({
    ...p,
    image: projectImage(p.slug, p.images?.[0] || p.image || '/images/ban-a.webp'),
    startingPrice: p.starting_price || p.startingPrice || 'Contact for details',
    description: p.description || 'Premium residential project by V Grand Infra.',
  }));

  const have = new Set(fromDb.map((p: any) => p.slug));
  const missing = staticProjects
    .filter((p) => !have.has(p.slug) && !UNLISTED.includes(p.slug))
    .map((p) => ({ ...p, image: projectImage(p.slug, p.image) }));

  const rank = (slug: string) => {
    const i = PRIORITY.indexOf(slug);
    return i === -1 ? 99 : i;
  };

  return [...fromDb, ...missing].sort((a: any, b: any) => rank(a.slug) - rank(b.slug));
}
