// Лаборатория v4: реалистичный перекрёсток Мегаполиса (день/ночь), без внешних ассетов.
// Реализм за счёт света и материалов: физическое небо, отражения окружения, «комнаты» за окнами
// (interior mapping), фейковое AO, световые пятна фонарей. Живых теней нет.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const mobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
renderer.setSize(innerWidth, innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
// тени: карта считается один раз на время суток (город статичный), шейдеры не пересобираются
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.5, 2500);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;
let rand = 7;
const R = () => ((rand = (rand * 16807) % 2147483647) - 1) / 2147483646;

// ---------- Небо: день — физическое небо, ночь — тёмный градиент с засветкой города ----------
const sky = new Sky();
sky.scale.setScalar(2000);
const su = sky.material.uniforms;
su.turbidity.value = 6;
su.rayleigh.value = 1.6;
su.mieCoefficient.value = 0.005;
su.mieDirectionalG.value = 0.85;
const nightSky = new THREE.Mesh(
  new THREE.SphereGeometry(1900, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {},
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 vP;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
      void main(){
        float y = max(vP.y, 0.0);
        vec3 top = vec3(0.012, 0.018, 0.04);
        vec3 hor = vec3(0.16, 0.11, 0.09); // тёплая засветка города у горизонта
        vec3 c = mix(hor, top, pow(y, 0.45));
        float s = step(0.9985, h(floor(vP * 420.0))) * smoothstep(0.1, 0.5, y);
        c += s * 0.9;
        gl_FragColor = vec4(c, 1.0);
      }`,
  }),
);
scene.add(sky, nightSky);
const sun = new THREE.DirectionalLight('#fff3e0', 3);
const hemi = new THREE.HemisphereLight('#bcd3ff', '#4a3d30', 0.8);
sun.castShadow = true;
sun.shadow.mapSize.set(mobile ? 2048 : 4096, mobile ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 10, far: 900 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target, hemi);
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
let envRT = null;
function bakeEnv(obj) {
  envScene.clear();
  envScene.add(obj.clone());
  if (envRT) envRT.dispose();
  envRT = pmrem.fromScene(envScene, 0, 1, 3000);
  scene.environment = envRT.texture;
}

// ---------- Размеры мира (метры) ----------
const ROAD = 7; // полуширина проезжей части (4 полосы)
const WALK = 4.5; // тротуар
const EDGE = ROAD + WALK; // начало застройки
const SIZE = 150;

// ---------- Фасады: окна по мировым координатам + комнаты за стеклом ----------
const facadeMat = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0 });
const U = { uNight: { value: 0 }, uTime: { value: 0 } };
facadeMat.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec4 aStyle; varying vec4 vStyle; varying vec3 vFW; varying vec3 vFN;')
    .replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      vec4 fw = vec4(transformed, 1.0);
      vec3 fn = objectNormal;
      #ifdef USE_INSTANCING
        fw = instanceMatrix * fw; fn = mat3(instanceMatrix) * fn;
      #endif
      vFW = (modelMatrix * fw).xyz; vFN = normalize(mat3(modelMatrix) * fn); vStyle = aStyle;`,
    );
  sh.fragmentShader = sh.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
      uniform float uNight; uniform float uTime;
      varying vec4 vStyle; varying vec3 vFW; varying vec3 vFN;
      float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      // комната за окном: луч из глаза в коробку глубиной depth
      vec3 room(vec2 f, vec3 d, vec2 cell, float depth, float warmK){
        vec3 p = vec3(f, 0.0);
        vec3 t;
        t.x = d.x > 0.0 ? (1.0 - p.x) / d.x : -p.x / min(d.x, -1e-4);
        t.y = d.y > 0.0 ? (1.0 - p.y) / d.y : -p.y / min(d.y, -1e-4);
        t.z = depth / max(d.z, 1e-3);
        float tm = min(min(t.x, t.y), t.z);
        vec3 hp = p + d * tm;
        float r = hh(cell + vStyle.z * 17.0);
        vec3 wall = mix(vec3(0.8, 0.76, 0.7), vec3(0.6, 0.64, 0.66), step(0.55, r));
        vec3 c;
        if (tm == t.z) {
          c = wall;
          // мебель и картины у задней стены
          c = mix(c, vec3(0.22, 0.18, 0.15), step(hp.y, 0.3) * step(0.15, hp.x) * step(hp.x, 0.7));
          c = mix(c, vec3(0.35, 0.3, 0.26), step(0.5, hp.y) * step(hp.y, 0.75) * step(0.6, hp.x) * step(hp.x, 0.85) * step(0.5, r));
        } else if (tm == t.y) { c = d.y > 0.0 ? vec3(0.9) : mix(vec3(0.42, 0.33, 0.25), vec3(0.3, 0.3, 0.32), step(0.5, r)); }
        else { c = wall * 0.72; }
        float depthK = 1.0 - clamp(tm / (depth * 1.6), 0.0, 1.0) * 0.5;
        float spot = smoothstep(0.8, 0.05, length(hp.xz - vec2(0.5, depth * 0.45)));
        vec3 lamp = mix(vec3(1.0, 0.72, 0.42), vec3(0.95, 0.92, 0.85), step(0.6, r) * (1.0 - warmK));
        return c * depthK * mix(vec3(0.55), lamp * (0.55 + spot * 0.9), uNight);
      }
      // палитра фасадов: белый бетон, травертин, тёмный камень, кирпич, графит
      vec3 facadeCol(float k){
        if (k < 0.2) return vec3(0.8, 0.78, 0.74);
        if (k < 0.4) return vec3(0.74, 0.65, 0.53);
        if (k < 0.6) return vec3(0.36, 0.37, 0.39);
        if (k < 0.8) return vec3(0.48, 0.28, 0.21);
        return vec3(0.16, 0.17, 0.19);
      }`,
    )
    .replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      vec3 N = normalize(vFN);
      float fBay = vStyle.x; float fFloor = vStyle.y; float glassTower = step(0.5, vStyle.w);
      float pk = hh(vec2(vStyle.z, 7.0));
      if (abs(N.y) < 0.5) {
        vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N));
        vec3 V = normalize(vFW - cameraPosition);
        vec3 d = normalize(vec3(dot(V, T), V.y, -dot(V, N)));
        float ao = mix(0.6, 1.0, smoothstep(0.0, 9.0, vFW.y));
        const float SHOP = 4.8;
        if (vFW.y < SHOP && vStyle.w < 1.5) {
          // ---- первый этаж: витрины, вывески ----
          vec2 uv = vec2(dot(vFW, T) / 5.2, vFW.y / SHOP);
          vec2 cell = floor(uv); vec2 f = fract(uv);
          float win = step(0.05, f.x) * step(f.x, 0.95) * step(0.03, f.y) * step(f.y, 0.7);
          float band = step(0.74, f.y) * step(f.y, 0.92) * step(0.08, f.x) * step(f.x, 0.92);
          float sh = hh(cell + vStyle.z * 3.1);
          vec3 frame = vec3(0.12, 0.12, 0.13);
          vec3 bandC = mix(vec3(0.1), mix(vec3(0.85, 0.82, 0.76), vec3(0.62, 0.12, 0.1), step(0.6, sh)), step(0.35, sh));
          diffuseColor.rgb = mix(mix(frame, bandC, band), vec3(0.02), win);
          roughnessFactor = mix(0.5, 0.04, win);
          metalnessFactor = mix(0.6, 0.0, win);
          vec3 rc = room(vec2((f.x - 0.05) / 0.9, (f.y - 0.03) / 0.67), d, cell, 0.9, 1.0);
          float open = step(0.25, sh);
          totalEmissiveRadiance += win * rc * open * mix(0.22, 1.6, uNight) * vec3(1.0, 0.86, 0.68);
          totalEmissiveRadiance += band * bandC * uNight * 0.8 * step(0.35, sh);
        } else {
          // ---- этажи ----
          float yy = vFW.y - SHOP * step(vStyle.w, 1.5);
          vec2 uv = vec2(dot(vFW, T) / fBay, yy / fFloor);
          vec2 cell = floor(uv); vec2 f = fract(uv);
          float mx = mix(0.17, 0.035, glassTower);
          float my0 = mix(0.3, 0.22, glassTower); float my1 = mix(0.12, 0.035, glassTower);
          float win = step(mx, f.x) * step(f.x, 1.0 - mx) * step(my0, f.y) * step(f.y, 1.0 - my1);
          vec3 baseC = mix(facadeCol(pk), vec3(0.07, 0.08, 0.09), glassTower);
          baseC *= 0.9 + 0.1 * hh(cell * 0.31);
          // карниз каждые несколько этажей
          baseC *= 1.0 - 0.18 * step(0.92, fract(yy / (fFloor * 6.0)));
          vec2 wf = vec2((f.x - mx) / (1.0 - 2.0 * mx), (f.y - my0) / (1.0 - my0 - my1));
          float r = hh(cell * 1.31 + vStyle.z);
          // жалюзи и шторы: закрывают часть окна
          float blind = step(1.0 - (r < 0.35 ? 0.0 : r * 0.7), wf.y);
          float glassRough = 0.02 + 0.08 * hh(cell * 2.7);
          diffuseColor.rgb = mix(baseC * ao, mix(vec3(0.015, 0.02, 0.024), vec3(0.55, 0.5, 0.44), blind * 0.85), win);
          roughnessFactor = mix(mix(0.85, 0.35, glassTower), mix(glassRough, 0.6, blind), win);
          metalnessFactor = mix(mix(0.0, 0.5, glassTower), 0.0, win);
          float lit = step(0.6, hh(cell * 1.7 + vStyle.z * 5.0));
          float tv = step(0.96, hh(cell * 3.3 + 1.0));
          vec3 rc = room(wf, d, cell, 1.1, step(0.5, r));
          float nightK = lit * 1.25 + 0.01;
          vec3 em = rc * mix(0.035, nightK, uNight) * (1.0 - blind * 0.6);
          em += tv * uNight * vec3(0.25, 0.4, 0.8) * (0.6 + 0.4 * sin(uTime * 7.0 + cell.x));
          totalEmissiveRadiance += win * em;
        }
      } else {
        diffuseColor.rgb = vec3(0.24, 0.24, 0.25);
        roughnessFactor = 0.95;
      }`,
    );
};

