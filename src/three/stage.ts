import * as THREE from 'three';
import {
  ACCENTS,
  PAGE_BG,
  PAGE_CZ,
  PAGE_SIDE,
  PAGE_SLUGS,
  type Lang,
  type StageCopy,
  stageContent,
} from '../data/stageContent';
import {
  appWebTexture,
  cardTexture,
  chipTexture,
  erpTexture,
  featureTexture,
  locationLabelTexture,
  planetTexture,
  santriTexture,
  schoolTexture,
  stepTexture,
  storeTexture,
} from './textures';

export interface StageCallbacks {
  /** dipanggil setiap panggung aktif berubah */
  onPage?(index: number): void;
  onService?(index: number): void;
  onFeature?(index: number): void;
  onProduct?(index: number): void;
  onStep?(index: number): void;
  /** label objek 3D yang sedang di-hover, null bila tidak ada */
  onHover?(label: string | null): void;
  /** frame pertama sudah digambar */
  onReady?(): void;
}

export interface Stage {
  go(index: number): void;
  /** berpindah item pada panggung carousel/jalur yang aktif */
  step(delta: number): void;
  select(index: number): void;
  getIndex(): number;
  dispose(): void;
}

interface HitData {
  inter?: boolean;
  base: THREE.Vector3;
  bs: number;
  dir: THREE.Vector3;
  amt: number;
  h: number;
  tg: number;
  label: string;
  id: number;
  sc: number;
}

interface StagePage {
  g: THREE.Group;
  hit: THREE.Object3D[];
  update(t: number, dt: number): void;
  drag?(dx: number, dy: number): void;
  release?(): void;
  wheel?(dy: number): void;
  click?(o: THREE.Object3D): void;
  spin?(dt: number): void;
  step?(d: number): void;
  select?(i: number): void;
  /** state carousel */
  rot?: number;
  tg?: number;
  k?: number;
  /** state kamera/jalur */
  yaw?: number;
  pitch?: number;
  sel?: number;
  pos?: number;
}

