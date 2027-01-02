import {
  BoxGeometry, BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, Euler, Group, IcosahedronGeometry,
  InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshStandardMaterial,
  PlaneGeometry, Quaternion, RepeatWrapping, RGBADepthPacking, SRGBColorSpace, Vector3, type Material, type Texture,
} from 'three';

/**
 * A tiny scale-model kit. Every building is made of thousands of simple pieces, but pieces that share
 * a shape and a material are drawn together (instancing), so a whole project costs ~20 draw calls.
 *
 * Each piece carries a "level" from 0 (ground) to 1 (roof). `build.value` then raises the building
 * from the ground up on the graphics card, with no per-piece work in JavaScript.
 */

export type Vec3 = [number, number, number];
type Shape = 'box' | 'leaf' | 'post';
type Piece = { m: Matrix4; level: number };

export const PALETTE = {
  plaster: '#f4f1ec',
  shade: '#dcd7d0',
  timber: '#c58d4f',
  timberDark: '#7d5530',
  stone: '#8f857c',
  rust: '#bb4d1f',
  fin: '#c4c9d1',
  slate: '#575e6c',
  leaf: '#1f8a4c',
  red: '#c5303a',
  glass: '#43536b',
  dim: '#3d4c63',
  lamp: '#ffe2b0',
  rail: '#a9bccb',
  tree: '#7f9a6c',
  hedge: '#68855a',
  bark: '#7a6a5a',
  lawn: '#a9bb8c',
  road: '#7b8190',
  mark: '#f1f2f4',
  plinth: '#eceef2',
  water: '#58b3c8',
  person: '#3b4055',
} as const;
export type Paint = keyof typeof PALETTE | 'jaali';

/** Raises pieces from the ground up: a piece at level L lands once `uBuild` passes it. */
function withBuild<T extends Material>(mat: T, build: { value: number }): T {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uBuild = build;
    s.vertexShader = `attribute float aLevel;\nuniform float uBuild;\n${s.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       #ifdef USE_INSTANCING
         float k = clamp((uBuild * 1.22 - aLevel) / 0.22, 0.0, 1.0);
         k = 1.0 - pow(1.0 - k, 3.0);
         transformed *= step(0.002, k);
         transformed.y += (1.0 - k) * 7.0 / max(0.05, length(instanceMatrix[1].xyz));
       #endif`
    );
  };
  return mat;
}