// ---------- Кварталы: 4 угла перекрёстка, по 2–4 здания ----------
const bld = [];
const lots = [];
for (const sx of [1, -1])
  for (const sz of [1, -1]) {
    // крупные участки вдоль улиц и дальше вглубь
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 0],
      [0, 2],
      [2, 1],
      [1, 2],
      [2, 2],
    ]) {
      const w = 22 + R() * 8;
      const d = 20 + R() * 8;
      const x = sx * (EDGE + 2 + a * 34 + w / 2);
      const z = sz * (EDGE + 2 + b * 34 + d / 2);
      const near = a + b === 0;
      const tall = R();
      const h = near ? 14 + R() * 14 : a + b === 1 ? 20 + R() * 25 : 22 + Math.pow(tall, 1.6) * 90;
      lots.push({ x, z, w, d, h, sx, sz, a, b });
    }
  }
// главное здание — пекарня Tseh на углу (+x, +z), невысокое
const shopLot = lots.find((l) => l.sx === 1 && l.sz === 1 && l.a === 0 && l.b === 0);
shopLot.h = 16;
shopLot.shop = true;
lots.forEach((l, i) => {
  const glass = l.h > 45 || R() > 0.6 ? 1 : 0;
  bld.push({ ...l, style: [glass ? 3.0 : 3.4, 3.6, i * 0.137, glass] });
  // ступенчатые башни: верхний объём уже
  if (l.h > 50 && R() > 0.4) bld.push({ x: l.x, z: l.z, w: l.w * 0.65, d: l.d * 0.65, h: l.h * 1.35, base: l.h, style: [3.0, 3.6, i * 0.311, 1] });
});
const boxGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
const towers = new THREE.InstancedMesh(boxGeo, facadeMat, bld.length);
const styleArr = new Float32Array(bld.length * 4);
const m4 = new THREE.Matrix4();
bld.forEach((b, i) => {
  const y0 = b.base || 0;
  m4.compose(new THREE.Vector3(b.x, y0, b.z), new THREE.Quaternion(), new THREE.Vector3(b.w, b.h - y0, b.d));
  towers.setMatrixAt(i, m4);
  styleArr.set(b.style, i * 4);
});
towers.geometry = towers.geometry.clone();
towers.geometry.setAttribute('aStyle', new THREE.InstancedBufferAttribute(styleArr, 4));
towers.castShadow = towers.receiveShadow = true;
scene.add(towers);

