import { ExtrudeGeometry, Shape } from 'three';
import { Kit, type Paint, type Paints } from './kit';

/**
 * The three V Grand projects as architect's scale models, in metres, drawn from the project renders in
 * /public/images (Elite Homes, Tripura) and the hospital concept pictures. x runs along the street
 * front, +z is towards the street, y is up. They are illustrations, not survey models.
 */

const F = 3.1; // floor to floor
const DISPLAY = '700 $px Anek, sans-serif';

/** slab with rounded corners, lying flat: the curved ledges that run around Elite Homes */
function roundedSlab(w: number, d: number, t: number, r: number) {
  const s = new Shape();
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 8 });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** the display base each model stands on */
function plinth(k: Kit, w: number, d: number, cx = 0, cz = 0) {
  k.shape('plinth', roundedSlab(w, d, 1.4, 5), [cx, -1.5, cz], 0);
}

function windowAt(k: Kit, x: number, y: number, z: number, w = 1.5, h = 1.45) {
  k.block('slate', x - 0.1, y - 0.1, z, w + 0.2, h + 0.2, 0.1);
  k.glass(x, y, z + 0.06, w / 2 - 0.05, h, 0.1);
  k.glass(x + w / 2 + 0.05, y, z + 0.06, w / 2 - 0.05, h, 0.1);
}
/** same, on a wall that faces -x */
function windowSide(k: Kit, x: number, y: number, z: number, w = 1.5, h = 1.45) {
  k.block('slate', x - 0.1, y - 0.1, z - 0.1, 0.1, h + 0.2, w + 0.2);
  k.glass(x - 0.16, y, z, 0.1, h, w / 2 - 0.05);
  k.glass(x - 0.16, y, z + w / 2 + 0.05, 0.1, h, w / 2 - 0.05);
}

/** vertical timber slats across the front, from x to x + w */
function louvre(k: Kit, x: number, y: number, z: number, w: number, h: number) {
  k.block('timberDark', x, y, z, w, h, 0.08);
  const n = Math.round(w / 0.3);
  for (let i = 0; i < n; i++) k.block('timber', x + (i + 0.25) * (w / n), y, z + 0.08, 0.14, h, 0.26);
}
function louvreSide(k: Kit, x: number, y: number, z: number, d: number, h: number) {
  k.block('timberDark', x - 0.08, y, z, 0.08, h, d);
  const n = Math.round(d / 0.3);
  for (let i = 0; i < n; i++) k.block('timber', x - 0.34, y, z + (i + 0.25) * (d / n), 0.26, h, 0.14);
}

/** one stair-stepped bay of an Elite Homes wing: balconies, stone strip, then windows and timber */
function eliteBay(k: Kit, x: number, z: number, tower: boolean, first: boolean) {
  const base = 3, floors = 5, top = base + floors * F;
  // body
  k.block('plaster', x, base, z - 15, 11.2, floors * F, 13.2);
  // balcony side walls and stone strip
  k.block('plaster', x, base, z - 1.8, 0.35, floors * F, 2.5);
  k.block('stone', x + 4.7, base, z - 1.8, 1.25, floors * F, 2.35);
  // projecting room bay
  k.block('plaster', x + 5.95, base, z - 1.8, 5.05, floors * F + (tower ? 4 : 0), 3);
  for (let f = 0; f < floors; f++) {
    const y = base + f * F;
    k.block('plaster', x - 0.25, y - 0.12, z - 1.8, 5.2, 0.26, 2.9);
    k.block('plaster', x + 0.35, y + 0.14, z + 0.72, 2.7, 0.85, 0.16);
    k.block('rail', x + 3.05, y + 0.14, z + 0.76, 1.6, 0.85, 0.06);
    k.block('timberDark', x + 1.0, y + 0.14, z - 1.78, 1.05, 2.2, 0.1);
    k.glass(x + 2.5, y + 0.14, z - 1.78, 1.7, 2.2, 0.08);
    k.block('shade', x + 5.75, y - 0.1, z - 1.8, 5.5, 0.18, 3.35);
    if (f === 4 || f === 1) louvre(k, x + 5.95, y + 0.12, z + 1.2, 5.05, F - 0.26);
    else windowAt(k, x + 7.7, y + 0.95, z + 1.2);
    if (first) { windowSide(k, x, y + 0.95, z - 5.5); windowSide(k, x, y + 0.95, z - 10.5); }
  }
  // raised roof visor over the balconies, and the roof ledge
  k.tilt('plaster', [x + 2.3, top + 0.75, z - 1.6], [6.4, 0.36, 6.4], [0, 0, -0.14], 0.99);
  k.block('plaster', x - 0.1, top, z - 3.4, 0.4, 1.0, 4.4, 0.96);
  if (tower) {
    k.block('shade', x + 5.75, top + 3.9, z - 1.9, 5.5, 0.24, 3.4, 1);
    windowAt(k, x + 7.7, top + 1.0, z + 1.2);
  } else k.block('shade', x + 5.75, top, z - 3.2, 5.5, 0.3, 4.7, 0.98);
  // roof pergola
  k.block('slate', x + 3.4, top + 1.6, z - 9, 4.6, 0.14, 4.4, 1);
  for (const [a, b] of [[3.5, -8.9], [7.8, -8.9], [3.5, -4.8], [7.8, -4.8]]) k.block('slate', x + a, top, z + b, 0.12, 1.6, 0.12, 0.99);
  // open parking under the block
  k.block('shade', x, base - 0.3, z - 15, 11.2, 0.3, 14.4);
  for (const cx of [0.2, 5.4, 10.4]) for (const cz of [-14.4, -8, -1.2]) k.block('plaster', x + cx, 0, z + cz, 0.55, base, 0.55);
}