const TAU = Math.PI * 2;
const PX = 100;
const MOBILE_BREAKPOINT = 820;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** URL path untuk sebuah halaman (tanpa tanda #). */
export const pathFor = (i: number) => (i <= 0 ? '/' : '/' + PAGE_SLUGS[i]);

/** Indeks halaman dari pathname saat ini. */
export const pageFromPath = () => {
  const seg = window.location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
  const k = PAGE_SLUGS.indexOf(seg as (typeof PAGE_SLUGS)[number]);
  return k >= 0 ? k : 0;
};

const hit = (o: THREE.Object3D) => o.userData as unknown as HitData;

/**
 * Membangun seluruh panggung 3D dan mengembalikan API imperatif untuk
 * dikendalikan dari React (navigasi, ganti item, dispose).
 */
export function createStage(
  canvas: HTMLCanvasElement,
  lang: Lang,
  cb: StageCallbacks = {},
): Stage {
  const copy: StageCopy = stageContent[lang];
  const MOT = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
  const isMob = () => window.innerWidth < MOBILE_BREAKPOINT;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(PAGE_BG[0]);
  scene.background = bgColor.clone();
  scene.fog = new THREE.Fog(PAGE_BG[0], 42, 150);

  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  scene.add(new THREE.HemisphereLight(0xfff1e6, 0x2a2140, 1.15));
  const dl = new THREE.DirectionalLight(0xffffff, 1.9);
  dl.position.set(6, 10, 9);
  scene.add(dl);
  scene.add(dl.target);

  /* ---------- helper pembuat objek ---------- */
  const mat = (c: number, o: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.15 }, o));
  const glow = (c: number, i = 1) =>
    new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 });
  const M = <T extends THREE.Object3D>(
    geo: THREE.BufferGeometry,
    m: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    p?: THREE.Object3D,
  ) => {
    const o = new THREE.Mesh(geo, m) as unknown as T;
    o.position.set(x, y, z);
    if (p) p.add(o);
    return o;
  };
  const Bx = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const basic = (t: THREE.Texture) => new THREE.MeshBasicMaterial({ map: t, toneMapped: false });

  const dust = (g: THREE.Object3D, n: number, sp: [number, number, number], col: number, size = 0.07) => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      a[i * 3] = (Math.random() - 0.5) * sp[0];
      a[i * 3 + 1] = (Math.random() - 0.5) * sp[1];
      a[i * 3 + 2] = (Math.random() - 0.5) * sp[2] - 6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const p = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: col, size, transparent: true, opacity: 0.7, depthWrite: false }),
    );
    g.add(p);
    return p;
  };

  /** Menandai objek agar bisa di-hover dan di-klik. */
  const inter = (
    P: StagePage,
    o: THREE.Object3D,
    op: { dir?: THREE.Vector3; amt?: number; label?: string; id?: number; sc?: number } = {},
  ) => {
    const u = hit(o);
    u.inter = true;
    u.base = o.position.clone();
    u.bs = o.scale.x;
    u.dir = op.dir || new THREE.Vector3(0, 0, 1);
    u.amt = op.amt === undefined ? 0.6 : op.amt;
    u.h = 0;
    u.tg = 0;
    u.label = op.label || '';
    u.id = op.id || 0;
    u.sc = op.sc === undefined ? 0.08 : op.sc;
    P.hit.push(o);
    return o;
  };

  const pages: StagePage[] = [];
  const mk = (i: number, build: (P: StagePage, g: THREE.Group) => void): StagePage => {
    const g = new THREE.Group();
    g.position.x = PX * i;
    scene.add(g);
    const P: StagePage = { g, hit: [], update: () => {} };
    const grid = new THREE.GridHelper(160, 64, 0x2c2638, 0x1c1927);
    grid.position.y = -3.6;
    g.add(grid);
    build(P, g);
    pages[i] = P;
    return P;
  };

  /** Perilaku carousel berputar yang dipakai beberapa panggung. */
  const carousel = (
    P: StagePage,
    N: number,
    apply: (r: number) => void,
    onSel: (k: number) => void,
  ) => {
    const STEP = TAU / N;
    P.rot = 0;
    P.tg = 0;
    P.k = -1;
    let last = 0;
    let lock = 0;
    P.drag = (dx: number) => {
      P.tg = (P.tg || 0) + dx * 0.005;
      last = dx;
    };
    P.release = () => {
      P.tg = Math.round(((P.tg || 0) + last * 0.012) / STEP) * STEP;
      last = 0;
    };
    P.step = (d: number) => {
      P.tg = -(Math.round(-(P.tg || 0) / STEP) + d) * STEP;
    };
    P.select = (i: number) => {
      const k = Math.round(-(P.tg || 0) / STEP);
      let df = mod(i - k, N);
      if (df > N / 2) df -= N;
      P.tg = -(k + df) * STEP;
    };
    P.wheel = (dy: number) => {
      const n = performance.now();
      if (n - lock < 520 || Math.abs(dy) < 4) return;
      lock = n;
      P.step?.(dy > 0 ? 1 : -1);
    };
    P.spin = (dt: number) => {
      P.rot = (P.rot || 0) + ((P.tg || 0) - (P.rot || 0)) * Math.min(1, dt * 6);
      apply(P.rot || 0);
      const k = mod(Math.round(-(P.rot || 0) / STEP), N);
      if (k !== P.k) {
        P.k = k;
        onSel(k);
      }
    };
  };

  let mx = 0;
  let my = 0;
  const smx = { x: 0, y: 0 };

  /* ---------- 0 BERANDA — tata surya layanan ---------- */
  mk(0, (P, g) => {
    const core = new THREE.Group();
    g.add(core);
    M(
      new THREE.IcosahedronGeometry(1.5, 1),
      new THREE.MeshStandardMaterial({
        color: 0x1b1724,
        roughness: 0.25,
        metalness: 0.6,
        flatShading: true,
        emissive: 0xff7a3d,
        emissiveIntensity: 0.22,
      }),
      0,
      0,
      0,
      core,
    );
    const wf = M(
      new THREE.IcosahedronGeometry(2.05, 1),
      new THREE.MeshBasicMaterial({ color: 0xff9a62, wireframe: true, transparent: true, opacity: 0.3 }),
      0,
      0,
      0,
      core,
    );
    M(new THREE.SphereGeometry(0.62, 32, 24), glow(0xffc15e, 1.8), 0, 0, 0, core);
    core.add(new THREE.PointLight(0xff9a50, 140, 34, 2));
    const rings = ([[3.6, 0.35], [4.9, -0.5], [6.2, 0.75]] as [number, number][]).map(([r, tilt], k) => {
      const rg = new THREE.Group();
      rg.rotation.x = tilt;
      rg.rotation.z = k * 0.4;
      core.add(rg);
      const t = M(
        new THREE.TorusGeometry(r, 0.014, 6, 160),
        new THREE.MeshBasicMaterial({ color: 0xffb27a, transparent: true, opacity: 0.4 }),
        0,
        0,
        0,
        rg,
      );
      t.rotation.x = Math.PI / 2;
      return { rg, r };
    });
    const planets = copy.services.map((s, i) => {
      const ri = Math.floor(i / 2);
      const R = rings[ri];
      const tx = planetTexture(s);
      const b = M(
        Bx(1.1, 1.1, 1.1),
        new THREE.MeshStandardMaterial({
          map: tx,
          emissive: 0xffffff,
          emissiveMap: tx,
          emissiveIntensity: 0.8,
          roughness: 0.4,
        }),
        0,
        0,
        0,
        R.rg,
      );
      const u = hit(b) as unknown as HitData & { a0: number; sp: number; R: number };
      u.a0 = (i % 2) * Math.PI + ri * 0.9;
      u.sp = 0.2 - ri * 0.04;
      u.R = R.r;
      inter(P, b, { amt: 0.8, label: s.t, id: i, sc: 0.12 });
      return b;
    });
    const shards: THREE.Object3D[] = [];
    for (let i = 0; i < 22; i++) {
      const m = M(
        new THREE.OctahedronGeometry(0.12 + Math.random() * 0.22),
        glow(ACCENTS[i % ACCENTS.length], 0.7),
        0,
        0,
        0,
        g,
      );
      const a = Math.random() * TAU;
      const r = 9 + Math.random() * 7;
      m.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 9, Math.sin(a) * r - 6);
      (m.userData as { s: number }).s = Math.random() * 2 + 0.5;
      shards.push(m);
    }
    dust(g, 500, [70, 28, 50], 0xffb27a, 0.06);
    P.yaw = 0;
    P.pitch = 0;
    P.drag = (dx: number, dy: number) => {
      P.yaw = (P.yaw || 0) + dx * 0.006;
      P.pitch = clamp((P.pitch || 0) + dy * 0.003, -0.5, 0.5);
    };
    P.update = (t, dt) => {
      const T = t * MOT;
      core.rotation.y = T * 0.15;
      wf.rotation.x = T * 0.2;
      wf.rotation.z = T * 0.1;
      planets.forEach((b) => {
        const u = hit(b) as unknown as HitData & { a0: number; sp: number; R: number };
        const a = u.a0 + T * u.sp;
        u.base.set(Math.cos(a) * u.R, 0, Math.sin(a) * u.R);
        u.dir.copy(u.base).normalize();
        b.rotation.x = T * 0.4;
        b.rotation.y = T * 0.6;
      });
      shards.forEach((m) => {
        m.rotation.x += dt * (m.userData as { s: number }).s * MOT;
        m.rotation.y += dt * (m.userData as { s: number }).s * 0.7 * MOT;
      });
      g.rotation.y += (P.yaw + smx.x * 0.25 * MOT - g.rotation.y) * Math.min(1, dt * 4);
      g.rotation.x += (P.pitch + smx.y * 0.12 * MOT - g.rotation.x) * Math.min(1, dt * 4);
    };
    P.click = (o) => {
      pages[1]?.select?.(hit(o).id);
      go(1);
    };
  });

  /* ---------- 1 LAYANAN — cincin kartu 3D ---------- */
  mk(1, (P, g) => {
    const N = copy.services.length;
    const STEP = TAU / N;
    const R = 6.4;
    const ring = new THREE.Group();
    ring.position.z = -3;
    g.add(ring);
    copy.services.forEach((s, i) => {
      const c = new THREE.Group();
      const a = i * STEP;
      c.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
      c.rotation.y = a;
      M(Bx(3.1, 4.1, 0.16), mat(0x1a1722, { roughness: 0.4, metalness: 0.3 }), 0, 0, 0, c);
      M(new THREE.PlaneGeometry(2.96, 3.96), basic(cardTexture(s, i, N)), 0, 0, 0.085, c);
      const back = M(new THREE.PlaneGeometry(2.96, 3.96), basic(cardTexture(s, i, N)), 0, 0, -0.085, c);
      back.rotation.y = Math.PI;
      c.add(
        new THREE.LineSegments(
          new THREE.EdgesGeometry(Bx(3.1, 4.1, 0.16)),
          new THREE.LineBasicMaterial({ color: s.c, transparent: true, opacity: 0.55 }),
        ),
      );
      ring.add(c);
      inter(P, c, { dir: new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), amt: 0.7, label: s.t, id: i, sc: 0.06 });
    });
    const fl = M(new THREE.CircleGeometry(R + 2.4, 96), mat(0x10131b, { roughness: 0.9 }), 0, -2.5, 0, ring);
    fl.rotation.x = -Math.PI / 2;
    const tr1 = M(new THREE.TorusGeometry(R + 2.4, 0.035, 8, 160), glow(0x3fe0d0, 1.2), 0, -2.48, 0, ring);
    tr1.rotation.x = Math.PI / 2;
    const tr2 = M(new THREE.TorusGeometry(R - 1.6, 0.02, 8, 160), glow(0x3fe0d0, 0.6), 0, -2.48, 0, ring);
    tr2.rotation.x = Math.PI / 2;
    const orb = M<THREE.Mesh>(
      new THREE.IcosahedronGeometry(1.1, 0),
      new THREE.MeshStandardMaterial({
        color: 0x3fe0d0,
        emissive: 0x3fe0d0,
        emissiveIntensity: 0.8,
        wireframe: true,
      }),
      0,
      0,
      0,
      ring,
    );
    dust(g, 420, [60, 26, 40], 0x7fe8dd, 0.06);
    carousel(P, N, (r) => {
      ring.rotation.y = r;
    }, (k) => {
      cb.onService?.(k);
      (orb.material as THREE.MeshStandardMaterial).color.setHex(copy.services[k].c);
      (orb.material as THREE.MeshStandardMaterial).emissive.setHex(copy.services[k].c);
    });
    P.update = (t, dt) => {
      const T = t * MOT;
      orb.rotation.y = T * 0.5;
      orb.rotation.x = T * 0.3;
      orb.position.y = Math.sin(T) * 0.15;
      P.spin?.(dt);
    };
    P.click = (o) => P.select?.(hit(o).id);
  });

  /* ---------- 2 FITUR — dinding modul ---------- */
  mk(2, (P, g) => {
    const wall = new THREE.Group();
    g.add(wall);
    const tiles: THREE.Group[] = [];
    P.sel = 0;
    copy.features.forEach((f, i) => {
      const c = i % 5;
      const r = Math.floor(i / 5);
      const col = ACCENTS[i % ACCENTS.length];
      const t = new THREE.Group();
      t.position.set((c - 2) * 2.8, r ? -1.6 : 1.6, -Math.abs(c - 2) * 0.5);
      t.rotation.y = -(c - 2) * 0.1;
      M(Bx(2.45, 2.75, 0.4), mat(0x1b1824, { roughness: 0.4, metalness: 0.3 }), 0, 0, 0, t);
      M(new THREE.PlaneGeometry(2.33, 2.62), basic(featureTexture(f, i)), 0, 0, 0.205, t);
      const e = new THREE.LineSegments(
        new THREE.EdgesGeometry(Bx(2.45, 2.75, 0.4)),
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.35 }),
      );
      t.add(e);
      const tu = t.userData as { e: THREE.LineSegments; z0: number; y0: number; bz: number };
      tu.e = e;
      tu.z0 = t.position.z;
      tu.y0 = t.position.y;
      tu.bz = 0;
      wall.add(t);
      inter(P, t, { amt: 0.8, label: f.t, id: i, sc: 0.06 });
      tiles.push(t);
    });
    const hx: THREE.Object3D[] = [];
    for (let k = 0; k < 3; k++) {
      const m = M(
        new THREE.TorusGeometry(10 + k * 3, 0.02, 6, 6),
        new THREE.MeshBasicMaterial({ color: ACCENTS[k], transparent: true, opacity: 0.28 }),
        0,
        0,
        -8 - k * 4,
        g,
      );
      (m.userData as { s: number }).s = (k % 2 ? -1 : 1) * (0.08 + k * 0.03);
      hx.push(m);
    }
    dust(g, 500, [60, 30, 40], 0xffa27a, 0.06);
    P.yaw = 0;
    P.drag = (dx: number) => {
      P.yaw = clamp((P.yaw || 0) + dx * 0.004, -0.7, 0.7);
    };
    P.release = () => {};
    P.step = (d: number) => {
      P.select?.(mod((P.sel || 0) + d, copy.features.length));
    };
    P.select = (i: number) => {
      P.sel = i;
      cb.onFeature?.(i);
    };
    P.wheel = () => {};
    P.update = (t, dt) => {
      const T = t * MOT;
      P.yaw = (P.yaw || 0) * (1 - Math.min(1, dt * 0.35));
      wall.rotation.y += (P.yaw + smx.x * 0.2 * MOT - wall.rotation.y) * Math.min(1, dt * 4);
      wall.rotation.x += (smx.y * 0.1 * MOT - wall.rotation.x) * Math.min(1, dt * 4);
      tiles.forEach((tl, i) => {
        const u = hit(tl) as unknown as HitData & { z0: number; y0: number; bz: number };
        const on = i === P.sel;
        u.bz += ((on ? 0.6 : 0) - u.bz) * Math.min(1, dt * 8);
        u.base.z = u.z0 + u.bz;
        u.base.y = u.y0 + Math.sin(T * 0.8 + i) * 0.07;
        ((tl.userData as { e: THREE.LineSegments }).e.material as THREE.Material).opacity = on ? 1 : 0.35;
      });
      hx.forEach((m) => {
        m.rotation.z += dt * (m.userData as { s: number }).s * MOT;
      });
    };
    P.click = (o) => P.select?.(hit(o).id);
  });

  /* ---------- 3 PRODUK — meja putar perangkat ---------- */
  mk(3, (P, g) => {
    const stage = new THREE.Group();
    stage.position.z = -1;
    g.add(stage);
    M(new THREE.CylinderGeometry(5.6, 5.8, 0.35, 72), mat(0x15131c, { roughness: 0.5, metalness: 0.4 }), 0, -2.75, 0, stage);
    const rim = M<THREE.Mesh>(new THREE.TorusGeometry(5.7, 0.045, 8, 128), glow(0xff7a3d, 1.5), 0, -2.55, 0, stage);
    rim.rotation.x = Math.PI / 2;
    const tt = new THREE.Group();
    tt.position.y = -2.55;
    stage.add(tt);
    const body = mat(0x2c2935, { metalness: 0.7, roughness: 0.35 });
    const dark = mat(0x1a1822);
    const N = copy.products.length;
    // Laptop–HP bergantian; layar ERP untuk Dashboard ERP, Toko Online & SantriQ.
    const specs: { kind: 'desktop' | 'tablet' | 'phone'; tex: THREE.Texture }[] = [
      { kind: 'desktop', tex: erpTexture(lang) },
      { kind: 'phone', tex: storeTexture(lang) },
      { kind: 'desktop', tex: appWebTexture(lang) },
      { kind: 'phone', tex: santriTexture(lang) },
      { kind: 'desktop', tex: schoolTexture(lang) },
    ];
    const buildDevice = (D: THREE.Group, spec: { kind: 'desktop' | 'tablet' | 'phone'; tex: THREE.Texture }) => {
      if (spec.kind === 'desktop') {
        M(Bx(3.6, 0.14, 2.3), body, 0, 0.07, 0, D);
        M(Bx(3, 0.02, 1.5), dark, 0, 0.15, 0.15, D);
        const sc = new THREE.Group();
        sc.position.set(0, 0.14, -1.12);
        sc.rotation.x = -0.22;
        D.add(sc);
        M(Bx(3.6, 2.3, 0.1), body, 0, 1.15, 0, sc);
        M(new THREE.PlaneGeometry(3.4, 2.1), basic(spec.tex), 0, 1.15, 0.056, sc);
      } else if (spec.kind === 'tablet') {
        const b = new THREE.Group();
        b.position.set(0, 1.95, 0);
        b.rotation.x = -0.18;
        D.add(b);
        M(Bx(2.9, 3.7, 0.14), body, 0, 0, 0, b);
        M(new THREE.PlaneGeometry(2.7, 3.5), basic(spec.tex), 0, 0, 0.076, b);
        const leg = M(Bx(0.14, 2.4, 0.12), dark, 0, 1.1, -0.62, D);
        leg.rotation.x = 0.4;
        M(Bx(1.3, 0.08, 1.5), dark, 0, 0.04, -0.1, D);
      } else {
        D.scale.setScalar(1.15);
        const b = new THREE.Group();
        b.position.set(0, 1.5, 0);
        b.rotation.x = -0.15;
        D.add(b);
        M(Bx(1.45, 2.9, 0.14), body, 0, 0, 0, b);
        M(new THREE.PlaneGeometry(1.33, 2.78), basic(spec.tex), 0, 0, 0.076, b);
        const leg = M(Bx(0.12, 1.8, 0.1), dark, 0, 0.85, -0.5, D);
        leg.rotation.x = 0.4;
        M(Bx(1.0, 0.08, 1.1), dark, 0, 0.04, -0.1, D);
      }
    };
    const devs = Array.from({ length: N }, (_, i) => {
      const a = (i * TAU) / N;
      const D = new THREE.Group();
      D.position.set(Math.sin(a) * 3.7, 0, Math.cos(a) * 3.7);
      D.rotation.y = a;
      tt.add(D);
      buildDevice(D, specs[i % specs.length]);
      return D;
    });
    devs.forEach((D, i) =>
      inter(P, D, { dir: new THREE.Vector3(0, 1, 0), amt: 0.45, label: copy.products[i].t, id: i, sc: 0.04 }),
    );
    const chipPos: [number, number, number][] = isMob()
      ? [
          [-1.5, 2.4, 2],
          [0.0, 2.4, 2],
          [1.5, 2.4, 2],
        ]
      : [
          [-3.9, 3.0, 1],
          [-0.9, 3.0, 2],
          [2.1, 3.0, 3],
        ];
    const chipLabels: [string, number][] =
      lang === 'id'
        ? [
            ['Laporan real-time', 0x3fe0d0],
            ['Pembayaran online', 0xffc15e],
            ['Notifikasi otomatis', 0xff5d8f],
          ]
        : [
            ['Real-time reports', 0x3fe0d0],
            ['Online payments', 0xffc15e],
            ['Auto notifications', 0xff5d8f],
          ];
    const chips = chipLabels.map(([t, c], i) => {
      const [x, y, z] = chipPos[i];
      const m = M(
        new THREE.PlaneGeometry(2.7, 0.59),
        new THREE.MeshBasicMaterial({ map: chipTexture(t, c), transparent: true, toneMapped: false }),
        x,
        y,
        z,
        g,
      );
      if (isMob()) m.scale.setScalar(0.5);
      const u = m.userData as { y0: number; i: number };
      u.y0 = y;
      u.i = i;
      return m;
    });
    dust(g, 420, [60, 26, 40], 0xffb27a, 0.06);
    carousel(P, N, (r) => {
      tt.rotation.y = r;
    }, (k) => cb.onProduct?.(k));
    P.update = (t, dt) => {
      const T = t * MOT;
      chips.forEach((m) => {
        const u = m.userData as { y0: number; i: number };
        m.position.y = u.y0 + Math.sin(T * 0.9 + u.i * 2) * 0.18;
      });
      (rim.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.2 + Math.sin(T * 2) * 0.3 * MOT;
      P.spin?.(dt);
    };
    P.click = (o) => P.select?.(hit(o).id);
  });

  /* ---------- 4 PROSES — jalur pilar ---------- */
  mk(4, (P, g) => {
    const track = new THREE.Group();
    g.add(track);
    const GAP = 4.6;
    const N = copy.steps.length;
    M(Bx(GAP * N + 16, 0.2, 2.8), mat(0x15131c, { roughness: 0.6 }), (GAP * (N - 1)) / 2, -1.5, 0, track);
    M(
      Bx(GAP * (N - 1) + 8, 0.05, 0.12),
      glow(0xff7a3d, 1.3),
      (GAP * (N - 1)) / 2,
      -1.38,
      0,
      track,
    );
    const mats: THREE.MeshStandardMaterial[] = [];
    const tops: number[] = [];
    copy.steps.forEach((s, i) => {
      const h = 1.2 + i * 0.6;
      const pg = new THREE.Group();
      pg.position.set(i * GAP, 0, 0);
      track.add(pg);
      const m = new THREE.MeshStandardMaterial({
        color: 0x1d1a27,
        roughness: 0.35,
        metalness: 0.4,
        emissive: ACCENTS[i % ACCENTS.length],
        emissiveIntensity: 0.06,
        flatShading: true,
      });
      mats.push(m);
      M(new THREE.CylinderGeometry(1.25, 1.5, h, 6), m, 0, -1.4 + h / 2, 0, pg);
      const top = -1.4 + h;
      tops.push(top);
      const cap = M(new THREE.TorusGeometry(1.15, 0.05, 8, 6), glow(ACCENTS[i % ACCENTS.length], 1.4), 0, top + 0.02, 0, pg);
      cap.rotation.x = Math.PI / 2;
      M(
        new THREE.PlaneGeometry(3.6, 1.8),
        new THREE.MeshBasicMaterial({ map: stepTexture(s, i), transparent: true, toneMapped: false }),
        0,
        top + 1.9,
        0,
        pg,
      );
      inter(P, pg, { dir: new THREE.Vector3(0, 1, 0), amt: 0.5, label: s.t, id: i, sc: 0.05 });
    });
    const ball = M(new THREE.SphereGeometry(0.45, 24, 18), glow(0xffc15e, 1.6), 0, 0, 0, track);
    ball.add(new THREE.PointLight(0xffc15e, 40, 12, 2));
    dust(g, 450, [70, 26, 40], 0xc7b8ff, 0.06);
    P.pos = 0;
    P.tg = 0;
    P.k = -1;
    let lock = 0;
    P.drag = (dx: number) => {
      P.tg = clamp((P.tg || 0) - dx * 0.01, 0, N - 1);
    };
    P.release = () => {
      P.tg = Math.round(P.tg || 0);
    };
    P.step = (d: number) => {
      P.tg = clamp(Math.round(P.tg || 0) + d, 0, N - 1);
    };
    P.select = (i: number) => {
      P.tg = i;
    };
    P.wheel = (dy: number) => {
      const n = performance.now();
      if (n - lock < 450 || Math.abs(dy) < 4) return;
      lock = n;
      P.step?.(dy > 0 ? 1 : -1);
    };
    P.update = (t, dt) => {
      const T = t * MOT;
      P.pos = (P.pos || 0) + ((P.tg || 0) - (P.pos || 0)) * Math.min(1, dt * 5);
      track.position.x = -(P.pos || 0) * GAP;
      const k = clamp(Math.round(P.pos || 0), 0, N - 1);
      if (k !== P.k) {
        P.k = k;
        cb.onStep?.(k);
      }
      const i0 = Math.floor(P.pos || 0);
      const f = (P.pos || 0) - i0;
      const i1 = Math.min(N - 1, i0 + 1);
      ball.position.x = (P.pos || 0) * GAP;
      ball.position.y =
        lerp(tops[i0], tops[i1], f) + 0.6 + Math.sin(f * Math.PI) * 1.2 + Math.sin(T * 3) * 0.05;
      mats.forEach((m, i) => {
        m.emissiveIntensity += ((i === k ? 0.9 : 0.06) - m.emissiveIntensity) * Math.min(1, dt * 6);
      });
    };
    P.click = (o) => P.select?.(hit(o).id);
  });

  /* ---------- 5 KONTAK — bola dunia ---------- */
  mk(5, (P, g) => {
    const tilt = new THREE.Group();
    tilt.rotation.x = 0.25;
    g.add(tilt);
    const globe = new THREE.Group();
    tilt.add(globe);
    M(
      new THREE.SphereGeometry(3.1, 48, 32),
      new THREE.MeshStandardMaterial({
        color: 0x121722,
        roughness: 0.7,
        metalness: 0.2,
        emissive: 0x0b2a30,
        emissiveIntensity: 0.55,
      }),
      0,
      0,
      0,
      globe,
    );
    const pts: number[] = [];
    const n = 2800;
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n;
      const r = Math.sqrt(1 - y * y);
      const th = ga * i;
      const x = Math.cos(th) * r;
      const z = Math.sin(th) * r;
      const lat = Math.asin(y);
      const lon = Math.atan2(x, z);
      if (Math.sin(lat * 3 + 1) + Math.sin(lon * 2 + lat) + Math.cos(lon * 4 - lat * 2) * 0.6 > -0.5)
        pts.push(x * 3.2, y * 3.2, z * 3.2);
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    globe.add(
      new THREE.Points(
        pg,
        new THREE.PointsMaterial({ color: 0x3fe0d0, size: 0.055, transparent: true, opacity: 0.9 }),
      ),
    );
    M(
      new THREE.SphereGeometry(3.45, 40, 28),
      new THREE.MeshBasicMaterial({ color: 0x3fe0d0, transparent: true, opacity: 0.06, side: THREE.BackSide }),
      0,
      0,
      0,
      tilt,
    );
    const lat = 0.017;
    const lon = (104 * Math.PI) / 180;
    const Rg = 3.2;
    const mk1 = new THREE.Group();
    mk1.position.set(Rg * Math.cos(lat) * Math.sin(lon), Rg * Math.sin(lat), Rg * Math.cos(lat) * Math.cos(lon));
    globe.add(mk1);
    M(new THREE.SphereGeometry(0.11, 16, 12), glow(0xffc15e, 2), 0, 0, 0, mk1);
    const pulse = M<THREE.Mesh>(
      new THREE.TorusGeometry(0.2, 0.015, 8, 40),
      new THREE.MeshBasicMaterial({ color: 0xffc15e, transparent: true, opacity: 0.8 }),
      0,
      0,
      0,
      mk1,
    );
    const out = mk1.position.clone().multiplyScalar(2);
    pulse.lookAt(out);
    const lab = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: locationLabelTexture(copy.ui.globeLabel, copy.ui.globeSub),
        transparent: true,
        depthTest: false,
      }),
    );
    lab.scale.set(2.5, 0.62, 1);
    lab.position.set(1.4, 0.7, 0.3);
    mk1.add(lab);
    lab.renderOrder = 5;
    inter(P, mk1, { dir: mk1.position.clone().normalize(), amt: 0.25, label: copy.ui.globePin, sc: 0.4 });
    const sats: { s: THREE.Object3D; r: number; sp: number; a: number }[] = [];
    ([[4.6, 0.5], [5.4, -0.7]] as [number, number][]).forEach(([r, tl], k) => {
      const sg = new THREE.Group();
      sg.rotation.x = tl;
      sg.rotation.z = k * 0.8;
      g.add(sg);
      const t = M(
        new THREE.TorusGeometry(r, 0.012, 6, 160),
        new THREE.MeshBasicMaterial({ color: 0xffb27a, transparent: true, opacity: 0.35 }),
        0,
        0,
        0,
        sg,
      );
      t.rotation.x = Math.PI / 2;
      const s = M(new THREE.OctahedronGeometry(0.18), glow(ACCENTS[k], 1.2), r, 0, 0, sg);
      sats.push({ s, r, sp: 0.35 + k * 0.15, a: k * 2 });
    });
    dust(g, 460, [60, 26, 40], 0x7fe8dd, 0.06);
    P.yaw = 0;
    P.pitch = 0;
    P.drag = (dx: number, dy: number) => {
      P.yaw = (P.yaw || 0) + dx * 0.007;
      P.pitch = clamp((P.pitch || 0) + dy * 0.003, -0.5, 0.5);
    };
    P.update = (t, dt) => {
      const T = t * MOT;
      P.yaw = (P.yaw || 0) * (1 - Math.min(1, dt * 0.25));
      globe.rotation.y += (-lon + P.yaw + Math.sin(T * 0.3) * 0.4 * MOT - globe.rotation.y) * Math.min(1, dt * 5);
      tilt.rotation.x += (0.25 + P.pitch + smx.y * 0.08 * MOT - tilt.rotation.x) * Math.min(1, dt * 4);
      const f = (T % 1.8) / 1.8;
      pulse.scale.setScalar(1 + f * 3);
      (pulse.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - f);
      sats.forEach((o) => {
        o.a += dt * o.sp * MOT;
        o.s.position.set(Math.cos(o.a) * o.r, 0, Math.sin(o.a) * o.r);
        o.s.rotation.y += dt;
      });
    };
  });

  /* ---------- navigasi antar panggung ---------- */
  let cur = 0;
  let pend: number | null = null;
  let hov: THREE.Object3D | null = null;
  const tr = { on: false, p: 1, from: 0, to: 0 };

  const clearHover = () => {
    hov = null;
    pages.forEach((Q) => Q.hit.forEach((h) => (hit(h).tg = 0)));
    cb.onHover?.(null);
  };

  const go = (i: number) => {
    const target = clamp(i | 0, 0, pages.length - 1);
    if (tr.on) {
      pend = target;
      return;
    }
    if (target === cur) return;
    tr.from = cur;
    tr.to = target;
    tr.p = 0;
    tr.on = !!MOT;
    if (!tr.on) tr.p = 1;
    cur = target;
    pend = null;
    clearHover();
    cb.onPage?.(target);
    try {
      const path = pathFor(target);
      if (window.location.pathname !== path) window.history.replaceState(null, '', path);
    } catch {
      /* abaikan bila history diblokir */
    }
  };

  /* ---------- render loop ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const ptr = { in: false, x: 0, y: 0 };
  let down: { x: number; y: number; moved: number } | null = null;
  let W = 1;
  let H = 1;
  let offx = 0;
  let offy = 0;
  let raf = 0;
  let disposed = false;

  const resize = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMob() ? 1.5 : 1.75));
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
  };
  resize();

  const pick = () => {
    const P = pages[cur];
    if (!P || tr.on || !ptr.in) return null;
    ray.setFromCamera(ndc, cam);
    const hs = ray.intersectObjects(P.hit, true);
    if (!hs.length) return null;
    let o: THREE.Object3D | null = hs[0].object;
    while (o && !hit(o).inter) o = o.parent;
    return o || null;
  };

  const onPointerMove = (e: PointerEvent) => {
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.in = e.target === canvas;
    ndc.set((e.clientX / W) * 2 - 1, -((e.clientY / H) * 2 - 1));
    mx = (e.clientX / W) * 2 - 1;
    my = (e.clientY / H) * 2 - 1;
    if (down) {
      const dx = e.clientX - down.x;
      const dy = e.clientY - down.y;
      down.x = e.clientX;
      down.y = e.clientY;
      down.moved += Math.abs(dx) + Math.abs(dy);
      if (down.moved > 6) pages[cur]?.drag?.(dx, dy);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY, moved: 0 };
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* abaikan */
    }
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!down) return;
    const moved = down.moved;
    down = null;
    const P = pages[cur];
    if (moved <= 6) {
      ptr.in = e.target === canvas;
      ndc.set((e.clientX / W) * 2 - 1, -((e.clientY / H) * 2 - 1));
      const o = pick();
      if (o) P?.click?.(o);
    } else {
      P?.release?.();
    }
  };

  const onPointerLeave = () => {
    ptr.in = false;
  };

  const onWheel = (e: WheelEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('.pnl')) return;
    pages[cur]?.wheel?.(e.deltaY);
  };

  const onPopState = () => {
    const k = pageFromPath();
    if (k !== cur) go(k);
  };

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('popstate', onPopState);

  let last = performance.now();
  let t = 0;
  let frames = 0;
  const bgA = new THREE.Color();
  const bgB = new THREE.Color();

  const loop = (now: number) => {
    if (disposed) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    smx.x += (mx - smx.x) * Math.min(1, dt * 3);
    smx.y += (my - smx.y) * Math.min(1, dt * 3);
    if (tr.on) {
      tr.p += dt / 1.7;
      if (tr.p >= 1) {
        tr.p = 1;
        tr.on = false;
        if (pend !== null) {
          const n = pend;
          pend = null;
          go(n);
        }
      }
    }
    const e = ease(tr.p);
    const arc = Math.sin(Math.PI * tr.p) * (tr.on ? 1 : 0);
    const dir = Math.sign(tr.to - tr.from) || 1;
    const mob = isMob() ? 1.45 : 1;
    const cx = lerp(PX * tr.from, PX * tr.to, e);
    const cz = lerp(PAGE_CZ[tr.from], PAGE_CZ[tr.to], e) * mob;
    cam.position.set(cx + smx.x * 0.7 * MOT, 1.6 - smx.y * 0.45 * MOT + arc * 7, cz + arc * 34);
    cam.fov = 42 + arc * 20;
    cam.lookAt(cx, 0.4, 0);
    cam.rotateZ(arc * 0.2 * dir);
    const side = PAGE_SIDE[cur];
    const tx = isMob() ? 0 : (side === 'L' ? -1 : 1) * W * 0.17;
    const ty = isMob() ? H * 0.24 : 0;
    offx += (tx - offx) * Math.min(1, dt * 3);
    offy += (ty - offy) * Math.min(1, dt * 3);
    cam.setViewOffset(W, H, offx, offy, W, H);
    bgA.setHex(PAGE_BG[tr.from]);
    bgB.setHex(PAGE_BG[tr.to]);
    bgA.lerp(bgB, e);
    (scene.background as THREE.Color).copy(bgA);
    scene.fog!.color.copy(bgA);
    dl.position.set(cx + 6, 10, 9);
    dl.target.position.set(cx, 0, 0);
    pages.forEach((P, k) => {
      const vis = k === cur || (tr.on && k === tr.from);
      P.g.visible = vis;
      if (!vis) return;
      P.update(t, dt);
      P.hit.forEach((o) => {
        const u = hit(o);
        u.h += (u.tg - u.h) * Math.min(1, dt * 9);
        o.position.copy(u.base).addScaledVector(u.dir, u.h * u.amt);
        o.scale.setScalar(u.bs * (1 + u.sc * u.h));
      });
    });
    const o = down && down.moved > 6 ? null : pick();
    if (o !== hov) {
      hov = o;
      pages[cur].hit.forEach((h) => (hit(h).tg = h === o ? 1 : 0));
      cb.onHover?.(o && hit(o).label ? hit(o).label : null);
    }
    document.documentElement.style.setProperty('--rx', (-smx.y * 2.2 * MOT).toFixed(2));
    document.documentElement.style.setProperty('--ry', (smx.x * 3 * MOT).toFixed(2));
    renderer.render(scene, cam);
    if (++frames === 3) cb.onReady?.();
  };
  raf = requestAnimationFrame(loop);

  /* ---------- API ---------- */
  const pageApi = (i: number) => (pages[i]?.step ? pages[i] : null);

  const dispose = () => {
    disposed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('popstate', onPopState);
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const m = (mesh as unknown as { material?: THREE.Material | THREE.Material[] }).material;
      if (!m) return;
      (Array.isArray(m) ? m : [m]).forEach((mm) => {
        Object.values(mm as unknown as Record<string, unknown>).forEach((v) => {
          if (v instanceof THREE.Texture) v.dispose();
        });
        mm.dispose();
      });
    });
    renderer.dispose();
  };

  const initial = pageFromPath();
  if (initial > 0) {
    cur = initial;
    tr.from = initial;
    tr.to = initial;
  }
  cb.onPage?.(cur);
  pages.forEach((P, k) => {
    P.g.visible = k === cur;
  });

  return {
    go,
    step: (d) => pageApi(cur)?.step?.(d),
    select: (i) => pageApi(cur)?.select?.(i),
    getIndex: () => cur,
    dispose,
  };
}