// крыши: технические будки и парапеты
const roofParts = [];
bld.forEach((b) => {
  const top = b.h;
  const n = 1 + Math.floor(R() * 3);
  for (let k = 0; k < n; k++) roofParts.push([b.x + (R() - 0.5) * b.w * 0.5, top, b.z + (R() - 0.5) * b.d * 0.5, 3 + R() * 4, 2 + R() * 2.5, 3 + R() * 4]);
});
const roofMesh = new THREE.InstancedMesh(boxGeo, new THREE.MeshStandardMaterial({ color: '#8d8a84', roughness: 0.9 }), roofParts.length);
roofParts.forEach(([x, y, z, w, h, d], i) => roofMesh.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d))));
roofMesh.castShadow = roofMesh.receiveShadow = true;
scene.add(roofMesh);

// мягкая тень-AO под зданиями (вместо живых теней)
function softRect() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 20, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,0.75)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const aoTex = softRect();
const aoMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, opacity: 0.8 }), lots.length);
lots.forEach((l, i) => aoMesh.setMatrixAt(i, m4.compose(new THREE.Vector3(l.x, 0.17, l.z), new THREE.Quaternion(), new THREE.Vector3(l.w + 9, 1, l.d + 9))));
aoMesh.renderOrder = 1;
scene.add(aoMesh);

// ---------- Земля: асфальт с разметкой, тротуары, бордюры ----------
function asphaltTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#5b5c5e';
  x.fillRect(0, 0, 512, 512);
  const img = x.getImageData(0, 0, 512, 512);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = (Math.random() - 0.5) * 22;
    img.data[i] += v;
    img.data[i + 1] += v;
    img.data[i + 2] += v;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const asph = asphaltTex();