/** Tripura's cut-out terracotta screen, drawn once as a small texture. */
function jaaliTexture() {
  const S = 256, N = 14, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  g.fillStyle = PALETTE.rust;
  g.fillRect(0, 0, S, S);
  g.fillStyle = '#5a1f0b';
  const u = S / N;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = rnd();
    if (r < 0.62) g.fillRect(x * u + u * 0.18, y * u + u * 0.18, u * (r < 0.2 ? 1.0 : 0.62), u * (r > 0.45 ? 1.0 : 0.62));
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** light ripple lines for the swimming pool, drawn once; the offset drifts to make the water move */
function waterTexture() {
  const S = 128, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  g.fillStyle = PALETTE.water;
  g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(220,248,255,0.55)';
  g.lineWidth = 2;
  for (let row = 0; row < 8; row++) {
    g.beginPath();
    for (let x = 0; x <= S; x += 4) {
      const y = row * 16 + 8 + Math.sin((x / S) * Math.PI * 4 + row * 2.1) * 4;
      if (x) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.stroke();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

export type Paints = ReturnType<typeof makePaints>;
export function makePaints() {
  const jaali = jaaliTexture();
  const water = waterTexture();
  /** window glow, 0 by day and up at night */
  const make = (build: { value: number }) => {
    const mats = new Map<Paint, MeshStandardMaterial>();
    return (p: Paint) => {
      let m = mats.get(p);
      if (!m) {
        m = withBuild(new MeshStandardMaterial(
          p === 'jaali' ? { map: jaali, roughness: 0.9 }
          : p === 'glass' ? { color: PALETTE.glass, roughness: 0.25, metalness: 0.1, emissive: '#ffc37a', emissiveIntensity: 0 }
          : p === 'dim' ? { color: PALETTE.dim, roughness: 0.25, metalness: 0.1, emissive: '#7f8fc4', emissiveIntensity: 0 }
          : p === 'lamp' ? { color: PALETTE.lamp, roughness: 0.6, emissive: '#ffb866', emissiveIntensity: 0.25 }
          : p === 'water' ? { map: water, roughness: 0.15, metalness: 0.1 }
          : p === 'rail' ? { color: PALETTE.rail, roughness: 0.2, transparent: true, opacity: 0.45, depthWrite: false }
          : { color: PALETTE[p], roughness: 0.88 }
        ), build);
        mats.set(p, m);
      }
      return m;
    };
  };
  return { make, dispose: () => { jaali.dispose(); water.dispose(); } };
}

const SHAPES: Record<Shape, () => BufferGeometry> = {
  box: () => new BoxGeometry(1, 1, 1),
  leaf: () => new IcosahedronGeometry(0.5, 1),
  post: () => new CylinderGeometry(0.5, 0.5, 1, 8),
};

/** Collects pieces for one building and turns them into instanced meshes. */
export class Kit {
  readonly group = new Group();
  readonly build = { value: 1 };
  private buckets = new Map<string, Piece[]>();
  private mats: (p: Paint) => MeshStandardMaterial;
  private trash: { dispose(): void }[] = [];
  private labels: MeshBasicMaterial[] = [];
  private movers: { g: Group; dir: 1 | -1; x0: number; x1: number; speed: number; phase: number }[] = [];

  constructor(paints: Paints, private top: number) {
    this.mats = paints.make(this.build);
  }

  private put(shape: Shape, p: Paint, at: Vec3, size: Vec3, rot: Vec3 = [0, 0, 0], level?: number) {
    const key = `${shape}|${p}`;
    const list = this.buckets.get(key) ?? [];
    list.push({
      m: new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...rot)), new Vector3(...size)),
      level: level ?? Math.min(1, Math.max(0, (at[1] - size[1] / 2) / this.top)),
    });
    this.buckets.set(key, list);
  }

  /** a block given by its corner (x, y, z) and size, so walls line up without halving numbers */
  block(p: Paint, x: number, y: number, z: number, w: number, h: number, d: number, level?: number) {
    this.put('box', p, [x + w / 2, y + h / 2, z + d / 2], [w, h, d], [0, 0, 0], level);
  }
  /** window glass: about one in three stays dark at night, the same ones every time */
  glass(x: number, y: number, z: number, w: number, h: number, d: number) {
    const r = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453) % 1;
    this.block(r < 0.36 ? 'dim' : 'glass', x, y, z, w, h, d);
  }
  /** a block given by its centre, with rotation */
  tilt(p: Paint, at: Vec3, size: Vec3, rot: Vec3, level?: number) { this.put('box', p, at, size, rot, level); }
  post(p: Paint, x: number, y: number, z: number, r: number, h: number) { this.put('post', p, [x, y + h / 2, z], [r * 2, h, r * 2]); }

  tree(x: number, z: number, s = 1, y = 0) {
    this.put('post', 'bark', [x, y + 1.1 * s, z], [0.3 * s, 2.2 * s, 0.3 * s], [0, 0, 0], 0.02);
    this.put('leaf', 'tree', [x, y + 3.5 * s, z], [3.7 * s, 3.9 * s, 3.7 * s], [0, x * 1.7 + z, 0], 0.08);
    this.put('leaf', 'hedge', [x + 0.9 * s, y + 2.8 * s, z + 0.5 * s], [2.4 * s, 2.3 * s, 2.4 * s], [0, x, 0], 0.06);
  }
  hedge(x: number, z: number, w: number, d: number, h = 0.9, y = 0) { this.block('hedge', x, y, z, w, h, d, 0.02); }
  person(x: number, z: number, y = 0) {
    this.put('post', 'person', [x, y + 0.72, z], [0.44, 1.44, 0.36], [0, 0, 0], 0.03);
    this.put('leaf', 'person', [x, y + 1.64, z], [0.34, 0.38, 0.34], [0, 0, 0], 0.03);
  }
  car(p: Paint, x: number, z: number, ry = 0, y = 0) {
    const at = (dx: number, dy: number, dz: number): Vec3 => [x + dx * Math.cos(ry) + dz * Math.sin(ry), y + dy, z - dx * Math.sin(ry) + dz * Math.cos(ry)];
    this.put('box', p, at(0, 0.72, 0), [4.3, 0.72, 1.8], [0, ry, 0], 0.03);
    this.put('box', 'slate', at(-0.2, 1.3, 0), [2.3, 0.55, 1.55], [0, ry, 0], 0.03);
    this.put('box', p, at(-0.2, 1.6, 0), [2.1, 0.1, 1.5], [0, ry, 0], 0.03);
    for (const [dx, dz] of [[-1.35, 0.8], [1.35, 0.8], [-1.35, -0.8], [1.35, -0.8]]) {
      this.put('box', 'person', at(dx, 0.34, dz), [0.68, 0.68, 0.24], [0, ry, 0], 0.03);
    }
  }

  palm(x: number, z: number, h = 5.6) {
    this.post('bark', x, 0, z, 0.17, h);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + x;
      this.put('box', i % 2 ? 'tree' : 'hedge', [x + Math.cos(a) * 1.05, h - 0.15, z - Math.sin(a) * 1.05], [2.4, 0.09, 0.55], [0, a, -0.36], 0.1);
    }
  }
  streetLamp(x: number, z: number) {
    this.post('slate', x, 0, z, 0.1, 5.2);
    this.block('slate', x - 0.06, 5.1, z, 0.12, 0.12, 1.3, 0.1);
    this.block('lamp', x - 0.22, 4.96, z + 1, 0.44, 0.16, 0.55, 0.1);
  }

  /** a car that keeps driving along the road; it casts no shadow, so the shadows need no redraw */
  traffic(p: Paint, z: number, dir: 1 | -1, x0: number, x1: number, speed: number, phase: number) {
    const g = new Group();
    const geo = new BoxGeometry(1, 1, 1);
    this.trash.push(geo);
    const part = (paint: Paint, at: Vec3, size: Vec3) => {
      const mat = new MeshStandardMaterial({ color: PALETTE[paint as keyof typeof PALETTE], roughness: 0.6 });
      const m = new Mesh(geo, mat);
      m.position.set(...at);
      m.scale.set(...size);
      g.add(m);
      this.trash.push(mat);
    };
    part(p, [0, 0.72, 0], [4.3, 0.72, 1.8]);
    part('slate', [-0.2 * dir, 1.3, 0], [2.3, 0.55, 1.55]);
    part(p, [-0.2 * dir, 1.6, 0], [2.1, 0.1, 1.5]);
    for (const dx of [-1.35, 1.35]) for (const dz of [-0.8, 0.8]) part('person', [dx, 0.34, dz], [0.68, 0.68, 0.24]);
    g.position.set(x0 + (x1 - x0) * phase, 0, z);
    this.group.add(g);
    this.movers.push({ g, dir, x0, x1, speed, phase });
  }

  /** move the traffic to where it is at `t` seconds */
  tick(t: number) {
    const ripple = this.mats('water').map;
    if (ripple) ripple.offset.set((t * 0.025) % 1, (t * 0.04) % 1);
    for (const m of this.movers) {
      const len = m.x1 - m.x0;
      const u = (((m.phase + (m.dir * m.speed * t) / len) % 1) + 1) % 1;
      m.g.position.x = m.x0 + u * len;
      // ease in and out at the ends of the road, so no car pops into view
      m.g.scale.setScalar(Math.max(0.001, Math.min(1, u / 0.05, (1 - u) / 0.05)));
      m.g.visible = this.build.value > 0.4;
    }
  }

  /** glass and water pick up a soft reflection of the sky; everything else stays matte */
  reflect(env: Texture) {
    for (const p of ['glass', 'dim', 'water'] as const) {
      const m = this.mats(p);
      m.envMap = env;
      m.envMapIntensity = p === 'water' ? 0.5 : 0.35;
      m.needsUpdate = true;
    }
  }

  /** a one-off shape (rounded slabs) in the same paint, rising with the rest */
  shape(p: Paint, geo: BufferGeometry, at: Vec3, level: number) {
    const mesh = this.instanced(geo, p, [{ m: new Matrix4().makeTranslation(...at), level }]);
    this.group.add(mesh);
  }

  /** flat lettering on a wall */
  label(text: string, at: Vec3, w: number, h: number, opts: { color: string; font: string; ry?: number }) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = Math.round((1024 * h) / w);
    const g = c.getContext('2d')!;
    g.fillStyle = opts.color;
    const anek = getComputedStyle(document.documentElement).getPropertyValue('--font-anek') || 'Arial';
    const font = opts.font.replace('Anek', anek);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    let px = c.height * 0.8;
    g.font = font.replace('$', String(px));
    const wide = g.measureText(text).width;
    if (wide > 980) { px *= 980 / wide; g.font = font.replace('$', String(px)); }
    g.fillText(text, 512, c.height / 2);
    const map = new CanvasTexture(c);
    map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
    const mat = new MeshBasicMaterial({ map, transparent: true, side: DoubleSide, depthWrite: false });
    const geo = new PlaneGeometry(w, h);
    const mesh = new Mesh(geo, mat);
    mesh.position.set(...at);
    mesh.rotation.y = opts.ry ?? 0;
    this.group.add(mesh);
    this.labels.push(mat);
    this.trash.push(map, mat, geo);
  }

  private instanced(geo: BufferGeometry, p: Paint, list: Piece[]) {
    const mat = this.mats(p);
    const mesh = new InstancedMesh(geo, mat, list.length);
    const lv = new Float32Array(list.length);
    list.forEach((o, i) => { mesh.setMatrixAt(i, o.m); lv[i] = o.level; });
    geo.setAttribute('aLevel', new InstancedBufferAttribute(lv, 1));
    mesh.frustumCulled = false;
    mesh.castShadow = p !== 'rail' && p !== 'plinth' && p !== 'lawn' && p !== 'road' && p !== 'mark';
    mesh.receiveShadow = p !== 'rail';
    if (mesh.castShadow) {
      const depth = withBuild(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), this.build);
      mesh.customDepthMaterial = depth;
      this.trash.push(depth);
    }
    this.trash.push(geo, mat, mesh);
    return mesh;
  }

  finish() {
    this.buckets.forEach((list, key) => {
      const [shape, p] = key.split('|') as [Shape, Paint];
      this.group.add(this.instanced(SHAPES[shape](), p, list));
    });
    this.buckets.clear();
    return this;
  }

  /** 0 by day, 1 at night: windows and lamps come on */
  setNight(n: number) {
    this.mats('glass').emissiveIntensity = n * 0.9;
    this.mats('dim').emissiveIntensity = n * 0.14;
    this.mats('lamp').emissiveIntensity = 0.25 + n * 1.5;
  }
  /** lettering appears once the wall behind it is up */
  setLabels(v: number) { this.labels.forEach((m) => { m.opacity = v; m.visible = v > 0.01; }); }

  dispose() { this.trash.forEach((t) => t.dispose()); }
}
