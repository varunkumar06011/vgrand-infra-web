// Shared by the server and the browser: no secrets or server-only imports in this file.

/** Projects with flats that supervisors can upload photos for. */
export const FLAT_PROJECTS = [
  { slug: 'elite-homes', name: 'Elite Homes' },
  { slug: 'v-grand-tripura', name: 'Tripura' },
] as const;

export const AREAS = ['Living room', 'Dining', 'Kitchen', 'Bedroom', 'Master bedroom', 'Bathroom', 'Balcony', 'Outside / corridor'] as const;

export type FlatPhoto = { id: number; flat: string; area: string | null; caption: string | null; url: string; createdAt: string };

/** "3 02", "a-101 " -> "302", "A-101"; null if it is not a plausible flat number. */
export function normalizeFlat(input: string): string | null {
  const f = input.toUpperCase().replace(/[\s_]+/g, '');
  return /^[A-Z0-9][A-Z0-9-]{0,7}$/.test(f) ? f : null;
}
