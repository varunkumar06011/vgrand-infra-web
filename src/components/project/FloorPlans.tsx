'use client';

import { useState } from 'react';
import PlanSvg from '@/components/flat3d/PlanSvg';
import { PLANS, sqft, type PlanId } from '@/components/flat3d/plans';

const TABS: PlanId[] = ['east', 'west'];

/**
 * 2D floor plan with every room size, East or West facing. Drawn from the same plan data as the
 * 3D walkthrough, so the plan and the walkthrough always agree.
 */
export default function FloorPlans() {
  const [id, setId] = useState<PlanId>('east');
  const plan = PLANS[id];
  const rooms = plan.rooms.filter((r) => r.kind !== 'service' && r.kind !== 'passage');

  return (
    <div>
      <div role="tablist" aria-label="Facing" className="mb-8 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={id === t}
            onClick={() => setId(t)}
            className={`btn ${id === t ? 'btn-dark' : 'btn-ghost'}`}
          >
            {PLANS[t].label}
          </button>
        ))}
      </div>
      <div className="grid gap-x-12 gap-y-8 md:grid-cols-[minmax(240px,0.8fr)_1.2fr]">
        <PlanSvg plan={id} tone="light" className="mx-auto h-auto w-full max-w-[360px]" />
        <dl className="self-start border-t border-night">
          {rooms.map((r) => (
            <div key={r.id} className="flex items-baseline justify-between gap-6 border-b border-night/25 py-3">
              <dt>{r.name}</dt>
              <dd className="text-right font-semibold tabular-nums">
                {r.dims}
                {r.kind !== 'balcony' && r.kind !== 'service' && <span className="ml-2 font-normal text-night/60">{sqft(r.r)} sq.ft</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-6 max-w-[60ch] text-[16px]">
        Clear internal room sizes as printed on the brochure plan. Each flat is 1,771 sq.ft.
      </p>
    </div>
  );
}
