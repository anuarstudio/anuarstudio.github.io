import '../../shared/base.css';
import './style.css';
import * as THREE from 'three';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { onScreen } from '../../shared/perf.js';
import { wa } from '../../shared/config.js';
import { T, BRAND, PHONE, IG, COLOR } from './content.js';

document.documentElement.style.setProperty('--acc', COLOR);
const i18n = createI18n(T);
protoBanner(i18n, BRAND);
const $ = (id) => document.getElementById(id);

function render(l) {
  const d = T[l];
  $('cards').innerHTML = d.srv.items.map(([ic, t, p], i) => `<article class="rv in" style="--i:${i}"><b>${ic}</b><h3>${t}</h3><p>${p}</p></article>`).join('');
  $('pills').innerHTML = d.why.pills.map((p) => `<span class="rv in">${p}</span>`).join('');
  const s = $('fWhat');
  const v = Math.max(0, s.selectedIndex);
  s.innerHTML = d.book.whats.map((f, i) => `<option value="${i}">${f}</option>`).join('');
  s.selectedIndex = v;
  const hi = wa(PHONE, d.book.msg.replace('{name}', '').replace('{what}', d.srv.title).replace(/\s+/g, ' '));
  ['navWa', 'heroWa', 'visitWa'].forEach((id) => ($(id).href = hi));
}
$('gis').href = `https://2gis.kz/astana/search/${encodeURIComponent(BRAND)}`;
$('igLink').href = `https://instagram.com/${IG}`;
$('igLink').textContent = '@' + IG;
i18n.on(render);
i18n.apply();
reveal();

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = T[i18n.lang].book;
  const msg = d.msg.replace('{name}', $('fName').value.trim() || '—').replace('{what}', d.whats[$('fWhat').value]);
  window.open(wa(PHONE, msg), '_blank', 'noopener');
});

// ---------- 3D: стеклянный кристалл цвета бренда (замени на объект ниши) ----------
const canvas = $('gem');
const mobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, alpha: true });
} catch (e) {
  canvas.remove();
}
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = 8;
  scene.add(new THREE.HemisphereLight('#ffffff', '#20232c', 1.4));
  const key = new THREE.DirectionalLight('#ffffff', 2.2);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.PointLight(COLOR, 30, 12);
  rim.position.set(-3, -1, 2);
  scene.add(rim);
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.0, 0),
    new THREE.MeshPhysicalMaterial({ color: COLOR, roughness: 0.05, metalness: 0.1, clearcoat: 1, iridescence: 0.6, flatShading: true, emissive: COLOR, emissiveIntensity: 0.12 }),
  );
  gem.scale.y = 1.4;
  scene.add(gem);
  const dust = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: 360 }, () => (Math.random() - 0.5) * 8), 3)),
    new THREE.PointsMaterial({ color: COLOR, size: 0.04, transparent: true, opacity: 0.7 }),
  );
  scene.add(dust);
  let mx = 0;
  let my = 0;
  addEventListener('pointermove', (e) => {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
  });
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    gem.position.x = w / h > 1.2 ? 2.2 : 0;
  }
  addEventListener('resize', resize);
  resize();
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!onScreen(renderer.domElement)) return;
    const t = clock.getElapsedTime();
    gem.rotation.y = t * 0.5 + mx * 0.8;
    gem.rotation.x = my * 0.5;
    gem.position.y = Math.sin(t * 1.2) * 0.12 - scrollY * 0.002;
    dust.rotation.y = t * 0.05;
    renderer.render(scene, camera);
  })();
}
