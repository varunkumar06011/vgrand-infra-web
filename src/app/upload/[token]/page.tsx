import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { validUploadToken } from '@/lib/flatPhotos';
import FlatUploadForm from '@/components/project/FlatUploadForm';

export const dynamic = 'force-dynamic';

// The link is private: keep it out of search results.
export const metadata: Metadata = { title: 'Upload flat photos', robots: { index: false, follow: false } };

export default async function UploadPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!validUploadToken(token)) notFound();

  return (
    <main className="mx-auto max-w-[720px] px-5 pb-16 pt-28">
      <h1 className="text-3xl font-bold text-slate-900">Upload flat photos</h1>
      <p className="mt-3 text-[17px] text-slate-600">Pick the building, type the flat number, choose the photos and send. They appear on the website at once.</p>
      <FlatUploadForm token={token} />
    </main>
  );
}
