// CC0-модели кварталов: ленивая загрузка GLB (meshopt), инстансинг и общий материал под три темы.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const packs = {};

// Переводим квантованные атрибуты в float и оставляем только нужное
function toFloat(g) {
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv']) {
    const a = g.getAttribute(name);
    const size = name === 'uv' ? 2 : 3;
    const arr = new Float32Array(g.getAttribute('position').count * size);
    if (a) {
      for (let i = 0; i < a.count; i++) {
        arr[i * size] = a.getX(i);
        arr[i * size + 1] = a.getY(i);
        if (size === 3) arr[i * size + 2] = a.getZ(i);
      }
    } else if (name === 'normal') for (let i = 0; i < arr.length; i += 3) arr[i + 1] = 1;
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  out.setIndex(g.index ? Array.from(g.index.array) : null);
  return out.index ? out : out;
}

// Сглаженные нормали для контура «вывернутой оболочкой» (иначе на углах разрывы)
function smoothNormals(g) {
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const map = new Map();
  const key = (i) => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  for (let i = 0; i < p.count; i++) {
    const k = key(i);
    const v = map.get(k) || [0, 0, 0];
    v[0] += n.getX(i);
    v[1] += n.getY(i);
    v[2] += n.getZ(i);
    map.set(k, v);
  }
  const arr = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const v = map.get(key(i));
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    arr[i * 3] = v[0] / l;
    arr[i * 3 + 1] = v[1] / l;
    arr[i * 3 + 2] = v[2] / l;
  }
  g.setAttribute('aSmooth', new THREE.BufferAttribute(arr, 3));
}

export function loadPack(name) {
  if (packs[name]) return packs[name];
  packs[name] = new Promise((resolve, reject) => {
    loader.load(
      `./models/${name}.glb`,
      (gltf) => {
        const lib = {};
        const root = gltf.scene;
        root.updateMatrixWorld(true);
        for (const node of root.children) {
          const inv = new THREE.Matrix4().copy(node.matrixWorld).invert();
          const byMap = new Map();
          node.traverse((o) => {
            if (!o.isMesh) return;
            const g = toFloat(o.geometry);
            g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
            const m = Array.isArray(o.material) ? o.material[0] : o.material;
            const map = m?.map || null;
            const k = map ? map.uuid : 'none';
            if (!byMap.has(k)) byMap.set(k, { map, geos: [] });
            byMap.get(k).geos.push(g);
          });
          const parts = [...byMap.values()].map(({ map, geos }) => ({ map, geo: geos.length > 1 ? mergeGeometries(geos) : geos[0] }));
          const box = new THREE.Box3();
          parts.forEach((pt) => {
            pt.geo.computeBoundingBox();
            box.union(pt.geo.boundingBox);
          });
          const c = box.getCenter(new THREE.Vector3());
          parts.forEach((pt) => {
            pt.geo.translate(-c.x, -box.min.y, -c.z);
            pt.geo.computeBoundingSphere();
            if (pt.map) {
              pt.map.colorSpace = THREE.SRGBColorSpace;
              pt.map.anisotropy = 4;
            }
          });
          lib[node.name] = { parts, size: box.getSize(new THREE.Vector3()) };
        }
        resolve(lib);
      },
      undefined,
      reject,
    );
  });
  return packs[name];
}

// ---------- Материал моделей: ночь / макет / чертёж в одном шейдере ----------
const VS = /* glsl */ `
uniform float uRise; uniform float uOutline;
#ifdef OUTLINE
attribute vec3 aSmooth;
#endif
varying vec3 vWP; varying vec3 vN; varying vec2 vUv; varying float vSeed;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
    m = modelMatrix * instanceMatrix;
  #endif
  vec3 org = (m * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float seed = h1(org.xz * 0.37);
  float g = clamp((uRise * 1.7 - seed * 0.7) * 1.6, 0.0, 1.0);
  g = g * g * (3.0 - 2.0 * g);
  vec3 p = position;
  #ifdef OUTLINE
    p += aSmooth * uOutline;
  #endif
  p.y *= max(g, 0.001);
  vec4 wp = m * vec4(p, 1.0);
  vWP = wp.xyz;
  vN = normalize(mat3(m) * normal);
  vUv = uv;
  vSeed = seed;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const FS = /* glsl */ `
