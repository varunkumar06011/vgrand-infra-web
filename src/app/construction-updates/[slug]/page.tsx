import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getGalleryProject, listGalleryPhotos } from '@/lib/constructionGallery';
import ProjectGallery from './ProjectGallery';

// Re-rendered at most once a minute; the sync API also revalidates it when a photo is published.
export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getGalleryProject(slug).catch(() => null);
  if (!project) return {};
  return {
    title: `${project.name} Construction Updates | V Grand Infra`,
    description: `Daily construction progress photos of ${project.name} by V Grand Infra, with the date and time of every update.`,
    openGraph: { title: `${project.name} Construction Updates | V Grand Infra`, type: 'website' },
  };
}

export default async function ConstructionProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getGalleryProject(slug).catch(() => null);
  if (!project) return notFound();

  const first = await listGalleryPhotos(project.id).catch(() => ({ photos: [], has_more: false }));
  return (
    <ProjectGallery slug={project.slug} name={project.name} initialPhotos={first.photos} initialHasMore={first.has_more} />
  );
}
