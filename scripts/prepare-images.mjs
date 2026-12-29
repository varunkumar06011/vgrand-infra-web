/**
 * Makes the web versions of the pictures the redesign uses, from the originals in public/images.
 * Run with: node scripts/prepare-images.mjs
 * The project banners have lettering and a black corner baked in; these crops leave that out.
 */
import sharp from 'sharp';

const dir = 'public/images/';
const webp = (img, name, q = 80) => img.webp({ quality: q, effort: 5 }).toFile(`${dir}${name}`);

// Elite Homes at dusk
await webp(sharp(`${dir}elite homes mobile view.png`).extract({ left: 0, top: 262, width: 1312, height: 716 }), 'elite-homes.webp', 84);

// Tripura at dusk: continue the sky into the banner's black corner, row by row
{
  const box = { left: 0, top: 40, width: 1040, height: 860 };
  const { data, info } = await sharp(`${dir}Tripura mobile version.png`).extract(box).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;
  // the corner's edge, as drawn on the banner
  const edge = (y) => 612 + ((y + box.top) * (1195 - 612)) / 615 - 7;
  const rows = [];
  for (let y = 0; y < h; y++) {
    const x1 = Math.min(w - 1, Math.floor(edge(y)));
    const sum = [0, 0, 0];
    for (let x = x1 - 44; x < x1; x++) for (let k = 0; k < 3; k++) sum[k] += data[(y * w + x) * c + k];
    rows.push(sum.map((v) => v / 44));
  }
  for (let y = 0; y < h; y++) {
    const from = Math.floor(edge(y));
    if (from >= w) break;
    const avg = [0, 0, 0]; let n = 0;
    for (let j = -14; j <= 14; j++) { const r = rows[y + j]; if (r && edge(y + j) < w + 20) { n++; for (let k = 0; k < 3; k++) avg[k] += r[k]; } }
    for (let x = from; x < w; x++) {
      const t = Math.min(1, (x - from) / 60);
      for (let k = 0; k < 3; k++) {
        const near = data[(y * w + Math.max(0, 2 * from - x - 1)) * c + k]; // mirror close to the edge, then settle
        data[(y * w + x) * c + k] = near * (1 - t) + (avg[k] / n) * t;
      }
    }
  }
  await webp(sharp(data, { raw: { width: w, height: h, channels: c } }), 'tripura-dusk.webp', 84);
}

await webp(sharp(`${dir}swimming pool elite .png`).extract({ left: 0, top: 60, width: 1920, height: 809 }).modulate({ brightness: 1.12 }), 'elite-pool.webp');
await webp(sharp(`${dir}founder-vinod-kumar.jpg`).resize({ width: 1000 }), 'founder.webp', 82);
for (let i = 1; i <= 5; i++) await webp(sharp(`${dir}gallery ${i}.png`), `site-${i}.webp`, 78);
