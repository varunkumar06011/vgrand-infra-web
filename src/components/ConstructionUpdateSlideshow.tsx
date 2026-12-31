'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import Lightbox, { isVideo, type Shot } from '@/components/ui/Lightbox';
import LazyVideo from '@/components/ui/LazyVideo';

interface UpdateImage {
  id: number;
  image_url: string;
  label?: string;
  created_at: string;
}

interface Props {
  projectId: number | string;
  initialImages?: UpdateImage[];
}

/** Construction photos on a project page: a strip to swipe through; each opens full screen. */
export default function ConstructionUpdateSlideshow({ projectId, initialImages }: Props) {
  const [images, setImages] = useState<UpdateImage[]>(initialImages || []);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/construction-updates?project_id=${projectId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) return;
        const apiIds = new Set(data.map((d: UpdateImage) => d.id));
        setImages([...(initialImages || []).filter((img) => !apiIds.has(img.id)), ...data]);
      })
      .catch(console.error);
  }, [projectId, initialImages]);

  const shots: Shot[] = useMemo(
    () => images.map((img, i) => ({ src: img.image_url, alt: (img.label || `Construction update ${i + 1}`).replace(' – ', ', ') })),
    [images]
  );
  if (!images.length) return null;

  return (
    <section id="updates" className="border-t border-night py-12 md:py-20">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 className="!text-[clamp(28px,2.9vw,42px)]">On site now</h2>
        <Link href="/construction-updates" className="link text-[17px]">See daily updates</Link>
      </div>
      <ul data-lenis-prevent-touch className="-mx-5 mt-8 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-4 md:mx-0 md:scroll-px-0 md:px-0">
        {shots.map((s, i) => (
          <li key={`${s.src}-${i}`} className="w-[78vw] shrink-0 snap-start sm:w-[420px]">
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open ${s.alt}`} className="group block w-full text-left">
              <span className="relative block aspect-[16/10] overflow-hidden bg-haze-200">
                {isVideo(s.src) ? (
                  <>
                    <LazyVideo src={s.src} className="h-full w-full object-cover" />
                    <span aria-hidden className="absolute bottom-3 left-3 grid h-12 w-12 place-items-center rounded-full bg-night text-white"><Play size={20} fill="currentColor" /></span>
                  </>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                )}
              </span>
              <span className="mt-2.5 block text-[16px]">{s.alt}</span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox shots={shots} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
