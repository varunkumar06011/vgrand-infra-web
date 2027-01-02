export interface NavProject {
  slug: string;
  name: string;
  note: string;
}

/** The three V Grand Infra projects (kept independent of the DB so the menu never breaks). */
export const navProjects: NavProject[] = [
  { slug: 'elite-homes', name: 'Elite Homes', note: '3 BHK gated community, Koppolu' },
  { slug: 'v-grand-tripura', name: 'Tripura', note: '2 BHK, Koppolu' },
  { slug: 'v-grand-healthcare', name: 'V Grand Healthcare', note: '150-bed hospital, Ongole' },
];

export interface Floor {
  name: string;
  href: string;
}

/** The main pages, in menu order. */
export const floors: Floor[] = [
  { name: 'Home', href: '/' },
  { name: 'Projects', href: '/projects' },
  { name: 'Site updates', href: '/construction-updates' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'About', href: '/about' },
  { name: 'Approvals', href: '/approvals' },
  { name: 'Site visit', href: '/site-visit' },
  { name: 'Contact', href: '/contact' },
];

/** Which menu entry a page belongs to; null for pages that are not in the menu (legal pages). */
export function floorOf(pathname: string): Floor | null {
  if (pathname === '/') return floors[0];
  return floors.find((f) => f.href !== '/' && (pathname === f.href || pathname.startsWith(`${f.href}/`))) ?? null;
}
