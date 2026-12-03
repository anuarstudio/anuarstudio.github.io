// 3D-бургер из кода: сглаженные формы, процедурные текстуры, кунжут. Без внешних моделей.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function noiseTex(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- текстуры ----------
const crustTex = () =>
  noiseTex(512, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7a3d12');
    g.addColorStop(0.35, '#b8641f');
    g.addColorStop(0.8, '#d99a4a');
    g.addColorStop(1, '#e9bd7a');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) {
      x.fillStyle = `rgba(${Math.random() > 0.5 ? '255,220,170' : '90,40,10'},${rnd(0.03, 0.1)})`;
      x.beginPath();
      x.arc(rnd(0, w), rnd(0, h), rnd(0.5, 3), 0, 7);
      x.fill();
    }
  });
const crumbTex = () =>
  noiseTex(512, 512, (x, w, h) => {
    x.fillStyle = '#e8c48c';
    x.fillRect(0, 0, w, h);
    const g = x.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.5);
    g.addColorStop(0, 'rgba(255,240,210,0.25)');
    g.addColorStop(0.85, 'rgba(180,110,40,0.2)');
    g.addColorStop(1, 'rgba(140,70,20,0.85)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      x.fillStyle = `rgba(150,95,40,${rnd(0.1, 0.35)})`;
      x.beginPath();
      x.ellipse(rnd(0, w), rnd(0, h), rnd(1, 4), rnd(0.6, 2.2), rnd(0, 3), 0, 7);
      x.fill();
    }
  });
const meatTex = () =>
  noiseTex(512, 512, (x, w, h) => {
    x.fillStyle = '#4a2414';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      const v = rnd(0, 1);
      x.fillStyle = v > 0.6 ? `rgba(120,60,30,${rnd(0.2, 0.5)})` : `rgba(25,10,5,${rnd(0.2, 0.5)})`;
      x.fillRect(rnd(0, w), rnd(0, h), rnd(1, 4), rnd(1, 4));
    }
    // полосы гриля
    x.strokeStyle = 'rgba(15,6,2,0.75)';
    x.lineWidth = 14;
    for (let k = -2; k < 6; k++) {
      x.beginPath();
      x.moveTo(k * 110, 0);
      x.lineTo(k * 110 + 260, h);
      x.stroke();
    }
  });
const tomatoTex = () =>
  noiseTex(256, 256, (x, w, h) => {
    x.fillStyle = '#b8141a';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#e2392c';
    x.beginPath();
    x.arc(w / 2, h / 2, w * 0.46, 0, 7);
    x.fill();
    x.fillStyle = '#c51f22';
    for (let k = 0; k < 4; k++) {
      x.save();
      x.translate(w / 2, h / 2);
      x.rotate((k * Math.PI) / 2 + 0.4);
      x.beginPath();
      x.ellipse(w * 0.22, 0, w * 0.13, w * 0.09, 0, 0, 7);
      x.fill();
      x.fillStyle = '#f4d27a';
      for (let s = 0; s < 5; s++) {
        x.beginPath();
        x.ellipse(w * 0.17 + s * 6, rnd(-8, 8), 3, 2, 0, 0, 7);
        x.fill();
      }
      x.fillStyle = '#c51f22';
      x.restore();
    }
    x.fillStyle = '#f07b5a';
    x.beginPath();
    x.arc(w / 2, h / 2, w * 0.08, 0, 7);
    x.fill();
  });
const pickleTex = () =>
  noiseTex(128, 128, (x, w, h) => {
    x.fillStyle = '#556b1e';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#a8b65a';
    x.beginPath();
    x.arc(w / 2, h / 2, w * 0.42, 0, 7);
    x.fill();
    x.fillStyle = '#d7d98e';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      x.beginPath();
      x.ellipse(w / 2 + Math.cos(a) * w * 0.18, h / 2 + Math.sin(a) * w * 0.18, 4, 2.5, a, 0, 7);
      x.fill();
    }
  });

// ---------- геометрия ----------
function lathe(points, seg = 64) {
  return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg);
}
function displace(g, amt, freq = 3) {
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const a = Math.atan2(v.z, v.x);
    const k = 1 + Math.sin(a * freq + v.y * 4) * amt + Math.sin(a * freq * 2.7 + 1.3) * amt * 0.5;
    p.setXYZ(i, v.x * k, v.y, v.z * k);
  }
  g.computeVertexNormals();
  return g;
}
const S = (o) => {
  o.traverse((m) => {
    if (m.isMesh) m.castShadow = m.receiveShadow = true;
  });
  return o;
};

