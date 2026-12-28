'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type Item = { id: string; label: string };

/**
 * Sticky bar of the page's sections, with the price and a visit button on the right.
 * Only sections that are actually on the page are listed, and the one in view is marked.
 */
export default function SectionNav({ items, summary }: { items: Item[]; summary?: string }) {
  const [present, setPresent] = useState<Item[]>([]);
  const [active, setActive] = useState('');

  useEffect(() => {
    const found = items.filter((i) => document.getElementById(i.id));
    setPresent(found);
    if (!found.length) return;

    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        const first = found.find((i) => seen.get(i.id));
        if (first) setActive(first.id);
      },
      { rootMargin: '-72px 0px -55% 0px' },
    );
    found.forEach((i) => io.observe(document.getElementById(i.id)!));
    return () => io.disconnect();
  }, [items]);

  if (present.length < 3) return null;

  return (
    <nav aria-label="On this page" className="sticky top-0 z-30 border-y border-night/20 bg-haze/95 backdrop-blur">
      <div className="container-x flex items-center justify-between gap-6">
        <ul className="-mx-1 flex min-w-0 gap-1 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {present.map((i) => (
            <li key={i.id} className="shrink-0">
              <a
                href={`#${i.id}`}
                aria-current={active === i.id ? 'true' : undefined}
                className={`block whitespace-nowrap px-3 py-3 text-[16px] transition-colors hover:text-rust ${active === i.id ? 'font-semibold text-rust shadow-[inset_0_-2px_0_currentColor]' : ''}`}
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="hidden shrink-0 items-center gap-5 lg:flex">
          {summary && <span className="text-[16px] font-semibold tabular-nums">{summary}</span>}
          <Link href="/site-visit" className="btn btn-primary !min-h-0 !py-2">Book a visit</Link>
        </div>
      </div>
    </nav>
  );
}
