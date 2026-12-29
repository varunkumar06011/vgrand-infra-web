import React from 'react';
import { PLANS, planBounds, type PlanId } from './plans';

/**
 * A small line drawing of a flat, generated from the same plan data the 3D model is built
 * from — so the thumbnail can never disagree with the walkthrough.
 */
export default function PlanSvg({ plan, className, tone = 'dark', wallsOnly, wallColor }: {
  plan: PlanId; className?: string; tone?: 'dark' | 'light';
  /** just the walls, in one colour: a slice of the stacked model (see PlanModel) */
  wallsOnly?: boolean; wallColor?: string;
}) {
  const p = PLANS[plan];
  const [x0, y0, x1, y1] = planBounds(p);
  const pad = 1.6;
  const dark = tone === 'dark';
  const wall = wallColor ?? (dark ? '#f5f6fb' : '#1b1d3a');
  const fill: Record<string, string> = dark
    ? { main: 'rgba(197,141,79,0.34)', master: 'rgba(197,141,79,0.5)', bath: 'rgba(160,190,230,0.30)', deck: 'rgba(177,68,26,0.62)' }
    : { main: 'rgba(197,141,79,0.2)', master: 'rgba(197,141,79,0.36)', bath: 'rgba(110,130,190,0.24)', deck: 'rgba(177,68,26,0.4)' };
  const glass = dark ? '#a9c4ea' : '#4c66b5';

  const walls: React.ReactNode[] = [];
  p.walls.forEach((w, i) => {
    const rail = (w.kind ?? 'wall') !== 'wall';
    const seg = (a: number, b: number, key: string, colour = wall, thin = false) => {
      const t = thin ? w.t * 0.34 : w.t, c = thin ? w.c + w.t * 0.33 : w.c;
      walls.push(w.o === 'h'
        ? <rect key={key} x={a} y={c} width={b - a} height={t} fill={colour} opacity={rail ? 0.55 : 1} />
        : <rect key={key} x={c} y={a} width={t} height={b - a} fill={colour} opacity={rail ? 0.55 : 1} />);
    };
    let cur = w.a;
    [...(w.open ?? [])].sort((a, b) => a.a - b.a).forEach((o, j) => {
      if (o.a > cur) seg(cur, o.a, `${i}-${j}`);
      if (o.kind === 'window' || o.kind === 'vent' || o.kind === 'slider') seg(o.a, o.b, `${i}-${j}g`, glass, true);
      cur = o.b;
    });
    if (w.b > cur) seg(cur, w.b, `${i}-end`);
  });

  const main = p.walls.flatMap((w) => (w.open ?? []).filter((o) => o.kind === 'main').map((o) => ({ w, o })))[0];
  const ax = main ? (main.o.a + main.o.b) / 2 : 0;
  const top = p.entry.side === 'top';
  const ay = top ? y0 - 0.5 : y1 + 0.5;

  return (
    <svg className={className} viewBox={`${x0 - pad} ${y0 - pad - 1.4} ${x1 - x0 + 2 * pad} ${y1 - y0 + 2 * pad + 2.8}`} {...(wallsOnly ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `${p.label} floor plan` })}>
      {!wallsOnly && p.rooms.map((r) => (
        <rect key={r.id} x={r.r[0]} y={r.r[1]} width={r.r[2] - r.r[0]} height={r.r[3] - r.r[1]} fill={fill[r.floor]} />
      ))}
      {walls}
      {main && !wallsOnly && (
        <path
          d={top ? `M ${ax - 1.3} ${ay - 2} L ${ax + 1.3} ${ay - 2} L ${ax} ${ay} Z` : `M ${ax - 1.3} ${ay + 2} L ${ax + 1.3} ${ay + 2} L ${ax} ${ay} Z`}
          fill="#f39a72"
        />
      )}
    </svg>
  );
}
