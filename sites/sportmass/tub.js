// 3D-банка протеина SPM Sportmass из кода (three.js): чёрный глянец, красная крышка,
// этикетка рисуется на canvas шрифтом сайта. Вокруг — частицы «порошка».
// Факты на этикетке — с их реального товара на Kaspi: 25 г белка, 33 порции, 1000 г.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function labelTexture() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 900;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 2048, 0);
  grd.addColorStop(0, '#0d0d10');
  grd.addColorStop(0.5, '#17171c');
  grd.addColorStop(1, '#0d0d10');
  g.fillStyle = grd;
  g.fillRect(0, 0, 2048, 900);
  // красная диагональ
  g.save();
  g.translate(1024, 450);
  g.rotate(-0.32);
  const r = g.createLinearGradient(-600, 0, 600, 0);
  r.addColorStop(0, '#c50a16');
  r.addColorStop(0.6, '#ff1e2d');
  r.addColorStop(1, '#ff6a1a');
  g.fillStyle = r;
  g.fillRect(-1400, 120, 2800, 110);
  g.fillStyle = 'rgba(255,30,45,.25)';
  g.fillRect(-1400, 260, 2800, 22);
  g.restore();
  // тексты — передняя сторона по центру (u = 0.5 смотрит на камеру)
  g.textAlign = 'center';
  g.fillStyle = '#fff';
  g.font = '700 300px "SM Oswald", Impact, sans-serif';
  g.fillText('WHEY', 1024, 400);
  g.fillStyle = '#ff2d3a';
  g.font = '700 120px "SM Oswald", Impact, sans-serif';
  g.fillText('PROTEIN', 1024, 540);
  g.fillStyle = '#fff';
  g.font = '600 64px "SM Oswald", sans-serif';
  g.fillText('SPM · SPORTMASS NUTRITION', 1024, 140);
  g.globalAlpha = 0.75;
  g.font = '600 52px "SM Oswald", sans-serif';
  g.fillText('25 G PROTEIN  ·  33 SERVINGS  ·  1000 G', 1024, 700);
  g.globalAlpha = 1;
  // боковые стороны
  g.font = '700 150px "SM Oswald", sans-serif';
  g.fillStyle = 'rgba(255,255,255,.08)';
  g.fillText('SPORTMASS', 250, 520);
  g.fillText('SPORTMASS', 1800, 520);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function dot() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.4, 'rgba(255,255,255,.5)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createTub(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  // свет: красный контровой, оранжевый сбоку, белый ключевой
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(2, 4, 6);
  const rimR = new THREE.PointLight(0xff1e2d, 60, 20);
  rimR.position.set(-3.5, 1.5, -2);
  const rimO = new THREE.PointLight(0xff6a1a, 45, 20);
  rimO.position.set(3.5, -1, -1.5);
  scene.add(key, rimR, rimO);

  const root = new THREE.Group();
  const tub = new THREE.Group();
  root.add(tub);
  scene.add(root);

  // корпус: профиль вращения со скруглённым дном
  const prof = [];
  prof.push(new THREE.Vector2(0, -1.25));
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2);
    prof.push(new THREE.Vector2(0.88 + Math.cos(a) * 0.12, -1.13 + Math.sin(a) * 0.12));
  }
  prof.push(new THREE.Vector2(1, 0.95), new THREE.Vector2(0.94, 1.02), new THREE.Vector2(0.94, 1.1));
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0f, roughness: 0.28, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), bodyMat);
  tub.add(body);

  // этикетка
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(1.006, 1.006, 1.7, 128, 1, true),
    new THREE.MeshPhysicalMaterial({ map: labelTexture(), roughness: 0.4, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
  );
  label.position.y = -0.12;
  // перерисовать этикетку, когда догрузится шрифт
  document.fonts.load('700 100px "SM Oswald"').then(() => { label.material.map = labelTexture(); label.material.needsUpdate = true; });
  label.rotation.y = -Math.PI / 2; // центр этикетки — к камере
  tub.add(label);

  // крышка с рёбрами
  const lid = new THREE.Group();
  const lidMat = new THREE.MeshPhysicalMaterial({ color: 0xe0101c, roughness: 0.32, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.15 });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.05, 0.42, 96), lidMat);
  lid.add(cap);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.03, 0.04, 96), lidMat);
  top.position.y = 0.23;
  lid.add(top);
  const ribGeo = new THREE.BoxGeometry(0.035, 0.36, 0.05);
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, lidMat);
    rib.position.set(Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05);
    rib.rotation.y = -a;
    lid.add(rib);
  }
  lid.position.y = 1.31;
  tub.add(lid);

  // «порошок» внутри — виден, когда крышка поднята
  const powder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, 0.05, 64),
    new THREE.MeshStandardMaterial({ color: 0x6b4630, roughness: 1 }),
  );
  powder.position.y = 1.0;
  tub.add(powder);

  // частицы
  const N = 520;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const spd = new Float32Array(N);
  const pal = [new THREE.Color(0xff1e2d), new THREE.Color(0xff6a1a), new THREE.Color(0xffffff), new THREE.Color(0xff3b47)];
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 9;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 0.5;
    const c = pal[i % 4];
    col.set([c.r, c.g, c.b], i * 3);
    spd[i] = 0.1 + Math.random() * 0.35;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pm = new THREE.PointsMaterial({ size: 0.05, map: dot(), vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending });
  const dust = new THREE.Points(pg, pm);
  scene.add(dust);

  // состояние, которым управляет скролл (GSAP)
  const S = { x: 0, y: 0, scale: 1, spin: 0, open: 0, burst: 0, tilt: 0.18 };
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => {
    ptr.tx = (e.clientX / innerWidth - 0.5) * 2;
    ptr.ty = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  let run = true;
  let last = performance.now();
  let t = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (run && !document.hidden) {
      t += dt;
      ptr.x += (ptr.tx - ptr.x) * 0.05;
      ptr.y += (ptr.ty - ptr.y) * 0.05;
      root.position.set(S.x, S.y + Math.sin(t * 1.2) * 0.06, 0);
      root.scale.setScalar(S.scale);
      tub.rotation.y = t * 0.35 + S.spin + ptr.x * 0.35;
      tub.rotation.x = S.tilt + ptr.y * 0.12;
      tub.rotation.z = -0.08 + Math.sin(t * 0.8) * 0.03;
      lid.position.y = 1.31 + S.open * 0.9;
      lid.rotation.z = S.open * 0.45;
      lid.position.x = S.open * 0.35;
      const p = pg.attributes.position.array;
      for (let i = 0; i < N; i++) {
        p[i * 3 + 1] += spd[i] * dt * (1 + S.burst * 4);
        if (p[i * 3 + 1] > 3.2) p[i * 3 + 1] = -3.2;
      }
      pg.attributes.position.needsUpdate = true;
      dust.rotation.y = t * 0.03;
      pm.size = 0.05 + S.burst * 0.04;
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    S,
    resize,
    set running(v) {
      run = v;
    },
  };
}
