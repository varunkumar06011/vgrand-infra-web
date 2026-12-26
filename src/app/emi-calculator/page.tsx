import type { Metadata } from 'next';
import PageHero from '@/components/ui/PageHero';
import EmiCalculator from '@/components/emi/EmiCalculator';
import { bankPartners } from '@/data/banks';

export const metadata: Metadata = {
  title: 'Home Loan EMI Calculator | V Grand Infra Ongole',
  description:
    'Plan your home loan. Calculate the monthly EMI, total interest and total payable for flats in Ongole with V Grand Infra.',
  alternates: { canonical: 'https://vgrandgroup.com/emi-calculator' },
};

export default function EmiCalculatorPage() {
  return (
    <>
      <PageHero title="Home loan EMI calculator" intro="Move the sliders to see your monthly EMI and what you will pay in total." />
      <section className="pb-24 pt-2 md:pb-36">
        <div className="container-x">
          <EmiCalculator />

          {/* Appears only once real bank partners are added in src/data/banks.ts */}
          {bankPartners.length > 0 && (
            <div className="mt-20">
              <h2 className="!text-[clamp(26px,2.6vw,38px)]">Home loan partners</h2>
              <ul className="mt-5 flex flex-wrap gap-x-10 gap-y-3 text-[21px] font-semibold">
                {bankPartners.map((b) => <li key={b.name}>{b.name}</li>)}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
