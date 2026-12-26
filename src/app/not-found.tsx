import Link from 'next/link';
import PageHero from '@/components/ui/PageHero';

export const metadata = { title: 'Page not found | V Grand Infra' };

export default function NotFound() {
  return (
    <PageHero title="The lift does not stop here" intro="This page has moved or never existed. Take the lift back to a floor that does.">
      <div className="mb-[24vh] mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Go to the ground floor</Link>
        <Link href="/projects" className="btn btn-ghost">See the projects</Link>
      </div>
    </PageHero>
  );
}
