import Link from 'next/link';
import PageHero from '@/components/ui/PageHero';

export const metadata = { title: 'Page not found | V Grand Infra' };

export default function NotFound() {
  return (
    <PageHero title="We could not find that page" intro="This page has moved or never existed. Here is where you can go instead.">
      <div className="mb-[24vh] mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Go to the ground floor</Link>
        <Link href="/projects" className="btn btn-ghost">See the projects</Link>
      </div>
    </PageHero>
  );
}
