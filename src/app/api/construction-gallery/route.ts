import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, rateLimitedResponse } from '@/lib/rateLimit';
import { getGalleryProject, getGalleryProjects, listGalleryPhotos } from '@/lib/constructionGallery';

export const dynamic = 'force-dynamic';

const CACHE = { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' };

// GET /api/construction-gallery?projects=1
// GET /api/construction-gallery?project=<slug>&from=YYYY-MM-DD&to=YYYY-MM-DD&offset=0
// Public. Returns only fields meant for visitors (see lib/constructionGallery.ts).
export async function GET(request: NextRequest) {
  if (!rateLimit(request, 120, 60_000)) return rateLimitedResponse();
  const params = new URL(request.url).searchParams;

  try {
    if (params.get('projects')) {
      return NextResponse.json({ projects: await getGalleryProjects() }, { headers: CACHE });
    }

    const project = await getGalleryProject(params.get('project') || '');
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

    const page = await listGalleryPhotos(project.id, {
      from: params.get('from') || undefined,
      to: params.get('to') || undefined,
      offset: Number(params.get('offset')) || 0,
    });
    return NextResponse.json({ project: { slug: project.slug, name: project.name }, ...page }, { headers: CACHE });
  } catch (error) {
    console.error('[construction-gallery] GET error:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to load construction updates.' }, { status: 500 });
  }
}
