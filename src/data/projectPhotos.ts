export interface ProjectPhoto { src: string; alt: string; caption: string }

/** Pictures already on the site, grouped by project, for the swipe strip on each project page. */
export const PROJECT_PHOTOS: Record<string, ProjectPhoto[]> = {
  'elite-homes': [
    { src: '/images/elite-homes.webp', alt: 'Elite Homes clubhouse and apartments at dusk', caption: 'Elite Homes at dusk' },
    { src: '/images/elite-pool.webp', alt: 'Swimming pool and terrace garden at the Elite Homes clubhouse', caption: 'Swimming pool and terrace garden' },
    { src: '/images/elite construction update 1 .jpeg', alt: 'Elite Homes under construction, update 1', caption: 'On site: construction update 1' },
    { src: '/images/elite construction update 2  copy.jpeg', alt: 'Elite Homes under construction, update 2', caption: 'On site: construction update 2' },
  ],
  'v-grand-tripura': [
    { src: '/images/tripura-dusk.webp', alt: 'Tripura apartments at dusk', caption: 'Tripura at dusk' },
    { src: '/images/tripura construction update 1.jpeg', alt: 'Tripura under construction, update 1', caption: 'On site: construction update 1' },
    { src: '/images/tripura construction update 2.jpeg', alt: 'Tripura under construction, update 2', caption: 'On site: construction update 2' },
    { src: '/images/tripura construction update.png', alt: 'Tripura under construction', caption: 'On site: construction update' },
  ],
};