asph.repeat.set(40, 40);
const roadMat = new THREE.MeshStandardMaterial({ map: asph, roughness: 0.85, metalness: 0 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(SIZE * 4, SIZE * 4).rotateX(-Math.PI / 2), roadMat);
ground.receiveShadow = true;
scene.add(ground);
// тротуары (плитка) — приподнятые плиты вдоль улиц; кварталы — тоже плитка
const paveMat = new THREE.MeshStandardMaterial({ color: '#a7a39b', roughness: 0.9 });
const curbs = [];
for (const sx of [1, -1])
  for (const sz of [1, -1]) {
    const w = SIZE * 1.6;
    curbs.push([sx * (ROAD + w / 2), sz * (ROAD + w / 2), w, w]);
  }
const pave = new THREE.InstancedMesh(boxGeo, paveMat, curbs.length);
curbs.forEach(([x, z, w, d], i) => pave.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(w, 0.16, d))));
pave.receiveShadow = true;
scene.add(pave);
// разметка
const lineGeo = [];
const dash = (x, z, w, d) => lineGeo.push(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, 0.02, z));
for (let s = EDGE + 6; s < SIZE * 1.5; s += 6) {
  for (const sg of [1, -1]) {
    dash(sg * s, 0, 3, 0.15);
    dash(0, sg * s, 0.15, 3);
    dash(sg * s, 3.5, 3, 0.12);
    dash(sg * s, -3.5, 3, 0.12);
    dash(3.5, sg * s, 0.12, 3);
    dash(-3.5, sg * s, 0.12, 3);
  }
}
// зебры и стоп-линии
for (const sg of [1, -1]) {
  for (let k = -ROAD + 0.6; k < ROAD; k += 1.2) {
    dash(sg * (ROAD + 2.2), k, 3, 0.55);
    dash(k, sg * (ROAD + 2.2), 0.55, 3);
  }
  dash(sg * (ROAD + 4.2), sg * -3.5, 0.3, 7);
  dash(sg * 3.5, sg * (ROAD + 4.2), 7, 0.3);
}
const lines = new THREE.Mesh(mergeGeometries(lineGeo), new THREE.MeshStandardMaterial({ color: '#d9d6cc', roughness: 0.7 }));
lines.receiveShadow = true;
scene.add(lines);

// ---------- Фонари и световые пятна ----------
const poleGeo = mergeGeometries([
  new THREE.CylinderGeometry(0.09, 0.12, 8, 8).translate(0, 4, 0),
  new THREE.BoxGeometry(1.6, 0.12, 0.2).translate(0.75, 7.95, 0),
  new THREE.BoxGeometry(0.7, 0.14, 0.32).translate(1.4, 7.85, 0),
]);
const poles = [];
for (let s = EDGE + 3; s < SIZE * 1.4; s += 18)
  for (const sg of [1, -1]) {
    poles.push([sg * s, ROAD + 1, Math.PI / 2]);
    poles.push([sg * s, -(ROAD + 1), -Math.PI / 2]);
    poles.push([ROAD + 1, sg * s, Math.PI]);
    poles.push([-(ROAD + 1), sg * s, 0]);
  }
const poleMesh = new THREE.InstancedMesh(poleGeo, new THREE.MeshStandardMaterial({ color: '#3a3d42', roughness: 0.5, metalness: 0.6 }), poles.length);
const q = new THREE.Quaternion();
const heads = [];
poles.forEach(([x, z, ry], i) => {
  q.setFromEuler(new THREE.Euler(0, ry, 0));
  poleMesh.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(1, 1, 1)));
  const hx = x + Math.cos(ry) * 1.4;
  const hz = z - Math.sin(ry) * 1.4;
  heads.push(hx, 7.75, hz);
});
poleMesh.castShadow = true;
scene.add(poleMesh);
function glowTex(inner = 0, soft = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, inner, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35 * soft, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const gTex = glowTex();
const lampHeads = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(heads, 3)),
  new THREE.PointsMaterial({ size: 2.2, map: gTex, color: '#ffe2b8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
);
scene.add(lampHeads);
// пятна света на земле
const pools = new THREE.InstancedMesh(
  new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ map: glowTex(0, 1.6), color: '#ffd2a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.11, toneMapped: false }),
  heads.length / 3,
);
for (let i = 0; i < heads.length / 3; i++) pools.setMatrixAt(i, m4.compose(new THREE.Vector3(heads[i * 3], 0.05, heads[i * 3 + 2]), new THREE.Quaternion(), new THREE.Vector3(17, 1, 17)));
scene.add(pools);

// ---------- Деревья вдоль тротуаров ----------
const crownGeo = new THREE.IcosahedronGeometry(1, 3);
{
  const p = crownGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i);
    v.multiplyScalar(1 + Math.sin(v.x * 6.1) * Math.cos(v.z * 5.3) * 0.16 + Math.sin(v.y * 9.7 + v.x * 3) * 0.1);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  crownGeo.computeVertexNormals();
}
const treesPts = [];
for (let s = EDGE + 10; s < SIZE * 1.3; s += 9)
  for (const sg of [1, -1]) {
    treesPts.push([sg * s, -(ROAD + 3.2)], [ROAD + 3.2, sg * s], [-(ROAD + 3.2), sg * s]);
    // перед пекарней деревьев нет — витрину видно с улицы
    if (!(sg > 0 && s > shopLot.x - shopLot.w / 2 - 4 && s < shopLot.x + shopLot.w / 2 + 4)) treesPts.push([sg * s, ROAD + 3.2]);
  }
const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 3, 6).translate(0, 1.5, 0), new THREE.MeshStandardMaterial({ color: '#4a3a2c', roughness: 1 }), treesPts.length);
const crowns = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), treesPts.length);
const tc = new THREE.Color();
treesPts.forEach(([x, z], i) => {
  const s = 1.6 + R() * 0.8;
  trunks.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 0.1, z), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)));
  crowns.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 3.6 + s * 0.6, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, R() * 6, 0)), new THREE.Vector3(s, s * 1.15, s)));
  crowns.setColorAt(i, tc.setHSL(0.24 + R() * 0.06, 0.32, 0.13 + R() * 0.06));
});
trunks.castShadow = crowns.castShadow = crowns.receiveShadow = true;
scene.add(trunks, crowns);

