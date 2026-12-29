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
    <section className="section">
      <div className="container-x max-w-[720px]">
        <h1 className="!text-[clamp(30px,4vw,48px)]">Upload flat photos</h1>
        <p className="lede mt-4">Pick the building, type the flat number, choose the photos and send. They appear on the website at once.</p>
        <FlatUploadForm token={token} />
      </div>
    </section>
  );
}