uniform sampler2D uMap; uniform float uHasMap; uniform vec3 uTint;
uniform float wN; uniform float wD; uniform float wB;
uniform vec3 uNight; uniform vec3 uWin; uniform vec3 uWin2; uniform float uWinK; uniform float uGlow;
uniform vec3 uPlaster; uniform vec3 uBlue; uniform vec3 uEdge; uniform vec3 uInk;
uniform float uTime; uniform float uProc;
uniform vec3 uFog; uniform float uFogNear; uniform float uFogFar;
varying vec3 vWP; varying vec3 vN; varying vec2 vUv; varying float vSeed;
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
void main(){
  #ifdef OUTLINE
    vec3 col = uInk;
  #else
  vec3 tex = uHasMap > 0.5 ? texture2D(uMap, vUv).rgb : vec3(0.8);
  tex *= uTint;
  float win = step(0.16, tex.b - tex.r) * step(tex.r, tex.g * 1.05) * step(0.25, tex.b) * uGlow;
  vec3 n = normalize(vN);
  if (uProc > 0.5) {
    float pu = abs(n.x) > 0.5 ? vWP.z : vWP.x;
    vec2 pf = fract(vec2(pu / 0.3, vWP.y / 0.36));
    float pw = step(0.22, pf.x) * step(pf.x, 0.78) * step(0.25, pf.y) * step(pf.y, 0.7) * (1.0 - step(0.5, abs(n.y))) * step(0.45, vWP.y) * step(0.35, dot(tex, vec3(0.33)));
    win = max(win, pw * uGlow);
  }
  float dif = max(dot(n, normalize(vec3(0.45, 1.0, 0.6))), 0.0);
  #ifdef TOON
    dif = smoothstep(0.25, 0.3, dif) * 0.55 + smoothstep(0.7, 0.75, dif) * 0.45;
  #endif
  float hemi = n.y * 0.5 + 0.5;
  // ночь
  vec3 nightC = tex * uNight * (0.55 + 0.45 * hemi + 0.6 * dif);
  vec3 cell = floor(vWP * vec3(2.7, 2.4, 2.7));
  float on = step(1.0 - uWinK, h3(cell + vSeed * 13.0));
  vec3 wc = mix(uWin, uWin2, step(0.62, h3(cell + 3.1)));
  float flick = 0.82 + 0.18 * sin(uTime * 0.7 + h3(cell) * 40.0);
  nightC = mix(nightC, wc * flick * 1.25, win * on);
  nightC = mix(nightC, uNight * 0.12 + tex * 0.05, win * (1.0 - on));
  // макет (гипс)
  float lum = dot(tex, vec3(0.3, 0.59, 0.11));
  vec3 dayC = uPlaster * (0.86 + 0.14 * smoothstep(0.05, 0.6, lum)) * (0.66 + 0.2 * hemi + 0.42 * dif);
  dayC *= 1.0 - win * 0.14;
  // чертёж
  float rim = 1.0 - abs(dot(n, normalize(cameraPosition - vWP)));
  vec3 blueC = uBlue * (0.8 + 0.3 * dif) + uEdge * (smoothstep(0.6, 0.97, rim) * 0.55 + win * 0.28 + step(0.9, n.y) * 0.08);
  vec3 col = nightC * wN + dayC * wD + blueC * wB;
  col *= mix(0.72, 1.0, smoothstep(0.0, 0.9, vWP.y));
  #endif
  float d = length(vWP - cameraPosition);
  col = mix(col, uFog, smoothstep(uFogNear, uFogFar, d));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function modelMaterial({ map = null, toon = false, outline = false, tint = '#ffffff', glow = 1, proc = 0 } = {}) {
  const defines = {};
  if (toon) defines.TOON = '';
  if (outline) defines.OUTLINE = '';
  const m = new THREE.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: FS,
    defines,
    side: outline ? THREE.BackSide : THREE.FrontSide,
    uniforms: {
      uMap: { value: map },
      uHasMap: { value: map ? 1 : 0 },
      uTint: { value: new THREE.Color(tint) },
      uGlow: { value: glow },
      uProc: { value: proc },
      uRise: { value: 0 },
      uOutline: { value: 0.03 },
      wN: { value: 1 },
      wD: { value: 0 },
      wB: { value: 0 },
      uNight: { value: new THREE.Color() },
      uWin: { value: new THREE.Color() },
      uWin2: { value: new THREE.Color() },
      uWinK: { value: 0.4 },
      uPlaster: { value: new THREE.Color() },
      uBlue: { value: new THREE.Color() },
      uEdge: { value: new THREE.Color() },
      uInk: { value: new THREE.Color() },
      uTime: { value: 0 },
      uFog: { value: new THREE.Color() },
      uFogNear: { value: 16 },
      uFogFar: { value: 52 },
    },
  });
  m.userData.outline = outline;
  return m;
}

// Расставить модели инстансами. items: [{ name, x, z, y?, ry?, s?, sy? }]
// opts.fit: подогнать модель под размер (w,d) из items.
export function placeModels(lib, items, mats, { toon = false, outline = false, cast = true, tint, glow, proc = 0 } = {}) {
  const group = new THREE.Group();
  const byName = new Map();
  items.forEach((it) => {
    if (!lib[it.name]) return;
    if (!byName.has(it.name)) byName.set(it.name, []);
    byName.get(it.name).push(it);
  });
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  const matCache = mats.cache || (mats.cache = new Map());
  const getMat = (map, ol) => {
    const k = (map ? map.uuid : 'none') + (ol ? ':o' : '') + (toon ? ':t' : '') + (tint || '') + (glow ?? '') + (proc ? ':p' : '');
    if (!matCache.has(k)) {
      const m = modelMaterial({ map, toon, outline: ol, tint, glow, proc });
      matCache.set(k, m);
      mats.push(m);
    }
    return matCache.get(k);
  };
  for (const [name, list] of byName) {
    const model = lib[name];
    for (const part of model.parts) {
      if (outline && !part.geo.getAttribute('aSmooth')) smoothNormals(part.geo);
      const variants = outline ? [false, true] : [false];
      for (const ol of variants) {
        const mesh = new THREE.InstancedMesh(part.geo, getMat(part.map, ol), list.length);
        list.forEach((it, i) => {
          e.set(0, it.ry || 0, 0);
          q.setFromEuler(e);
          const k = it.s ?? 1;
          s.set(k * (it.sx ?? 1), k * (it.sy ?? 1), k * (it.sz ?? 1));
          m4.compose(v.set(it.x, it.y || 0, it.z), q, s);
          mesh.setMatrixAt(i, m4);
        });
        mesh.castShadow = cast && !ol;
        mesh.frustumCulled = false;
        group.add(mesh);
      }
    }
  }
  return group;
}

// Масштаб, чтобы модель влезла в участок w×d
export function fitScale(model, w, d) {
  return Math.min(w / model.size.x, d / model.size.z);
}