// ---------- Трафик со светофорами ----------
const carGeo = mergeGeometries([
  new THREE.BoxGeometry(4.4, 0.75, 1.85).translate(0, 0.72, 0),
  new THREE.BoxGeometry(2.3, 0.62, 1.66).translate(-0.25, 1.4, 0),
  ...[-1.4, 1.4].flatMap((x) => [-0.85, 0.85].map((z) => new THREE.CylinderGeometry(0.36, 0.36, 0.26, 14).rotateX(Math.PI / 2).translate(x, 0.36, z))),
].map((g) => g.toNonIndexed()));
const CAR_N = mobile ? 28 : 56;
const carMat = new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.55 });
const cars = new THREE.InstancedMesh(carGeo, carMat, CAR_N);
const CAR_COLS = ['#e9e9ea', '#1b1c1f', '#7d8288', '#2a3c5a', '#8a1d1d', '#c9c2b4', '#f0c430', '#3d4a3a'];
const lanes = [];
// полосы: ось x (z = ±1.75 / ±5.25), ось z (x = ±1.75 / ±5.25); направление по правостороннему движению
for (const off of [1.75, 5.25]) {
  lanes.push({ ax: 'x', c: off, dir: 1 }, { ax: 'x', c: -off, dir: -1 }, { ax: 'z', c: -off, dir: 1 }, { ax: 'z', c: off, dir: -1 });
}
const L = SIZE * 1.4;
const carData = [];
for (let i = 0; i < CAR_N; i++) {
  const lane = lanes[i % lanes.length];
  carData.push({ lane, s: -L + R() * 2 * L, v: 9 + R() * 4, vmax: 9 + R() * 4 });
  cars.setColorAt(i, new THREE.Color(CAR_COLS[Math.floor(R() * CAR_COLS.length)]));
}
cars.receiveShadow = true;
scene.add(cars);
// мягкая тень под машиной (машины двигаются, в запечённую карту теней не попадают)
const carBlobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, opacity: 0.9 }), CAR_N);
carBlobs.renderOrder = 1;
scene.add(carBlobs);
const lightPos = new Float32Array(CAR_N * 4 * 3);
const lightCol = new Float32Array(CAR_N * 4 * 3);
const carLights = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(lightPos, 3)).setAttribute('color', new THREE.BufferAttribute(lightCol, 3)),
  new THREE.PointsMaterial({ size: 1.1, map: gTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
);
scene.add(carLights);
const STOP = ROAD + 5; // стоп-линия от центра
let phase = 0; // 0 — едет ось x, 1 — ось z
function updateTraffic(dt, t) {
  phase = Math.floor(t / 14) % 2;
  const yellow = t % 14 > 12;
  const byLane = new Map();
  carData.forEach((c) => {
    if (!byLane.has(c.lane)) byLane.set(c.lane, []);
    byLane.get(c.lane).push(c);
  });
  for (const [lane, list] of byLane) {
    // s растёт по направлению движения
    list.sort((a, b) => b.s - a.s);
    list.forEach((c, k) => {
      const green = (lane.ax === 'x' ? phase === 0 : phase === 1) && !yellow;
      let target = c.vmax;
      const stopS = -STOP; // в координатах полосы стоп-линия на -STOP
      if (!green && c.s < stopS && c.s > stopS - 40) target = Math.min(target, Math.max(0, (stopS - c.s - 1) * 0.6));
      const ahead = list[k - 1];
      if (ahead) {
        const gap = ahead.s - c.s - 6.5;
        target = Math.min(target, Math.max(0, gap * 0.9));
      }
      c.v += (target - c.v) * Math.min(1, dt * 2);
      c.s += c.v * dt;
      if (c.s > L) c.s -= 2 * L;
    });
  }
  const one = new THREE.Vector3(1, 1, 1);
  carData.forEach((c, i) => {
    const { ax, c: off, dir } = c.lane;
    const p = ax === 'x' ? new THREE.Vector3(c.s * dir, 0, off) : new THREE.Vector3(off, 0, c.s * dir);
    const ry = ax === 'x' ? (dir > 0 ? 0 : Math.PI) : dir > 0 ? -Math.PI / 2 : Math.PI / 2;
    q.setFromEuler(new THREE.Euler(0, ry, 0));
    cars.setMatrixAt(i, m4.compose(p, q, one));
    carBlobs.setMatrixAt(i, m4.compose(new THREE.Vector3(p.x, 0.03, p.z), q, new THREE.Vector3(6, 1, 3.4)));
    const fx = Math.cos(ry);
    const fz = -Math.sin(ry);
    const sxv = -fz;
    const szv = fx;
    const put = (j, along, side, y, r, g, b) => {
      lightPos.set([p.x + fx * along + sxv * side, y, p.z + fz * along + szv * side], (i * 4 + j) * 3);
      lightCol.set([r, g, b], (i * 4 + j) * 3);
    };
    const brake = c.v < 2 ? 1 : 0.55;
    put(0, 2.25, 0.62, 0.8, 1, 0.92, 0.8);
    put(1, 2.25, -0.62, 0.8, 1, 0.92, 0.8);
    put(2, -2.25, 0.62, 0.85, brake, 0.05, 0.03);
    put(3, -2.25, -0.62, 0.85, brake, 0.05, 0.03);
  });
  cars.instanceMatrix.needsUpdate = true;
  carBlobs.instanceMatrix.needsUpdate = true;
  carLights.geometry.attributes.position.needsUpdate = true;
  carLights.geometry.attributes.color.needsUpdate = true;
}
// светофоры
const tlGeo = mergeGeometries([new THREE.CylinderGeometry(0.1, 0.1, 5, 8).translate(0, 2.5, 0), new THREE.BoxGeometry(0.4, 1.2, 0.35).translate(0, 4.6, 0.2)].map((g) => g.toNonIndexed()));
const tls = [
  [ROAD + 0.8, ROAD + 0.8, 'x'],
  [-(ROAD + 0.8), -(ROAD + 0.8), 'x'],
  [-(ROAD + 0.8), ROAD + 0.8, 'z'],
  [ROAD + 0.8, -(ROAD + 0.8), 'z'],
];
const tlMesh = new THREE.InstancedMesh(tlGeo, new THREE.MeshStandardMaterial({ color: '#22252a', roughness: 0.6, metalness: 0.4 }), tls.length);
tls.forEach(([x, z], i) => tlMesh.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1))));
tlMesh.castShadow = true;
scene.add(tlMesh);
const tlLampPos = new Float32Array(tls.length * 3);
const tlLampCol = new Float32Array(tls.length * 3);
tls.forEach(([x, z], i) => tlLampPos.set([x, 4.6, z + 0.42], i * 3));
const tlLamps = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(tlLampPos, 3)).setAttribute('color', new THREE.BufferAttribute(tlLampCol, 3)),
  new THREE.PointsMaterial({ size: 1.2, map: gTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
);
scene.add(tlLamps);

// ---------- Пешеходы ----------
const PPL = mobile ? 90 : 220;
const personGeo = mergeGeometries([
  new THREE.CapsuleGeometry(0.22, 0.95, 4, 8).translate(0, 0.72, 0),
  new THREE.SphereGeometry(0.13, 10, 8).translate(0, 1.55, 0),
].map((g) => g.toNonIndexed()));
const people = new THREE.InstancedMesh(personGeo, new THREE.MeshStandardMaterial({ roughness: 0.85 }), PPL);
const PCOL = ['#2b2d33', '#5c4a3a', '#1f2a44', '#8a8f96', '#6b2f2f', '#d8d2c6', '#3d5240', '#c49a6c'];
const pData = [];
for (let i = 0; i < PPL; i++) {
  // тротуар: линия вдоль одной из 4 улиц на расстоянии ROAD+1.8..ROAD+4
  const ax = R() > 0.5 ? 'x' : 'z';
  const side = R() > 0.5 ? 1 : -1;
  const off = side * (ROAD + 1.6 + R() * 2.4);
  pData.push({ ax, off, s: -L + R() * 2 * L, v: (1.1 + R() * 0.5) * (R() > 0.5 ? 1 : -1), ph: R() * 6 });
  people.setColorAt(i, new THREE.Color(PCOL[Math.floor(R() * PCOL.length)]));
}
people.receiveShadow = true;
scene.add(people);
function updatePeople(dt, t) {
  pData.forEach((p, i) => {
    p.s += p.v * dt;
    if (p.s > L) p.s = -L;
    if (p.s < -L) p.s = L;
    // переход по зебре — просто продолжаем линию; у перекрёстка не стоим
    const pos = p.ax === 'x' ? new THREE.Vector3(p.s, 0.16 + Math.abs(Math.sin(t * 7 + p.ph)) * 0.04, p.off) : new THREE.Vector3(p.off, 0.16 + Math.abs(Math.sin(t * 7 + p.ph)) * 0.04, p.s);
    q.setFromEuler(new THREE.Euler(0, (p.ax === 'x' ? 0 : Math.PI / 2) + (p.v > 0 ? 0 : Math.PI), Math.sin(t * 7 + p.ph) * 0.03));
    people.setMatrixAt(i, m4.compose(pos, q, new THREE.Vector3(1, 0.95 + (i % 7) * 0.02, 1)));
  });
  people.instanceMatrix.needsUpdate = true;
}

// ---------- Витрина пекарни Tseh (первый этаж углового здания) ----------
function shopFront() {
  const g = new THREE.Group();
  const W = shopLot.w;
  const D = shopLot.d;
  // фасад на улицу z: сторона, обращённая к перекрёстку (-z грань участка +x,+z)
  const zf = shopLot.z - D / 2 - 0.06;
  // стекло с интерьером (canvas: полки с хлебом, тёплый свет)
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 320;
  const x = c.getContext('2d');
  const RR = (a, b) => a + Math.random() * (b - a);
  // задняя стена: тёплая штукатурка, снизу деревянные панели
  let gr = x.createLinearGradient(0, 0, 0, 320);
  gr.addColorStop(0, '#6b4e36');
  gr.addColorStop(0.55, '#8a6a4c');
  gr.addColorStop(1, '#3a2717');
  x.fillStyle = gr;
  x.fillRect(0, 0, 2048, 320);
  x.fillStyle = '#4a321f';
  x.fillRect(0, 190, 2048, 130);
  for (let i = 0; i < 2048; i += 46) {
    x.fillStyle = 'rgba(0,0,0,0.18)';
    x.fillRect(i, 190, 2, 130);
  }
  // полки с хлебом
  for (let k = 0; k < 3; k++) {
    const y = 58 + k * 44;
    x.fillStyle = '#3b2617';
    x.fillRect(120, y, 1100, 7);
    for (let j = 0; j < 30; j++) {
      const bx = 140 + j * 36 + RR(-4, 4);
      const kind = (j + k) % 3;
      x.fillStyle = ['#c98b45', '#dca463', '#b7783a'][(j * 7 + k) % 3];
      x.beginPath();
      if (kind === 0) x.ellipse(bx, y - 9, 15, 10, 0, 0, Math.PI * 2);
      else if (kind === 1) x.ellipse(bx, y - 7, 19, 6, -0.2, 0, Math.PI * 2);
      else x.arc(bx, y - 9, 11, Math.PI, 0);
      x.fill();
      x.strokeStyle = 'rgba(80,40,10,0.5)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(bx - 6, y - 12);
      x.lineTo(bx + 4, y - 8);
      x.stroke();
    }
  }
  // меловое меню
  for (const mx of [1300, 1640]) {
    x.fillStyle = '#1c1f1c';
    x.fillRect(mx, 34, 280, 130);
    x.strokeStyle = '#6b4a2c';
    x.lineWidth = 6;
    x.strokeRect(mx, 34, 280, 130);
    x.fillStyle = '#e9e4d8';
    x.font = '600 26px Georgia, serif';
    x.fillText(mx === 1300 ? 'ПИРОГИ' : 'КОФЕ', mx + 24, 74);
    x.font = '18px Georgia, serif';
    ['· из печи', '· сеты', '· на заказ'].forEach((t, i) => x.fillText(t, mx + 24, 104 + i * 22));
  }
  // прилавок с витриной
  x.fillStyle = '#2c1d12';
  x.fillRect(80, 232, 1888, 88);
  x.fillStyle = '#d8d2c6';
  x.fillRect(80, 226, 1888, 8);
  x.fillStyle = 'rgba(255,245,225,0.18)';
  x.fillRect(260, 196, 900, 30);
  for (let j = 0; j < 26; j++) {
    x.fillStyle = ['#e0a25a', '#8a4a2a', '#f0d29a'][j % 3];
    x.beginPath();
    x.ellipse(290 + j * 33, 214, 12, 7, 0, 0, Math.PI * 2);
    x.fill();
  }
  // подвесные лампы и тёплый свет
  for (let k = 0; k < 8; k++) {
    const lx = 140 + k * 250;
    x.strokeStyle = '#111';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(lx, 0);
    x.lineTo(lx, 26);
    x.stroke();
    x.fillStyle = '#1b1b1b';
    x.beginPath();
    x.arc(lx, 32, 13, Math.PI, 0);
    x.fill();
    gr = x.createRadialGradient(lx, 40, 2, lx, 70, 220);
    gr.addColorStop(0, 'rgba(255,220,160,0.75)');
    gr.addColorStop(1, 'rgba(255,220,160,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 2048, 320);
  }
  // рамы витрины и отражение
  x.fillStyle = '#141414';
  for (let i = 0; i <= 2048; i += 340) x.fillRect(i - 5, 0, 10, 320);
  x.fillRect(0, 0, 2048, 8);
  gr = x.createLinearGradient(0, 0, 2048, 320);
  gr.addColorStop(0.2, 'rgba(255,255,255,0)');
  gr.addColorStop(0.35, 'rgba(255,255,255,0.07)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 2048, 320);
  const inTex = new THREE.CanvasTexture(c);
  inTex.colorSpace = THREE.SRGBColorSpace;
  const glassMat = new THREE.MeshStandardMaterial({ color: '#0a0a0a', emissive: '#ffffff', emissiveMap: inTex, emissiveIntensity: 0.6, roughness: 0.05, metalness: 0.1 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(W - 2, 3.6), glassMat);
  glass.rotation.y = Math.PI;
  glass.position.set(shopLot.x, 2.1, zf);
  // рама и вывеска
  const sc = document.createElement('canvas');
  sc.width = 1024;
  sc.height = 160;
  const s = sc.getContext('2d');
  s.fillStyle = '#1d140e';
  s.fillRect(0, 0, 1024, 160);
  s.fillStyle = '#f3e3c3';
  s.font = '700 78px Georgia, serif';
  s.textBaseline = 'middle';
  s.fillText('TSEH', 60, 84);
  s.font = '400 40px Georgia, serif';
  s.fillStyle = '#d9b98a';
  s.fillText('bakery & coffee', 300, 88);
  const signTex = new THREE.CanvasTexture(sc);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, emissive: '#ffffff', emissiveMap: signTex, emissiveIntensity: 0.0, roughness: 0.6 });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(W - 2, 1.1), signMat);
  sign.rotation.y = Math.PI;
  sign.position.set(shopLot.x, 4.5, zf - 0.02);
  // маркиза
  const awn = new THREE.Mesh(new THREE.BoxGeometry(W - 1, 0.08, 1.8), new THREE.MeshStandardMaterial({ color: '#3b2a1e', roughness: 0.9 }));
  awn.position.set(shopLot.x, 3.95, zf - 0.9);
  awn.rotation.x = 0.18;
  // столики на улице
  const tGeo = mergeGeometries([new THREE.CylinderGeometry(0.45, 0.45, 0.04, 16).translate(0, 0.75, 0), new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6).translate(0, 0.37, 0)].map((q2) => q2.toNonIndexed()));
  const tables = new THREE.InstancedMesh(tGeo, new THREE.MeshStandardMaterial({ color: '#2c2c2c', roughness: 0.4, metalness: 0.7 }), 4);
  for (let k = 0; k < 4; k++) tables.setMatrixAt(k, m4.makeTranslation(shopLot.x - W / 2 + 3 + k * ((W - 6) / 3), 0.16, zf - 2.4));
  g.add(glass, sign, awn, tables);
  g.userData = { glassMat, signMat };
  return g;
}
const shop = shopFront();
scene.add(shop);

