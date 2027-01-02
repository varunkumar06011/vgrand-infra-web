'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type Lenis from 'lenis';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import type { EstateScene } from './scene';
import { whenIdle } from '@/lib/whenIdle';

export type EstateProject = {
  slug: string;
  name: string;
  line: string;
  facts: { label: string; value: string }[];
  note?: string;
  walk?: boolean;
  still: string;
};

/** where each project sits on the scroll, 0..1 */
const STOPS = [0.24, 0.585, 0.93];

/**
 * The opening of the home page: the three projects as one architect's model. Scrolling walks around
 * Elite Homes in the morning, raises Tripura at dusk, then V Grand Healthcare at night.
 *
 * The words are ordinary HTML and readable before any 3D arrives. three.js loads after the page is
 * interactive. With reduced motion, data saver, very little memory or no WebGL the same content is
 * shown as a plain page with still pictures of the models.
 */
export default function EstateHero({ projects }: { projects: EstateProject[] }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<EstateScene | null>(null);
  const [mode, setMode] = useState<'live' | 'still'>('live');
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(0);

  /* ---------------- load the model ---------------- */
  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    if (!window.matchMedia(MOTION_OK).matches || nav.connection?.saveData || (nav.deviceMemory ?? 8) < 2) {
      queueMicrotask(() => setMode('still'));
      return;
    }
    const mount = stage.current;
    if (!mount) return;
    let gone = false;
    let cancelIdle: () => void = () => {};
    let made: EstateScene | null = null;
    const small = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900;
    const ro = new ResizeObserver(() => made?.resize());
    let visible = true, paused = false;
    const sync = () => { if (visible && !paused && !document.hidden) made?.start(); else made?.stop(); };
    const io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; sync(); });
    // the full-screen walkthrough is open: leave the graphics card to it
    const onFlat = (e: Event) => { paused = !!(e as CustomEvent<boolean>).detail; sync(); };
    const onPoint = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') made?.point((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };

    (async () => {
      // wait for the page to finish loading and go quiet before fetching and building the 3D scene
      await new Promise<void>((resolve) => { cancelIdle = whenIdle(resolve); });
      if (gone) return;
      const { EstateScene: Scene } = await import('./scene');
      await document.fonts?.ready;
      if (gone) return;
      made = new Scene(mount, small);
      await made.warm();
      if (gone) { made.dispose(); return; }
      scene.current = made;
      ro.observe(mount); io.observe(mount);
      window.addEventListener('flat3d:open', onFlat);
      document.addEventListener('visibilitychange', sync);
      mount.parentElement?.addEventListener('pointermove', onPoint, { passive: true });
      sync();
      setReady(true);
    })().catch(() => { if (!gone) setMode('still'); });

    return () => {
      gone = true;
      cancelIdle();
      ro.disconnect(); io.disconnect();
      window.removeEventListener('flat3d:open', onFlat);
      document.removeEventListener('visibilitychange', sync);
      mount.parentElement?.removeEventListener('pointermove', onPoint);
      made?.dispose();
      scene.current = null;
    };
  }, []);

  /* ---------------- words and sky: tied to the scroll from the start ---------------- */
  useGSAP(() => {
    if (mode !== 'live' || !root.current) return;
    const q = gsap.utils.selector(root);
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.4,
        onUpdate: (s) => setNow(s.progress < 0.115 ? 0 : s.progress < 0.41 ? 1 : s.progress < 0.76 ? 2 : 3),
      },
    });
    const show = (sel: string, a: number, b: number | null) => {
      tl.fromTo(q(sel), { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.035 }, a);
      if (b !== null) tl.to(q(sel), { autoAlpha: 0, y: -36, duration: 0.035 }, b);
    };
    tl.to(q('[data-panel="0"]'), { autoAlpha: 0, y: -48, duration: 0.05 }, 0.065);
    show('[data-panel="1"]', 0.125, 0.37);
    show('[data-panel="2"]', 0.475, 0.715);
    show('[data-panel="3"]', 0.82, null);
    tl.fromTo(q('.sky-dusk'), { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.35);
    tl.fromTo(q('.sky-night'), { opacity: 0 }, { opacity: 1, duration: 0.13 }, 0.7);
    tl.fromTo(root.current, { '--ink': '#1b1d3a' }, { '--ink': '#ffffff', duration: 0.05 }, 0.75);
    tl.set({}, {}, 1);
  }, { dependencies: [mode], scope: root, revertOnUpdate: true });

  /* ---------------- the camera, the sun and the building work ---------------- */
  useGSAP(() => {
    const s = scene.current;
    if (!ready || !s || !root.current) return;
    const v = s.view;
    gsap.fromTo(v, { build0: 0 }, { build0: 1, duration: 2.4, ease: 'power1.inOut' });
    const ease = 'sine.inOut';
    gsap.timeline({ defaults: { ease }, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.7 } })
      // around Elite Homes
      .to(v, { yaw: -46, pitch: 15, zoom: 1.04, right: 0.24, down: 0.06, hour: 11, duration: 0.15 }, 0)
      .to(v, { yaw: -58, pitch: 19, zoom: 1.14, hour: 15, duration: 0.2 }, 0.15)
      // across to Tripura, which goes up as we arrive
      .to(v, { at: 1, duration: 0.13 }, 0.35)
      .to(v, { zoom: 0.86, duration: 0.065 }, 0.35)
      .to(v, { zoom: 1.02, duration: 0.065 }, 0.415)
      .to(v, { yaw: -48, pitch: 7, hour: 17.6, right: 0.2, down: 0.02, duration: 0.13 }, 0.35)
      .fromTo(v, { build1: 0 }, { build1: 1, duration: 0.15, ease: 'none' }, 0.39)
      .to(v, { yaw: -24, pitch: 10, zoom: 1.08, hour: 18.3, duration: 0.22 }, 0.48)
      // across to the hospital, lights coming on
      .to(v, { at: 2, duration: 0.13 }, 0.7)
      .to(v, { yaw: -40, pitch: 9, zoom: 1, hour: 20, duration: 0.13 }, 0.7)
      .fromTo(v, { build2: 0 }, { build2: 1, duration: 0.14, ease: 'none' }, 0.74)
      .to(v, { yaw: -24, pitch: 7, zoom: 1.06, duration: 0.17 }, 0.83);
    ScrollTrigger.refresh();
  }, { dependencies: [ready], scope: root });

  const goTo = (i: number) => {
    const el = root.current;
    if (!el) return;
    const y = el.offsetTop + STOPS[i] * (el.offsetHeight - window.innerHeight);
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.6 });
    else window.scrollTo({ top: y });
  };

  const intro = (
    <>
      <h1 className="max-w-[11ch] lg:max-w-[17ch]">Gated community flats in Koppolu, Ongole</h1>
      <p className="lede mt-5 max-w-[44ch] font-medium md:mt-6 lg:max-w-[40ch]">
        Elite Homes is the first gated community in Koppolu, next to the NH-16 highway. Quality construction, honest pricing and transparent timelines.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
        <Link href="/site-visit" className="btn btn-primary">Book a site visit</Link>
        <Link href="/projects" className="btn btn-dark">See the projects</Link>
      </div>
      <p className="mt-5 hidden text-[16px] md:block"><Link href="/approvals" className="link">RERA registered developer</Link></p>
    </>
  );

  const detail = (p: EstateProject) => (
    <>
      <h2 className="!text-[clamp(36px,5vw,76px)] !leading-[0.96]">{p.name}</h2>
      <p className="lede mt-3 max-w-[34ch] font-medium">{p.line}</p>
      <dl className="mt-5 grid max-w-[420px] grid-cols-2 gap-x-6 border-t border-current md:mt-7">
        {p.facts.map((f) => (
          <div key={f.label} className="border-b border-current py-2.5 md:py-3.5">
            <dt className="text-[15px] opacity-90">{f.label}</dt>
            <dd className="text-[19px] font-semibold leading-tight md:text-[23px]">{f.value}</dd>
          </div>
        ))}
      </dl>
      {p.note && <p className="mt-3 max-w-[42ch] text-[15px]">{p.note}</p>}
      <div className="mt-5 flex flex-wrap gap-3 md:mt-7">
        <Link href={`/projects/${p.slug}`} className="btn btn-primary">See {p.name}</Link>
        {p.walk && <Link href={`/projects/${p.slug}?tour=open`} className="btn btn-dark">Walk through the flat</Link>}
      </div>
    </>
  );

  // on phones the words sit over the model: fade the sky back in behind them (morning, dusk, night)
  const fade = [
    'max-lg:bg-[linear-gradient(0deg,#ebe6ee_74%,rgba(235,230,238,0)_100%)] max-lg:pt-20',
    'max-lg:bg-[linear-gradient(0deg,#f2c0a8_74%,rgba(242,192,168,0)_100%)] max-lg:pt-20',
    'max-lg:bg-[linear-gradient(0deg,#2b2f5e_74%,rgba(43,47,94,0)_100%)] max-lg:pt-20',
  ];

  if (mode === 'still') {
    const sky = ['sky-morning text-night', 'sky-dusk text-night', 'sky-night text-white on-night'];
    return (
      <section aria-label="V Grand Infra projects">
        <div className="sky-morning"><div className="container-x py-16 md:py-24">{intro}</div></div>
        {projects.map((p, i) => (
          <div key={p.slug} className={sky[i] ?? sky[0]}>
            <div className="container-x grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.4fr]">
              <div>{detail(p)}</div>
              <Image src={p.still} alt={`Scale model of ${p.name}`} width={1600} height={800} sizes="(max-width: 1024px) 100vw, 60vw" />
            </div>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={root} aria-label="V Grand Infra projects" className="relative h-[620svh]" style={{ '--ink': '#1b1d3a' } as React.CSSProperties}>
      <div className="sticky top-0 h-[100svh] overflow-hidden text-[color:var(--ink)]">
        <div className="sky-morning absolute inset-0" />
        <div className="sky-dusk absolute inset-0 opacity-0" />
        <div className="sky-night absolute inset-0 opacity-0" />
        <div ref={stage} role="img" aria-label="Scale model of the V Grand Infra projects" className={`absolute inset-0 transition-opacity duration-500 ${ready ? '' : 'opacity-0'}`} />

        <div className="pointer-events-none absolute inset-0">
          <div data-panel="0" className={`container-x absolute inset-x-0 bottom-dock pb-[22px] lg:bottom-auto lg:top-[7.5vh] lg:pb-0 ${fade[0]}`}>
            <div className="pointer-events-auto w-fit">{intro}</div>
          </div>
          {projects.map((p, i) => (
            <div key={p.slug} data-panel={i + 1} className={`container-x invisible absolute inset-x-0 bottom-dock pb-[22px] opacity-0 lg:bottom-auto lg:top-[15vh] lg:pb-0 ${fade[i]}`}>
              <div className="pointer-events-auto w-fit max-w-[470px]">{detail(p)}</div>
            </div>
          ))}
        </div>

        {/* jump straight to a project */}
        <nav aria-label="Projects in the model" className="container-x absolute inset-x-0 top-0 lg:bottom-0 lg:top-auto">
          <ul className="flex gap-5 py-4 md:gap-9 lg:py-7">
            {projects.map((p, i) => (
              <li key={p.slug}>
                <button type="button" onClick={() => goTo(i)} aria-current={now === i + 1 ? 'true' : undefined} className="group py-1.5 text-left text-[15px] font-semibold md:text-[17px]">
                  {p.name}
                  <span aria-hidden className={`mt-1 block h-[2px] origin-left bg-current transition-transform duration-500 ${now === i + 1 ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'}`} />
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
