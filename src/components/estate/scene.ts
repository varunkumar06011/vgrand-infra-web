import {
  Color, DirectionalLight, HemisphereLight, Mesh, NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, Vector3, WebGLRenderer, type WebGLRenderTarget,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { eliteHomes, healthcare, tripura } from './buildings';
import { makePaints, type Kit } from './kit';

/**
 * Everything the scroll timeline can change. GSAP tweens this plain object; the scene draws a frame
 * only when something in it has actually changed, so it costs nothing while the page is still.
 */
export type View = {
  /** which model is in frame: 0 Elite Homes, 1 Tripura, 2 V Grand Healthcare (fractions while travelling) */
  at: number;
  /** orbit around the model, in degrees */
  yaw: number;
  pitch: number;
  /** 1 = the model fills its part of the screen */
  zoom: number;
  /** hour of the day: 7 morning, 12 noon, 18 dusk, 20 night */
  hour: number;
  build0: number;
  build1: number;
  build2: number;
  /** wide screens: how far the picture is slid to the right and down, as a share of the stage */
  right: number;
  down: number;
};

export const START_VIEW: View = { at: 0, yaw: -40, pitch: 16, zoom: 1, hour: 8.4, build0: 0, build1: 0, build2: 0, right: 0.17, down: 0.16 };

const GAP = 170;
/** middle of each model, and how wide it looks from the front quarter */
const STATIONS = [
  { x: 13, y: 7, z: -10, span: 68 },
  { x: 13.5, y: 11, z: -3, span: 50 },
  { x: 1, y: 15, z: -4, span: 80 },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** sun and sky light through the day */
const DAY: { h: number; sun: string; power: number; sky: string; ground: string; fill: number }[] = [
  { h: 7, sun: '#ffe9cf', power: 2.7, sky: '#eaf0ff', ground: '#d8cbc0', fill: 1.75 },
  { h: 12, sun: '#fff6e8', power: 2.6, sky: '#e6efff', ground: '#c9c4bb', fill: 1.8 },
  { h: 17.6, sun: '#ffc394', power: 2.5, sky: '#d6cdf3', ground: '#d3a48f', fill: 1.6 },
  { h: 18.8, sun: '#ff8f62', power: 1.5, sky: '#8f8fd6', ground: '#8a6a80', fill: 0.95 },
  { h: 20, sun: '#c3cdf5', power: 0.7, sky: '#8c93bd', ground: '#4a4a66', fill: 1.0 },
];

export class EstateScene {
  readonly view: View = { ...START_VIEW };
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(26, 1, 5, 900);
  private sun = new DirectionalLight('#fff', 3);
  private sky = new HemisphereLight('#fff', '#ccc', 1.2);
  private paints = makePaints();
  private kits: Kit[];
  private env: WebGLRenderTarget;
  /** seconds of traffic and water played so far */
  private life = 0;
  private lastLife = 0;
  private raf = 0;
  private last = '';
  private pointer = { x: 0, y: 0 };
  private lean = { x: 0, y: 0 };
  private w = 1;
  private h = 1;
  private running = false;
  private c1 = new Color();
  private c2 = new Color();
  private floor: Mesh;

  constructor(private mount: HTMLElement, private small: boolean) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    const r = this.renderer;
    r.outputColorSpace = SRGBColorSpace;
    r.toneMapping = NeutralToneMapping;
    r.toneMappingExposure = 1.02;
    r.shadowMap.enabled = true;
    r.shadowMap.type = PCFSoftShadowMap;
    r.shadowMap.autoUpdate = false;
    r.domElement.style.cssText = 'display:block;width:100%;height:100%';
    r.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(r.domElement);

    this.kits = [eliteHomes(this.paints), tripura(this.paints), healthcare(this.paints)];
    const pmrem = new PMREMGenerator(r);
    const room = new RoomEnvironment();
    this.env = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
    this.kits.forEach((k) => k.reflect(this.env.texture));
    this.kits.forEach((k, i) => { k.group.position.x = i * GAP; this.scene.add(k.group); });

    this.sun.castShadow = true;
    const s = this.sun.shadow;
    s.mapSize.setScalar(small ? 1024 : 2048);
    s.normalBias = 0.12;
    s.bias = -0.0004;
    s.radius = 3;
    this.scene.add(this.sun, this.sun.target, this.sky);

    // soft shadow the display bases throw on the ground
    this.floor = new Mesh(new PlaneGeometry(900, 500), new ShadowMaterial({ opacity: 0.16, color: '#2a2450' }));
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.set(GAP, -1.55, 0);
    this.floor.receiveShadow = true;
    this.scene.add(this.floor);

    this.resize();
  }

  /** compile the shaders before the first visible frame, so the opening does not stutter */
  async warm() {
    this.apply();
    await this.renderer.compileAsync(this.scene, this.camera);
  }

  resize() {
    this.w = this.mount.clientWidth || 1;
    this.h = this.mount.clientHeight || 1;
    const cap = Math.sqrt((this.small ? 1.3e6 : 3.0e6) / (this.w * this.h));
    this.renderer.setPixelRatio(Math.max(0.8, Math.min(window.devicePixelRatio || 1, this.small ? 1.6 : 2, cap)));
    this.renderer.setSize(this.w, this.h, false);
    this.last = '';
  }

  /** -1..1 across the stage; the model leans gently towards the pointer */
  point(x: number, y: number) { this.pointer.x = x; this.pointer.y = y; }

  start() {
    if (this.running) return;
    this.running = true;
    const tick = () => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(tick);
      this.lean.x += (this.pointer.x - this.lean.x) * 0.06;
      this.lean.y += (this.pointer.y - this.lean.y) * 0.06;
      // traffic and water move at a modest rate, which is plenty for things this small
      const now = performance.now();
      if (now - this.lastLife >= (this.small ? 41 : 32)) {
        this.life += Math.min(0.1, (now - this.lastLife) / 1000);
        this.lastLife = now;
      }
      this.draw();
    };
    tick();
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }

  draw(force = false) {
    const v = this.view;
    const key = [this.life, v.at, v.yaw, v.pitch, v.zoom, v.hour, v.build0, v.build1, v.build2, v.right, v.down, this.lean.x, this.lean.y].map((n) => n.toFixed(3)).join();
    if (!force && key === this.last) return;
    this.last = key;
    this.apply();
    this.renderer.render(this.scene, this.camera);
  }

  private shadowKey = '';
  private apply() {
    const v = this.view;
    const i = Math.min(STATIONS.length - 2, Math.floor(clamp01(v.at / 2) * 2));
    const t = v.at - i, a = STATIONS[i], b = STATIONS[i + 1];
    const cx = lerp(a.x + i * GAP, b.x + (i + 1) * GAP, t), cy = lerp(a.y, b.y, t), cz = lerp(a.z, b.z, t);
    const span = lerp(a.span, b.span, t);

    // camera: orbit the current model, far enough back that it fits the free part of the screen
    const cam = this.camera;
    const aspect = this.w / this.h, tall = aspect < 0.95;
    cam.aspect = aspect;
    const freeW = tall ? 1.02 : 0.66;
    const halfH = Math.tan((cam.fov * Math.PI) / 360);
    const dist = Math.max(span / (2 * halfH * aspect * freeW), span / (2 * halfH * (tall ? 0.9 : 1.25))) / v.zoom;
    const yaw = ((v.yaw + this.lean.x * 4) * Math.PI) / 180, pitch = ((v.pitch - this.lean.y * 1.6) * Math.PI) / 180;
    cam.position.set(cx + Math.sin(yaw) * Math.cos(pitch) * dist, cy + Math.sin(pitch) * dist, cz + Math.cos(yaw) * Math.cos(pitch) * dist);
    cam.lookAt(cx, cy, cz);
    // text sits on the left on wide screens and underneath on phones: slide the picture out of its way
    if (tall) cam.setViewOffset(this.w, this.h, 0, this.h * 0.27, this.w, this.h);
    else cam.setViewOffset(this.w, this.h, -this.w * v.right, -this.h * v.down, this.w, this.h);
    cam.near = Math.max(5, dist - 160); cam.far = dist + 420;
    cam.updateProjectionMatrix();

    // light for the hour
    let d = 0;
    while (d < DAY.length - 2 && v.hour > DAY[d + 1].h) d++;
    const p = DAY[d], q = DAY[d + 1], u = clamp01((v.hour - p.h) / (q.h - p.h));
    this.sun.color.copy(this.c1.set(p.sun).lerp(this.c2.set(q.sun), u));
    this.sun.intensity = lerp(p.power, q.power, u);
    this.sky.color.copy(this.c1.set(p.sky).lerp(this.c2.set(q.sky), u));
    this.sky.groundColor.copy(this.c1.set(p.ground).lerp(this.c2.set(q.ground), u));
    this.sky.intensity = lerp(p.fill, q.fill, u);
    const az = lerp(-0.95, 0.55, clamp01((v.hour - 7) / 12)), el = lerp(0.62, 0.42, clamp01((v.hour - 12) / 8));
    const dir = new Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    this.sun.target.position.set(cx, 6, cz);
    this.sun.position.copy(this.sun.target.position).addScaledVector(dir, 150);
    const night = clamp01((v.hour - 17.4) / 2);

    [v.build0, v.build1, v.build2].forEach((bv, n) => {
      const k = this.kits[n];
      k.build.value = bv;
      k.setLabels(clamp01((bv - 0.86) / 0.14));
      k.setNight(night);
      k.tick(this.life);
      k.group.visible = Math.abs(v.at - n) < 0.98;
    });

    const sk = [Math.round(v.at * 200), v.hour.toFixed(2), v.build0.toFixed(3), v.build1.toFixed(3), v.build2.toFixed(3)].join();
    if (sk !== this.shadowKey) {
      this.shadowKey = sk;
      const c = this.sun.shadow.camera, e = span * 0.78;
      c.left = -e; c.right = e; c.top = e * 0.8; c.bottom = -e * 0.8; c.near = 20; c.far = 320;
      c.updateProjectionMatrix();
      this.renderer.shadowMap.needsUpdate = true;
    }
  }

  dispose() {
    this.stop();
    this.kits.forEach((k) => k.dispose());
    this.paints.dispose();
    this.env.dispose();
    this.floor.geometry.dispose();
    (this.floor.material as ShadowMaterial).dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
