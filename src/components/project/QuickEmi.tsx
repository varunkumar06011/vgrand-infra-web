'use client';

import { useState } from 'react';
import Link from 'next/link';

const RATE = 8.75; // % a year, the same starting rate as the full calculator

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round(n));

/** Monthly instalment for this project's price. The full calculator has every slider. */
export default function QuickEmi({ priceLakhs, name }: { priceLakhs: number; name: string }) {
  const [down, setDown] = useState(20);
  const [years, setYears] = useState(20);

  const price = priceLakhs * 100000;
  const loan = price * (1 - down / 100);
  const n = years * 12;
  const i = RATE / 12 / 100;
  const emi = (loan * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);

  const range = (id: string, label: string, value: number, min: number, max: number, step: number, set: (v: number) => void, display: string) => (
    <div className="border-b border-night/25 py-5">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <label htmlFor={id}>{label}</label>
        <span className="text-[20px] font-semibold tabular-nums">{display}</span>
      </div>
      <input
        id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={display}
        onChange={(e) => set(Number(e.target.value))}
        className="range"
        style={{ '--pct': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
    </div>
  );

  return (
    <div className="grid gap-x-14 gap-y-8 xl:grid-cols-2">
      <div className="self-start border-t border-night">
        {range('qe-down', 'Down payment', down, 10, 50, 5, setDown, `${down}% (${inr(price * down / 100)})`)}
        {range('qe-years', 'Loan period', years, 5, 30, 1, setYears, `${years} years`)}
      </div>
      <div className="self-start">
        <p className="text-[18px]">Monthly EMI for {name}</p>
        <p className="mt-2 text-[clamp(38px,5vw,64px)] font-semibold leading-none tracking-tight tabular-nums [font-stretch:116%]">{inr(emi)}</p>
        <p className="mt-4 max-w-[46ch] text-[16px]">
          For a loan of {inr(loan)} at {RATE}% a year. Your bank&apos;s rate may differ, so treat this as an estimate.
        </p>
        <Link href={`/emi-calculator?price=${Math.round(priceLakhs)}`} className="btn btn-ghost mt-6">Open full calculator</Link>
      </div>
    </div>
  );
}
