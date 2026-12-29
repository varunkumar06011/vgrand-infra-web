'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

/** Site menu, footer and visitor tools: shown everywhere except the admin area. */
export default function PublicOnly({ children }: { children: ReactNode }) {
  return usePathname()?.startsWith('/admin') ? null : <>{children}</>;
}

/** Leaves room for the lift panel beside (or below) the page; the admin area has its own layout. */
export function PageFrame({ children }: { children: ReactNode }) {
  return <main className={usePathname()?.startsWith('/admin') ? undefined : 'pl-rail'}>{children}</main>;
}
