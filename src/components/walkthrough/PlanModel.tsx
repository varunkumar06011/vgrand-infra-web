'use client';

import { useRef } from 'react';
import PlanSvg from '@/components/flat3d/PlanSvg';
import type { PlanId } from '@/components/flat3d/plans';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

const SLICES = 18;
const mix = (t: number) => `rgb(${[122, 126, 168].map((v, i) => Math.round(v + ([245, 246, 251][i] - v) * t)).join(' ')})`;

/**
 * The flat's own floor plan, as a drawing that tips back and grows walls while you scroll to it.
 * It is the same plan stacked in slices with CSS 3D: no canvas and no model file to download.
 */
export default function PlanModel({ plan, className = '' }: { plan: PlanId; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const board = root.current?.querySelector('[data-board]');
    const slices = gsap.utils.toArray<HTMLElement>('[data-slice]', root.current);
    if (!board) return;
    const height = () => (root.current?.offsetHeight ?? 500) * 0.0042;
    const up = { rotateX: 54, rotateZ: -38, scale: 1.2 };
    if (!window.matchMedia(MOTION_OK).matches) {
      gsap.set(board, up);
      gsap.set(slices, { z: (i) => (i + 1) * height() });
      return;
    }
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'center 45%', scrub: 0.5, invalidateOnRefresh: true }, defaults: { ease: 'none' } })
      .fromTo(board, { rotateX: 0, rotateZ: 0, scale: 0.9 }, { ...up, duration: 1 }, 0)
      .fromTo(slices, { z: 0 }, { z: (i) => (i + 1) * height(), duration: 0.65 }, 0.35);
  }, { scope: root });

  return (
    <div ref={root} className={`relative [perspective:1800px] ${className}`}>
      <div data-board className="absolute inset-0 [transform-style:preserve-3d]">
        <PlanSvg plan={plan} className="absolute inset-0 h-full w-full" />
        {Array.from({ length: SLICES }, (_, i) => (
          <div key={i} data-slice className="absolute inset-0">
            <PlanSvg plan={plan} wallsOnly wallColor={mix(i === SLICES - 1 ? 1 : (i / SLICES) * 0.55)} className="h-full w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
