import { ArrowUpDown, Baby, BedDouble, Building2, Car, Check, Droplets, Dumbbell, Flame, Flower2, Footprints, Landmark, ShieldCheck, Trees, Users, Waves, Zap, type LucideIcon } from 'lucide-react';

const RULES: [RegExp, LucideIcon][] = [
  [/pool|swim/i, Waves],
  [/gym|fitness/i, Dumbbell],
  [/yoga/i, Flower2],
  [/hall|multi/i, Users],
  [/club/i, Building2],
  [/barbe/i, Flame],
  [/temple/i, Landmark],
  [/guest/i, BedDouble],
  [/jog|walk|track/i, Footprints],
  [/play|child|kid/i, Baby],
  [/security|cctv/i, ShieldCheck],
  [/power|generator|backup/i, Zap],
  [/garden|terrace|park|green/i, Trees],
  [/lift|elevator/i, ArrowUpDown],
  [/parking|car/i, Car],
  [/water|borewell/i, Droplets],
];

/** A small picture for an amenity name; a tick when nothing fits. */
export function amenityIcon(name: string): LucideIcon {
  return RULES.find(([re]) => re.test(name))?.[1] ?? Check;
}
