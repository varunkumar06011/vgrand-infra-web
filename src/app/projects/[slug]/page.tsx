import { getAdminClient } from '@/lib/supabaseAdmin'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import WhatsAppButton from '@/components/whatsapp/WhatsAppButton';
import ConstructionUpdateSlideshow from '@/components/ConstructionUpdateSlideshow';
import BrochureDownload from '@/components/BrochureDownload';
import FbViewContent from '@/components/FbViewContent';
import ProjectTour from '@/components/tour/ProjectTour';
import ScrollFlatHero from '@/components/home/ScrollFlatHero';
import { getFlatTour } from '@/data/flatTours';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = getAdminClient()
  const { data: project } = await supabase.from('projects').select('*').eq('slug', slug).single()
  
  if (!project) return {}
  const amenities: string[] = Array.isArray(project.amenities) ? project.amenities.slice(0, 4) : []
  const rera = project.rera && /^P\d/i.test(project.rera) ? ` RERA ${project.rera}.` : ''
  const handover = project.handover && !/soon|announced/i.test(project.handover) ? ` Handover ${project.handover}.` : ''
  const image = project.images?.[0]
  return {
    title: `${project.name} | ${project.type} in ${project.location} | V Grand Infra`,
    description: `${project.name} by V Grand Infra: ${project.type} in ${project.location}, Andhra Pradesh, next to NH-16.${amenities.length ? ` ${amenities.join(', ')}.` : ''}${rera}${handover} Book a site visit.`.slice(0, 300),
    keywords: `${project.name.toLowerCase()}, ${project.name.toLowerCase()} ongole, flats in ongole, apartments in ${project.location.toLowerCase()}, gated community ongole, 3bhk flats in ongole`,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: `${project.name} | ${project.type} in ${project.location}`,
      url: `/projects/${slug}`,
      type: 'website',
      siteName: 'V Grand Infra',
      locale: 'en_IN',
      ...(image ? { images: [{ url: image, alt: `${project.name}, ${project.location}` }] } : {}),
    },
  }
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = getAdminClient()
  const { data: project, error } = await supabase.from('projects').select('*').eq('slug', slug).single()
  
  if (!project || error) return notFound()

  // Static local construction update images (already in /public/images)
  // Mapped by slug keyword — no database needed for these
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

  // Find which static set matches by checking if slug contains the keyword
  const matchedKey = Object.keys(staticImageMap).find((key) => slug.toLowerCase().includes(key));
  const staticImages = matchedKey ? staticImageMap[matchedKey] : [];

  // Also try to fetch any admin-uploaded images from Supabase (optional — gracefully skipped if table doesn't exist)
  let dbImages: { id: number; image_url: string; label?: string; created_at: string }[] = [];
  try {
    const { data } = await supabase
      .from('construction_updates')
      .select('*')
      .eq('project_id', project.id)
      .order('created_at', { ascending: true });
    if (Array.isArray(data)) dbImages = data;
  } catch {
    // Table may not exist yet — that's fine
  }

  // Merge: static images first, then any admin-uploaded ones
  const constructionImages = [...staticImages, ...dbImages];


  // Map database fields to UI keys (handling snake_case conversion if needed)
  const uiProject = {
    ...project,
    image: project.images?.[0] || '/images/ban a.png',
    startingPrice: project.starting_price || 'Contact for details',
    brochure: project.brochure_url || '#',
    highlights: project.highlights || [],
    amenities: project.amenities || [],
    specs: project.specs || {},
  }

  const siteUrl = 'https://vgrandgroup.com';
  const projectUrl = `${siteUrl}/projects/${slug}`;

  const realEstateSchema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: uiProject.name,
    description: uiProject.description,
    url: projectUrl,
    image: uiProject.image?.startsWith('http') ? uiProject.image : `${siteUrl}${uiProject.image}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: uiProject.location,
      addressLocality: 'Ongole',
      addressRegion: 'Andhra Pradesh',
      addressCountry: 'IN'
    },
    // No price here: stripping digits from "₹76 Lakhs (...)" gave 76, i.e. Google read ₹76.
    numberOfRooms: uiProject.type?.includes('2') ? '2' : uiProject.type?.includes('3') ? '3' : undefined,
    accommodationCategory: uiProject.type,
    amenityFeature: (uiProject.amenities as string[]).slice(0, 20).map((a) => ({ '@type': 'LocationFeatureSpecification', name: a, value: true })),
    status: uiProject.status === 'ongoing' ? 'https://schema.org/ActiveActionStatus' : 'https://schema.org/PotentialActionStatus'
  };

  const flatTour = getFlatTour(slug);
  const staticHero = (
    <>
      <div className="relative w-full flex flex-col lg:block overflow-hidden bg-black">
        {/* Image Part */}
        <div className="relative w-full aspect-[2/1] md:aspect-[16/10] lg:aspect-auto lg:h-[70vh] min-h-[240px] md:min-h-[420px] lg:min-h-[500px] overflow-hidden bg-[#0a0a0a]">
          <Image 
            src={uiProject.image} 
            alt={uiProject.name}
            fill
            priority
            sizes="100vw"
            className="object-contain md:object-cover object-center"
            quality={95}
          />
          {/* Gradient Overlay - Desktop Only */}
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-[1]" />
        </div>
        
        {/* Title & Location - Adaptive Layout */}
        <div className="relative lg:absolute lg:bottom-16 lg:left-16 z-[2] p-8 lg:p-0 bg-white lg:bg-transparent shadow-sm lg:shadow-none lg:bg-gradient-to-t lg:from-black/40 lg:to-transparent lg:px-8 lg:py-4 lg:rounded-lg">
          <p className="text-[#C0392B] lg:text-white/80 tracking-[4px] text-[10px] lg:text-[12px] font-bold uppercase mb-2">
            V Grand Infra
          </p>
          <h1 className="text-[#1a1a1a] lg:text-white font-bold leading-tight text-3xl lg:text-5xl lg:text-7xl mb-2 drop-shadow-none lg:drop-shadow-lg">
            {uiProject.name}
          </h1>
          <p className="text-slate-600 lg:text-gray-200 text-sm lg:text-lg font-medium drop-shadow-none lg:drop-shadow-md">
            {uiProject.location}
          </p>
        </div>
      </div>
    </>
  );

  return (
    <main style={{ background: '#fff5f5', minHeight: '100vh', marginTop: '84px' }}>
      <FbViewContent id={slug} name={project.name} category={project.type} />
      {/* Plain <script> so the JSON-LD is in the server HTML that every crawler reads. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(realEstateSchema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
              { '@type': 'ListItem', position: 2, name: 'Projects', item: `${siteUrl}/projects` },
              { '@type': 'ListItem', position: 3, name: uiProject.name, item: projectUrl },
            ],
          }).replace(/</g, '\\u003c'),
        }}
      />
      {flatTour ? (
        <ScrollFlatHero tour={flatTour} projectName={uiProject.name} fallback={staticHero} />
      ) : (
        staticHero
      )}


      <div style={{ maxWidth: 1100, margin: '0 auto', padding: 'clamp(32px, 5vw, 64px) 24px' }}>

        {/* RERA Badge */}
        {uiProject.rera && (
          <div style={{
            background: '#fff',
            border: '1.5px solid #C0392B',
            borderRadius: 6,
            padding: '10px 20px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 32
          }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#C0392B' }}>RERA Registered</span>
            <span style={{ width: 1, height: 16, background: '#e0d0d0' }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', fontFamily: 'monospace' }}>{uiProject.rera}</span>
          </div>
        )}

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 56 }}>
          {[['Location', uiProject.location], ['Type', uiProject.type], ['Area', uiProject.area], ['Status', uiProject.status], ['Handover', uiProject.handover], ['Price', uiProject.startingPrice], ['RERA No.', uiProject.rera || 'Applied']].map(([label, value]) => (
            <div key={label} style={{ background: '#fff', border: '1px solid #e8d5d5', borderRadius: 8, padding: '16px 20px' }}>
              <p style={{ color: '#C0392B', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: 700, margin: '0 0 6px' }}>{label}</p>
              <p style={{ color: '#1a1a1a', fontWeight: 600, fontSize: 14, margin: 0, lineHeight: 1.4 }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Description */}
        <p style={{ fontSize: 17, lineHeight: 1.9, color: '#444', marginBottom: 56 }}>{uiProject.description}</p>

        {/* Virtual tour — renders only for slugs with a tour config */}
        <ProjectTour slug={slug} />

        {/* Highlights */}
        <h2 style={{ fontFamily: 'var(--font-heading)', color: '#1a1a1a', fontSize: 28, marginBottom: 24, fontWeight: 700 }}>Key Highlights</h2>
        <div style={{ marginBottom: 56 }}>
          {uiProject.highlights.map((h: string, i: number) => (
            <div key={i} style={{ borderLeft: '3px solid #C0392B', paddingLeft: 18, marginBottom: 16, color: '#333', fontSize: 15, lineHeight: 1.7 }}>{h}</div>
          ))}
        </div>

        {/* Amenities */}
        <h2 style={{ fontFamily: 'var(--font-heading)', color: '#1a1a1a', fontSize: 28, marginBottom: 24, fontWeight: 700 }}>Amenities</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 56 }}>
          {uiProject.amenities.map((a: string, i: number) => (
            <div key={i} style={{ border: '1px solid #e8d5d5', borderRadius: 6, padding: '12px 16px', color: '#333', fontSize: 14, background: '#fff', textAlign: 'center' }}>{a}</div>
          ))}
        </div>

        {/* Specs */}
        {Object.keys(uiProject.specs).length > 0 && (
          <>
            <h2 style={{ fontFamily: 'var(--font-heading)', color: '#1a1a1a', fontSize: 28, marginBottom: 24, fontWeight: 700 }}>Specifications & Materials</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 56 }}>
              <tbody>
                {Object.entries(uiProject.specs).map(([key, val], i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? '#fff5f5' : '#fff' }}>
                    <td style={{ padding: '14px 18px', fontWeight: 700, color: '#C0392B', width: '28%', fontSize: 14, borderBottom: '1px solid #f0e0e0' }}>{key}</td>
                    <td style={{ padding: '14px 18px', color: '#333', fontSize: 14, borderBottom: '1px solid #f0e0e0', lineHeight: 1.6 }}>{val as string}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* Construction Update Slideshow */}
        <ConstructionUpdateSlideshow
          projectId={project.id}
          initialImages={constructionImages || []}
        />

        {/* Location */}
        <h2 style={{ fontFamily: 'Georgia, serif', color: '#1a1a1a', fontSize: 28, marginBottom: 24, fontWeight: 700 }}>Location</h2>
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3841.123!2d80.0537!3d15.5135!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4b23456789abcd%3A0x0!2zS29wcG9sdSwgT25nb2xl!5e0!3m2!1sen!2sin!4v1"
          width="100%" height="400"
          style={{ border: 0, borderRadius: 8, marginBottom: 56, display: 'block' }}
          allowFullScreen loading="lazy"
        />

        {/* CTAs */}
        <div className="space-y-6">
          <WhatsAppButton 
            variant="banner" 
            projectName={uiProject.name} 
            phoneNumber="919030143333"
          />
          
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 80 }}>
            <BrochureDownload brochureUrl={uiProject.brochure} projectName={uiProject.name} />
          </div>
        </div>
      </div>
    </main>
  )
}