function eliteClubhouse(k: Kit) {
  const x = -14.5, z = -13, w = 15, d = 15;
  k.block('plaster', x + 0.8, 0, z + 0.6, w - 1.6, 3.6, d - 1.4);
  k.glass(x + 2.2, 0.8, z + d - 0.85, 5, 2.1, 0.14);
  k.block('stone', x + 8.2, 0, z + d - 0.85, 1.6, 3.6, 0.3);
  // glazed lounge
  k.block('lamp', x + 1.6, 3.9, z + 1.4, w - 3.2, 3.6, d - 3.4);
  k.block('rail', x + 0.9, 3.9, z + 0.9, w - 1.8, 3.7, d - 1.8);
  for (let i = 0; i <= 7; i++) k.block('slate', x + 0.9 + i * 1.88, 3.9, z + d - 1, 0.09, 3.7, 0.09);
  for (let i = 0; i <= 6; i++) k.block('slate', x + 0.85, 3.9, z + 0.9 + i * 2.18, 0.09, 3.7, 0.09);
  // two upper floors
  k.block('plaster', x, 7.7, z, w, 6.4, d);
  for (const [y, gw, gd] of [[3.55, 16.2, 16.2], [7.45, 16.8, 16.8], [10.75, 15.7, 15.7], [14.0, 17, 17]]) {
    k.shape('plaster', roundedSlab(gw, gd, 0.28, 1.6), [x + w / 2, y, z + d / 2], Math.min(1, y / 19));
  }
  // the timber ribbon that climbs across the front, and steps down along the side
  const ribbon = (u: number, up: boolean) => {
    const t = Math.min(1, Math.max(0, (u - 0.36) / 0.26));
    return 7.85 + (up ? t : 1 - t) * 3.15;
  };
  const n = 46;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    k.block('timber', x + u * w - 0.08, ribbon(u, true), z + d, 0.16, 3.0, 0.34);
    k.block('timber', x - 0.34, ribbon(1 - u, false), z + (1 - u) * d - 0.08, 0.34, 3.0, 0.16);
  }
  windowSide(k, x, 8.6, z + 2.6, 1.8, 1.7);
  windowSide(k, x, 11.6, z + 9.8, 1.8, 1.7);
  k.label('V GRAND INFRA', [x + 4.1, 12.5, z + d + 0.06], 5, 0.95, { color: '#a87339', font: DISPLAY });
  k.label('elite homes', [x + 11.6, 9.4, z + d + 0.06], 4.6, 1.2, { color: '#a87339', font: '500 $px Anek, sans-serif' });
  // planted roof
  for (let i = 0; i < 13; i++) k.block('hedge', x + 0.6 + i * 1.08, 14.28, z + d - 1.6, 0.95, 0.45 + (i % 3) * 0.16, 1.1, 0.9);
  k.block('plaster', x + 1.4, 14.28, z + 1.6, 4, 2.4, 4, 0.92);
  k.block('plaster', x + 8, 14.28, z + 2.4, 5, 1.7, 3.6, 0.92);
}

