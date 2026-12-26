import { getAdminClient } from './supabaseAdmin';

/**
 * Public data access for the Construction Updates gallery.
 * Everything returned here is safe for visitors: no internal keys, no uploader,
 * no employee information. Rows are read with the service-role key because the
 * tables have no public RLS policy (see supabase_construction_gallery.sql).
 */

export const GALLERY_PAGE_SIZE = 24;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type GalleryProject = {
  slug: string;
  name: string;
  count: number;
  latest_taken_at: string | null;
  cover_url: string | null;
};

export type GalleryPhoto = {
  id: string;
  thumb_url: string;
  image_url: string;
  category: string;
  caption: string;
  taken_at: string;
};

export type GalleryPage = { photos: GalleryPhoto[]; has_more: boolean };

const PHOTO_COLUMNS = 'external_id, thumb_url, image_url, category, caption, taken_at';

type PhotoRow = { external_id: string; thumb_url: string; image_url: string; category: string | null; caption: string | null; taken_at: string };

const publicPhoto = (row: PhotoRow): GalleryPhoto => ({
  id: row.external_id,
  thumb_url: row.thumb_url,
  image_url: row.image_url,
  category: row.category || '',
  caption: row.caption || '',
  taken_at: row.taken_at,
});

export async function getGalleryProjects(): Promise<GalleryProject[]> {
  const supabase = getAdminClient();
  const { data: projects, error } = await supabase
    .from('construction_gallery_projects')
    .select('id, slug, name')
    .order('name', { ascending: true });
  if (error) throw error;

  const list = await Promise.all(
    (projects || []).map(async (p) => {
      const [{ count }, { data: latest }] = await Promise.all([
        supabase
          .from('construction_gallery_photos')
          .select('id', { count: 'exact', head: true })
          .eq('project_id', p.id)
          .eq('is_visible', true),
        supabase
          .from('construction_gallery_photos')
          .select('thumb_url, taken_at')
          .eq('project_id', p.id)
          .eq('is_visible', true)
          .order('taken_at', { ascending: false })
          .limit(1),
      ]);
      return {
        slug: p.slug as string,
        name: p.name as string,
        count: count || 0,
        latest_taken_at: latest?.[0]?.taken_at ?? null,
        cover_url: latest?.[0]?.thumb_url ?? null,
      };
    })
  );
  // Projects with the freshest update first; projects without photos last.
  return list.sort((a, b) => (b.latest_taken_at || '').localeCompare(a.latest_taken_at || ''));
}

export async function getGalleryProject(slug: string): Promise<{ id: number; slug: string; name: string } | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const { data } = await getAdminClient()
    .from('construction_gallery_projects')
    .select('id, slug, name')
    .eq('slug', slug)
    .maybeSingle();
  return data || null;
}

/** Newest first. `from` / `to` are IST calendar dates (YYYY-MM-DD), both inclusive. */
export async function listGalleryPhotos(
  projectId: number,
  opts: { from?: string; to?: string; offset?: number; limit?: number } = {}
): Promise<GalleryPage> {
  const limit = Math.min(Math.max(opts.limit || GALLERY_PAGE_SIZE, 1), 60);
  const offset = Math.max(opts.offset || 0, 0);
  let query = getAdminClient()
    .from('construction_gallery_photos')
    .select(PHOTO_COLUMNS)
    .eq('project_id', projectId)
    .eq('is_visible', true);
  if (opts.from && DATE_RE.test(opts.from)) query = query.gte('taken_at', `${opts.from}T00:00:00+05:30`);
  if (opts.to && DATE_RE.test(opts.to)) query = query.lte('taken_at', `${opts.to}T23:59:59.999+05:30`);
  const { data, error } = await query
    .order('taken_at', { ascending: false })
    .order('id', { ascending: false })
    .range(offset, offset + limit); // one extra row tells us whether there is another page
  if (error) throw error;
  const rows = data || [];
  return { photos: rows.slice(0, limit).map(publicPhoto), has_more: rows.length > limit };
}
