import Image from 'next/image';
import { HOSPITAL as h } from '@/data/hospital';

/** The parts of the V Grand Healthcare page that only a hospital needs. */
export default function HospitalDetails() {
  const band = 'grid gap-x-14 gap-y-7 border-t border-night py-12 md:py-20 lg:grid-cols-[0.8fr_1.6fr]';
  const heading = '!text-[clamp(28px,2.9vw,42px)]';
  return (
    <>
      <section className={band}>
        <h2 className={heading}>Opening {h.opening}</h2>
        <div>
          <p className="lede max-w-[60ch]">{h.intro}</p>
          <p className="mt-4 max-w-[60ch]">Built by the team behind V Grand Infra homes, led by founder Vinod Kumar Talasila. A project of {h.company}. {h.address.join(', ')}.</p>
          <ol className="mt-9 border-t border-night/40">
            {h.progress.map((s, i) => (
              <li key={s.step} aria-current={s.now ? 'step' : undefined} className="flex items-center gap-5 border-b border-night/20 py-3.5">
                <span aria-hidden className={`floor h-11 w-11 text-[18px] ${s.now ? 'border-rust bg-rust text-white' : s.done ? 'border-leaf bg-leaf text-white' : ''}`}>{i + 1}</span>
                <span className="flex-1 text-[19px] font-semibold">{s.step}</span>
                <span className="text-right">{s.done ? 'Done' : s.now ? 'In progress now' : 'Coming up'}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={band}>
        <h2 className={heading}>Specialities planned</h2>
        <div>
          <p className="lede">The main care a family needs, under one roof in Ongole.</p>
          <ul className="mt-6 border-t border-night/40">
            {h.specialities.map((s) => (
              <li key={s.name} className="flex items-baseline justify-between gap-6 border-b border-night/20 py-3.5">
                <span className="text-[20px] font-semibold md:text-[23px]">{s.name}</span>
                <span lang="te" className="text-right text-[17px]">{s.te}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={band}>
        <h2 className={heading}>A hospital for Ongole</h2>
        <dl className="-mt-2">
          {h.points.map((p) => (
            <div key={p.title} className="border-b border-night/20 py-5 last:border-0">
              <dt className="text-[21px] font-semibold">{p.title}</dt>
              <dd className="mt-1.5 max-w-[60ch]">{p.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-t border-night py-12 md:py-20">
        <h2 className={heading}>How it could look</h2>
        <p className="mt-4 max-w-[62ch]">Concept pictures made from the plan: a 150-bed ward block over a two-floor outpatient and emergency wing. The final architect&apos;s design may differ.</p>
        <div className="mt-8 grid gap-3 md:grid-cols-3">
          {h.concepts.map((c) => <Image key={c.src} src={c.src} alt={c.alt} width={c.w} height={c.h} sizes="(max-width: 768px) 100vw, 33vw" className="w-full" />)}
        </div>
      </section>
    </>
  );
}
