import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createHash, timingSafeEqual } from 'crypto';
import { getAdminClient } from '@/lib/supabaseAdmin';
import { rateLimit, rateLimitedResponse } from '@/lib/rateLimit';

/**
 * Server-to-server endpoint used by Penguin OS to publish construction photos.
 *
 *   POST   multipart: external_id, venture_key, project_name, category, caption, taken_at, image, thumb
 *   DELETE ?external_id=...   (hides the photo again)
 *
 * Authenticated with `Authorization: Bearer <CONSTRUCTION_SYNC_TOKEN>`, a server-side
 * environment variable shared with Penguin OS (SITE_GALLERY_TOKEN there). Both calls are
 * idempotent: the photo id (external_id) is the key, so a retried request can never
 * create a second row or a second file.
 */
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_THUMB_BYTES = 2 * 1024 * 1024;

const digest = (value: string) => createHash('sha256').update(value).digest();

function checkToken(request: NextRequest): NextResponse | null {
  const expected = process.env.CONSTRUCTION_SYNC_TOKEN || '';
  if (expected.length < 24) {
    return NextResponse.json({ success: false, error: 'Photo sync is not configured.' }, { status: 503 });
  }
  const header = request.headers.get('authorization') || '';
  const given = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!timingSafeEqual(digest(given), digest(expected))) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

const clean = (value: FormDataEntryValue | null, max: number) =>
  typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
    : '';

const slugify = (name: string) =>
  name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

const isJpeg = (bytes: Uint8Array) => bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

type Db = ReturnType<typeof getAdminClient>;

async function ensureProject(db: Db, ventureKey: string, name: string) {
  const find = () =>
    db.from('construction_gallery_projects').select('id, slug, name').eq('venture_key', ventureKey).maybeSingle();

  const existing = await find();
  if (existing.error) throw existing.error;
  if (existing.data) {
    if (existing.data.name !== name) {
      await db.from('construction_gallery_projects').update({ name, updated_at: new Date().toISOString() }).eq('id', existing.data.id);
    }
    return { ...existing.data, name }; // the slug never changes, so public links stay valid after a rename
  }

  const base = slugify(name) || 'project';
  for (let n = 1; n <= 20; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const { data, error } = await db
      .from('construction_gallery_projects')
      .insert({ venture_key: ventureKey, slug, name })
      .select('id, slug, name')
      .single();
    if (!error) return data;
    if (error.code !== '23505') throw error;
    const raced = await find(); // another request created this project a moment ago
    if (raced.data) return raced.data;
  }
  throw new Error('Could not allocate a slug');
}

export async function POST(request: NextRequest) {
  if (!rateLimit(request, 300, 60_000)) return rateLimitedResponse();
  const denied = checkToken(request);
  if (denied) return denied;

  try {
    const form = await request.formData();
    const externalId = clean(form.get('external_id'), 40).toLowerCase();
    const ventureKey = clean(form.get('venture_key'), 120);
    const projectName = clean(form.get('project_name'), 120);
    const category = clean(form.get('category'), 80);
    const caption = clean(form.get('caption'), 500);
    const takenAt = new Date(clean(form.get('taken_at'), 40));
    const image = form.get('image');
    const thumb = form.get('thumb');

    if (!UUID_RE.test(externalId)) return NextResponse.json({ error: 'external_id must be a UUID' }, { status: 400 });
    if (!ventureKey || !projectName) return NextResponse.json({ error: 'venture_key and project_name are required' }, { status: 400 });
    if (isNaN(takenAt.getTime()) || takenAt.getFullYear() < 2000 || takenAt.getTime() > Date.now() + 86_400_000) {
      return NextResponse.json({ error: 'taken_at is not a valid date' }, { status: 400 });
    }
    if (!(image instanceof File) || !(thumb instanceof File)) {
      return NextResponse.json({ error: 'image and thumb files are required' }, { status: 400 });
    }
    if (image.size > MAX_IMAGE_BYTES || thumb.size > MAX_THUMB_BYTES) {
      return NextResponse.json({ error: 'Image is too large' }, { status: 413 });
    }
    const imageBytes = new Uint8Array(await image.arrayBuffer());
    const thumbBytes = new Uint8Array(await thumb.arrayBuffer());
    if (!isJpeg(imageBytes) || !isJpeg(thumbBytes)) {
      return NextResponse.json({ error: 'Only JPEG images are accepted' }, { status: 415 });
    }

    const db = getAdminClient();
    const project = await ensureProject(db, ventureKey, projectName);

    // Fixed file names: a retry overwrites the same files instead of adding new ones.
    const bucket = process.env.NEXT_PUBLIC_SUPABASE_BUCKET_PROJECTS || 'projects';
    const imagePath = `construction-gallery/${project.slug}/${externalId}.jpg`;
    const thumbPath = `construction-gallery/${project.slug}/${externalId}_t.jpg`;
    const options = { contentType: 'image/jpeg', upsert: true, cacheControl: '31536000' };
    const [up1, up2] = await Promise.all([
      db.storage.from(bucket).upload(imagePath, imageBytes, options),
      db.storage.from(bucket).upload(thumbPath, thumbBytes, options),
    ]);
    if (up1.error) throw up1.error;
    if (up2.error) throw up2.error;

    const { data: existing } = await db
      .from('construction_gallery_photos').select('id').eq('external_id', externalId).maybeSingle();

    const { error } = await db.from('construction_gallery_photos').upsert(
      {
        external_id: externalId,
        project_id: project.id,
        category,
        caption,
        taken_at: takenAt.toISOString(),
        image_url: db.storage.from(bucket).getPublicUrl(imagePath).data.publicUrl,
        thumb_url: db.storage.from(bucket).getPublicUrl(thumbPath).data.publicUrl,
        image_path: imagePath,
        thumb_path: thumbPath,
        is_visible: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'external_id' }
    );
    if (error) throw error;

    revalidatePath('/construction-updates');
    revalidatePath('/construction-updates/[slug]', 'page');
    return NextResponse.json({ success: true, status: existing ? 'updated' : 'created', slug: project.slug });
  } catch (error) {
    console.error('[construction-sync] POST error:', error instanceof Error ? error.message : error);
    return NextResponse.json({ success: false, error: 'Could not store the photo.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!rateLimit(request, 300, 60_000)) return rateLimitedResponse();
  const denied = checkToken(request);
  if (denied) return denied;

  const externalId = (new URL(request.url).searchParams.get('external_id') || '').toLowerCase();
  if (!UUID_RE.test(externalId)) return NextResponse.json({ error: 'external_id must be a UUID' }, { status: 400 });

  try {
    // Hidden, not erased: publishing it again brings the same record back.
    const { error } = await getAdminClient()
      .from('construction_gallery_photos')
      .update({ is_visible: false, updated_at: new Date().toISOString() })
      .eq('external_id', externalId);
    if (error) throw error;
    revalidatePath('/construction-updates');
    revalidatePath('/construction-updates/[slug]', 'page');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[construction-sync] DELETE error:', error instanceof Error ? error.message : error);
    return NextResponse.json({ success: false, error: 'Could not hide the photo.' }, { status: 500 });
  }
}
