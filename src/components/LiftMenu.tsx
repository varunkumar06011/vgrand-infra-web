'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronsUpDown, Mail, Phone, X } from 'lucide-react';
import EnquireModal from './EnquireModal';
import Logo from './Logo';
import WhatsAppButton from './whatsapp/WhatsAppButton';
import { floorOf, floors, navProjects } from '@/data/nav';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';
import { SITE_EMAIL, SITE_PHONE_DISPLAY, SITE_PHONE_TEL, SITE_WHATSAPP_NUMBER } from '@/lib/site';

type GalleryLink = { slug: string; name: string };

/** Projects that have a photo gallery, loaded once, the first time someone opens that floor. */
function useGalleryProjects() {
  const [projects, setProjects] = useState<GalleryLink[]>([]);
  const asked = useRef(false);
  const load = useCallback(() => {
    if (asked.current) return;
    asked.current = true;
    fetch('/api/construction-gallery?projects=1')
      .then((r) => (r.ok ? r.json() : { projects: [] }))
      .then((d) => setProjects(Array.isArray(d.projects) ? d.projects : []))
      .catch(() => setProjects([]));
  }, []);
  return { projects, load };
}

/** What opens beside a floor on the wide-screen panel. */
function Corridor({ links }: { links: { href: string; name: string; note?: string }[] }) {
  if (!links.length) return null;
  return (
    <div className="invisible absolute bottom-0 left-full w-[300px] -translate-x-2 bg-night-800 opacity-0 transition-[opacity,transform,visibility] duration-200 group-focus-within:visible group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-x-0 group-hover:opacity-100">
      <ul className="py-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="block px-6 py-3 transition-colors hover:bg-night-700">
              <span className="block text-[18px] font-semibold leading-tight">{l.name}</span>
              {l.note && <span className="mt-0.5 block text-[15px] leading-snug text-white/80">{l.note}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The site menu is a lift. Wide screens get the shaft: every page is a floor, and the car rides to the
 * floor you point at and rests at the one you are on. Small screens get a dock with a "you are here"
 * button; pressing it closes the lift doors over the page and shows the floor directory.
 */
export default function LiftMenu() {
  const pathname = usePathname();
  const here = floorOf(pathname);
  const [doors, setDoors] = useState(false);
  const [enquire, setEnquire] = useState(false);
  const gallery = useGalleryProjects();

  /* ---------------- the car on the shaft ---------------- */
  const shaft = useRef<HTMLOListElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const placed = useRef(false);

  const ride = useCallback((href: string | undefined, instant = false) => {
    const el = href ? shaft.current?.querySelector<HTMLElement>(`[data-floor="${href}"]`) : null;
    if (!car.current) return;
    if (!el) { gsap.to(car.current, { autoAlpha: 0, duration: 0.2 }); return; }
    const calm = !window.matchMedia(MOTION_OK).matches;
    gsap.to(car.current, { y: el.offsetTop, height: el.offsetHeight, autoAlpha: 1, duration: instant || calm ? 0 : 0.55, ease: 'power3.inOut', overwrite: true });
  }, []);

  useEffect(() => {
    ride(here?.href, !placed.current);
    placed.current = true;
    const onResize = () => ride(here?.href, true);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [here?.href, ride]);

  /* ---------------- the doors on small screens ---------------- */
  const cabin = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(() => {
    if (!doors || !cabin.current) return;
    const calm = !window.matchMedia(MOTION_OK).matches;
    tl.current = gsap.timeline({ onReverseComplete: () => setDoors(false) })
      .fromTo('[data-door="l"]', { xPercent: -100 }, { xPercent: 0, duration: 0.45, ease: 'power3.inOut' }, 0)
      .fromTo('[data-door="r"]', { xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: 'power3.inOut' }, 0)
      .fromTo('[data-cabin]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0.36);
    if (calm) tl.current.progress(1);
    cabin.current.querySelector<HTMLElement>('[data-first]')?.focus({ preventScroll: true });
  }, { dependencies: [doors], scope: cabin });

  const openDoors = useCallback(() => {
    if (!tl.current) { setDoors(false); return; }
    if (window.matchMedia(MOTION_OK).matches) tl.current.timeScale(1.4).reverse();
    else setDoors(false);
    opener.current?.focus({ preventScroll: true });
  }, []);

  // arriving on a new page opens the doors again
  const arrived = useRef(pathname);
  useEffect(() => {
    if (arrived.current === pathname) return;
    arrived.current = pathname;
    if (doors) queueMicrotask(openDoors);
  }, [pathname, doors, openDoors]);

  useEffect(() => {
    if (!doors) return;
    gallery.load();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { openDoors(); return; }
      if (e.key !== 'Tab' || !cabin.current) return;
      const items = [...cabin.current.querySelectorAll<HTMLElement>('a, button')];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [doors, openDoors, gallery]);

  const projectLinks = navProjects.map((p) => ({ href: `/projects/${p.slug}`, name: p.name, note: p.note }));
  const galleryLinks = gallery.projects.map((p) => ({ href: `/construction-updates/${p.slug}`, name: p.name }));

  return (
    <>
      {/* ================= wide screens: the shaft ================= */}
      <header className="on-night fixed inset-y-0 left-0 z-[1000] hidden w-rail flex-col bg-night text-white lg:flex">
        <Link href="/" aria-label="V Grand Infra, home" className="grid h-[104px] shrink-0 place-items-center overflow-hidden">
          <Logo size={92} />
        </Link>
        <nav aria-label="Main" className="relative min-h-0 flex-1" onMouseLeave={() => ride(here?.href)}>
          <ol ref={shaft} className="relative flex h-full flex-col-reverse justify-start">
            <div ref={car} aria-hidden className="absolute inset-x-0 top-0 bg-rust opacity-0" />
            {floors.map((f) => {
              const active = here?.href === f.href;
              const corridor = f.href === '/projects' ? projectLinks : f.href === '/construction-updates' ? galleryLinks : [];
              return (
                <li
                  key={f.href}
                  data-floor={f.href}
                  className="group relative min-h-0 max-h-[78px] flex-1"
                  onMouseEnter={() => { ride(f.href); if (f.href === '/construction-updates') gallery.load(); }}
                  onFocus={() => { ride(f.href); if (f.href === '/construction-updates') gallery.load(); }}
                  onBlur={() => ride(here?.href)}
                >
                  <Link href={f.href} aria-current={active ? 'page' : undefined} className="flex h-full flex-col items-center justify-center gap-1 !outline-offset-[-4px]">
                    <span aria-hidden className="text-[21px] font-semibold leading-none tabular-nums [font-stretch:120%]">{f.floor}</span>
                    <span className="text-[14px] font-medium leading-none">{f.name}</span>
                  </Link>
                  <Corridor links={corridor} />
                </li>
              );
            })}
          </ol>
        </nav>
        <a href={`tel:${SITE_PHONE_TEL}`} aria-label={`Call ${SITE_PHONE_DISPLAY}`} className="flex h-[68px] shrink-0 flex-col items-center justify-center gap-1 border-t border-white/20 transition-colors hover:bg-night-700">
          <Phone size={20} aria-hidden />
          <span className="text-[14px] font-medium leading-none">Call us</span>
        </a>
        <button type="button" onClick={() => setEnquire(true)} className="h-16 shrink-0 bg-white text-[17px] font-semibold text-night transition-colors hover:bg-timber-300">
          Enquire
        </button>
      </header>

      {/* ================= small screens: the dock ================= */}
      <header className="on-night fixed inset-x-0 bottom-0 z-[1000] flex h-dock items-stretch bg-night pb-[env(safe-area-inset-bottom)] text-white lg:hidden">
        <Link href="/" aria-label="V Grand Infra, home" className="hidden w-[56px] shrink-0 place-items-center overflow-hidden min-[360px]:grid">
          <Logo size={54} />
        </Link>
        <button
          ref={opener}
          type="button"
          onClick={() => setDoors(true)}
          aria-expanded={doors}
          aria-label={`Menu. You are on ${here?.name ?? 'this page'}`}
          className="flex min-w-0 flex-1 items-center gap-2.5 px-2 text-left"
        >
          <span className="floor h-9 w-9 text-[17px]" aria-hidden>{here?.floor ?? 'G'}</span>
          <span className="min-w-0 truncate text-[17px] font-semibold">Menu</span>
          <ChevronsUpDown size={18} className="hidden shrink-0 text-white/80 min-[360px]:block" aria-hidden />
        </button>
        <a href={`tel:${SITE_PHONE_TEL}`} aria-label={`Call ${SITE_PHONE_DISPLAY}`} className="grid w-[52px] shrink-0 place-items-center border-l border-white/15 transition-colors hover:bg-night-700"><Phone size={22} aria-hidden /></a>
        <WhatsAppButton variant="dock" phoneNumber={SITE_WHATSAPP_NUMBER} />
        <button type="button" onClick={() => setEnquire(true)} className="shrink-0 bg-rust px-4 text-[17px] font-semibold">Enquire</button>
      </header>

      {doors && (
        <div ref={cabin} role="dialog" aria-modal="true" aria-label="Menu" className="on-night fixed inset-0 z-[1100] text-white lg:hidden">
          <div data-door="l" className="absolute inset-y-0 left-0 w-1/2 border-r border-night-900 bg-night-800" />
          <div data-door="r" className="absolute inset-y-0 right-0 w-1/2 bg-night-800" />
          <div data-cabin data-lenis-prevent className="invisible absolute inset-0 flex flex-col overflow-y-auto overscroll-contain px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-4">
            <div className="flex items-center justify-between">
              <Logo size={76} className="-ml-3" />
              <button data-first type="button" onClick={openDoors} aria-label="Close menu" className="floor h-12 w-12"><X size={22} /></button>
            </div>
            <nav aria-label="Main" className="mt-auto pt-4">
              <ol className="flex flex-col-reverse">
                {floors.map((f) => {
                  const active = here?.href === f.href;
                  return (
                    <li key={f.href}>
                      <Link
                        href={f.href}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => { if (active) openDoors(); }}
                        className="flex items-center gap-4 py-[7px]"
                      >
                        <span aria-hidden className={`floor h-10 w-10 text-[18px] ${active ? '!border-rust bg-rust' : ''}`}>{f.floor}</span>
                        <span className="text-[24px] font-semibold leading-none [font-stretch:112%]">{f.name}</span>
                      </Link>
                      {f.href === '/projects' && (
                        <ul className="mb-1 ml-14 flex flex-wrap gap-x-5">
                          {projectLinks.map((p) => (
                            <li key={p.href}><Link href={p.href} className="block py-2 text-[16px] text-white/85 underline decoration-white/40 underline-offset-4">{p.name}</Link></li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <a href={`tel:${SITE_PHONE_TEL}`} className="btn btn-light !px-3"><Phone size={17} /> Call us</a>
              <a href={`mailto:${SITE_EMAIL}`} className="btn btn-outline !px-3"><Mail size={17} /> Email</a>
            </div>
          </div>
        </div>
      )}

      <EnquireModal isOpen={enquire} onClose={() => setEnquire(false)} />
    </>
  );
}
