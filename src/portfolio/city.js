// «Город ниш»: low-poly город на Three.js.
// Город строится на глазах (чертёж → здания растут), камера летит по скроллу,
// три темы: ночь / день / чертёж.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DISTRICTS, GAP, moodFor, MOOD_COLORS, MOOD_NUMS, createTokyo, createDrawn, createTech, megaModels } from './districts.js';
import { loadPack } from './models.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PROJECTS } from '../../shared/projects.js';
import { createWorld } from './world.js';

export const isMobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export { DISTRICTS, GAP };

// Где стоят здания-ниши Мегаполиса (x, z) и билборд
export const PLOTS = {
  tseh: [-7, 3],
  nur: [-2.5, -3.5],
  moms: [3.2, 2.4],
  wow: [7.6, -4.2],
  dent: [-9, -9],
  auto: [9.2, 3.2],
  fit: [-9.2, 9],
  food: [9, -9.5],
};
// Новым проектам из shared/projects.js участок выдаётся сам — из этого списка свободных мест.
const FREE_PLOTS = [
  [-3, 9],
  [3, -9],
  [-9, -3],
  [9, 9],
  [-3, -9],
];
{
  let k = 0;
  PROJECTS.forEach((p) => {
    if (!PLOTS[p.id] && p.city !== false && FREE_PLOTS[k]) PLOTS[p.id] = FREE_PLOTS[k++];
  });
}
const BILL = [3.0, 9.5];
// Границы мира (для карты и прогулки)
export const WORLD = { x0: -19, x1: GAP + 19, z0: -GAP - 19, z1: 19 };

// night — кинематографичный мегаполис, day — гипсовый макет архитектора, blueprint — калька
export const THEMES = {
  night: {
    bg: '#060914', fogN: 14, fogF: 50, base: '#0b1226', heroBase: '#121a38', win: '#ffcf8a', lit: 0.32, boost: 1,
    edge: '#4d7cff', edgeK: 0.06, shade: 0.28, ground: '#05070e', road: '#080b14', grid: '#18264f', gridOp: 0.25,
    stars: 1, bloom: 0.5, hemiS: '#5a6cff', hemiG: '#05060f', hemiI: 0.6, sun: '#9fb0ff', sunI: 0.6, heroWin: true,
    carA: '#ffe7b0', carB: '#ff3046', wet: 1, lamps: 1, tilt: 0, roadRough: 0.16, roadMetal: 0.75,
    tree: '#12261d', detail: '#1a2340', woodK: 0.08,
  },
  day: {
    bg: '#e8e3d9', fogN: 30, fogF: 95, base: '#f3efe7', heroBase: '#ffffff', win: '#cdc5b6', lit: 1, boost: 0.62,
    edge: '#ffffff', edgeK: 0.1, shade: 0.62, ground: '#d8b98f', road: '#eee8dc', grid: '#b39b78', gridOp: 0,
    stars: 0, bloom: 0, hemiS: '#ffffff', hemiG: '#c9ab82', hemiI: 0.95, sun: '#fff0d8', sunI: 3.2, heroWin: false,
    carA: '#ffffff', carB: '#d9d3c7', wet: 0, lamps: 0, tilt: 1, roadRough: 0.9, roadMetal: 0,
    tree: '#f7f4ee', detail: '#e9e3d8', woodK: 1,
  },
  blueprint: {
    bg: '#0b3a8c', fogN: 20, fogF: 62, base: '#0d43a0', heroBase: '#1050bd', win: '#ffffff', lit: 0.0, boost: 0,
    edge: '#ffffff', edgeK: 0.95, shade: 0.14, ground: '#0b3a8c', road: '#0d4199', grid: '#9fc0ff', gridOp: 0.45,
    stars: 0, bloom: 0, hemiS: '#bcd2ff', hemiG: '#0b3a8c', hemiI: 1.1, sun: '#ffffff', sunI: 0.5, heroWin: false,
    carA: '#ffffff', carB: '#9fc0ff', wet: 0, lamps: 0, tilt: 0, roadRough: 0.9, roadMetal: 0,
    tree: '#3f74d6', detail: '#1555c6', woodK: 0,
  },
};

