import type { ReactNode } from 'react';
import GroupTheme from '@/components/group/GroupTheme';

export default function Layout({ children }: { children: ReactNode }) {
  return <GroupTheme>{children}</GroupTheme>;
}