export function eliteHomes(paints: Paints) {
  const k = new Kit(paints, 19.5);
  plinth(k, 100, 72, 13, -13);
  k.block('lawn', -34, -0.12, -46, 94, 0.12, 54, 0);
  k.block('road', -34, -0.12, 12.5, 94, 0.1, 8.6, 0);
  for (let i = 0; i < 15; i++) k.block('mark', -32 + i * 6.1, -0.02, 16.7, 2.8, 0.03, 0.2, 0);
  k.block('plinth', -34, -0.12, 8, 94, 0.2, 4.5, 0);

  eliteClubhouse(k);
  // gate canopy on its V-shaped columns
  k.block('slate', -1.5, 4.3, -0.5, 13.5, 0.42, 6.4);
  k.block('timber', -1.3, 4.18, -0.3, 13.1, 0.12, 6);
  k.tilt('plaster', [10.1, 2.1, 5], [0.34, 4.4, 0.5], [0, 0, 0.17]);
  k.tilt('plaster', [10.9, 2.1, 5], [0.34, 4.4, 0.5], [0, 0, -0.17]);
  k.block('plaster', 0.6, 0, 2.6, 2.8, 2.7, 2.4);

  for (let i = 0; i < 3; i++) eliteBay(k, 13 + i * 11.9, 0, i === 2, i === 0);
  // second wing stands behind and to the right, as on the site
  for (let i = 0; i < 1; i++) eliteBay(k, 13 + 3 * 11.9 - 0.2, -4.6, true, false);

  // compound wall with stone piers
  for (let i = 0; i < 9; i++) {
    const x = 12.6 + i * 5;
    k.block('plaster', x, 0, 6.9, 4.2, 1.9, 0.22);
    k.block('stone', x + 4.2, 0, 6.8, 0.8, 2.3, 0.42);
  }
  k.block('plaster', -16.5, 0, 6.9, 14, 1.9, 0.22);
  k.block('stone', -9.5, 0, 6.8, 1, 2.3, 0.42);

  // behind the clubhouse, as on the site plan: timber deck, swimming pool, then the play area
  k.block('timber', -15, -0.02, -17.6, 16, 0.18, 4.4, 0.01);
  for (let i = 0; i < 16; i++) k.block('timberDark', -14.6 + i, 0.16, -17.6, 0.08, 0.02, 4.4, 0.01);
  k.block('stone', -15, -0.02, -37.6, 16, 0.2, 20, 0.01);
  k.block('mark', -12.4, 0.18, -36, 9.4, 0.08, 16.8, 0.02); // white tile rim
  k.block('water', -11.8, 0.2, -35.4, 8.2, 0.1, 15.6, 0.02);
  for (let i = 1; i < 4; i++) k.block('mark', -11.8 + i * 2.05, 0.305, -35.4, 0.1, 0.01, 15.6, 0.02); // lanes
  for (let i = 0; i < 4; i++) {
    const z = -33.6 + i * 4;
    k.block('plaster', -2.3, 0.2, z, 2.4, 0.3, 0.9, 0.02);
    k.tilt('plaster', [0, 0.75, z + 0.45], [0.18, 0.9, 0.9], [0, 0, -0.5], 0.02);
  }
  for (const [x, z] of [[-13.7, -31], [-13.7, -24]] as const) {
    k.post('fin', x, 0.18, z, 0.09, 2.5);
    k.tilt('rust', [x, 2.75, z], [2.3, 0.14, 2.3], [0, 0.785, 0], 0.05);
    k.tilt('plaster', [x, 2.9, z], [1.3, 0.14, 1.3], [0, 0.785, 0], 0.05);
  }
  // play area: sand court, swings and a slide
  k.shape('plinth', roundedSlab(15, 6.4, 0.16, 2.8), [-7, 0, -42], 0.01);
  for (const x of [-12.6, -8.6]) for (const dz of [-0.8, 0.8]) k.tilt('rust', [x, 1.25, -42 + dz * 0.6], [0.16, 2.7, 0.16], [-dz * 0.36, 0, 0], 0.03);
  k.block('rust', -12.7, 2.45, -42.1, 4.2, 0.16, 0.16, 0.05);
  for (const x of [-11.6, -9.9]) {
    k.block('fin', x, 0.8, -42.05, 0.05, 1.7, 0.05, 0.04);
    k.block('fin', x + 0.6, 0.8, -42.05, 0.05, 1.7, 0.05, 0.04);
    k.block('timber', x - 0.05, 0.72, -42.25, 0.75, 0.1, 0.45, 0.04);
  }
  k.block('leaf', -4.4, 0, -43, 1.3, 1.7, 1.3, 0.03);
  k.tilt('rust', [-1.9, 0.95, -42.35], [3.4, 0.14, 0.9], [0, 0, -0.48], 0.04);
  for (const [x, z] of [[-6.4, -40.6], [-10.8, -40.2], [-1.2, -40.8], [-13.6, -27.5]]) k.person(x, z);

  // paved drive from the gate to the back
  k.block('plinth', 2.6, -0.02, -45, 8, 0.06, 53, 0);
  k.car('slate', 5, -14, Math.PI / 2); k.car('plaster', 5, -30, Math.PI / 2);

  // compound wall around the back and the clubhouse side
  k.block('plaster', -31, 0, 6.9, 14.5, 1.9, 0.22);
  k.block('plaster', -31, 0, -46, 0.22, 1.9, 53);
  k.block('plaster', -31, 0, -46, 88, 1.9, 0.22);

  for (const [x, z, s] of [[-27, 10.4, 0.95], [-18.5, 10.6, 0.8], [22, 10.4, 0.85], [32, 10.6, 0.9], [42, 10.3, 0.85], [55, 9.6, 1.1], [-28, -40, 1.3], [-27, -30, 1.15], [56.5, -8, 1.25], [56, -19, 1.3], [16, -42, 1.2], [27, -43, 1.35], [39, -42, 1.2], [50, -43, 1.3]] as const) k.tree(x, z, s);
  for (const [x, z] of [[-20, 2], [-20, -9], [-20, -20], [-20, -31], [13.5, -24], [13.5, -34]]) k.palm(x, z);
  for (let i = 0; i < 12; i++) k.hedge(13 + i * 3.6, 7.6, 2.4, 0.7, 0.55);
  for (let i = 0; i < 9; i++) k.hedge(-16.6, -36 + i * 2.4, 0.8, 1.8, 0.7);
  for (const x of [-24, 1, 26, 51]) k.streetLamp(x, 11.4);
  k.car('plaster', 6, 9.8, Math.PI / 2);
  k.traffic('plaster', 15, 1, -33, 59, 7, 0.1);
  k.traffic('slate', 15, 1, -33, 59, 7, 0.62);
  k.traffic('fin', 18.7, -1, -33, 59, 8.5, 0.35);
  k.traffic('rust', 18.7, -1, -33, 59, 8.5, 0.85);
  for (const [x, z] of [[17, 9.4], [18, 9.7], [37, 9.5], [-14, 9.6], [50, 9.4], [-19, 1.6]]) k.person(x, z);
  return k.finish();
}

