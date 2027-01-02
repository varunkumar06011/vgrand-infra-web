import type { ReactNode } from 'react';

interface PageHeroProps {
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
}

/** Shared page header: the morning sky from the home page, and the title. */
export default function PageHero({ title, intro, children }: PageHeroProps) {
  return (
    <header className="relative bg-[linear-gradient(180deg,#bfd0ee_0%,#dcdfee_58%,#f5f6fb_100%)]">
      <div className="container-x pb-14 pt-14 md:pb-20 md:pt-24">
        <div className="min-w-0">
          <h1 className="max-w-[15ch] md:max-w-[17ch]">{title}</h1>
          {intro && <p className="lede mt-6 max-w-[56ch] text-night/85">{intro}</p>}
          {children}
        </div>
      </div>
    </header>
  );
}
