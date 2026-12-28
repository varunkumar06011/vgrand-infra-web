import Link from 'next/link';
import { splitPrice } from '@/lib/price';

const COMPARED = ['elite-homes', 'v-grand-tripura'];
const unknown = /coming soon|to be announced|contact for|details/i;

/** Side by side facts for the homes on sale, built from the same project data as the pages. */
export default function ProjectCompare({ projects }: { projects: any[] }) {
  const list = COMPARED.map((s) => projects.find((p) => p.slug === s)).filter(Boolean);
  if (list.length < 2) return null;

  const rows: [string, (p: any) => string | undefined][] = [
    ['Price', (p) => splitPrice(p.startingPrice).main],
    ['Type', (p) => p.type],
    ['Area', (p) => p.area],
    ['Location', (p) => p.location],
    ['Handover', (p) => p.handover],
    ['Status', (p) => p.status],
    ['Approval', (p) => (p.rera && !/applied|to be added/i.test(p.rera) ? (/^P\d/.test(p.rera) ? `RERA ${p.rera}` : p.rera) : undefined)],
  ];

  return (
    <section className="pb-20 md:pb-28">
      <div className="container-x">
        <h2 className="max-w-[16ch]">Compare our homes</h2>
        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[520px] border-t border-night text-left">
            <thead>
              <tr>
                <td className="w-[26%]" />
                {list.map((p) => (
                  <th key={p.slug} scope="col" className="py-4 pr-6 align-bottom text-[22px] font-semibold [font-stretch:112%]">
                    <Link href={`/projects/${p.slug}`} className="link">{p.name}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, get]) => (
                <tr key={label} className="border-t border-night/25">
                  <th scope="row" className="py-3.5 pr-6 font-normal">{label}</th>
                  {list.map((p) => {
                    const v = get(p);
                    return <td key={p.slug} className="py-3.5 pr-6 font-semibold tabular-nums">{v && !unknown.test(v) ? v : 'On request'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/site-visit" className="btn btn-primary">Book a site visit</Link>
          <Link href="/emi-calculator" className="btn btn-ghost">Calculate EMI</Link>
        </div>
      </div>
    </section>
  );
}
