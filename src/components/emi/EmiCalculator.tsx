'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

const presets = [
  { name: 'Tripura', price: 36 },
  { name: 'Elite Homes', price: 76 },
];

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round(n));

function Slider({
  id, label, value, min, max, step, onChange, display,
}: {
  id: string; label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; display: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="border-b border-night/25 py-6">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[18px]">{label}</label>
        <span className="text-right text-[21px] font-semibold md:text-[25px]">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range"
        style={{ '--pct': `${pct}%` } as React.CSSProperties}
      />
    </div>
  );
}

export default function EmiCalculator() {
  const [priceL, setPriceL] = useState(50);       // property price, in lakhs
  const [downPct, setDownPct] = useState(20);     // down payment %
  const [rate, setRate] = useState(8.75);         // % p.a.
  const [years, setYears] = useState(20);

  // opened from a project page: start from that project's price (?price=36)
  useEffect(() => {
    const p = Number(new URLSearchParams(window.location.search).get('price'));
    if (p >= 10 && p <= 150) setPriceL(Math.round(p));
  }, []);

  const r = useMemo(() => {
    const price = priceL * 100000;
    const loan = price * (1 - downPct / 100);
    const n = years * 12;
    const i = rate / 12 / 100;
    const emi = i === 0 ? loan / n : (loan * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
    const total = emi * n;
    return { price, loan, emi, total, interest: total - loan, down: price - loan };
  }, [priceL, downPct, rate, years]);

  const loanShare = r.total ? (r.loan / r.total) * 100 : 100;

  return (
    <div className="grid gap-12 tabular-nums lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
      <div>
        <div className="flex flex-wrap items-center gap-3 border-b border-night pb-6">
          <span className="mr-2 text-[18px]">Start from a project</span>
          {presets.map((p) => (
            <button
              key={p.name}
              type="button"
              aria-pressed={priceL === p.price}
              onClick={() => setPriceL(p.price)}
              className={`btn !min-h-[44px] !px-4 !py-2 ${priceL === p.price ? 'btn-dark' : 'btn-ghost'}`}
            >
              {p.name}, ₹{p.price} lakhs
            </button>
          ))}
        </div>

        <Slider id="price" label="Property price" value={priceL} min={10} max={150} step={1} onChange={setPriceL} display={`₹${priceL} lakhs`} />
        <Slider id="down" label="Down payment" value={downPct} min={10} max={80} step={5} onChange={setDownPct} display={`${downPct}% (${inr(r.down)})`} />
        <Slider id="rate" label="Interest rate, per year" value={rate} min={6} max={14} step={0.05} onChange={setRate} display={`${rate.toFixed(2)}%`} />
        <Slider id="years" label="Loan tenure" value={years} min={5} max={30} step={1} onChange={setYears} display={`${years} years`} />

        <p className="mt-6 max-w-[62ch] text-[16px]">
          Estimates only. Actual rates, eligibility and charges depend on your bank. Down payment, registration and other charges are not included.
        </p>
      </div>

      <div className="on-night self-start bg-night p-7 text-white md:p-10 lg:sticky lg:top-10">
        <p className="text-[18px]">Your monthly EMI</p>
        <p className="mt-2 text-[clamp(42px,4.8vw,68px)] font-semibold leading-none tracking-tight [font-stretch:112%]" aria-live="polite">{inr(r.emi)}</p>

        {/* what the total is made of */}
        <div aria-hidden className="mt-10 flex h-14 w-full overflow-hidden">
          <div className="bg-timber-300 transition-[width] duration-300" style={{ width: `${loanShare}%` }} />
          <div className="flex-1 bg-rust" />
        </div>
        <dl className="mt-4">
          <div className="flex items-center justify-between gap-4 border-b border-white/25 py-3.5"><dt className="flex items-center gap-3"><i aria-hidden className="h-4 w-4 bg-timber-300" />Loan amount</dt><dd className="text-[20px] font-semibold">{inr(r.loan)}</dd></div>
          <div className="flex items-center justify-between gap-4 border-b border-white/25 py-3.5"><dt className="flex items-center gap-3"><i aria-hidden className="h-4 w-4 bg-rust" />Total interest</dt><dd className="text-[20px] font-semibold">{inr(r.interest)}</dd></div>
          <div className="flex items-center justify-between gap-4 py-3.5"><dt>Total payable</dt><dd className="text-[20px] font-semibold">{inr(r.total)}</dd></div>
        </dl>
        <Link href="/site-visit" className="btn btn-light mt-6 w-full">Book a site visit</Link>
      </div>
    </div>
  );
}