/** thin vertical ribs over a panel: Tripura's corrugated cladding */
function ribs(k: Kit, x: number, y: number, z: number, w: number, h: number, side = false) {
  const n = Math.round(w / 0.42);
  for (let i = 0; i < n; i++) {
    const a = (i + 0.3) * (w / n);
    if (side) k.block('fin', x - 0.14, y, z + a, 0.14, h, 0.2);
    else k.block('fin', x + a, y, z, 0.2, h, 0.14);
  }
}

export function tripura(paints: Paints) {
  const k = new Kit(paints, 25);
  const base = 3, floors = 6, H = floors * F, D = 13, W = 30, top = base + H;
  plinth(k, 62, 46, 14, -1);
  k.block('lawn', -14, -0.12, -21, 56, 0.12, 26, 0);
  k.block('plinth', -14, -0.12, 5, 56, 0.2, 4, 0);
  k.block('road', -14, -0.12, 9, 56, 0.1, 8.5, 0);
  for (let i = 0; i < 9; i++) k.block('mark', -12.5 + i * 6.2, -0.02, 13.1, 2.8, 0.03, 0.2, 0);

  k.block('plaster', 0, base, -D, W, H, D);
  k.block('shade', 0, base - 0.3, -D, W, 0.3, D);
  for (let i = 0; i < 6; i++) for (const z of [-D + 0.3, -6.6, -0.9]) k.block('plaster', 0.3 + i * 5.75, 0, z, 0.6, base, 0.6);

  // corner tower: jaali at the foot and the crown, ribbed panel between
  const corner = (y: number, h: number, paint: Paint) => {
    k.block(paint, -0.45, y, -4.4, 6.6, h, 5);
    k.block('plaster', -0.75, y - 0.18, -4.7, 7.2, 0.24, 5.6);
    k.block('plaster', -0.75, y + h, -4.7, 7.2, 0.24, 5.6);
  };
  corner(base + 0.1, F * 1.25, 'jaali');
  k.block('shade', -0.3, base + F * 1.25, -4.2, 6.3, F * 3.35, 4.6);
  ribs(k, -0.3, base + F * 1.3, 0.4, 6.3, F * 3.3);
  ribs(k, -0.3, base + F * 1.3, -4.2, 4.6, F * 3.3, true);
  corner(base + F * 4.65, F * 1.95, 'jaali');
  k.label('V GRAND INFRA', [2.85, base + F * 3.55, 0.62], 4.6, 0.85, { color: '#3c4252', font: DISPLAY });
  k.label('TRIPURA', [2.85, base + F * 3.1, 0.62], 4.2, 0.95, { color: '#3c4252', font: DISPLAY });

  k.block('slate', 6.3, base, -0.1, 1.1, H + 0.6, 0.5);
  const balcony = (x: number, w: number, out: number) => {
    for (let f = 0; f < floors; f++) {
      const y = base + f * F;
      k.block('plaster', x, y - 0.1, 0, w, 0.55, out);
      k.block('rust', x - 0.03, y + 0.45, 0, w + 0.06, 0.12, out + 0.05);
      k.block('rail', x + 0.05, y + 0.57, out - 0.08, w - 0.1, 0.8, 0.06);
      k.block('rail', x + 0.05, y + 0.57, 0, 0.06, 0.8, out - 0.1);
      k.glass(x + 0.6, y + 0.35, 0.02, 2.3, 2.25, 0.1);
      k.block('shade', x + 3.3, y + 0.35, 0.02, 0.9, 2.2, 0.08);
    }
    k.block('plaster', x - 0.1, top - 0.1, -1, w + 0.2, 1.7, out + 1.1, 0.95);
  };
  balcony(7.6, 4.9, 2);
  balcony(18, 4.9, 2);
  balcony(26.8, 3.2, 1.7);

  const panel = (x: number, w: number, screens: number[]) => {
    k.block('shade', x, base, 0, w, H, 0.5);
    ribs(k, x, base, 0.5, w, H);
    for (const f of screens) {
      k.block('jaali', x - 0.2, base + f * F + 0.12, 0.3, w + 0.3, F - 0.24, 1.3);
      k.block('plaster', x - 0.35, base + f * F - 0.06, 0.2, w + 0.6, 0.18, 1.55);
      k.block('plaster', x - 0.35, base + (f + 1) * F - 0.12, 0.2, w + 0.6, 0.18, 1.55);
    }
  };
  panel(12.9, 4.8, [2, 3]);
  panel(23.2, 3.4, [3]);
  k.block('jaali', 26.7, base + 5.1 * F, 0.1, 3.5, F * 1.3, 1.9);
  // tall rust fins and the floating roof
  for (const x of [14.2, 14.9, 24.2, 24.8]) k.block('rust', x, base + 4.1 * F, 0.5, 0.3, F * 2.5, 0.75);
  k.tilt('plaster', [20.5, top + 2.5, -2.4], [17.5, 0.32, 7.4], [0, 0, -0.045], 1);
  k.tilt('rust', [20.5, top + 2.28, -2.4], [17.1, 0.12, 7], [0, 0, -0.045], 1);
  for (const x of [13.6, 20, 27]) k.block('rust', x, top, -4.4, 0.35, 2.3, 0.35, 0.97);
  k.block('plaster', 8, top, -10.5, 6, 2.6, 5, 0.96);

  // street-side end wall: windows and the two rust frames
  for (let f = 0; f < floors; f++) {
    const y = base + f * F + 0.95;
    windowSide(k, 0, y, -6.9); windowSide(k, 0, y, -9.4, 1.2);
  }
  const frame = (y: number, h: number) => {
    const z = -13.4, d = 3.4, t = 0.55;
    k.block('rust', -1.25, y, z, 1.25, t, d); k.block('rust', -1.25, y + h - t, z, 1.25, t, d);
    k.block('rust', -1.25, y, z, 1.25, h, t); k.block('rust', -1.25, y, z + d - t, 1.25, h, t);
    k.block('fin', -0.9, y + t, z + t, 0.7, h - 2 * t, 0.9);
  };
  frame(base - 0.2, F * 2.4); frame(base + F * 3.9, F * 2.4);
  k.block('rust', -1.2, base + F * 2.7, -13.2, 1.2, 1.2, 3.2);

  // boundary wall, steps, planting
  k.block('plaster', -5, 0, 4.1, 11, 1.9, 0.25); k.block('rust', -4.6, 0.2, 4.35, 4.6, 1.5, 0.12);
  k.block('plaster', 15.5, 0, 4.1, 17.5, 1.9, 0.25); k.block('rust', 16.2, 0.2, 4.35, 5, 1.5, 0.12);
  k.block('plaster', -5, 0, -16.5, 0.25, 1.9, 20.6);
  for (let i = 0; i < 3; i++) k.block('fin', 9.4, i * 0.14, 4.4 - i * 0.4, 3.6, 0.14, 1.4 - i * 0.2);
  for (const [x, z, s] of [[-10, 6.6, 1.45], [-10.5, -4, 1.3], [-9.5, -14.5, 1.5], [36.5, 6.4, 1.35], [37, -5, 1.4], [36, -16, 1.3], [8, -18, 1.2], [21, -18.4, 1.25]] as const) k.tree(x, z, s);
  for (let i = 0; i < 6; i++) k.hedge(-4.6 + i * 1.8, 4.7, 1.3, 0.6, 0.6);
  for (let i = 0; i < 6; i++) k.hedge(21.8 + i * 1.8, 4.7, 1.3, 0.6, 0.6);
  k.car('plaster', 18.5, 11, 0);
  k.traffic('slate', 15.3, -1, -13, 41, 6, 0.2);
  k.traffic('plaster', 11.4, 1, -13, 41, 5, 0.7);
  for (const [x, z] of [[-1.6, 6.6], [12, 6.4], [13, 6.9], [27.5, 6.6]]) k.person(x, z);
  return k.finish();
}