// ---------- День / ночь ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.45, 0.6, 0.9);
composer.addPass(bloom);
composer.addPass(new OutputPass());
scene.fog = new THREE.FogExp2('#c9d3dc', 0.0022);
function setTime(t) {
  const night = t === 'night';
  U.uNight.value = night ? 1 : 0;
  sky.visible = !night;
  nightSky.visible = night;
  const el = THREE.MathUtils.degToRad(night ? 38 : 44); // ночью это луна
  const az = THREE.MathUtils.degToRad(night ? 215 : 158);
  const sp = new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 - el, az);
  if (!night) su.sunPosition.value.copy(sp);
  sun.position.copy(sp).multiplyScalar(400);
  renderer.shadowMap.needsUpdate = true;
  sun.intensity = night ? 0.22 : 3.4;
  sun.color.set(night ? '#8ea2ff' : '#fff1dc');
  hemi.intensity = night ? 0.3 : 0.55;
  hemi.color.set(night ? '#5a6a99' : '#c4d6ff');
  scene.fog.color.set(night ? '#17161b' : '#cbd5de');
  scene.fog.density = night ? 0.0028 : 0.0013;
  bakeEnv(night ? nightSky : sky);
  scene.environmentIntensity = night ? 0.6 : 0.09;
  renderer.toneMappingExposure = night ? 1.05 : 0.62;
  bloom.strength = night ? 0.38 : 0.08;
  bloom.threshold = night ? 0.75 : 0.95;
  lampHeads.visible = pools.visible = night;
  carLights.material.opacity = night ? 1 : 0.35;
  roadMat.roughness = night ? 0.55 : 0.85; // вечером асфальт чуть влажный
  shop.userData.glassMat.emissiveIntensity = night ? 0.8 : 0.55;
  shop.userData.signMat.emissiveIntensity = night ? 0.9 : 0;
  document.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
}
const VIEWS = {
  hero: [new THREE.Vector3(-3, 42, -105), new THREE.Vector3(10, 4, 12)],
  street: [new THREE.Vector3(-3.5, 1.7, -60), new THREE.Vector3(2, 6, 30)],
  shop: [new THREE.Vector3(shopLot.x - 9, 2.4, -3.5), new THREE.Vector3(shopLot.x + 1, 2.9, shopLot.z - shopLot.d / 2)],
};
function setView(v) {
  camera.position.copy(VIEWS[v][0]);
  controls.target.copy(VIEWS[v][1]);
  controls.update();
}
document.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => setTime(b.dataset.t)));
document.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.v)));
const qs = new URLSearchParams(location.search);
setTime(qs.get('t') || 'day');
setView(qs.get('v') || 'hero');
window.__lab = { renderer, scene, camera, composer, setTime, setView };

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
  composer.setSize(innerWidth, innerHeight);
});

