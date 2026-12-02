// Мир вокруг города: небо-купол, два хребта гор со снегом, дальний город на горизонте.
// Всё без тумана сцены (иначе исчезнет), своя «дымка» по дальности. Пара мешей — почти бесплатно.
import * as THREE from 'three';

const PAL = {
  night: { top: '#02040b', glow: '#3b2d55', glowK: 1.1, rock: '#101729', rock2: '#18213a', snow: '#6f7fa6', sky: '#0b1430', city: '#070a13', lights: 1 },
  day: { top: '#c9d6e2', glow: '#f2e6d2', glowK: 0.35, rock: '#a9b0b6', rock2: '#c3c6c4', snow: '#ffffff', sky: '#dfe7ee', city: '#d9d4cb', lights: 0 },
  blueprint: { top: '#082d70', glow: '#1a56b8', glowK: 0.4, rock: '#0f4aae', rock2: '#0d43a0', snow: '#9fc0ff', sky: '#0b3a8c', city: '#0e47a6', lights: 0 },
};

const hazeVS = `
attribute float aH;
varying float vH; varying vec3 vN; varying vec3 vP;
void main(){
  vH = aH; vN = normal; vP = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
}`;
const mtnFS = `
uniform vec3 uRock; uniform vec3 uSnow; uniform vec3 uHaze; uniform float uHazeK; uniform float uSnowLine; uniform vec3 uL;
varying float vH; varying vec3 vN; varying vec3 vP;
float hs(float x){ return fract(sin(x * 12.9898) * 43758.5453); }
void main(){
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  float dif = 0.55 + 0.45 * max(dot(n, normalize(uL)), 0.0);
  float a = atan(vP.z, vP.x);
  float line = uSnowLine + 0.06 * sin(a * 37.0) + 0.04 * sin(a * 91.0);
  float snow = smoothstep(line, line + 0.05, vH);
  vec3 c = mix(uRock * dif, uSnow * (0.75 + 0.25 * dif), snow);
  // дымка: к подножию сильнее
  float k = clamp(uHazeK + (1.0 - vH) * 0.35, 0.0, 1.0);
  c = mix(c, uHaze, k);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function ridge(x) {
  return 1 - Math.abs(Math.sin(x));
}
function mountainRing(cx, cz, R, H, depth, seed, segs = 360) {
  const pos = [];
  const hAttr = [];
  const idx = [];
  const rows = 4;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const s = a + seed;
    let h = 0.42 + 0.34 * ridge(s * 4.0) + 0.18 * ridge(s * 11.0 + 1.3) + 0.08 * ridge(s * 27.0 + 2.1) + 0.04 * Math.sin(s * 63.0);
    h *= 0.75 + 0.25 * Math.sin(s * 2.0 + seed * 3.0); // перепады по кругу
    for (let r = 0; r < rows; r++) {
      const f = r / (rows - 1);
      const rr = R + depth * f;
      const y = f === 0 ? -3 : H * h * Math.pow(f, 0.85);
      pos.push(cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr);
      hAttr.push(f === 0 ? 0 : (y / H) * 1.1);
    }
  }
  for (let i = 0; i < segs; i++)
    for (let r = 0; r < rows - 1; r++) {
      const a = i * rows + r;
      const b = (i + 1) * rows + r;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aH', new THREE.Float32BufferAttribute(hAttr, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function createWorld(scene, center, { mobile = false } = {}) {
  const [cx, cz] = center;
  const group = new THREE.Group();
  scene.add(group);

  // ---------- небо-купол ----------
  const skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uGlowK: { value: 0 } };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(360, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: skyU,
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uGlow; uniform float uGlowK; varying vec3 vD;
        void main(){
          float y = clamp(vD.y, 0.0, 1.0);
          vec3 c = mix(uHor, uTop, pow(y, 0.55));
          c += uGlow * uGlowK * exp(-y * 9.0); // засветка города у горизонта
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  sky.position.set(cx, 0, cz);
  sky.renderOrder = -10;
  group.add(sky);

  // ---------- горы: предгорья и дальний хребет со снегом ----------
  const mkMat = (snowLine) =>
    new THREE.ShaderMaterial({
      fog: false,
      side: THREE.DoubleSide,
      uniforms: { uRock: { value: new THREE.Color() }, uSnow: { value: new THREE.Color() }, uHaze: { value: new THREE.Color() }, uHazeK: { value: 0.3 }, uSnowLine: { value: snowLine }, uL: { value: new THREE.Vector3(-0.4, 0.7, 0.5) } },
      vertexShader: hazeVS,
      fragmentShader: mtnFS,
    });
  const farMat = mkMat(0.58);
  const nearMat = mkMat(1.5); // у предгорий снега нет
  const far = new THREE.Mesh(mountainRing(cx, cz, 235, 95, 40, 0.7, mobile ? 240 : 420), farMat);
  const near = new THREE.Mesh(mountainRing(cx, cz, 175, 34, 30, 2.3, mobile ? 200 : 320), nearMat);
  far.renderOrder = near.renderOrder = -9;
  group.add(far, near);

  // ---------- дальний город на горизонте ----------
  const N = mobile ? 90 : 170;
  const boxes = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }),
    N,
  );
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const winPts = [];
  const beacons = [];
  let s = 11;
  const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < N; i++) {
    // два «района» на горизонте: на юго-западе и на востоке
    const a = (R() < 0.55 ? 3.6 + R() * 1.1 : 0.2 + R() * 0.9) + (R() - 0.5) * 0.2;
    const r = 105 + R() * 30;
    const w = 3 + R() * 6;
    const h = 6 + Math.pow(R(), 2) * 45;
    const x = cx + Math.cos(a) * r;
    const z = cz + Math.sin(a) * r;
    q.setFromEuler(new THREE.Euler(0, -a, 0));
    m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(w, h, w * (0.6 + R() * 0.8)));
    boxes.setMatrixAt(i, m4);
    const shade = 0.85 + R() * 0.3;
    boxes.setColorAt(i, new THREE.Color(shade, shade, shade));
    // окна: несколько светящихся точек на фасаде, обращённом к городу
    const nx = -Math.cos(a);
    const nz = -Math.sin(a);
    const n = Math.floor(h / 4);
    for (let k = 0; k < n; k++) if (R() < 0.45) winPts.push(x + nx * (w * 0.5 + 0.1) + (R() - 0.5) * w * 0.8 * nz, 2 + R() * (h - 3), z + nz * (w * 0.5 + 0.1) - (R() - 0.5) * w * 0.8 * nx);
    if (h > 32) beacons.push(x, h + 1, z);
  }
  group.add(boxes);
  const glowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  })();
  const winMat = new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, map: glowTex, color: '#ffcf8f', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  const wins = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(winPts, 3)), winMat);
  const beaconMat = new THREE.PointsMaterial({ size: 4, sizeAttenuation: false, map: glowTex, color: '#ff3b2f', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  const beac = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(beacons, 3)), beaconMat);
  group.add(wins, beac);

  // ---------- темы ----------
  const cur = {};
  const tgt = {};
  const KEYS = ['top', 'glow', 'rock', 'rock2', 'snow', 'sky', 'city'];
  let lightsK = 1;
  let lightsT = 1;
  let glowK = 0.7;
  let glowT = 0.7;
  function setTheme(name, instant) {
    const p = PAL[name] || PAL.night;
    KEYS.forEach((k) => {
      tgt[k] = new THREE.Color(p[k]);
      if (instant || !cur[k]) cur[k] = tgt[k].clone();
    });
    lightsT = p.lights;
    glowT = p.glowK;
    if (instant) {
      lightsK = lightsT;
      glowK = glowT;
    }
  }
  setTheme('night', true);

  // horizon — цвет тумана сцены, чтобы горизонт сливался с городом без шва
  function update(k, horizon, t, sunDir) {
    KEYS.forEach((key) => cur[key].lerp(tgt[key], k));
    lightsK += (lightsT - lightsK) * k;
    glowK += (glowT - glowK) * k;
    skyU.uTop.value.copy(cur.top);
    skyU.uHor.value.copy(horizon);
    skyU.uGlow.value.copy(cur.glow);
    skyU.uGlowK.value = glowK;
    farMat.uniforms.uRock.value.copy(cur.rock2);
    farMat.uniforms.uSnow.value.copy(cur.snow);
    farMat.uniforms.uHaze.value.copy(horizon);
    farMat.uniforms.uHazeK.value = 0.32;
    nearMat.uniforms.uRock.value.copy(cur.rock);
    nearMat.uniforms.uSnow.value.copy(cur.snow);
    nearMat.uniforms.uHaze.value.copy(horizon);
    nearMat.uniforms.uHazeK.value = 0.18;
    if (sunDir) {
      farMat.uniforms.uL.value.copy(sunDir);
      nearMat.uniforms.uL.value.copy(sunDir);
    }
    boxes.material.color.copy(cur.city).lerp(horizon, 0.35);
    winMat.opacity = lightsK * 0.9;
    beaconMat.opacity = lightsK * (Math.sin(t * 2.4) > 0.6 ? 1 : 0.15);
    wins.visible = beac.visible = lightsK > 0.02;
  }
  return { group, setTheme, update };
}
