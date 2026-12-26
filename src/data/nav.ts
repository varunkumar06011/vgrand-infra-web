export interface NavProject {
  slug: string;
  name: string;
  note: string;
}

/** The three V Grand Infra projects (kept independent of the DB so the menu never breaks). */
export const navProjects: NavProject[] = [
  { slug: 'elite-homes', name: 'Elite Homes', note: '3 BHK gated community, Koppolu' },
  { slug: 'v-grand-tripura', name: 'Tripura', note: 'Affordable 2 BHK, Koppolu' },
  { slug: 'v-grand-healthcare', name: 'V Grand Healthcare', note: '150-bed hospital, Ongole' },
];

export interface Floor {
  floor: string;
  name: string;
  href: string;
}

/** The site as a building: every page is a floor, and the menu is the lift. Ground floor first. */
export const floors: Floor[] = [
  { floor: 'G', name: 'Home', href: '/' },
  { floor: '1', name: 'Projects', href: '/projects' },
  { floor: '2', name: 'Site updates', href: '/construction-updates' },
  { floor: '3', name: 'Gallery', href: '/gallery' },
  { floor: '4', name: 'About', href: '/about' },
  { floor: '5', name: 'Approvals', href: '/approvals' },
  { floor: '6', name: 'EMI', href: '/emi-calculator' },
  { floor: '7', name: 'Site visit', href: '/site-visit' },
  { floor: '8', name: 'Contact', href: '/contact' },
];

/** Which floor a page is on; null for pages that are not in the lift (legal pages). */
export function floorOf(pathname: string): Floor | null {
  if (pathname === '/') return floors[0];
  return floors.find((f) => f.href !== '/' && (pathname === f.href || pathname.startsWith(`${f.href}/`))) ?? null;
}