export function healthcare(paints: Paints) {
  const k = new Kit(paints, 36);
  const W = 46, PW = 58, PH = 8.4, fl = 8, fh = 3.35, D = 15;
  plinth(k, 92, 58, 0, -1);
  k.block('lawn', -43, -0.12, -27, 86, 0.12, 31, 0);
  k.block('road', -43, -0.12, 4, 86, 0.11, 10, 0);
  k.block('plinth', -43, -0.12, 14, 86, 0.2, 2.6, 0);
  k.block('road', -43, -0.12, 16.6, 86, 0.1, 7.8, 0);
  for (let i = 0; i < 14; i++) k.block('mark', -41 + i * 6.1, -0.02, 20.4, 2.8, 0.03, 0.2, 0);

  // two-storey outpatient and emergency wing
  k.block('plaster', -PW / 2, 0, -22, PW, PH, 23);
  for (const y of [1.0, 5.1]) {
    for (let i = 0; i < 27; i++) k.glass(-PW / 2 + 1.5 + i * 2.03, y, 1, 2.03, 2.6, 0.12);
    for (let i = 0; i <= 27; i++) k.block('plaster', -PW / 2 + 1.5 + i * 2.03, y, 1.05, 0.14, 2.6, 0.18);
    for (let i = 0; i < 9; i++) k.glass(-PW / 2 - 0.12, y, -20 + i * 2.15, 0.12, 2.6, 2.15);
    for (let i = 0; i <= 9; i++) k.block('plaster', -PW / 2 - 0.2, y, -20 + i * 2.15, 0.18, 2.6, 0.14);
  }
  k.block('shade', -PW / 2 - 0.5, PH, -22.5, PW + 1, 0.5, 24.2);
  k.block('lawn', -PW / 2 + 0.8, PH + 0.5, -4.4, 11, 0.14, 4.6);

  // ward block with ribbon windows
  const x0 = -W / 2 + 2, z0 = -20;
  k.block('plaster', x0, PH, z0, W, fl * fh + 1, D);
  for (let f = 0; f < fl; f++) {
    const y = PH + 1.15 + f * fh;
    const step = (W - 2.25) / 18;
    for (let i = 0; i < 18; i++) k.glass(x0 + 1 + i * step, y, z0 + D, step, 1.75, 0.1);
    k.block('shade', x0, y + 1.85, z0 + D, W, 0.24, 0.5);
    for (let i = 0; i <= 18; i++) k.block('plaster', x0 + 1 + i * step, y, z0 + D, 0.26, 1.85, 0.34);
    for (let i = 0; i < 5; i++) k.glass(x0 - 0.1, y, z0 + 1.2 + i * 2.48, 0.1, 1.75, 2.48);
    for (let i = 0; i <= 5; i++) k.block('plaster', x0 - 0.24, y, z0 + 1.2 + i * 2.48, 0.24, 1.85, 0.24);
  }
  const top = PH + fl * fh + 1;
  k.block('shade', x0 - 0.4, top, z0 - 0.4, W + 0.8, 0.45, D + 0.8);
  k.block('plaster', x0 + 9, top + 0.4, z0 + D - 1.4, 27, 3, 0.7);
  k.block('plaster', x0 + 14, top + 0.4, z0 + 2.5, 11, 2.6, 6);
  k.label('V GRAND HEALTHCARE', [x0 + 22.5, top + 1.9, z0 + D - 0.62], 24, 2, { color: '#17603a', font: DISPLAY });

  // green lift core with the hospital cross
  const gx = x0 + W;
  k.block('leaf', gx, 0, z0 - 0.6, 5.4, top + 3.4, D + 1.6);
  k.block('mark', gx + 1.2, top - 3.4, z0 + D + 1, 3, 1, 0.16, 0.92);
  k.block('mark', gx + 2.2, top - 4.4, z0 + D + 1, 1, 3, 0.16, 0.92);

  // entrance and emergency canopies
  k.block('leaf', 1, 4.2, 1, 17, 0.9, 7.6);
  for (const x of [2.2, 9, 15.8]) k.post('fin', x, 0, 7.6, 0.32, 4.2);
  k.label('MAIN ENTRANCE', [9.5, 4.65, 8.66], 9.5, 0.62, { color: '#ffffff', font: DISPLAY });
  k.block('red', -24, 4.2, 1, 13, 0.9, 5.2);
  for (const x of [-23, -12]) k.post('fin', x, 0, 5.2, 0.28, 4.2);
  k.label('EMERGENCY 24×7', [-17.5, 4.65, 6.26], 9.5, 0.62, { color: '#ffffff', font: DISPLAY });

  for (const [x, z, s] of [[-38, 1.6, 1.3], [-38.5, -8, 1.4], [-38, -19, 1.35], [38, 1.4, 1.3], [38.5, -9, 1.4], [38, -20, 1.35], [-36, 15.2, 0.95], [-26, 15.3, 1], [-15, 15.2, 0.95], [-4, 15.3, 1], [22, 15.3, 1], [32, 15.2, 0.95]] as const) k.tree(x, z, s);
  k.car('plaster', -17, 7.6, 0); k.car('fin', 24, 10.6, 0); k.car('slate', 30, 7.2, 0); 
  k.traffic('plaster', 18.6, 1, -42, 42, 7, 0.15);
  k.traffic('rust', 22.6, -1, -42, 42, 8, 0.6);
  for (const [x, z] of [[6, 10], [7, 10.4], [12, 9.6], [-10, 8.6], [19.5, 5], [-29, 14.9]]) k.person(x, z);
  return k.finish();
}
