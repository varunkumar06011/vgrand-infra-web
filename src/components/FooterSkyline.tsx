/** Elite Homes, Tripura and V Grand Healthcare as a night skyline the footer stands on. */

type Block = { x: number; w: number; floors: number; cols: number; body: string };

const FLOOR = 17;
const GROUND = 200;

const BLOCKS: Block[] = [
  // Elite Homes: clubhouse and the stepped wings
  { x: 60, w: 96, floors: 3, cols: 5, body: '#2b2f5c' },
  { x: 168, w: 70, floors: 6, cols: 3, body: '#33386b' },
  { x: 242, w: 70, floors: 6, cols: 3, body: '#2b2f5c' },
  { x: 316, w: 74, floors: 7, cols: 3, body: '#33386b' },
  // Tripura
  { x: 505, w: 128, floors: 7, cols: 6, body: '#3a2f55' },
  // V Grand Healthcare: wing and ward block
  { x: 775, w: 270, floors: 2, cols: 15, body: '#2b2f5c' },
  { x: 815, w: 176, floors: 10, cols: 10, body: '#33386b' },
];

/** the same windows are lit on every visit */
const lit = (a: number, b: number) => (Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1) > 0.55;

export default function FooterSkyline() {
  return (
    <svg viewBox="0 0 1120 204" aria-hidden className="block h-auto w-full" preserveAspectRatio="xMidYMax meet">
      {BLOCKS.map((b) => {
        const h = b.floors * FLOOR + 12;
        const gap = b.w / b.cols;
        return (
          <g key={b.x + '-' + b.floors}>
            <rect x={b.x} y={GROUND - h} width={b.w} height={h} fill={b.body} />
            <rect x={b.x - 4} y={GROUND - h - 4} width={b.w + 8} height={4} fill="#4a4f86" />
            {Array.from({ length: b.floors }, (_, f) =>
              Array.from({ length: b.cols }, (_, c) => (
                <rect key={`${f}-${c}`} x={b.x + c * gap + gap * 0.22} y={GROUND - (f + 1) * FLOOR - 2} width={gap * 0.56} height={9} fill={lit(b.x + c, f) ? '#ecc996' : '#1b1d3a'} />
              )),
            )}
          </g>
        );
      })}
      {/* Elite's timber band, Tripura's screens, the hospital's green core */}
      <rect x="60" y={GROUND - 40} width="96" height="7" fill="#c58d4f" />
      <rect x="505" y={GROUND - 131} width="26" height="131" fill="#b1441a" />
      <rect x="607" y={GROUND - 100} width="26" height="34" fill="#b1441a" />
      <rect x="991" y={GROUND - 196} width="26" height="196" fill="#1f7a48" />
      <path d="M1000 24h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#fff" />
      {[24, 42, 422, 448, 474, 668, 694, 742, 1068, 1094].map((x, i) => (
        <g key={x}>
          <rect x={x - 1} y={GROUND - 16} width="2" height="16" fill="#4a4f86" />
          <circle cx={x} cy={GROUND - 20 - (i % 3) * 2} r={10 + (i % 3) * 2} fill="#2f5c4a" />
        </g>
      ))}
      <rect x="0" y={GROUND} width="1120" height="4" fill="#c58d4f" />
    </svg>
  );
}
