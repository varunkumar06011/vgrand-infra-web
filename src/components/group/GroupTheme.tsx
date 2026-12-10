import { Fraunces } from 'next/font/google';
import type { ReactNode } from 'react';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-group-heading', display: 'swap' });

/**
 * The look of the V Grand Groups, restaurant and healthcare pages. Their styles live in
 * globals.css under `.vg-pages`, so the rest of the site is not affected.
 */
export default function GroupTheme({ children }: { children: ReactNode }) {
  return <div className={`vg-pages ${fraunces.variable}`}>{children}</div>;
}
