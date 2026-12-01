import type { ReactNode } from 'react';

// The admin area must never appear in Google.
export const metadata = {
  robots: { index: false, follow: false },
};

export default function AdminSegmentLayout({ children }: { children: ReactNode }) {
  return children;
}
