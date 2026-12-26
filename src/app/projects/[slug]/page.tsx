import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Phone } from 'lucide-react';
import WhatsAppButton from '@/components/whatsapp/WhatsAppButton';
import ConstructionUpdateSlideshow from '@/components/ConstructionUpdateSlideshow';
import BrochureDownload from '@/components/BrochureDownload';
import FbViewContent from '@/components/FbViewContent';
import HospitalDetails from '@/components/HospitalDetails';
import ProjectTour from '@/components/tour/ProjectTour';
import ScrollFlatHero from '@/components/home/ScrollFlatHero';
import LouvreImage from '@/components/ui/LouvreImage';
import { getFlatTour } from '@/data/flatTours';
import { getProject } from '@/lib/getProject';
import { splitPrice } from '@/lib/price';
import { getAdminClient } from '@/lib/supabaseAdmin';
import { SITE_WHATSAPP_NUMBER, SITE_PHONE_TEL } from '@/lib/site';

// Built on first visit, then served ready-made and refreshed at most once a minute.
export const revalidate = 60;
export function generateStaticParams() {
  return [{ slug: 'elite-homes' }, { slug: 'v-grand-tripura' }, { slug: 'v-grand-healthcare' }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  return {
    alternates: { canonical: `https://vgrandgroup.com/projects/${slug}` },
    title: `${project.name} | ${project.type} in ${project.location} | V Grand Infra`,
    description: `Explore ${project.name}, a ${project.type} project in ${project.location} by V Grand Infra. RERA registered, quality construction and transparent pricing.`,
    keywords: `${project.name.toLowerCase()}, flats in ongole, apartments in ${project.location.toLowerCase()}, real estate in prakasam`,
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return notFound();

  // Local construction-update media (already in /public/images), matched by slug keyword.
  const staticImageMap: Record<string, { id: number; image_url: string; label: string; created_at: string }[]> = {
    elite: [
      { id: -1, image_url: '/images/elite%20construction%20update%201%20.jpeg', label: 'Elite Homes – Construction Update 1', created_at: '' },
      { id: -2, image_url: '/images/elite%20construction%20update%202%20%20copy.jpeg', label: 'Elite Homes – Construction Update 2', created_at: '' },
    ],
    tripura: [
      { id: -1, image_url: '/images/tripura%20construction%20update.png', label: 'Tripura – Construction Update', created_at: '' },
      { id: -2, image_url: '/images/WhatsApp%20Video%202026-07-09%20at%2011.45.24.mp4', label: 'Tripura – Construction Update Video', created_at: '' },
    ],
  };
  const matchedKey = Object.keys(staticImageMap).find((key) => slug.toLowerCase().includes(key));
  const staticImages = matchedKey ? staticImageMap[matchedKey] : [];

  let dbImages: { id: number; image_url: string; label?: string; created_at: string }[] = [];
  if (project.fromDb && project.id) {
    try {
      const supabase = getAdminClient();
      const { data } = await supabase
        .from('construction_updates')
        .select('*')
        .eq('project_id', project.id)
        .order('created_at', { ascending: true });
      if (Array.isArray(data)) dbImages = data;
    } catch {
      // Table may not exist yet — fine
    }
  }
  const constructionImages = [...staticImages, ...dbImages];

  const siteUrl = 'https://vgrandgroup.com';
  const realEstateSchema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: project.name,
    description: project.description,
    url: `${siteUrl}/projects/${slug}`,
    image: project.image?.startsWith('http') ? project.image : `${siteUrl}${project.image}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: project.location,
      addressLocality: 'Ongole',
      addressRegion: 'Andhra Pradesh',
      addressCountry: 'IN',
    },
    accommodationCategory: project.type,
  };

  const flatTour = getFlatTour(slug);
  const inKoppolu = /koppolu/i.test(project.location || '');
  const hasRera = !!project.rera && !/to be added|applied/i.test(project.rera);

  const isHospital = slug === 'v-grand-healthcare';
  const price = splitPrice(project.startingPrice);
  const unknown = /coming soon|to be announced|contact for/i;
  const facts = [
    ['Location', project.location],
    ['Type', project.type],
    ['Area', project.area],
    ['Handover', project.handover],
    ['Status', project.status],
  ].filter(([, v]) => !!v && !unknown.test(v)) as [string, string][];

  const heading = 'lg:sticky lg:top-12 lg:self-start !text-[clamp(28px,2.9vw,42px)]';
  const band = 'grid gap-x-14 gap-y-7 border-t border-night py-12 md:py-20 lg:grid-cols-[0.8fr_1.6fr]';

  const staticHero = (
    <header className="on-night relative isolate flex h-[88svh] min-h-[560px] flex-col justify-end overflow-hidden bg-night text-white">
      <Image src={project.image} alt={isHospital ? `Artist's impression of ${project.name}` : `${project.name}, ${project.location}`} fill preload sizes="100vw" className="-z-10 object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(18,20,48,0.95)_0%,rgba(18,20,48,0.66)_34%,rgba(18,20,48,0)_70%)]" />
      <div className="container-x pb-12 md:pb-16">
        <h1>{project.name}</h1>
        <p className="lede mt-4 font-medium">{project.type}, {project.location}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/site-visit" className="btn btn-primary">Book a site visit</Link>
          <a href={`tel:${SITE_PHONE_TEL}`} className="btn btn-outline"><Phone size={17} /> Call us</a>
        </div>
      </div>
    </header>
  );

  return (
    <>
      <FbViewContent id={slug} name={project.name} category={project.type} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(realEstateSchema).replace(/</g, '\\u003c') }} />

      {flatTour ? <ScrollFlatHero tour={flatTour} projectName={project.name} fallback={staticHero} /> : staticHero}

      {/* price and facts */}
      <section id="details" className="bg-haze">
        <div className="container-x grid gap-x-16 gap-y-10 py-14 md:py-20 lg:grid-cols-[1.25fr_1fr]">
          <div>
            {!isHospital && (
              <p className="text-[clamp(38px,5vw,72px)] font-semibold leading-none tracking-tight tabular-nums [font-stretch:116%]">{price.main}</p>
            )}
            {!isHospital && price.note && <p className="mt-3 text-[18px]">{price.note}</p>}
            <p className={`lede max-w-[62ch] ${isHospital ? '' : 'mt-8'}`}>{project.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/site-visit" className="btn btn-primary">Book a site visit</Link>
              {!isHospital && <Link href="/emi-calculator" className="btn btn-ghost">Calculate EMI</Link>}
              {project.brochure && <BrochureDownload brochureUrl={project.brochure} projectName={project.name} />}
            </div>
          </div>
          <dl className="self-start border-t border-night">
            {facts.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 border-b border-night/25 py-3.5">
                <dt>{k}</dt>
                <dd className="text-right font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-6 border-b border-night/25 py-3.5">
              <dt>RERA</dt>
              <dd className="text-right font-semibold tabular-nums">
                {hasRera ? project.rera : <Link href="/approvals" className="link">See approvals</Link>}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 3D walkthrough: only for projects that have one */}
      <ProjectTour slug={slug} />

      <div className="container-x pb-20 pt-16 md:pb-28 md:pt-24">
        {isHospital && <HospitalDetails />}

        {slug === 'elite-homes' && (
          <div className="mb-16 grid gap-3 md:mb-24 md:grid-cols-2">
            <LouvreImage src="/images/elite-homes.webp" alt="Elite Homes clubhouse and apartments at dusk" sizes="(max-width: 768px) 100vw, 50vw" className="aspect-[4/3]" />
            <LouvreImage src="/images/elite-pool.webp" alt="Swimming pool and terrace garden at the Elite Homes clubhouse" sizes="(max-width: 768px) 100vw, 50vw" className="aspect-[4/3]" />
          </div>
        )}

        {project.highlights.length > 0 && !isHospital && (
          <section className={band}>
            <h2 className={heading}>Key highlights</h2>
            <ul className="-mt-2">
              {project.highlights.map((h: string) => <li key={h} className="border-b border-night/20 py-3.5 text-[19px] last:border-0">{h}</li>)}
            </ul>
          </section>
        )}

        {project.amenities.length > 0 && (
          <section className={band}>
            <h2 className={heading}>Amenities</h2>
            <ul className="-mt-2 grid gap-x-10 text-[21px] font-semibold leading-tight [font-stretch:108%] sm:grid-cols-2 md:text-[25px]">
              {project.amenities.map((a: string) => <li key={a} className="border-b border-night/20 py-4">{a}</li>)}
            </ul>
          </section>
        )}

        {Object.keys(project.specs).length > 0 && (
          <section className={band}>
            <h2 className={heading}>Specifications and materials</h2>
            <dl className="-mt-2">
              {Object.entries(project.specs).map(([key, val]) => (
                <div key={key} className="grid gap-x-8 gap-y-0.5 border-b border-night/20 py-3.5 sm:grid-cols-[180px_1fr]">
                  <dt className="font-semibold">{key}</dt>
                  <dd>{val as string}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {(constructionImages.length > 0 || (project.fromDb && project.id)) && (
          <ConstructionUpdateSlideshow projectId={project.id ?? 0} initialImages={constructionImages} />
        )}

        {inKoppolu && (
          <section className={band}>
            <h2 className={heading}>Location</h2>
            <iframe
              title={`${project.name} location map`}
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3841.123!2d80.0537!3d15.5135!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4b23456789abcd%3A0x0!2zS29wcG9sdSwgT25nb2xl!5e0!3m2!1sen!2sin!4v1"
              className="block h-[420px] w-full border-0 bg-haze-200"
              allowFullScreen
              loading="lazy"
            />
          </section>
        )}

        <WhatsAppButton variant="banner" projectName={project.name} phoneNumber={SITE_WHATSAPP_NUMBER} title={isHospital ? `Want an update when ${project.name} opens? Message us` : undefined} message={undefined} />
      </div>
    </>
  );
}
