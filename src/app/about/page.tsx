import Link from 'next/link';
import PageHero from '@/components/ui/PageHero';
import LouvreImage from '@/components/ui/LouvreImage';

export const metadata = {
  title: 'About Us | V Grand Infra | Trusted Builder in Ongole',
  description: 'V Grand Infra, trusted real estate developer in Ongole since 2025. Founded by Vinod Kumar Talasila. Building quality homes for every family in Andhra Pradesh.',
  keywords: 'best builder ongole, trusted real estate ongole, v grand infra about, vinod kumar talasila, construction company ongole andhra pradesh',
  alternates: { canonical: 'https://vgrandgroup.com/about' },
};

const life = [
  { when: 'Age 15', what: 'T. Vinod Kumar was raised in a humble, lower middle-class family by his parents, Sri Talasila Satyanarayana and Smt. Jayasree. He began working beside his father at 15, learning what effort, integrity and sacrifice really mean before he ever entered a classroom.' },
  { when: '2007', what: 'He completed his Electrical Engineering and went on to gain international exposure in New Zealand.' },
  { when: '2010', what: 'Back in India, under the guidance of his mentor Sri Chirumamilla Rambabu garu, he built a strong reputation in the granite mining industry for precision, reliability and zero compromise on quality.' },
  { when: '2016', what: 'He brought the same dedication to hospitality with V Grand Family Restaurant in Ongole, now one of the city’s most trusted dining names.' },
  { when: '2025', what: 'V Grand Infra was born out of a deeply personal emotion.' },
];

const values = [
  { title: 'Uncompromised quality', body: "A home protects your family's future. By sourcing proven, premium materials and keeping strict engineering checks at every stage, we build structures meant to stand safely for generations." },
  { title: 'Absolute transparency', body: 'Your trust is our greatest asset. With straightforward, fixed pricing, clear legal documents and honest construction updates, you are fully informed at every step, with zero hidden surprises.' },
  { title: 'Punctual delivery', body: 'We respect your time and the financial planning behind your investment. Handing over your keys on schedule is not just a commercial deadline; it is a sacred commitment we work hard to keep.' },
  { title: 'A humble approach', body: 'We never forget that we are building for real people, not just executing blueprints. Every decision is guided by a sincere wish to make buying your home simple, respectful and deeply rewarding.' },
];

const numbers = [
  { value: '60+', label: 'apartments built' },
  { value: '3', label: 'projects, all RERA registered' },
  { value: '25+', label: 'years of experience' },
  { value: '2025', label: 'established' },
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="A foundation built on trust. A home built for life.">
        <div className="mt-7 grid max-w-[62ch] gap-4 text-[18px] md:text-[20px]">
          <p>For most of us, a home is the biggest dream we will ever work for. It holds our savings, our sacrifices and our hopes for the future. At V Grand Infra, we do not just see brick and mortar; we see the trust you place in our hands.</p>
          <p>We were founded on a simple, unchanging truth: quality construction, honest pricing and transparent timelines should never be a luxury you have to beg for. They are your right. From the foundation steel to the final coat of paint, we build with the integrity that keeps your family safe, proud and secure for generations.</p>
        </div>
      </PageHero>

      <section className="pb-20 pt-6 md:pb-32">
        <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <figure className="w-full max-w-[440px] lg:sticky lg:top-12 lg:self-start">
            <LouvreImage src="/images/founder.webp" alt="Vinod Kumar Talasila, founder of V Grand Infra" sizes="(max-width: 1024px) 90vw, 440px" slats={9} className="aspect-[4/5]" />
            <figcaption className="mt-3">Vinod Kumar Talasila, founder</figcaption>
          </figure>
          <div>
            <h2>A legacy of quality and trust</h2>
            <ol className="mt-10 border-t border-night">
              {life.map((l) => (
                <li key={l.when} className="grid gap-x-8 gap-y-1 border-b border-night/25 py-6 sm:grid-cols-[120px_1fr]">
                  <span className="text-[24px] font-semibold leading-tight tabular-nums [font-stretch:112%]">{l.when}</span>
                  <p className="max-w-[56ch] text-[18px]">{l.what}</p>
                </li>
              ))}
            </ol>
            <h3 className="mt-14 !text-[clamp(26px,2.6vw,38px)]">From living the struggle to building the dream</h3>
            <p className="mt-5 max-w-[62ch] text-[18px]">Vinod has lived the struggles of middle-class families: paying rent, compromising on cramped living spaces, and silently dreaming of a permanent roof for his family. Because he has walked in those exact shoes, V Grand Infra works differently. We do not see construction as just a business of brick and cement. For us, it is a sacred responsibility.</p>
            <p className="mt-4 max-w-[62ch] text-[18px]">Our mission is simple: to build safe, rock-solid homes that ordinary families can genuinely afford, be immensely proud of, and safely pass down to the next generation.</p>
          </div>
        </div>
      </section>

      <section className="section on-night bg-night text-white">
        <figure className="container-x">
          <blockquote className="max-w-[28ch] text-[clamp(27px,3.9vw,56px)] font-semibold leading-[1.12] tracking-tight [font-stretch:108%]">
            “I know what it takes for a family to save up for a home. Every project we build carries my family’s name and my personal word.”
          </blockquote>
          <p className="lede mt-8 max-w-[56ch]">We promise you quality you can see with your eyes, honesty you can feel in our pricing, and the secure home your family truly deserves.</p>
          <figcaption className="mt-6 text-[18px] text-timber-300">T. Vinod Kumar, founder, V Grand Infra</figcaption>
        </figure>
      </section>

      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <h2 className="lg:sticky lg:top-12 lg:self-start">What we hold ourselves to</h2>
          <dl>
            {values.map((v) => (
              <div key={v.title} className="border-t border-night/40 py-7 md:py-9">
                <dt className="text-[23px] font-semibold leading-tight md:text-[28px]">{v.title}</dt>
                <dd className="mt-3 max-w-[58ch] text-[18px]">{v.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section bg-haze">
        <div className="container-x">
          <h2 className="max-w-[16ch]">Twenty-five years of earned trust</h2>
          <p className="lede mt-7 max-w-[64ch]">For the past 25 years, our journey across different fields has been shaped by the trust of the people. Whether managing large-scale granite mining or welcoming families to the V Grand Family Restaurant in Ongole and Kandukur, we have learned that long-term success only comes from absolute honesty.</p>
          <p className="mt-4 max-w-[64ch] text-[18px]">V Grand Infra is the natural extension of this 25-year legacy. We bring the same grounded values, strict quality controls and humble dedication to real estate, so your hard-earned investment is entirely safe with us.</p>
          <dl className="mt-14 border-t border-night">
            {numbers.map((n) => (
              <div key={n.label} className="grid grid-cols-[minmax(130px,0.42fr)_1fr] items-baseline gap-6 border-b border-night/25 py-4 md:py-5">
                <dd className="order-first text-[clamp(34px,4.4vw,64px)] font-semibold leading-none tabular-nums tracking-tight [font-stretch:116%]">{n.value}</dd>
                <dt className="text-[18px] md:text-[22px]">{n.label}</dt>
              </div>
            ))}
          </dl>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/projects" className="btn btn-primary">See the projects</Link>
            <Link href="/site-visit" className="btn btn-ghost">Book a site visit</Link>
          </div>
        </div>
      </section>
    </>
  );
}
