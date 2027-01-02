import type { Metadata } from 'next';
import PageHero from '@/components/ui/PageHero';
import ProjectList from '@/components/ProjectList';
import ProjectCompare from '@/components/project/ProjectCompare';
import { getAdminClient } from '@/lib/supabaseAdmin';
import { mergeProjects } from '@/lib/mergeProjects';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Our Projects | Flats & Apartments in Ongole | V Grand Infra',
  description: 'Explore V Grand Infra projects in Ongole and Koppolu: Elite Homes 3 BHK gated community (RERA P08440065656), Tripura 2 BHK flats and V Grand Healthcare.',
  keywords: 'projects in ongole, elite homes ongole, tripura flats koppolu, gated community koppolu, 3bhk flats ongole, rera flats ongole',
  alternates: { canonical: 'https://vgrandgroup.com/projects' },
};

const promises = [
  ['Uncompromised material quality', 'We build your homes with the same premium standards and materials we would choose for our own families. No shortcuts, no compromises.'],
  ['Transparency over everything', 'From clear titles and legal approvals to the actual progress on the ground, what you see is exactly what you get. No hidden charges, no sudden surprises.'],
  ['Prime, purposeful locations', 'We choose locations like Koppolu that offer seamless connectivity, with direct access to the NH-16 highway, so your family stays connected and your investment grows in value.'],
  ['Homes, not just buildings', 'We create practical, well-ventilated and thriving homes where everyday communities can grow, celebrate and live securely.'],
];

export default async function ProjectsPage() {
  let rows: any[] | null = null;
  try {
    const { data } = await getAdminClient().from('projects').select('*').order('created_at', { ascending: false });
    rows = data;
  } catch (err) {
    console.error('Projects: could not load from Supabase, using the built-in list', err);
  }

  return (
    <>
      <PageHero title="Our projects in Ongole" intro="Homes in Koppolu, and V Grand Healthcare, a hospital in Ongole." />

      <section className="pb-24 pt-2 md:pb-36">
        <div className="container-x"><ProjectList projects={mergeProjects(rows)} /></div>
      </section>

      <ProjectCompare projects={mergeProjects(rows)} />

      <section className="section on-night bg-night text-white">
        <div className="container-x">
          <h2 className="max-w-[18ch]">Building with honesty, delivering with pride</h2>
          <p className="lede mt-7 max-w-[62ch]">
            Buying a home is not just a financial transaction. It is years of hard work, sacrifice and a lifelong dream for your family. At V Grand Infra, we understand the value of every single rupee you invest with us.
          </p>
          <dl className="mt-14 border-t border-white/50">
            {promises.map(([title, body]) => (
              <div key={title} className="grid gap-x-12 gap-y-2 border-b border-white/25 py-7 md:grid-cols-[0.8fr_1.2fr]">
                <dt className="text-[21px] font-semibold leading-snug md:text-[25px]">{title}</dt>
                <dd className="max-w-[60ch] text-[18px]">{body}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-14 max-w-[42ch] text-[24px] font-semibold leading-snug md:text-[32px]">
            We do not just deliver keys; we deliver peace of mind. Walk into any of our projects in Ongole, look at the construction quality yourself, and talk to our team.
          </p>
        </div>
      </section>
    </>
  );
}