// Каждый слой: { obj, h } — h = толщина для стопки
export function makeLayers() {
  const L = {};
  const crust = new THREE.MeshPhysicalMaterial({ map: crustTex(), roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.4, sheenColor: new THREE.Color('#ffcf8a') });
  const crumb = new THREE.MeshStandardMaterial({ map: crumbTex(), roughness: 0.95 });

  // нижняя булка
  {
    const g = new THREE.Group();
    const side = new THREE.Mesh(lathe([[0.001, 0], [0.86, 0], [0.98, 0.05], [1.03, 0.14], [1.02, 0.26], [0.98, 0.33], [0.001, 0.33]]), crust);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.985, 64).rotateX(-Math.PI / 2).translate(0, 0.334, 0), crumb);
    g.add(side, cap);
    L.bunBottom = { obj: S(g), h: 0.34 };
  }
  // котлета
  {
    const g = displace(lathe([[0.001, 0], [0.96, 0], [1.06, 0.06], [1.09, 0.15], [1.06, 0.25], [0.96, 0.3], [0.001, 0.3]], 72), 0.025, 5);
    const m = new THREE.MeshPhysicalMaterial({ map: meatTex(), roughness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.5, bumpMap: meatTex(), bumpScale: 2 });
    L.patty = { obj: S(new THREE.Mesh(g, m)), h: 0.3 };
  }
  // сыр: квадрат с провисшими углами
  {
    const g = new THREE.PlaneGeometry(1.95, 1.95, 48, 48).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const r = Math.hypot(x, z);
      const sag = Math.max(0, r - 0.82);
      p.setY(i, -sag * sag * 2.6 - sag * 0.35 + Math.sin(x * 3) * 0.008);
      const k = 1 - Math.min(0.12, sag * 0.12);
      p.setX(i, x * k);
      p.setZ(i, z * k);
    }
    g.computeVertexNormals();
    g.rotateY(0.35);
    const m = new THREE.MeshPhysicalMaterial({ color: '#f29c12', roughness: 0.3, clearcoat: 0.4, side: THREE.DoubleSide, sheen: 0.5, sheenColor: new THREE.Color('#ffd27a') });
    L.cheese = { obj: S(new THREE.Mesh(g, m)), h: 0.05 };
  }
  // салат: волнистый круг
  {
    const g = new THREE.CircleGeometry(1.22, 96, 0, Math.PI * 2);
    const sub = new THREE.RingGeometry(0.001, 1.13, 140, 14).rotateX(-Math.PI / 2);
    const p = sub.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const r = Math.hypot(x, z);
      const a = Math.atan2(z, x);
      const edge = r * (1 + Math.sin(a * 9) * 0.05 + Math.sin(a * 23) * 0.03);
      const k = edge / (r || 1);
      p.setXYZ(i, x * k, Math.sin(a * 13) * 0.09 * r * r + Math.sin(a * 5 + r * 3) * 0.04 * r - r * r * 0.12, z * k);
    }
    sub.computeVertexNormals();
    void g;
    const m = new THREE.MeshPhysicalMaterial({ color: '#5fa832', roughness: 0.4, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color('#d8ffa0'), clearcoat: 0.3 });
    L.lettuce = { obj: S(new THREE.Mesh(sub, m)), h: 0.09 };
  }
  // томаты
  {
    const g = new THREE.Group();
    const top = new THREE.MeshStandardMaterial({ map: tomatoTex(), roughness: 0.25 });
    const side = new THREE.MeshPhysicalMaterial({ color: '#c3161c', roughness: 0.2, clearcoat: 1 });
    [[-0.42, 0.1], [0.44, -0.08]].forEach(([x, z], i) => {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.13, 48), [side, top, top]);
      s.position.set(x, 0.065, z);
      s.rotation.y = i * 1.3;
      g.add(s);
    });
    L.tomato = { obj: S(g), h: 0.13 };
  }
  // лук
  {
    const g = new THREE.Group();
    const m = new THREE.MeshPhysicalMaterial({ color: '#c58fbf', roughness: 0.3, clearcoat: 0.6, transmission: 0, sheen: 0.5, sheenColor: new THREE.Color('#ffffff') });
    [[0, 0, 0.55], [0.35, 0.25, 0.42], [-0.4, -0.2, 0.5], [0.1, -0.45, 0.36]].forEach(([x, z, r]) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 10, 64).rotateX(Math.PI / 2), m);
      t.scale.y = 0.6;
      t.position.set(x, 0.03, z);
      g.add(t);
    });
    L.onion = { obj: S(g), h: 0.05 };
  }
  // огурцы
  {
    const g = new THREE.Group();
    const top = new THREE.MeshStandardMaterial({ map: pickleTex(), roughness: 0.35 });
    const side = new THREE.MeshStandardMaterial({ color: '#3f5214', roughness: 0.5 });
    [[0.45, 0.35], [-0.5, 0.3], [0.1, -0.5], [-0.15, 0.1]].forEach(([x, z]) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 32), [side, top, top]);
      c.position.set(x, 0.025, z);
      c.rotation.z = rnd(-0.08, 0.08);
      g.add(c);
    });
    L.pickles = { obj: S(g), h: 0.05 };
  }
  // соус: капли по краю
  {
    const g = new THREE.RingGeometry(0.001, 1.06, 96, 6).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const r = Math.hypot(x, z);
      const a = Math.atan2(z, x);
      const drip = Math.max(0, Math.sin(a * 6) * 0.12 + Math.sin(a * 13) * 0.05);
      const k = (r + drip * (r / 1.06)) / (r || 1);
      p.setXYZ(i, x * k, 0.03 * (1 - r) - (r > 0.95 ? drip * 0.6 : 0), z * k);
    }
    g.computeVertexNormals();
    const m = new THREE.MeshPhysicalMaterial({ color: '#f3c27a', roughness: 0.15, clearcoat: 1, side: THREE.DoubleSide });
    L.sauce = { obj: S(new THREE.Mesh(g, m)), h: 0.04 };
  }
  // верхняя булка с кунжутом
  {
    const g = new THREE.Group();
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const a = t * Math.PI * 0.5;
      pts.push([Math.max(0.001, Math.cos(a) * 1.04), Math.sin(a) * 0.78]);
    }
    pts.unshift([0.001, 0.02], [0.98, 0]);
    const dome = new THREE.Mesh(lathe(pts.map(([r, y], i) => (i < 2 ? [r, y] : [r, y + 0.02]))), crust);
    g.add(dome);
    // кунжут на поверхности купола
    const seed = new THREE.SphereGeometry(0.03, 8, 6).scale(1, 0.45, 1.8);
    const sm = new THREE.MeshStandardMaterial({ color: '#f6e7c4', roughness: 0.5 });
    const N = 140;
    const seeds = new THREE.InstancedMesh(seed, sm, N);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2;
      const t = Math.acos(rnd(0.35, 1));
      const nx = Math.sin(t) * Math.cos(a);
      const nz = Math.sin(t) * Math.sin(a);
      const ny = Math.cos(t);
      const pos = new THREE.Vector3(nx * 1.04, ny * 0.78 + 0.02, nz * 1.04);
      const n = new THREE.Vector3(nx / 1.04, ny / 0.78, nz / 1.04).normalize();
      q.setFromUnitVectors(up, n);
      q.multiply(new THREE.Quaternion().setFromAxisAngle(up, Math.random() * 6));
      m4.compose(pos, q, new THREE.Vector3(1, 1, 1));
      seeds.setMatrixAt(i, m4);
    }
    g.add(seeds);
    L.bunTop = { obj: S(g), h: 0.8 };
  }
  // тарелка
  {
    const g = lathe([[0.001, 0], [1.3, 0], [1.55, 0.03], [1.75, 0.12], [1.8, 0.14], [1.6, 0.1], [0.001, 0.06]], 96);
    const m = new THREE.MeshPhysicalMaterial({ color: '#d8cfc0', roughness: 0.35, clearcoat: 0.6 });
    L.plate = { obj: S(new THREE.Mesh(g, m)), h: 0.06 };
  }
  // бекон
  {
    const g = new THREE.Group();
    const m = new THREE.MeshPhysicalMaterial({ color: '#8e2f1c', roughness: 0.45, clearcoat: 0.6 });
    const fat = new THREE.MeshStandardMaterial({ color: '#e7b98a', roughness: 0.5 });
    [-0.28, 0.28].forEach((z, k) => {
      const geo = new THREE.BoxGeometry(2.1, 0.035, 0.3, 40, 1, 2);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 4 + k) * 0.05);
      geo.computeVertexNormals();
      const s = new THREE.Mesh(geo, k ? fat : m);
      s.position.set(0, 0.04, z);
      s.rotation.y = 0.3 + k * 0.2;
      g.add(s);
    });
    L.bacon = { obj: S(g), h: 0.08 };
  }
  // халапеньо
  {
    const g = new THREE.Group();
    const m = new THREE.MeshPhysicalMaterial({ color: '#3f8a2a', roughness: 0.25, clearcoat: 1 });
    [[0.4, 0.3], [-0.4, 0.35], [0, -0.45], [0.5, -0.3], [-0.35, -0.3]].forEach(([x, z]) => {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 24).rotateX(Math.PI / 2), m);
      r.scale.y = 0.5;
      r.position.set(x, 0.03, z);
      g.add(r);
    });
    L.jalapeno = { obj: S(g), h: 0.05 };
  }
  return L;
}

export function createStage(canvas) {
  // если WebGL недоступен (выключено аппаратное ускорение и т. п.) — сайт работает без 3D
  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) {
    console.warn('WebGL недоступен', e);
  }
  const ok = !!renderer;
  if (!ok) renderer = { render() {}, setSize() {}, setPixelRatio() {}, shadowMap: {} };
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  if (ok) scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 3.3, 7.2);
  camera.lookAt(0, 1.0, 0);
  const key = new THREE.DirectionalLight('#fff2df', 3.4);
  key.position.set(-4, 7, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 20 });
  key.shadow.radius = 6;
  key.shadow.bias = -0.0005;
  const rim = new THREE.DirectionalLight('#ffd9b0', 1.2);
  rim.position.set(4, 3, -4);
  scene.add(key, rim, new THREE.HemisphereLight('#fff7ee', '#6b4a2e', 0.35));
  // мягкая тень на «невидимом полу»
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }));
  floor.receiveShadow = true;
  scene.add(floor);
  const root = new THREE.Group();
  scene.add(root);
  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 36 : 28;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();
  return { ok, renderer, scene, camera, root, floor, resize };
}