// Тилт-шифт: размытие сверху и снизу кадра — эффект «макро-съёмки макета»
const TiltShader = {
  uniforms: { tDiffuse: { value: null }, uAmount: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uAmount; uniform vec2 uRes; varying vec2 vUv;
    void main(){
      float d = abs(vUv.y - 0.5);
      float b = smoothstep(0.1, 0.48, d) * uAmount * 3.2;
      vec4 c = vec4(0.0); float tot = 0.0;
      for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) {
        float w = 1.0 - length(vec2(i, j)) * 0.15;
        c += texture2D(tDiffuse, vUv + vec2(float(i), float(j)) * b / uRes) * w; tot += w;
      }
      gl_FragColor = c / tot;
    }`,
};

function woodTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) {
    const y = Math.random() * 1024;
    x.strokeStyle = `rgba(120,80,40,${0.04 + Math.random() * 0.09})`;
    x.lineWidth = 1 + Math.random() * 3;
    x.beginPath();
    x.moveTo(0, y);
    for (let k = 0; k <= 1024; k += 64) x.lineTo(k, y + Math.sin(k * 0.01 + i) * 6);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function streakTexture() {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(16, 64, 0, 16, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 128);
  return new THREE.CanvasTexture(c);
}

function rand(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const BUILD_VS = /* glsl */ `
attribute float aDelay;
uniform float uGrow;
varying vec3 vWP; varying vec3 vN; varying vec2 vUv;
void main(){
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
    m = modelMatrix * instanceMatrix;
  #endif
  float g = clamp((uGrow - aDelay) * 2.6, 0.0, 1.0);
  g = g * g * (3.0 - 2.0 * g);
  vec3 p = position;
  p.y = (p.y + 0.5) * max(g, 0.002) - 0.5;
  vec4 wp = m * vec4(p, 1.0);
  vWP = wp.xyz;
  vN = normalize(mat3(m) * normal);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const BUILD_FS = /* glsl */ `
uniform vec3 uBase; uniform vec3 uWin; uniform float uTime; uniform float uLit; uniform float uBoost;
uniform vec3 uEdge; uniform float uEdgeK; uniform float uShade;
uniform vec3 uFog; uniform float uFogNear; uniform float uFogFar;
varying vec3 vWP; varying vec3 vN; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  float up = step(0.5, vN.y);
  float u = abs(vN.x) > 0.5 ? vWP.z : vWP.x;
  vec2 g = vec2(u / 0.34, vWP.y / 0.44);
  vec2 cell = floor(g); vec2 f = fract(g);
  float win = step(0.2, f.x) * step(f.x, 0.8) * step(0.22, f.y) * step(f.y, 0.72);
  float seed = hash(cell + floor(vWP.xz * 0.7) * 17.0 + vN.xz * 5.0);
  float lit = step(1.0 - uLit, seed);
  float flick = 0.8 + 0.2 * sin(uTime * 0.6 + seed * 40.0);
  vec3 wc = mix(uWin, vec3(0.75, 0.85, 1.0), step(0.75, hash(cell + 2.3)) * 0.6);
  float light = (1.0 - uShade) + uShade * max(dot(vN, normalize(vec3(0.45, 1.0, 0.6))), 0.0) * 1.25;
  vec3 col = uBase * (0.62 + 0.38 * clamp(vWP.y / 7.0, 0.0, 1.0)) * light;
  float w = win * lit * (1.0 - up) * step(0.25, vWP.y);
  col = mix(col, wc * flick * uBoost * 1.4, w * step(0.01, uBoost));
  col = mix(col, uBase * 1.6 * light, up * 0.6);
  // мягкое затенение у земли (ambient occlusion «на глаз»)
  col *= mix(1.0 - 0.35 * uShade, 1.0, smoothstep(0.0, 1.2, vWP.y));
  // контуры граней (постоянной толщины в пикселях)
  vec2 e2 = min(vUv, 1.0 - vUv);
  float e = min(e2.x, e2.y);
  float fw = fwidth(e) * 1.4;
  col = mix(col, uEdge, (1.0 - smoothstep(0.0, fw, e)) * uEdgeK);
  float d = length(vWP - cameraPosition);
  col = mix(col, uFog, smoothstep(uFogNear, uFogFar, d));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function buildingMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: BUILD_VS,
    fragmentShader: BUILD_FS,
    uniforms: {
      uBase: { value: new THREE.Color() },
      uWin: { value: new THREE.Color() },
      uEdge: { value: new THREE.Color() },
      uTime: { value: 0 },
      uLit: { value: 0.3 },
      uBoost: { value: 1 },
      uEdgeK: { value: 0.1 },
      uShade: { value: 0.1 },
      uGrow: { value: 0 },
      uFog: { value: new THREE.Color() },
      uFogNear: { value: 16 },
      uFogFar: { value: 52 },
    },
  });
}

let _box = null;
const boxGeoShared = () => (_box ||= new THREE.BoxGeometry(1, 1, 1));

function softDot() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// ---------- Фирменные объекты на крышах ----------
function makePie() {
  const g = new THREE.Group();
  const crust = new THREE.MeshStandardMaterial({ color: '#d98b3a', roughness: 0.55, emissive: '#6b3008', emissiveIntensity: 0.6 });
  const berry = new THREE.MeshStandardMaterial({ color: '#a3213a', roughness: 0.35, emissive: '#4a0614', emissiveIntensity: 0.5 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.78, 0.34, 40), crust);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.06, 40), berry);
  fill.position.y = 0.17;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.1, 10, 40), crust);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.19;
  g.add(base, fill, rim);
  for (let i = -2; i <= 2; i++) {
    const off = i * 0.3;
    const len = 2 * Math.sqrt(Math.max(0, 0.82 * 0.82 - off * off));
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, len), crust);
    a.position.set(off, 0.22, 0);
    const b = a.clone();
    b.rotation.y = Math.PI / 2;
    b.position.set(0, 0.24, off);
    g.add(a, b);
  }
  const n = 36;
  const pos = new Float32Array(n * 3);
  const seeds = Array.from({ length: n }, () => Math.random());
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const steam = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.45, map: softDot(), transparent: true, opacity: 0.32, depthWrite: false, color: '#fff3e0' }));
  g.add(steam);
  g.userData.tick = (t) => {
    g.rotation.y = t * 0.35;
    for (let i = 0; i < n; i++) {
      const k = (seeds[i] + t * 0.18) % 1;
      pos[i * 3] = Math.sin(seeds[i] * 50 + t) * 0.45 * (0.3 + k);
      pos[i * 3 + 1] = 0.35 + k * 2.2;
      pos[i * 3 + 2] = Math.cos(seeds[i] * 70 + t * 0.8) * 0.45 * (0.3 + k);
    }
    geo.attributes.position.needsUpdate = true;
  };
  return g;
}

function makeBubbles() {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: '#dffcff', roughness: 0.05, metalness: 0.1, iridescence: 1, iridescenceIOR: 1.35,
    iridescenceThicknessRange: [150, 700], transparent: true, opacity: 0.55, emissive: '#1e8f88', emissiveIntensity: 0.25,
  });
  const geo = new THREE.SphereGeometry(1, 28, 20);
  const items = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(geo, mat);
    items.push({ m, a: Math.random() * 6.28, r: 0.2 + Math.random(), sp: 0.12 + Math.random() * 0.15, k: Math.random(), size: 0.12 + Math.random() * 0.26 });
    g.add(m);
  }
  g.userData.tick = (t) => {
    for (const s of items) {
      const k = (s.k + t * s.sp) % 1;
      s.m.position.set(Math.cos(s.a + t * 0.3) * s.r, 0.2 + k * 3.2, Math.sin(s.a + t * 0.3) * s.r);
      const grow = Math.min(1, k * 5) * (k > 0.92 ? Math.max(0, 1 - (k - 0.92) * 12.5) : 1);
      s.m.scale.setScalar(s.size * grow + 0.0001);
    }
  };
  return g;
}

function makeFlower() {
  const g = new THREE.Group();
  const petal = new THREE.MeshPhysicalMaterial({
    color: '#ff9cc2', roughness: 0.25, clearcoat: 1, sheen: 1, sheenColor: new THREE.Color('#ffd6e6'),
    emissive: '#ff3f86', emissiveIntensity: 0.3,
  });
  const geo = new THREE.SphereGeometry(0.5, 24, 16);
  const petals = [];
  for (let i = 0; i < 8; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i / 8) * Math.PI * 2;
    const p = new THREE.Mesh(geo, petal);
    p.scale.set(0.42, 0.1, 1);
    p.position.z = 0.55;
    holder.add(p);
    g.add(holder);
    petals.push(holder);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 16), new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffae3a', emissiveIntensity: 0.8, roughness: 0.3 }));
  core.position.y = 0.08;
  g.add(core);
  g.position.y = 0.6;
  g.userData.tick = (t) => {
    g.rotation.y = t * 0.4;
    const open = 0.25 + Math.sin(t * 0.9) * 0.18;
    petals.forEach((h) => (h.rotation.x = -open));
  };
  return g;
}

function makeBalloons() {
  const g = new THREE.Group();
  const colors = ['#ff4fa0', '#ffd23f', '#3ad4ff', '#7c5cff', '#4dff9a', '#ff7a3d'];
  const geo = new THREE.SphereGeometry(0.3, 24, 16);
  const items = [];
  colors.forEach((c, i) => {
    const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.25, clearcoat: 1, emissive: c, emissiveIntensity: 0.2 }));
    m.scale.set(1, 1.2, 1);
    const a = (i / colors.length) * Math.PI * 2;
    const base = new THREE.Vector3(Math.cos(a) * 0.55, 1.6 + (i % 3) * 0.35, Math.sin(a) * 0.55);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), base]), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 }));
    g.add(m, line);
    items.push({ m, base, line, ph: i * 1.3 });
  });
  g.userData.tick = (t) => {
    for (const s of items) {
      s.m.position.set(s.base.x + Math.sin(t + s.ph) * 0.08, s.base.y + Math.sin(t * 1.4 + s.ph) * 0.12, s.base.z);
      const arr = s.line.geometry.attributes.position.array;
      arr[3] = s.m.position.x;
      arr[4] = s.m.position.y - 0.34;
      arr[5] = s.m.position.z;
      s.line.geometry.attributes.position.needsUpdate = true;
    }
  };
  return g;
}

function makeTooth() {
  const g = new THREE.Group();
  const enamel = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.2, clearcoat: 1, emissive: '#7fdcf2', emissiveIntensity: 0.25 });
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 20), enamel);
  crown.scale.set(1.15, 0.95, 0.95);
  crown.position.y = 1.15;
  g.add(crown);
  [-1, 1].forEach((s) => {
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.07, 0.95, 16), enamel);
    root.position.set(s * 0.26, 0.45, 0);
    root.rotation.z = s * 0.1;
    g.add(root);
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: '#27d3ee', transparent: true, opacity: 0.9 }));
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  g.userData.tick = (t) => {
    g.rotation.y = t * 0.5;
    ring.position.y = 0.1 + (Math.sin(t * 1.2) * 0.5 + 0.5) * 1.9;
  };
  return g;
}

function makeCar() {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: '#ff7a3d', roughness: 0.2, metalness: 0.3, clearcoat: 1, emissive: '#7a2a00', emissiveIntensity: 0.45 });
  const dark = new THREE.MeshStandardMaterial({ color: '#0b0c10', roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.38, 0.9), paint);
  body.position.y = 0.55;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.8), dark);
  cab.position.set(-0.1, 0.9, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.84), paint);
  roof.position.set(-0.1, 1.1, 0);
  g.add(body, cab, roof);
  const wheels = [];
  [[-0.65, -0.46], [-0.65, 0.46], [0.65, -0.46], [0.65, 0.46]].forEach(([x, z]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 18).rotateX(Math.PI / 2), dark);
    w.position.set(x, 0.3, z);
    g.add(w);
    wheels.push(w);
  });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.7), new THREE.MeshBasicMaterial({ color: '#dff6ff' }));
  head.position.set(0.96, 0.6, 0);
  g.add(head);
  g.scale.setScalar(1.15);
  g.userData.tick = (t) => {
    g.rotation.y = t * 0.45;
    wheels.forEach((w) => (w.rotation.z -= 0.08));
  };
  return g;
}

function makeOrb() {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({ color: '#ff9ec7', roughness: 0.25, clearcoat: 1, emissive: '#b6ff3d', emissiveIntensity: 0.35 });
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 3), mat);
  orb.position.y = 1.25;
  g.add(orb);
  const dots = [];
  const dm = new THREE.MeshBasicMaterial({ color: '#b6ff3d' });
  for (let i = 0; i < 14; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), dm);
    g.add(d);
    dots.push(d);
  }
  g.userData.tick = (t) => {
    const b = 0.5 + 0.5 * Math.sin(t * 0.9);
    orb.scale.setScalar(0.85 + b * 0.3);
    orb.rotation.y = t * 0.4;
    dots.forEach((d, i) => {
      const a = (i / dots.length) * Math.PI * 2 + t * 0.5;
      d.position.set(Math.cos(a) * 1.25, 1.25 + Math.sin(a * 2 + t) * 0.25, Math.sin(a) * 1.25);
    });
  };
  return g;
}

function makeDish() {
  const g = new THREE.Group();
  const cer = new THREE.MeshPhysicalMaterial({ color: '#f6efe0', roughness: 0.25, clearcoat: 1, emissive: '#3a2a0a', emissiveIntensity: 0.25 });
  const gold = new THREE.MeshStandardMaterial({ color: '#e8c66a', metalness: 1, roughness: 0.3, emissive: '#5a4208', emissiveIntensity: 0.4 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.8, 0.12, 40), cer);
  plate.position.y = 0.35;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.025, 8, 48), gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.41;
  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.72, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e6b95a', roughness: 0.8, emissive: '#6b4a10', emissiveIntensity: 0.35 }));
  rice.scale.y = 0.75;
  rice.position.y = 0.41;
  g.add(plate, rim, rice);
  const n = 30;
  const pos = new Float32Array(n * 3);
  const seeds = Array.from({ length: n }, () => Math.random());
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.45, map: softDot(), transparent: true, opacity: 0.3, depthWrite: false, color: '#fff3e0' })));
  g.userData.tick = (t) => {
    g.rotation.y = t * 0.4;
    for (let i = 0; i < n; i++) {
      const k = (seeds[i] + t * 0.16) % 1;
      pos[i * 3] = Math.sin(seeds[i] * 50 + t) * 0.4 * (0.3 + k);
      pos[i * 3 + 1] = 1.1 + k * 1.8;
      pos[i * 3 + 2] = Math.cos(seeds[i] * 70 + t * 0.8) * 0.4 * (0.3 + k);
    }
    geo.attributes.position.needsUpdate = true;
  };
  return g;
}

function makeCrane() {
  const g = new THREE.Group();
  const y = new THREE.MeshStandardMaterial({ color: '#ffc531', emissive: '#7a5200', emissiveIntensity: 0.5, roughness: 0.5 });
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 0.14), y);
  mast.position.y = 1.6;
  const jib = new THREE.Mesh(new THREE.BoxGeometry(3, 0.12, 0.12), y);
  jib.position.set(0.9, 3.15, 0);
  const swing = new THREE.Group();
  swing.position.set(2.1, 3.1, 0);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), new THREE.MeshBasicMaterial({ color: '#cfd8ff' }));
  const hook = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.16), y);
  swing.add(cable, hook);
  g.add(mast, jib, swing);
  g.userData.tick = (t) => {
    const len = 1.2 + (Math.sin(t * 0.5) * 0.5 + 0.5) * 1.1;
    cable.scale.y = len;
    cable.position.y = -len / 2;
    hook.position.y = -len - 0.1;
    swing.rotation.z = Math.sin(t * 2) * 0.09;
    g.rotation.y = Math.sin(t * 0.2) * 0.4;
  };
  return g;
}

// Участок «скоро»: два этажа, леса и кран
function makeSite(color, seed) {
  const g = new THREE.Group();
  const crane = makeCrane();
  crane.position.set(-0.7, 0, -0.4);
  crane.rotation.y = seed;
  const lines = [];
  const W = 0.95;
  for (let y = 0; y <= 2.4; y += 0.6) {
    const pts = [
      [-W, y, -W],
      [W, y, -W],
      [W, y, W],
      [-W, y, W],
    ];
    for (let i = 0; i < 4; i++) lines.push(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[(i + 1) % 4]));
  }
  [
    [-W, -W],
    [W, -W],
    [W, W],
    [-W, W],
  ].forEach(([x, z]) => lines.push(new THREE.Vector3(x, -1.4, z), new THREE.Vector3(x, 2.4, z)));
  const scaff = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lines), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.75 }));
  scaff.position.y = -0.1;
  scaff.userData.scaff = true;
  g.add(scaff, crane);
  g.userData.tick = crane.userData.tick;
  return g;
}
const MAKERS = { tseh: makePie, nur: makeBubbles, moms: makeFlower, wow: makeBalloons, dent: makeTooth, auto: makeCar, fit: makeOrb, food: makeDish };
// Объект на крыше по полю icon в projects.js (для новых лидов): pie, bubbles, flower, balloons, tooth, car, orb, dish, gem
const ICONS = { pie: makePie, bubbles: makeBubbles, flower: makeFlower, balloons: makeBalloons, tooth: makeTooth, car: makeCar, orb: makeOrb, dish: makeDish };
// Универсальный объект: стеклянный кристалл цвета бренда
function makeGem(color = '#4d7cff') {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.08, transmission: 0.6, thickness: 0.6, clearcoat: 1, emissive: color, emissiveIntensity: 0.35, flatShading: true });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), mat);
  gem.scale.y = 1.35;
  gem.position.y = 1.25;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.015, 8, 64), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.25;
  g.add(gem, ring);
  g.userData.tick = (t) => {
    gem.rotation.y = t * 0.6;
    gem.position.y = 1.25 + Math.sin(t * 1.3) * 0.08;
    ring.rotation.z = t * 0.4;
  };
  return g;
}
const makerFor = (p) => (MAKERS[p.id] ? MAKERS[p.id]() : ICONS[p.icon] ? ICONS[p.icon]() : makeGem(p.color));

// ---------- Билборд с фото ----------
function makeBillboard(photoSrc) {
  const g = new THREE.Group();
  g.position.set(BILL[0], 0, BILL[1]);
  g.rotation.y = -0.45;
  const steel = new THREE.MeshStandardMaterial({ color: '#2a2f45', roughness: 0.5, metalness: 0.6 });
  const W = 2.5;
  const H = 4.5;
  const Y = 5.6;
  [-0.7, 0.7].forEach((x) => {
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.14, Y - H / 2, 0.14), steel);
    pole.position.set(x, (Y - H / 2) / 2, -0.05);
    g.add(pole);
  });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, H + 0.16, 0.12), steel);
  frame.position.set(0, Y, -0.08);
  g.add(frame);
  const cv = document.createElement('canvas');
  cv.width = 560;
  cv.height = 1004;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  screen.position.set(0, Y, 0);
  g.add(screen);
  const img = new Image();
  img.src = photoSrc;
  let label = 'ANUAR';
  let theme = document.documentElement.dataset.theme || 'night';
  const rnd = rand(11);
  const bokeh = Array.from({ length: 26 }, () => [rnd(), rnd() * 0.75, 10 + rnd() * 46, rnd()]);
  function background(x, W2, H2) {
    if (theme === 'day') {
      const g2 = x.createRadialGradient(W2 * 0.5, H2 * 0.42, 40, W2 * 0.5, H2 * 0.5, H2 * 0.75);
      g2.addColorStop(0, '#fbf8f2');
      g2.addColorStop(1, '#d9cfbe');
      x.fillStyle = g2;
      x.fillRect(0, 0, W2, H2);
      // силуэты макетных домиков на заднем плане
      x.fillStyle = 'rgba(160,145,120,0.18)';
      [
        [30, 520, 80, 300],
        [120, 600, 60, 220],
        [400, 470, 90, 350],
        [480, 580, 60, 240],
      ].forEach(([a, b, c, d]) => x.fillRect(a, b, c, d));
      x.fillStyle = 'rgba(120,100,70,0.22)';
      x.beginPath();
      x.ellipse(W2 * 0.52, H2 - 40, 210, 30, 0, 0, 7);
      x.fill();
    } else if (theme === 'blueprint') {
      x.fillStyle = '#0b3a8c';
      x.fillRect(0, 0, W2, H2);
      x.strokeStyle = 'rgba(255,255,255,0.12)';
      x.lineWidth = 1;
      for (let i = 0; i < W2; i += 20) {
        x.beginPath();
        x.moveTo(i, 0);
        x.lineTo(i, H2);
        x.stroke();
      }
      for (let i = 0; i < H2; i += 20) {
        x.beginPath();
        x.moveTo(0, i);
        x.lineTo(W2, i);
        x.stroke();
      }
      x.strokeStyle = 'rgba(255,255,255,0.7)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(34, 120);
      x.lineTo(34, H2 - 140);
      x.moveTo(24, 120);
      x.lineTo(44, 120);
      x.moveTo(24, H2 - 140);
      x.lineTo(44, H2 - 140);
      x.stroke();
      x.fillStyle = '#fff';
      x.font = '700 18px "JetBrains Mono", monospace';
      x.fillText('A-01 · 1:50', 60, 60);
    } else {
      const g2 = x.createLinearGradient(0, 0, 0, H2);
      g2.addColorStop(0, '#0d1433');
      g2.addColorStop(1, '#04060f');
      x.fillStyle = g2;
      x.fillRect(0, 0, W2, H2);
      bokeh.forEach(([bx, by, r, c]) => {
        const col = c < 0.45 ? '255,190,110' : c < 0.75 ? '90,130,255' : '255,70,80';
        const gg = x.createRadialGradient(bx * W2, by * H2, 0, bx * W2, by * H2, r);
        gg.addColorStop(0, `rgba(${col},0.55)`);
        gg.addColorStop(1, `rgba(${col},0)`);
        x.fillStyle = gg;
        x.fillRect(bx * W2 - r, by * H2 - r, r * 2, r * 2);
      });
      x.fillStyle = '#03050c';
      let sx = 0;
      while (sx < W2) {
        const bw = 30 + rnd() * 50;
        const bh = 80 + rnd() * 220;
        x.fillRect(sx, H2 - 120 - bh, bw - 4, bh + 120);
        sx += bw;
      }
    }
  }
  function draw() {
    const x = cv.getContext('2d');
    const W2 = cv.width;
    const H2 = cv.height;
    x.save();
    background(x, W2, H2);
    if (img.complete && img.naturalWidth) {
      const s = (H2 * 0.92) / img.naturalHeight;
      const iw = img.naturalWidth * s;
      const ih = img.naturalHeight * s;
      if (theme === 'night') {
        x.shadowColor = 'rgba(90,130,255,0.85)';
        x.shadowBlur = 34;
      } else if (theme === 'day') {
        x.shadowColor = 'rgba(60,45,25,0.28)';
        x.shadowBlur = 30;
        x.shadowOffsetX = 14;
        x.shadowOffsetY = 10;
      }
      x.drawImage(img, (W2 - iw) / 2 + 10, H2 - ih, iw, ih);
    }
    x.restore();
    const dark = theme !== 'day';
    const fade = x.createLinearGradient(0, H2 * 0.78, 0, H2);
    fade.addColorStop(0, dark ? 'rgba(0,0,0,0)' : 'rgba(255,255,255,0)');
    fade.addColorStop(1, dark ? 'rgba(0,0,0,0.9)' : 'rgba(250,247,240,0.95)');
    x.fillStyle = fade;
    x.fillRect(0, 0, W2, H2);
    x.fillStyle = theme === 'blueprint' ? '#ffd23f' : '#e0342c';
    x.fillRect(0, H2 - 118, W2, 8);
    x.fillStyle = dark ? '#fff' : '#141414';
    x.font = '800 40px "Inter Tight", sans-serif';
    x.textAlign = 'center';
    x.fillText(label, W2 / 2, H2 - 52);
    x.textAlign = 'left';
    if (theme === 'night') {
      x.fillStyle = 'rgba(0,0,0,0.16)';
      for (let yy = 0; yy < H2; yy += 4) x.fillRect(0, yy, W2, 1);
    }
    tex.needsUpdate = true;
  }
  img.onload = draw;
  g.userData.setLabel = (l) => {
    label = l;
    document.fonts.ready.then(draw);
  };
  g.userData.setTheme = (t) => {
    theme = t;
    draw();
  };
  return g;
}

export function createCity({ canvas, cityEl, projects, labelsEl, photoSrc }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
  } catch (e) {
    return null;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.3 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  // Мягкие тени на ПК, «запечённые»: карта перерисовывается только когда что-то меняется
  // (рост домов, смена квартала, анимации — 10 раз в секунду). Включены с самого начала и не переключаются,
  // иначе пересобираются все шейдеры. На телефоне теней нет.
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color();
  scene.fog = new THREE.Fog(new THREE.Color(), 16, 52);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;

  const camera = new THREE.PerspectiveCamera(isMobile ? 55 : 42, innerWidth / innerHeight, 0.1, 440);
  if (import.meta.env.DEV) window.__city = { renderer, scene, camera };
  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.position.set(-12, 20, 8);
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70 });
  sun.shadow.bias = -0.0008;
  sun.shadow.radius = 4;
  scene.add(hemi, sun, sun.target);

  const MID = [GAP / 2, -GAP / 2];
  // горы, небо и дальний город вокруг всех кварталов
  const world = createWorld(scene, MID, { mobile: isMobile });
  const wood = woodTexture();
  wood.repeat.set(9, 9);
  const groundMat = new THREE.MeshStandardMaterial({ roughness: 0.85, map: wood });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(280, 280), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(MID[0], -0.02, MID[1]);
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(150, 75);
  grid.material.vertexColors = false;
  grid.material.transparent = true;
  grid.position.set(MID[0], 0.01, MID[1]);
  scene.add(grid);

  // подложки кварталов (в «Макете» — гипсовые планшеты на столе)
  const plateMats = {};
  DISTRICTS.forEach((d) => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.9 });
    plateMats[d.id] = m;
    const p = new THREE.Mesh(new THREE.BoxGeometry(33, 0.24, 33), m);
    p.position.set(d.c[0], -0.115, d.c[1]);
    p.receiveShadow = true;
    scene.add(p);
  });

  const R = rand(7);
  const roads = [-12, -6, 0, 6, 12];
  const roadMat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  roads.forEach((v) => {
    const a = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 32), roadMat);
    a.receiveShadow = true;
    a.rotation.x = -Math.PI / 2;
    a.position.set(v, 0.015, 0);
    const b = a.clone();
    b.rotation.z = Math.PI / 2;
    b.position.set(0, 0.016, v);
    scene.add(a, b);
  });
  // трассы между кварталами
  const links = [
    [16, 0, GAP - 16, 0],
    [0, -16, 0, -GAP + 16],
    [GAP, -16, GAP, -GAP + 16],
    [16, -GAP, GAP - 16, -GAP],
  ];
  links.forEach(([x0, z0, x1, z1]) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, len), roadMat);
    m.rotation.x = -Math.PI / 2;
    if (z0 === z1) m.rotation.z = Math.PI / 2;
    m.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2);
    scene.add(m);
  });

  // Обычные дома Мегаполиса
  const plotList = [...Object.values(PLOTS), BILL];
  const near = (x, z, d) => plotList.some(([px, pz]) => Math.hypot(px - x, pz - z) < d);
  const mats = [];
  const cells = [];
  const span = isMobile ? 12 : 15;
  for (let x = -span; x <= span; x += 2) {
    for (let z = -span; z <= span; z += 2) {
      if (roads.some((r) => Math.abs(r - x) < 1.1 || Math.abs(r - z) < 1.1)) continue;
      if (near(x, z, 2.1)) continue;
      if (z > 7.5 && x > 0.5 && x < 7.5) continue; // не загораживать билборд
      if (R() > 0.88) continue;
      cells.push([x + (R() - 0.5) * 0.4, z + (R() - 0.5) * 0.4]);
    }
  }
  const fillerMat = buildingMaterial();
  mats.push(fillerMat);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const instGeo = boxGeo.clone();
  const delays = new Float32Array(cells.length);
  const inst = new THREE.InstancedMesh(instGeo, fillerMat, cells.length);
  const m4 = new THREE.Matrix4();
  const rects = [];
  cells.forEach(([x, z], i) => {
    const d = Math.hypot(x, z);
    let h = 0.6 + Math.pow(R(), 2.2) * 6 + (d < 9 ? 1.2 : 0);
    if (near(x, z, 3.6)) h *= 0.55;
    const w = 1 + R() * 0.6;
    const dd = 1 + R() * 0.6;
    m4.compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, dd));
    inst.setMatrixAt(i, m4);
    delays[i] = (d / 22) * 0.55 + R() * 0.08;
    rects.push({ x, z, w, d: dd, h });
  });
  instGeo.setAttribute('aDelay', new THREE.InstancedBufferAttribute(delays, 1));
  inst.castShadow = true;
  scene.add(inst);

  // Детали на крышах: кондиционеры, будки, антенны
  const detailMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const det = [];
  rects.forEach((r, ri) => {
    const n = 1 + Math.floor(R() * 3);
    for (let k = 0; k < n; k++) {
      const s = 0.12 + R() * 0.22;
      det.push([r.x + (R() - 0.5) * (r.w - s - 0.1), r.h + s / 2, r.z + (R() - 0.5) * (r.d - s - 0.1), s, s * (0.6 + R()), s, ri]);
    }
    if (R() > 0.7) det.push([r.x + (R() - 0.5) * 0.4, r.h + 0.5, r.z + (R() - 0.5) * 0.4, 0.03, 1, 0.03, ri]);
  });
  const details = new THREE.InstancedMesh(boxGeoShared(), detailMat, det.length);
  det.forEach(([x, y, z, sx, sy, sz], i) => {
    m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz));
    details.setMatrixAt(i, m4);
  });
  details.castShadow = true;
  details.visible = false;
  scene.add(details);

  // Деревья вдоль дорог (в макете — белые «шарики», ночью — тёмная зелень)
  const treeMat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const treePts = [];
  roads.forEach((v) => {
    for (let s = -14; s <= 14; s += 1.6) {
      for (const side of [-0.85, 0.85]) {
        for (const [x, z] of [
          [v + side, s],
          [s, v + side],
        ]) {
          if (R() > 0.3) continue;
          if (near(x, z, 1.8)) continue;
          if (rects.some((r) => Math.abs(r.x - x) < r.w / 2 + 0.25 && Math.abs(r.z - z) < r.d / 2 + 0.25)) continue;
          treePts.push([x, z, 0.18 + R() * 0.14]);
        }
      }
    }
  });
  const trees = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), treeMat, treePts.length);
  treePts.forEach(([x, z, r], i) => {
    m4.compose(new THREE.Vector3(x, r + 0.12, z), new THREE.Quaternion(), new THREE.Vector3(r, r * 1.15, r));
    trees.setMatrixAt(i, m4);
  });
  trees.castShadow = true;
  trees.visible = false;
  scene.add(trees);

  // Фонари: столбы, светящиеся головы и отражения на мокром асфальте
  const lampPts = [];
  roads.forEach((v) => {
    for (let s = -13; s <= 13; s += 3.2) lampPts.push([v + 0.62, s], [s + 1.6, v - 0.62]);
  });
  const poleMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  const poles = new THREE.InstancedMesh(boxGeoShared(), poleMat, lampPts.length);
  lampPts.forEach(([x, z], i) => {
    m4.compose(new THREE.Vector3(x, 0.35, z), new THREE.Quaternion(), new THREE.Vector3(0.035, 0.7, 0.035));
    poles.setMatrixAt(i, m4);
  });
  poles.visible = false;
  scene.add(poles);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lampPts.flatMap(([x, z]) => [x, 0.72, z])), 3));
  const lampMat = new THREE.PointsMaterial({ size: 0.45, map: softDot(), color: '#ffcf8a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const lampHeads = new THREE.Points(lg, lampMat);
  lampHeads.visible = false;
  scene.add(lampHeads);
  const reflMat = new THREE.MeshBasicMaterial({ map: streakTexture(), color: '#ffb46a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const refl = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 1.5), reflMat, lampPts.length);
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  lampPts.forEach(([x, z], i) => {
    m4.compose(new THREE.Vector3(x - 0.25, 0.02, z + 0.6), flat, new THREE.Vector3(1, 1, 1));
    refl.setMatrixAt(i, m4);
  });
  scene.add(refl);

  // Огоньки машин: улицы Мегаполиса и трассы между кварталами
  const carCount = isMobile ? 34 : 80;
  const cars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.06, 0.3), new THREE.MeshBasicMaterial({ color: '#ffffff' }), carCount);
  const carData = [];
  const paths = [];
  roads.forEach((v) => paths.push([-15.5, v, 15.5, v], [v, -15.5, v, 15.5]));
  links.forEach((l) => paths.push(l, l));
  for (let i = 0; i < carCount; i++) {
    const [x0, z0, x1, z1] = paths[Math.floor(R() * paths.length)];
    const dir = R() > 0.5 ? 1 : -1;
    const len = Math.hypot(x1 - x0, z1 - z0);
    const ax = z0 === z1 ? 'x' : 'z';
    carData.push({ x0, z0, x1, z1, len, dir, ax, lane: dir * 0.25, off: R() * len, sp: 1.5 + R() * 2.5 });
  }
  scene.add(cars);

  // Пешеходы-фигурки, как на архитектурном макете: идут по тротуарам вдоль дорог
  const pplCount = isMobile ? 70 : 190;
  const personGeo = mergeGeometries([new THREE.CapsuleGeometry(0.026, 0.1, 3, 6).translate(0, 0.08, 0), new THREE.SphereGeometry(0.02, 8, 6).translate(0, 0.165, 0)].map((g) => g.toNonIndexed()));
  const pplMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 });
  const people = new THREE.InstancedMesh(personGeo, pplMat, pplCount);
  const pplData = [];
  const pc = new THREE.Color();
  for (let i = 0; i < pplCount; i++) {
    const r = roads[Math.floor(R() * roads.length)];
    pplData.push({ ax: R() > 0.5 ? 'x' : 'z', c: r + (R() > 0.5 ? 1 : -1) * (0.8 + R() * 0.12), s: -15.5 + R() * 31, v: (0.16 + R() * 0.1) * (R() > 0.5 ? 1 : -1), ph: R() * 6 });
    people.setColorAt(i, pc.setHSL(0.08 + R() * 0.5, 0.15 * R(), 0.45 + R() * 0.4));
  }
  people.frustumCulled = false;
  scene.add(people);
  const plotPts = Object.values(PLOTS);
  const pScale = new THREE.Vector3();
  function updatePeople(dt, t) {
    for (let i = 0; i < pplCount; i++) {
      const p = pplData[i];
      p.s += p.v * dt;
      if (p.s > 15.5) p.s = -15.5;
      else if (p.s < -15.5) p.s = 15.5;
      const x = p.ax === 'x' ? p.s : p.c;
      const z = p.ax === 'x' ? p.c : p.s;
      // у зданий-ниш и билборда не ходим сквозь стены
      const hide = plotPts.some(([px, pz]) => Math.abs(px - x) < 1.25 && Math.abs(pz - z) < 1.25) || (Math.abs(BILL[0] - x) < 1.4 && Math.abs(BILL[1] - z) < 0.8);
      tmp.set(x, 0.012 + Math.abs(Math.sin(t * 6 + p.ph)) * 0.006, z);
      m4.compose(tmp, pQuat.setFromAxisAngle(yAxis, (p.ax === 'x' ? Math.PI / 2 : 0) + (p.v > 0 ? 0 : Math.PI)), pScale.setScalar(hide ? 0 : 1));
      people.setMatrixAt(i, m4);
    }
    people.instanceMatrix.needsUpdate = true;
  }
  const pQuat = new THREE.Quaternion();
  const yAxis = new THREE.Vector3(0, 1, 0);

  // Звёзды
  const sp = new Float32Array(1500 * 3);
  for (let i = 0; i < 1500; i++) {
    const th = R() * Math.PI * 2;
    const ph = R() * 0.45 * Math.PI;
    sp[i * 3] = Math.cos(th) * Math.cos(ph) * 150 + MID[0];
    sp[i * 3 + 1] = Math.sin(ph) * 150 + 4;
    sp[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * 150 + MID[1];
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, color: '#c9d4ff', fog: false, transparent: true });
  scene.add(new THREE.Points(sg, starMat));

  // Здания-ниши Мегаполиса (готовые сайты и участки «скоро»)
  const heroes = [];
  projects.forEach((p, i) => {
    if (!PLOTS[p.id]) return console.warn('Нет свободного участка для', p.id);
    const [x, z] = PLOTS[p.id];
    const h = p.soon ? 1.25 : 3.4 + (p.id === 'moms' ? 0.6 : 0);
    const w = 1.9;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const mat = buildingMaterial();
    mat.uniforms.uGrow.value = 10;
    mats.push(mat);
    const box = new THREE.Mesh(boxGeo, mat);
    box.scale.set(w, h, w);
    box.position.y = h / 2;
    box.castShadow = true;
    const edgeMat = new THREE.LineBasicMaterial({ color: p.color, transparent: true, opacity: 0.9 });
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), edgeMat);
    edges.scale.copy(box.scale);
    edges.position.copy(box.position);
    const sign = p.soon ? makeSite(p.color, i * 1.3) : makerFor(p);
    sign.position.y += p.soon ? h : h + 0.15;
    const top = p.soon ? 3.4 : h;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w * 1.4, top + 3, w * 1.4), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = (top + 3) / 2;
    hit.userData.id = p.id;
    g.add(box, edges, sign, hit);
    scene.add(g);
    heroes.push({ id: p.id, p, g, sign, edgeMat, mat, hit, top, ly: h + 1.2, col: new THREE.Color(p.color), hover: 0, delay: 0.25 + i * 0.06 });
  });
  // Производительность: вместо 13 точечных ламп — 2 общие, они «переезжают» к ближайшим зданиям.
  // Число ламп постоянное, поэтому шейдеры не пересобираются при смене темы.
  const heroLights = [0, 1].map(() => {
    const l = new THREE.PointLight('#ffffff', 0, 8, 2);
    scene.add(l);
    return l;
  });
  let nightLights = 0;

  const board = makeBillboard(photoSrc);
  scene.add(board);

  // ---------- Кварталы ----------
  const dOpts = { mobile: isMobile };
  const Q = { tokyo: createTokyo(dOpts), drawn: createDrawn(dOpts), tech: createTech(dOpts) };
  Object.values(Q).forEach((d) => {
    scene.add(d.group);
    d.hotspots.forEach((h) => (h.userData.pick.district = d.id));
  });
  const megaMats = [];
  let mega = null;
  const dm = {};
  DISTRICTS.forEach((d) => (dm[d.id] = { cur: {}, tgt: {} }));
  const matsOf = (id) => (id === 'mega' ? megaMats : Q[id].mats);

  // ---------- Темы (плавный переход) ----------
  const C = (v) => new THREE.Color(v);
  const cur = {};
  const tgt = {};
  const COLOR_KEYS = ['bg', 'base', 'heroBase', 'win', 'edge', 'ground', 'road', 'grid', 'hemiS', 'hemiG', 'sun', 'carA', 'carB', 'tree', 'detail'];
  const NUM_KEYS = ['fogN', 'fogF', 'lit', 'boost', 'edgeK', 'shade', 'gridOp', 'stars', 'bloom', 'hemiI', 'sunI', 'wet', 'lamps', 'tilt', 'roadRough', 'roadMetal', 'woodK'];
  let themeName = 'night';
  let pulse = 1;
  function setTheme(name, instant) {
    if (!instant && name !== themeName) pulse = 0; // превращение: камера на миг отъезжает
    themeName = THEMES[name] ? name : 'night';
    const th = THEMES[themeName];
    pplMat.color.set(themeName === 'day' ? '#f2efe8' : themeName === 'blueprint' ? '#ffffff' : '#8b93a8');
    world.setTheme(themeName, instant);
    COLOR_KEYS.forEach((k) => {
      tgt[k] = C(th[k]);
      if (instant || !cur[k]) cur[k] = C(th[k]);
    });
    NUM_KEYS.forEach((k) => {
      tgt[k] = th[k];
      if (instant || cur[k] == null) cur[k] = th[k];
    });
    tgt.heroWin = th.heroWin;
    DISTRICTS.forEach((d) => {
      const mo = moodFor(d.id, themeName);
      const s = dm[d.id];
      MOOD_COLORS.forEach((k) => {
        s.tgt[k] = C(mo[k]);
        if (instant || !s.cur[k]) s.cur[k] = C(mo[k]);
      });
      MOOD_NUMS.forEach((k) => {
        s.tgt[k] = mo[k];
        if (instant || s.cur[k] == null) s.cur[k] = mo[k];
      });
    });
    board?.userData.setTheme(themeName);
    Object.values(Q).forEach((d) => d.setTheme(themeName));
    heroes.forEach((h) => h.sign.traverse((o) => o.userData.scaff && o.material.color.set(themeName === 'blueprint' ? '#ffffff' : h.p.color)));
    if (bloomPass) bloomPass.enabled = true;
  }
  const carCol = new THREE.Color();
  const envBg = new THREE.Color();
  const tmpC = new THREE.Color();
  const wts = {};
  function districtWeights() {
    let sum = 0;
    DISTRICTS.forEach((d) => {
      const dd = Math.hypot(curLook.x - d.c[0], curLook.z - d.c[1]);
      wts[d.id] = Math.exp(-Math.pow(dd / 20, 2)) + 1e-4;
      sum += wts[d.id];
    });
    DISTRICTS.forEach((d) => (wts[d.id] /= sum));
  }
  function applyTheme(k) {
    COLOR_KEYS.forEach((key) => cur[key].lerp(tgt[key], k));
    NUM_KEYS.forEach((key) => (cur[key] += (tgt[key] - cur[key]) * k));
    DISTRICTS.forEach((d) => {
      const s = dm[d.id];
      MOOD_COLORS.forEach((key) => s.cur[key].lerp(s.tgt[key], k));
      MOOD_NUMS.forEach((key) => (s.cur[key] += (s.tgt[key] - s.cur[key]) * k));
    });
    // окружение смешивается по тому, над каким кварталом камера
    districtWeights();
    envBg.setRGB(0, 0, 0);
    let bloom = 0;
    DISTRICTS.forEach((d) => {
      envBg.add(tmpC.copy(dm[d.id].cur.bg).multiplyScalar(wts[d.id]));
      bloom += dm[d.id].cur.bloom * wts[d.id];
    });
    const lift = Math.max(0, camera.position.y - 8);
    const fogN = cur.fogN + lift * 0.9;
    const fogF = cur.fogF + lift * 1.5;
    scene.background.copy(envBg);
    scene.fog.color.copy(envBg);
    scene.fog.near = fogN;
    scene.fog.far = fogF;
    groundMat.color.copy(cur.ground);
    roadMat.color.copy(cur.road);
    roadMat.roughness = cur.roadRough;
    roadMat.metalness = cur.roadMetal;
    // текстура дерева остаётся всегда: её отключение пересобирало шейдер при смене темы
    DISTRICTS.forEach((d) => plateMats[d.id].color.copy(dm[d.id].cur.plate));
    treeMat.color.copy(cur.tree);
    detailMat.color.copy(cur.detail);
    poleMat.color.copy(cur.detail);
    lampMat.opacity = cur.lamps;
    reflMat.opacity = cur.wet * cur.lamps * 0.55;
    if (tiltPass) {
      tiltPass.uniforms.uAmount.value = cur.tilt;
      tiltPass.enabled = cur.tilt > 0.01 && !fxOff;
    }
    grid.material.color.copy(cur.grid);
    grid.material.opacity = cur.gridOp;
    starMat.opacity = cur.stars;
    hemi.color.copy(cur.hemiS);
    hemi.groundColor.copy(cur.hemiG);
    hemi.intensity = cur.hemiI;
    sun.color.copy(cur.sun);
    sun.intensity = cur.sunI;
    mats.forEach((m) => {
      const u = m.uniforms;
      u.uFog.value.copy(envBg);
      u.uFogNear.value = fogN;
      u.uFogFar.value = fogF;
      u.uLit.value = cur.lit;
      u.uBoost.value = cur.boost;
      u.uEdge.value.copy(cur.edge);
      u.uEdgeK.value = cur.edgeK;
      u.uShade.value = cur.shade;
    });
    DISTRICTS.forEach((d) => {
      const s = dm[d.id].cur;
      matsOf(d.id).forEach((m) => {
        const u = m.uniforms;
        u.wN.value = s.wN;
        u.wD.value = s.wD;
        u.wB.value = s.wB;
        u.uNight.value.copy(s.night);
        u.uWin.value.copy(s.win);
        u.uWin2.value.copy(s.win2);
        u.uWinK.value = s.winK;
        u.uPlaster.value.copy(s.plaster);
        u.uBlue.value.copy(s.blue);
        u.uEdge.value.copy(s.edge);
        u.uInk.value.copy(s.ink);
        u.uFog.value.copy(envBg);
        u.uFogNear.value = fogN;
        u.uFogFar.value = fogF;
      });
    });
    fillerMat.uniforms.uBase.value.copy(cur.base);
    fillerMat.uniforms.uWin.value.copy(cur.win);
    heroes.forEach((h) => {
      h.mat.uniforms.uBase.value.copy(cur.heroBase);
      h.mat.uniforms.uWin.value.copy(tgt.heroWin ? C(h.p.color) : cur.win);
      h.mat.uniforms.uLit.value = tgt.heroWin ? Math.max(cur.lit, 0.42) : cur.lit;
      h.edgeMat.color.set(themeName === 'blueprint' ? '#ffffff' : h.p.color);
    });
    nightLights = themeName === 'night' ? 1 : 0;
    for (let i = 0; i < carCount; i++) cars.setColorAt(i, carCol.copy(carData[i].dir > 0 ? cur.carA : cur.carB));
    cars.instanceColor.needsUpdate = true;
    if (bloomPass) {
      bloomPass.strength = bloom;
      bloomPass.enabled = bloom > 0.01 && !fxOff;
    }
  }

  // ---------- Камера: остановки скролл-тура ----------
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const topView = { pos: V(0.01, 46, 3), look: V(0, 0, 0) };
  const heroView = isMobile ? { pos: V(-1.2, 9.5, 24), look: V(2.2, 8.6, 6) } : { pos: V(-3, 8, 23), look: V(-0.6, 2.6, 0) };
  const outroView = { pos: V(MID[0], 64, MID[1] + 46), look: V(MID[0], 0, MID[1] + 2) };
  const sideShift = (pos, look, amt) => {
    if (isMobile) return look;
    const fwd = look.clone().sub(pos).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, V(0, 1, 0)).normalize();
    return look.clone().addScaledVector(right, -amt);
  };
  const angs = [0.55, -0.35, 0.45, 0.95];
  const stops = [];
  projects
    .filter((p) => !p.soon)
    .forEach((p, i) => {
      const [x, z] = PLOTS[p.id];
      const b = V(x, 0, z);
      const dist = isMobile ? 12 : 10.5;
      const a = angs[i % angs.length];
      const pos = b.clone().add(V(Math.sin(a) * dist, isMobile ? 7 : 5.8, Math.cos(a) * dist));
      let look = b.clone().add(V(0, isMobile ? 2.8 : 3.6, 0));
      look = sideShift(pos, look, 3.2);
      stops.push({ kind: 'project', id: p.id, district: 'mega', pos, look });
    });
  DISTRICTS.forEach((d) => {
    const c = V(d.c[0], 0, d.c[1]);
    const pos = c.clone().add(V(...d.view.pos));
    if (isMobile) pos.add(V(0, 3, 5));
    const look = sideShift(pos, c.clone().add(V(...d.view.look)), d.id === 'mega' ? 5 : 3.6);
    stops.push({ kind: d.id === 'mega' ? 'soon' : 'district', id: d.id, district: d.id, pos, look });
  });

  const curPos = topView.pos.clone();
  const curLook = topView.look.clone();
  const tgtPos = new THREE.Vector3();
  const tgtLook = new THREE.Vector3();
  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const arcFor = (a, b) => {
    const dd = a.pos.distanceTo(b.pos);
    return dd > 20 ? Math.min(24, dd * 0.38) : 3;
  };
  let tourStop = 0;
  function targetFor(y) {
    const vh = innerHeight;
    const cTop = cityEl.offsetTop;
    const cLen = Math.max(1, cityEl.offsetHeight - vh);
    const n = stops.length;
    const keys = [{ y: 0, v: heroView, arc: 0 }];
    stops.forEach((s, i) => keys.push({ y: cTop + (cLen * i) / (n - 1), v: s, arc: i === 0 ? 0 : arcFor(stops[i - 1], s) }));
    keys.push({ y: cTop + cLen + vh * 0.9, v: outroView, arc: 0 });
    if (y <= 0) return [heroView.pos, heroView.look];
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i];
      const b = keys[i + 1];
      if (y <= b.y) {
        const f = (y - a.y) / (b.y - a.y);
        const e = i === 0 || i === keys.length - 2 ? smooth(0, 1, f) : smooth(0.2, 0.8, f);
        tourStop = Math.max(0, Math.min(n - 1, i - 1 + (f > 0.5 ? 1 : 0)));
        tgtPos.lerpVectors(a.v.pos, b.v.pos, e);
        tgtPos.y += Math.sin(Math.PI * e) * b.arc;
        tgtLook.lerpVectors(a.v.look, b.v.look, e);
        return [tgtPos, tgtLook];
      }
    }
    return [outroView.pos, outroView.look];
  }

  // ---------- Наведение ----------
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9, 9);
  let hovered = null;
  const hitList = heroes.map((h) => h.hit);
  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    mouse.x = ndc.x;
    mouse.y = ndc.y;
    pickDirty = true;
  });
  const pickables = () => {
    const list = [...hitList];
    Object.values(Q).forEach((d) => d.group.visible && list.push(...d.hotspots));
    return list;
  };
  function castPick() {
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables(), false)[0];
    if (!hit) return null;
    if (hit.object.userData.id) return { type: 'project', id: hit.object.userData.id };
    return { ...hit.object.userData.pick };
  }

  let fxOff = false; // автокачество: эффекты выключены
  let composer = null;
  let bloomPass = null;
  let tiltPass = null;
  if (!isMobile && !reduce) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(dpr);
    composer.setSize(innerWidth, innerHeight);
    composer.addPass(new RenderPass(scene, camera));
    tiltPass = new ShaderPass(TiltShader);
    tiltPass.uniforms.uRes.value.set(innerWidth, innerHeight);
    composer.addPass(tiltPass);
    bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.55, 0.5, 0.62);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    if (import.meta.env.DEV) window.__city.composer = composer;
  }
  setTheme(document.documentElement.dataset.theme || 'night', true);
  applyTheme(1);

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
    composer?.setSize(innerWidth, innerHeight);
    tiltPass?.uniforms.uRes.value.set(innerWidth, innerHeight);
  }
  addEventListener('resize', resize);

  // ---------- Подписи ----------
  const labelEls = {};
  heroes.forEach((h) => {
    const el = document.createElement('div');
    el.className = 'bld-label';
    el.dataset.id = h.id;
    labelsEl.appendChild(el);
    labelEls[h.id] = el;
  });
  const distLabelEls = {};
  DISTRICTS.forEach((d) => {
    const el = document.createElement('div');
    el.className = 'dist-label';
    el.style.setProperty('--c', d.color);
    labelsEl.appendChild(el);
    distLabelEls[d.id] = el;
  });
  const botEl = document.createElement('div');
  botEl.className = 'bot-bubble';
  labelsEl.appendChild(botEl);
  const tmp = new THREE.Vector3();
  const place = (el, p, op) => {
    tmp.copy(p).project(camera);
    if (tmp.z > 1 || Math.abs(tmp.x) > 1.15 || Math.abs(tmp.y) > 1.15 || op <= 0.01) {
      el.style.opacity = '0';
      return false;
    }
    el.style.opacity = String(op);
    el.style.transform = `translate(-50%,-100%) translate(${((tmp.x + 1) / 2) * innerWidth}px, ${((1 - tmp.y) / 2) * innerHeight}px)`;
    return true;
  };
  const quatX = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2);
  const quat0 = new THREE.Quaternion();
  const one = V(1, 1, 1);

  // ---------- Интро: чертёж → город растёт ----------
  let intro = reduce ? 1 : 0;
  let introOn = false;
  let introDone = reduce;
  let onIntroDone = () => {};
  const INTRO_DUR = 2.4;
  let introT0 = 0;

  const clock = new THREE.Clock();
  let hoverCb = () => {};
  let focusIdx = -1;

  // ---------- Ленивая загрузка ----------
  const prefetch = new Set();
  let megaRise = 0;
  let megaStarted = false;
  function startMega() {
    if (megaStarted) return;
    megaStarted = true;
    loadPack('mega')
      .then((lib) => {
        const m = megaModels(lib, rects, megaMats, isMobile);
        // шейдеры собираем заранее и параллельно — без подвисания кадра
        return (renderer.compileAsync ? renderer.compileAsync(m.group, camera, scene) : Promise.resolve()).catch(() => {}).then(() => m);
      })
      .then((m) => {
        mega = m;
        const zero = new THREE.Matrix4().makeScale(0, 0, 0);
        const gone = new Set(mega.replaced);
        mega.replaced.forEach((i) => inst.setMatrixAt(i, zero));
        inst.instanceMatrix.needsUpdate = true;
        det.forEach((d, i) => gone.has(d[6]) && details.setMatrixAt(i, zero));
        details.instanceMatrix.needsUpdate = true;
        scene.add(mega.group);
        applyTheme(1);
      })
      .catch(() => {})
      .then(preloadRest);
  }
  function loadDistrict(d) {
    if (d.loading) return d.loading;
    return d
      .load()
      .catch(() => (d.loaded = true))
      .then(() => {
        d.setTheme(themeName);
        applyTheme(1);
        return renderer.compileAsync ? renderer.compileAsync(d.group, camera, scene).catch(() => {}) : null;
      })
      .then(() => (d.ready = true));
  }
  // Кварталы подгружаем по одному в свободное время, пока человек читает первый экран,
  // чтобы при прокрутке ничего не собиралось на ходу
  function preloadRest() {
    const idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 300));
    const list = Object.values(Q);
    const next = () => {
      const d = list.shift();
      if (!d) return;
      idle(() => Promise.resolve(loadDistrict(d)).then(() => setTimeout(next, 900)));
    };
    next();
  }

  // ---------- Свободная прогулка ----------
  const controls = new MapControls(camera, canvas);
  if (import.meta.env.DEV) window.__city.controls = controls;
  Object.assign(controls, {
    enabled: false,
    enableDamping: true,
    dampingFactor: 0.08,
    screenSpacePanning: false,
    minDistance: 4.5,
    maxDistance: 80,
    minPolarAngle: 0.2,
    maxPolarAngle: 1.28,
    zoomSpeed: 0.8,
    panSpeed: 1.1,
  });
  let exploring = false;
  let fly = null;
  let pickCb = () => {};
  let downAt = null;
  canvas.addEventListener('pointerdown', (e) => (downAt = [e.clientX, e.clientY]));
  canvas.addEventListener('pointerup', (e) => {
    if (!exploring || !downAt) return;
    if (Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 6) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      const pk = castPick();
      if (pk) pickCb(pk);
    }
    downAt = null;
  });
  function flyView(pos, look) {
    const p0 = camera.position.clone();
    const dist = p0.distanceTo(pos);
    fly = { p0, l0: controls.target.clone(), p1: pos.clone(), l1: look.clone(), t0: performance.now(), dur: 900 + Math.min(2600, dist * 48), arc: dist > 20 ? Math.min(24, dist * 0.36) : 0 };
  }
  function flyTo(id) {
    const s = stops.find((q) => q.id === id);
    if (PLOTS[id]) {
      // к зданию — с той стороны, откуда смотрим, здание по центру
      const [x, z] = PLOTS[id];
      const b = new THREE.Vector3(x, 0, z);
      const dir = camera.position.clone().sub(b).setY(0);
      if (dir.lengthSq() < 0.01 || dir.length() > 30) dir.set(0.4, 0, 1);
      dir.normalize();
      const dist = isMobile ? 11 : 9;
      flyView(b.clone().addScaledVector(dir, dist).setY(isMobile ? 7 : 6), new THREE.Vector3(x, 2.6, z));
    } else if (s) {
      const d = DISTRICTS.find((q) => q.id === id);
      flyView(s.pos, V(d.c[0], 2.5, d.c[1]));
    }
  }
  const nearestDistrict = (x, z) => {
    let best = DISTRICTS[0];
    let bd = 1e9;
    DISTRICTS.forEach((d) => {
      const dd = Math.hypot(x - d.c[0], z - d.c[1]);
      if (dd < bd) {
        bd = dd;
        best = d;
      }
    });
    return best;
  };

  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime * (reduce ? 0.2 : 1);
    if (introOn && intro < 1) {
      if (!introT0) introT0 = performance.now();
      intro = Math.max(intro, Math.min(1, (performance.now() - introT0) / 1000 / INTRO_DUR));
    }
    if (introOn && intro >= 1 && !introDone) {
      introDone = true;
      onIntroDone();
    }
    const grow = smooth(0, 0.75, intro) * 1.7;
    fillerMat.uniforms.uGrow.value = grow;
    mats.forEach((m) => (m.uniforms.uTime.value = t));
    const now = performance.now();
    const realDt = Math.min(0.5, (now - (frame.last || now)) / 1000);
    frame.last = now;
    applyTheme(1 - Math.exp(-realDt * 4));
    world.update(1 - Math.exp(-realDt * 4), envBg, t, sunDirV.copy(sun.position).sub(sun.target.position).normalize());

    const camE = smooth(0.15, 1, intro);
    const [p, l] = targetFor(scrollY);
    const k = 1 - Math.exp(-realDt * (reduce ? 20 : 3.2));
    if (exploring) {
      if (fly) {
        const f = Math.min(1, (now - fly.t0) / fly.dur);
        const e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
        camera.position.lerpVectors(fly.p0, fly.p1, e);
        camera.position.y += Math.sin(Math.PI * e) * fly.arc;
        controls.target.lerpVectors(fly.l0, fly.l1, e);
        camera.lookAt(controls.target);
        if (f >= 1) fly = null;
      } else {
        controls.target.x = Math.max(WORLD.x0 + 3, Math.min(WORLD.x1 - 3, controls.target.x));
        controls.target.z = Math.max(WORLD.z0 + 3, Math.min(WORLD.z1 - 3, controls.target.z));
        controls.target.y = Math.max(0, Math.min(6, controls.target.y));
        controls.update();
      }
      curPos.copy(camera.position);
      curLook.copy(controls.target);
    } else if (!introDone) {
      curPos.lerpVectors(topView.pos, heroView.pos, camE);
      curLook.lerpVectors(topView.look, heroView.look, camE);
    } else {
      const par = isMobile ? 0 : 1;
      const fp = focusIdx >= 0 ? stops[focusIdx].pos : p;
      const fl = focusIdx >= 0 ? stops[focusIdx].look : l;
      tgtPos.copy(fp).add(tmp.set(mouse.x * 0.7 * par, mouse.y * 0.35 * par, 0));
      // дальний перелёт: камера догоняет быстрее, чтобы не «срезать» карту
      const kk = fp.distanceTo(curPos) > 30 ? Math.max(k, 1 - Math.exp(-realDt * 5)) : k;
      curPos.lerp(tgtPos, kk);
      curLook.lerp(fl, kk);
    }
    if (!exploring) camera.position.copy(curPos);
    // превращение при смене темы: камера отъезжает и возвращается
    if (pulse < 1 && !exploring) {
      pulse = Math.min(1, pulse + realDt / 1.6);
      const back = Math.sin(Math.PI * pulse);
      tmp.subVectors(curPos, curLook).normalize();
      camera.position.addScaledVector(tmp, back * 4.5);
      camera.position.y += back * 1.5;
    } else if (pulse < 1) pulse = 1;
    if (!exploring) camera.lookAt(curLook);
    const built = intro >= 1;
    details.visible = trees.visible = poles.visible = built;
    lampHeads.visible = built && cur.lamps > 0.02;
    refl.visible = built && cur.wet * cur.lamps > 0.02;
    // тени — над кварталом, где камера
    const nd = nearestDistrict(curLook.x, curLook.z);
    sun.castShadow = !isMobile;
    // во время стройки тени проявляются вместе с домами (интенсивность — просто число, шейдеры не трогаем)
    sun.shadow.intensity = smooth(0.55, 1, intro);
    if (nd.id !== lastNd) {
      lastNd = nd.id;
      shadowDirty = true;
    }
    sun.target.position.set(nd.c[0], 0, nd.c[1]);
    sun.position.set(nd.c[0] - 12, 20, nd.c[1] + 8);

    // ленивая загрузка и видимость кварталов
    if (introDone) {
      if (!megaStarted) (window.requestIdleCallback || setTimeout)(startMega);
      const want = stops[tourStop]?.district;
      Object.values(Q).forEach((d) => {
        const dl = Math.hypot(curLook.x - d.c[0], curLook.z - d.c[1]);
        const dc = Math.hypot(camera.position.x - d.c[0], camera.position.z - d.c[1]);
        if (!d.loading && (dl < (isMobile ? 48 : 66) || dc < 50 || prefetch.has(d.id) || (!exploring && want === d.id))) loadDistrict(d);
        d.group.visible = d.loaded && d.ready && (dc < (isMobile ? 70 : 110) || camera.position.y > 30);
        if (d.group.visible) d.update(t, realDt, camera.position);
      });
    }
    if (mega) {
      megaRise = Math.min(1, megaRise + realDt / 1.8);
      megaMats.forEach((m) => {
        m.uniforms.uRise.value = megaRise;
        m.uniforms.uTime.value = t;
      });
      mega.update(t);
    }

    const inCity = exploring || (scrollY > cityEl.offsetTop - innerHeight * 0.35 && scrollY < cityEl.offsetTop + cityEl.offsetHeight - innerHeight * 0.2);
    labelsEl.classList.toggle('on', inCity);
    heroes.forEach((h) => {
      const gk = smooth(0, 1, (grow - h.delay) * 2);
      h.g.scale.set(1, Math.max(0.002, gk), 1);
      h.sign.userData.tick(t);
      h.hover += ((hovered === h.id ? 1 : 0) - h.hover) * Math.min(1, dt * 8);
      h.sign.scale.setScalar(1 + h.hover * 0.18);
      h.ld = (h.g.position.x - curLook.x) ** 2 + (h.g.position.z - curLook.z) ** 2 - h.hover * 400;
      const el = labelEls[h.id];
      const dist = camera.position.distanceTo(h.g.position);
      if (place(el, tmp.set(h.g.position.x, h.top + (h.id === 'wow' ? 3.2 : 2.7), h.g.position.z), dist > 40 ? 0 : Math.max(0.25, Math.min(1, 1.6 - dist / 22)))) el.classList.toggle('hot', hovered === h.id);
    });
    const high = smooth(24, 34, camera.position.y);
    DISTRICTS.forEach((d) => {
      const dd = Math.hypot(camera.position.x - d.c[0], camera.position.z - d.c[1]);
      // над городом — все подписи; внизу — только соседний квартал, к которому летим
      const op = nd.id === d.id ? Math.max(high, smooth(30, 40, dd)) : high * (dd > 150 ? 0 : 1);
      place(distLabelEls[d.id], tmp.set(d.c[0], d.id === 'mega' ? 10 : 9.5, d.c[1]), op);
    });
    const rb = Q.tech;
    const rd = camera.position.distanceTo(rb.robotPos);
    place(botEl, rb.robotPos, rb.loaded && rb.group.visible ? smooth(34, 18, rd) : 0);
    board.scale.y = Math.max(0.002, smooth(0, 1, (grow - 0.5) * 2));
    // 2 лампы — к двум ближайшим зданиям (или к тому, на которое навели)
    const near = heroes.slice().sort((a, b) => a.ld - b.ld);
    heroLights.forEach((l, i) => {
      const h = near[i];
      if (!h) return;
      l.position.set(h.g.position.x, h.ly, h.g.position.z);
      l.color.copy(h.col);
      l.intensity = nightLights * (built ? 3.5 + h.hover * 8 : 0);
    });

    updatePeople(realDt, t);
    const qCar = new THREE.Quaternion();
    for (let i = 0; i < carCount; i++) {
      const c = carData[i];
      const s = (((c.off + t * c.sp * c.dir) % c.len) + c.len) % c.len;
      const f = s / c.len;
      if (c.ax === 'x') m4.compose(tmp.set(c.x0 + (c.x1 - c.x0) * f, 0.05, c.z0 + c.lane), quatX, one);
      else m4.compose(tmp.set(c.x0 + c.lane, 0.05, c.z0 + (c.z1 - c.z0) * f), quat0, one);
      cars.setMatrixAt(i, m4);
    }
    void qCar;
    cars.instanceMatrix.needsUpdate = true;

    frameN++;
    // наведение: луч только когда двигалась мышь или камера, и не чаще раза в 3 кадра
    if (camera.position.distanceToSquared(lastCam) > 0.0004) {
      lastCam.copy(camera.position);
      pickDirty = true;
    }
    if (!isMobile && introDone && !fly && pickDirty && frameN % 3 === 0) {
      pickDirty = false;
      const pk = castPick();
      const id = pk ? (pk.type === 'project' ? pk.id : 'hot') : null;
      if (id !== hovered) {
        hovered = id;
        document.body.classList.toggle('bld-hover', !!id);
        hoverCb(id === 'hot' ? null : id);
      }
    }
    // тени перерисовываем через кадр — глазу не видно, GPU вдвое легче
    const animating = intro < 1 || (mega && megaRise < 1) || Object.values(Q).some((d) => d.group.visible && d.rise < 1);
    if (sun.castShadow && renderer.shadowMap.enabled && (shadowDirty || frameN % (animating ? 2 : 6) === 0)) {
      renderer.shadowMap.needsUpdate = true;
      shadowDirty = false;
    }
    watchFps(realDt);
    // всегда один и тот же путь отрисовки: переключение composer ↔ экран пересобирает все шейдеры (рывок при смене темы)
    if (composer) composer.render();
    else renderer.render(scene, camera);
  }

  // ---------- Автокачество: если FPS проседает, по шагам упрощаем картинку ----------
  let frameN = 0;
  const sunDirV = new THREE.Vector3();
  let pickDirty = true;
  let shadowDirty = true;
  let lastNd = '';
  const lastCam = new THREE.Vector3();
  let perfLvl = 0;
  const fpsWin = { t: 0, n: 0, hitch: false, wait: 3 };
  renderer.shadowMap.autoUpdate = false;
  function setPerf(lvl) {
    perfLvl = lvl;
    if (lvl >= 1) {
      fxOff = true; // без bloom и tilt-shift — минус 5 полноэкранных проходов (путь отрисовки тот же, шейдеры не пересобираются)
      if (bloomPass) bloomPass.enabled = false;
      if (tiltPass) tiltPass.enabled = false;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    if (lvl >= 2 && renderer.shadowMap.enabled) {
      renderer.shadowMap.enabled = false;
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      scene.traverse((o) => o.material && [].concat(o.material).forEach((m) => (m.needsUpdate = true)));
    }
    const caps = isMobile ? [1.3, 1.1, 1, 0.8] : [1.75, 1.5, 1.15, 0.9];
    const pr = Math.min(window.devicePixelRatio || 1, caps[lvl]);
    renderer.setPixelRatio(pr);
    composer?.setPixelRatio(pr);
    resize();
  }
  function watchFps(dt) {
    if (!introDone || document.hidden || perfLvl >= 3) return;
    if (dt > 0.25) fpsWin.hitch = true; // подгрузка квартала — не считаем
    fpsWin.t += dt;
    fpsWin.n++;
    if (fpsWin.t < 2) return;
    const fps = fpsWin.n / fpsWin.t;
    const skip = fpsWin.hitch || fpsWin.wait-- > 0;
    Object.assign(fpsWin, { t: 0, n: 0, hitch: false });
    if (!skip && fps < 42) {
      setPerf(perfLvl + 1);
      fpsWin.wait = 1;
    }
  }
  // слабое железо — сразу без тяжёлых эффектов
  if (!isMobile && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4)) setPerf(1);
  frame();

  return {
    labelEls,
    distLabelEls,
    botEl,
    stops,
    setTheme,
    setBoard: (label, accent) => board.userData.setLabel(label, accent),
    startIntro(cb) {
      onIntroDone = cb;
      introOn = true;
      if (introDone) cb();
    },
    skipIntro() {
      intro = 1;
    },
    camXZ: () => [camera.position.x, camera.position.z, curLook.x, curLook.z],
    currentDistrict: () => nearestDistrict(curLook.x, curLook.z).id,
    tourStop: () => tourStop,
    // id здания или квартала; null — вернуть камеру к скроллу
    focus(id) {
      focusIdx = id ? stops.findIndex((s) => s.id === id) : -1;
      if (id && focusIdx < 0 && PLOTS[id]) focusIdx = stops.findIndex((s) => s.kind === 'soon');
      const s = stops[focusIdx];
      if (s && Q[s.district]) prefetch.add(s.district);
    },
    preload(id) {
      if (Q[id]) prefetch.add(id);
    },
    explore(on) {
      exploring = on;
      controls.enabled = on;
      canvas.style.pointerEvents = on ? 'auto' : 'none';
      canvas.style.zIndex = on ? '4' : '0';
      fly = null;
      if (on) {
        controls.target.copy(curLook);
        controls.update();
      }
    },
    flyTo,
    onPick(f) {
      pickCb = f;
    },
    onHover(f) {
      hoverCb = f;
    },
    pickAt(clientX, clientY) {
      ndc.set((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1);
      return castPick();
    },
    setMedia(m) {
      Object.values(Q).forEach((d) => d.setMedia(m));
    },
    setLines(byDistrict) {
      Object.entries(byDistrict).forEach(([id, l]) => Q[id]?.setLines(l));
    },
  };
}