// ---------- Цикл + замер ----------
const statsEl = document.getElementById('stats');
const clock = new THREE.Clock();
let frames = 0;
let acc = 0;
let worst = 0;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.1);
  const t = clock.elapsedTime;
  U.uTime.value = t;
  updateTraffic(dt, t);
  updatePeople(dt, t);
  const green = (k) => (Math.floor(t / 14) % 2 === k) && t % 14 <= 12;
  tls.forEach(([, , ax], i) => {
    const g = green(ax === 'x' ? 0 : 1);
    const y = Math.floor(t / 14) % 2 === (ax === 'x' ? 0 : 1) && t % 14 > 12;
    tlLampCol.set(y ? [1, 0.7, 0.1] : g ? [0.2, 1, 0.45] : [1, 0.12, 0.08], i * 3);
  });
  tlLamps.geometry.attributes.color.needsUpdate = true;
  controls.update();
  renderer.info.autoReset = false;
  renderer.info.reset();
  composer.render();
  frames++;
  acc += dt;
  worst = Math.max(worst, dt);
  if (acc > 1) {
    const i = renderer.info.render;
    statsEl.textContent = `${Math.round(frames / acc)} fps (худший ${Math.round(worst * 1000)} мс)\nвызовов: ${i.calls}\nтреуг.: ${Math.round(i.triangles / 1000)}k\nDPR: ${renderer.getPixelRatio()}`;
    frames = 0;
    acc = 0;
    worst = 0;
  }
}
loop();
