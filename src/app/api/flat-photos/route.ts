import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getAdminClient } from '@/lib/supabaseAdmin';
import { rateLimit, rateLimitedResponse } from '@/lib/rateLimit';
import { AREAS, FLAT_PROJECTS, normalizeFlat } from '@/lib/flatPhotoConfig';
import { validUploadToken } from '@/lib/flatPhotos';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_FILES = 10; // per request; the page sends a few at a time
const MAX_BYTES = 4 * 1024 * 1024; // the page shrinks photos to well under 1 MB first

const isJpeg = (b: Uint8Array) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
const clean = (v: FormDataEntryValue | null, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';

/**
 * Supervisors upload flat photos from the private link (/upload/<UPLOAD_TOKEN>).
 *   POST multipart: token, project, flat, area, caption, photos (1 to 10 JPEG files)
 */
export async function POST(request: NextRequest) {
  if (!rateLimit(request, 60, 60_000)) return rateLimitedResponse();

  try {
    const form = await request.formData();
    if (!validUploadToken(clean(form.get('token'), 200))) {
      return NextResponse.json({ error: 'This upload link is not valid any more. Ask for the new link.' }, { status: 401 });
    }

    const project = FLAT_PROJECTS.find((p) => p.slug === clean(form.get('project'), 60));
    if (!project) return NextResponse.json({ error: 'Choose the building.' }, { status: 400 });
    const flat = normalizeFlat(clean(form.get('flat'), 20));
    if (!flat) return NextResponse.json({ error: 'Enter the flat number, for example 302.' }, { status: 400 });
    const areaRaw = clean(form.get('area'), 40);
    const area = (AREAS as readonly string[]).includes(areaRaw) ? areaRaw : null;
    const caption = clean(form.get('caption'), 300) || null;

    const files = form.getAll('photos').filter((f): f is File => f instanceof File);
    if (files.length === 0) return NextResponse.json({ error: 'Choose at least one photo.' }, { status: 400 });
    if (files.length > MAX_FILES) return NextResponse.json({ error: `Send at most ${MAX_FILES} photos at a time.` }, { status: 400 });

    const db = getAdminClient();
    const bucket = process.env.NEXT_PUBLIC_SUPABASE_BUCKET_PROJECTS || 'projects';
    const rows: { project_slug: string; flat_no: string; area: string | null; caption: string | null; image_path: string; image_url: string }[] = [];

    for (const file of files) {
      if (file.size > MAX_BYTES) return NextResponse.json({ error: 'A photo is too large.' }, { status: 413 });
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!isJpeg(bytes)) return NextResponse.json({ error: 'Only photos (JPEG) are accepted.' }, { status: 415 });

      const path = `flat-photos/${project.slug}/${flat}/${randomUUID()}.jpg`;
      const { error } = await db.storage.from(bucket).upload(path, bytes, { contentType: 'image/jpeg', cacheControl: '31536000' });
      if (error) throw error;
      rows.push({
        project_slug: project.slug,
        flat_no: flat,
        area,
        caption,
        image_path: path,
        image_url: db.storage.from(bucket).getPublicUrl(path).data.publicUrl,
      });
    }

    const { error } = await db.from('flat_photos').insert(rows);
    if (error) {
      await db.storage.from(bucket).remove(rows.map((r) => r.image_path)); // do not leave files nobody can see
      throw error;
    }
    return NextResponse.json({ success: true, saved: rows.length, flat });
  } catch (error) {
    console.error('Flat photo upload error:', error instanceof Error ? error.message : (error as { message?: string })?.message);
    return NextResponse.json({ error: 'Could not save the photos. Please try again.' }, { status: 500 });
  }
}
