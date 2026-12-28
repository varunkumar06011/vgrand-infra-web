// Server only (service-role database access). Shared constants live in flatPhotoConfig.ts, which is safe for the browser.
import { createHash, timingSafeEqual } from 'crypto';
import { getAdminClient } from '@/lib/supabaseAdmin';
import { FLAT_PROJECTS, type FlatPhoto } from '@/lib/flatPhotoConfig';

/** Photos shown on a project page, newest first. Never throws: no table or no database just means no photos. */
export async function getFlatPhotos(slug: string, limit = 400): Promise<FlatPhoto[]> {
  if (!FLAT_PROJECTS.some((p) => p.slug === slug)) return [];
  try {
    const { data, error } = await getAdminClient()
      .from('flat_photos')
      .select('id, flat_no, area, caption, image_url, created_at')
      .eq('project_slug', slug)
      .eq('hidden', false)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return data.map((r) => ({ id: r.id, flat: r.flat_no, area: r.area, caption: r.caption, url: r.image_url, createdAt: r.created_at }));
  } catch {
    return [];
  }
}

const digest = (v: string) => createHash('sha256').update(v).digest();

/** Is `given` the secret in UPLOAD_TOKEN? Used by the upload API and by the /upload/<token> page. */
export function validUploadToken(given: string): boolean {
  const expected = process.env.UPLOAD_TOKEN || '';
  if (expected.length < 16 || !given) return false;
  return timingSafeEqual(digest(given), digest(expected));
}
