import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabaseAdmin';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const bucket = () => process.env.NEXT_PUBLIC_SUPABASE_BUCKET_PROJECTS || 'projects';

/** Admin only: every flat photo, including hidden ones, newest first. */
export async function GET(request: NextRequest) {
  if (!(await getAuthenticatedUser(request))) return unauthorizedResponse();
  const { data, error } = await getAdminClient()
    .from('flat_photos')
    .select('id, project_slug, flat_no, area, caption, image_url, hidden, created_at')
    .order('created_at', { ascending: false })
    .limit(300);
  if (error) {
    console.error('Flat photos list error:', error.message);
    return NextResponse.json({ error: 'Could not load the photos.' }, { status: 500 });
  }
  return NextResponse.json({ photos: data ?? [] });
}

/** Admin only: hide a photo from the website, or show it again. Body: { id, hidden }. */
export async function PATCH(request: NextRequest) {
  if (!(await getAuthenticatedUser(request))) return unauthorizedResponse();
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isInteger(id) || typeof body?.hidden !== 'boolean') return NextResponse.json({ error: 'Bad request.' }, { status: 400 });
  const { error } = await getAdminClient().from('flat_photos').update({ hidden: body.hidden }).eq('id', id);
  if (error) return NextResponse.json({ error: 'Could not update the photo.' }, { status: 500 });
  return NextResponse.json({ success: true });
}

/** Admin only: delete a photo and its file for good. */
export async function DELETE(request: NextRequest) {
  if (!(await getAuthenticatedUser(request))) return unauthorizedResponse();
  const id = Number(request.nextUrl.searchParams.get('id'));
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Bad request.' }, { status: 400 });

  const db = getAdminClient();
  const { data } = await db.from('flat_photos').select('image_path').eq('id', id).maybeSingle();
  const { error } = await db.from('flat_photos').delete().eq('id', id);
  if (error) return NextResponse.json({ error: 'Could not delete the photo.' }, { status: 500 });
  if (data?.image_path) await db.storage.from(bucket()).remove([data.image_path]);
  return NextResponse.json({ success: true });
}
