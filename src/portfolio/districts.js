// Четыре квартала города студии. Мегаполис строится в city.js, здесь — модели для него
// и три квартала-услуги: Японский квартал (видео), Рисованный квартал (2D), Арт-техно (бренд и боты).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadPack, placeModels, fitScale } from './models.js';
import { makeVideoScreen, placeholderCanvas, drawPlaceholder, imageTexture } from './media.js';

export const GAP = 46;
export const DISTRICTS = [
  { id: 'mega', c: [0, 0], color: '#4d7cff', view: { pos: [0, 27, 24], look: [0, 0, -1] } },
  { id: 'tokyo', c: [GAP, 0], color: '#e5482f', view: { pos: [12, 3.1, 1.7], look: [-3, 3.4, -0.4] } },
  { id: 'drawn', c: [0, -GAP], color: '#ffc531', view: { pos: [-9, 9, 15], look: [0, 2, 0] } },
  { id: 'tech', c: [GAP, -GAP], color: '#39ff88', view: { pos: [10, 7.5, 13], look: [0, 3, 0] } },
];
export const districtById = Object.fromEntries(DISTRICTS.map((d) => [d.id, d]));

// Настроение квартала под каждую тему (поверх общих значений темы)
const BASE = {
  night: { bg: '#060914', night: '#2b3866', win: '#ffcf8a', win2: '#bcd4ff', winK: 0.34, plaster: '#f3efe7', blue: '#0d43a0', edge: '#ffffff', ink: '#04050b', bloom: 0.5, plate: '#070a14', road: '#0a0d18', wN: 1, wD: 0, wB: 0 },
  day: { bg: '#e8e3d9', night: '#2b3866', win: '#cdc5b6', win2: '#cdc5b6', winK: 0, plaster: '#f6f2ea', blue: '#0d43a0', edge: '#ffffff', ink: '#1d1b18', bloom: 0, plate: '#efe9de', road: '#e2dacb', wN: 0, wD: 1, wB: 0 },
  blueprint: { bg: '#0b3a8c', night: '#2b3866', win: '#ffffff', win2: '#ffffff', winK: 0, plaster: '#f6f2ea', blue: '#0f48a8', edge: '#ffffff', ink: '#ffffff', bloom: 0, plate: '#0c3f96', road: '#0e45a3', wN: 0, wD: 0, wB: 1 },
};
const MOOD = {
  mega: {},
  tokyo: {
    night: { bg: '#0a0d1a', night: '#232a44', win: '#ffb35a', win2: '#ffd49a', winK: 0.4, bloom: 0.45, plate: '#0f1118', road: '#17161c' },
    day: { plaster: '#f3ece0', plate: '#e6dccb', road: '#d8cfbf' },
  },
  drawn: {
    night: { bg: '#141d44', night: '#8796d8', win: '#ffd54a', win2: '#ffb347', winK: 0.55, bloom: 0.22, ink: '#070712', plate: '#1b275a', road: '#22306a' },
    day: { bg: '#ebe6dc', plaster: '#fffdf7', ink: '#141414', plate: '#fbf8f1', road: '#f3eee3' },
  },
  tech: {
    night: { bg: '#04070a', night: '#2a3542', win: '#39ff88', win2: '#b07cff', winK: 0.22, bloom: 0.6, plate: '#050a09', road: '#070d0c' },
    day: { plaster: '#ecebe6', plate: '#e6e2d9', road: '#d9d4c8' },
  },
};
export function moodFor(id, theme) {
  return { ...BASE[theme], ...(MOOD[id]?.[theme] || {}) };
}
export const MOOD_COLORS = ['bg', 'night', 'win', 'win2', 'plaster', 'blue', 'edge', 'ink', 'plate', 'road'];
export const MOOD_NUMS = ['winK', 'bloom', 'wN', 'wD', 'wB'];

export function rand(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
function canvasTex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function softTex() {
  const c = canvas(64, 64);
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
function streakTex() {
  const c = canvas(32, 128);
  const x = c.getContext('2d');
  const g = x.createRadialGradient(16, 64, 0, 16, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 128);
  return new THREE.CanvasTexture(c);
}
const JP_FONT = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans CJK JP",sans-serif';

// Квад с UV из атласа, повёрнутый на ry, в точке p
function quad(w, h, p, ry, uv) {
  const g = new THREE.PlaneGeometry(w, h);
  if (uv) {
    const a = g.attributes.uv;
    const [u0, v0, u1, v1] = uv;
    a.setXY(0, u0, v1);
    a.setXY(1, u1, v1);
    a.setXY(2, u0, v0);
    a.setXY(3, u1, v0);
  }
  g.rotateY(ry);
  g.translate(p[0], p[1], p[2]);
  return g;
}

// Экран 9:16 с рамкой: клик открывает работу
function makeScreen(w, list, idx, style) {
  const g = new THREE.Group();
  const h = (w * 16) / 9;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.08), new THREE.MeshStandardMaterial({ color: '#15161c', roughness: 0.4, metalness: 0.5 }));
  frame.position.z = -0.05;
  const c = placeholderCanvas(style, 'night', ['СКОРО', '', '']);
  const ph = canvasTex(c);
  const mat = new THREE.MeshBasicMaterial({ map: ph, toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  screen.userData.pick = { type: 'media', list, index: idx };
  g.add(frame, screen);
  return { group: g, screen, mat, frame, canvas: c, ph, video: null, style, idx, list, w, h };
}

// ---------- Вывески старого города: атлас 16 вертикальных досок-канбан + 16 занавесок-норэн ----------
const JP_V = ['映像', '編集', '動画', '茶屋', '和菓子', '旅館', '写真', '物語'];
const RU_V = ['МОНТАЖ', 'РИЛСЫ', 'ВИДЕО', 'КАДР', 'МОУШН', 'ЧАЙ', 'КИНО', 'СЦЕНА'];
const H_SIGNS = [
  ['御茶', 'ЧАЙНАЯ'],
  ['映像', 'ВИДЕО'],
  ['蕎麦', 'СОБА'],
  ['和菓子', 'СЛАДОСТИ'],
  ['写真', 'ФОТО'],
  ['編集', 'МОНТАЖ'],
  ['物語', 'ИСТОРИИ'],
  ['旅館', 'РЁКАН'],
];
const NOREN = ['#22385c', '#7f1d1d', '#1d1d1f', '#2f4a3a', '#22385c', '#5a2a1a', '#7f1d1d', '#f1e6d0'];

function drawSignAtlas(c, theme) {
  const x = c.getContext('2d');
  const W = c.width;
  x.clearRect(0, 0, W, c.height);
  const blue = theme === 'blueprint';
  const SW = 96;
  const SH = 384;
  // вертикальные деревянные доски с иероглифами
  for (let i = 0; i < 16; i++) {
    const ox = i * SW;
    const txt = i % 2 ? RU_V[(i >> 1) % RU_V.length] : JP_V[(i >> 1) % JP_V.length];
    if (blue) {
      x.fillStyle = '#0d47a8';
      x.fillRect(ox + 4, 4, SW - 8, SH - 8);
    } else {
      const g = x.createLinearGradient(ox, 0, ox + SW, 0);
      const dark = i % 4 === 1;
      g.addColorStop(0, dark ? '#1f1712' : '#7a5232');
      g.addColorStop(0.5, dark ? '#2c2119' : '#916440');
      g.addColorStop(1, dark ? '#1f1712' : '#6b4527');
      x.fillStyle = g;
      x.fillRect(ox + 4, 4, SW - 8, SH - 8);
      // волокна дерева
      x.strokeStyle = 'rgba(0,0,0,0.12)';
      x.lineWidth = 1;
      for (let k = 0; k < 7; k++) {
        x.beginPath();
        x.moveTo(ox + 12 + k * 11, 8);
        x.bezierCurveTo(ox + 18 + k * 11, 120, ox + 6 + k * 11, 260, ox + 14 + k * 11, SH - 8);
        x.stroke();
      }
    }
    x.lineWidth = 5;
    x.strokeStyle = blue ? '#ffffff' : '#1a120c';
    x.strokeRect(ox + 8, 8, SW - 16, SH - 16);
    const chars = [...txt];
    const step = Math.min(70, (SH - 50) / chars.length);
    x.font = `800 ${Math.round(step * 0.86)}px ${i % 2 ? '"Inter Tight", sans-serif' : JP_FONT}`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = blue ? '#ffffff' : i % 4 === 1 ? '#e9d9b8' : '#140d08';
    const y0 = SH / 2 - ((chars.length - 1) * step) / 2;
    chars.forEach((ch, k) => x.fillText(ch, ox + SW / 2, y0 + k * step));
  }
  // занавески-норэн над входами: ткань из трёх полос с прорезями
  const HW = 384;
  const HH = 96;
  for (let i = 0; i < 16; i++) {
    const ox = (i % 4) * HW;
    const oy = SH + Math.floor(i / 4) * HH;
    const cloth = blue ? '#0d47a8' : NOREN[i % NOREN.length];
    const light = cloth === '#f1e6d0';
    const [jp, ru] = H_SIGNS[i % H_SIGNS.length];
    x.fillStyle = cloth;
    x.fillRect(ox + 3, oy + 3, HW - 6, HH - 6);
    // прорези между полотнами
    x.clearRect(ox + HW / 3 - 2, oy + 30, 4, HH);
    x.clearRect(ox + (2 * HW) / 3 - 2, oy + 30, 4, HH);
    if (blue) {
      x.strokeStyle = '#fff';
      x.lineWidth = 3;
      x.strokeRect(ox + 7, oy + 7, HW - 14, HH - 14);
    }
    x.textBaseline = 'middle';
    x.textAlign = 'center';
    x.fillStyle = blue ? '#ffffff' : light ? '#22385c' : '#f4ecdc';
    x.font = `800 46px ${JP_FONT}`;
    x.fillText(jp, ox + HW / 2, oy + 40);
    x.font = '700 18px "Inter Tight", sans-serif';
    x.fillStyle = blue ? '#bcd2ff' : light ? '#7f1d1d' : 'rgba(244,236,220,0.75)';
    x.fillText(ru, ox + HW / 2, oy + 76);
  }
}

// Фасады домов-матия: нижний этаж — деревянная решётка, верхние — штукатурка и окна-щели.
// Вторая карта — что светится ночью (бумага сёдзи за решёткой).
function machiyaTex(kind) {
  const c = canvas(256, 256);
  const g = canvas(256, 256);
  const x = c.getContext('2d');
  const y = g.getContext('2d');
  y.fillStyle = '#000';
  y.fillRect(0, 0, 256, 256);
  if (kind === 'low') {
    x.fillStyle = '#5a3b24';
    x.fillRect(0, 0, 256, 256);
    // решётка кōси
    x.fillStyle = '#2a1a10';
    x.fillRect(18, 34, 220, 200);
    y.fillStyle = '#ffd9a0';
    for (let i = 0; i < 22; i++) {
      x.fillStyle = '#6e4a2e';
      x.fillRect(20 + i * 10, 34, 6, 200);
      y.fillRect(26 + i * 10, 38, 4, 192);
    }
    // проём двери
    x.fillStyle = '#140c07';
    x.fillRect(96, 70, 64, 186);
    y.fillStyle = '#ffcf8a';
    y.fillRect(100, 150, 56, 106);
    // стойки и балка
    x.fillStyle = '#24160d';
    x.fillRect(0, 0, 14, 256);
    x.fillRect(242, 0, 14, 256);
    x.fillRect(0, 0, 256, 18);
    x.fillRect(0, 238, 256, 18);
  } else {
    x.fillStyle = '#efe7d8';
    x.fillRect(0, 0, 256, 256);
    // фахверк
    x.fillStyle = '#3a2517';
    x.fillRect(0, 0, 16, 256);
    x.fillRect(240, 0, 16, 256);
    x.fillRect(0, 0, 256, 14);
    x.fillRect(0, 236, 256, 20);
    // окно-щель мусико-мадо
    x.fillStyle = '#2d2018';
    x.fillRect(48, 70, 160, 96);
    y.fillStyle = '#ffd49a';
    for (let i = 0; i < 9; i++) {
      x.fillStyle = '#e8dfcf';
      x.fillRect(52 + i * 18, 70, 9, 96);
      y.fillRect(61 + i * 18, 74, 7, 88);
    }
    // лёгкая патина штукатурки
    x.fillStyle = 'rgba(120,100,80,0.06)';
    for (let i = 0; i < 40; i++) x.fillRect(Math.random() * 256, Math.random() * 256, 20 + Math.random() * 40, 2);
  }
  return [canvasTex(c), canvasTex(g)];
}

// Общая часть квартала: группа, материалы моделей, ленивая загрузка, экраны
function baseDistrict(def, opts) {
  const d = {
    ...def,
    group: new THREE.Group(),
    mats: [],
    hotspots: [],
    screens: [],
    tickers: [],
    themeFns: [],
    rise: 0,
    loaded: false,
    loading: null,
    theme: 'night',
    lines: { soon: 'СКОРО', sub: '', jp: '' },
    labelY: 9,
    mobile: opts.mobile,
  };
  d.group.position.set(def.c[0], 0, def.c[1]);
  d.group.visible = false;
  d.applyScreens = () => {
    d.screens.forEach((s) => {
      const media = d.media?.[s.list] || [];
      const item = media.length ? media[s.idx % media.length] : null;
      const vid = item && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(item.src);
      if (vid) {
        if (!s.video || s.video.item !== item) s.video = makeVideoScreen(item);
      } else s.video = null;
      drawPlaceholder(s.canvas, s.style, d.theme, [d.lines.soon, d.lines.sub, d.lines.jp]);
      s.ph.needsUpdate = true;
      if (item && !vid) {
        // картинка (мокап, логотип) прямо на экране
        const draw = () => {
          const x = s.canvas.getContext('2d');
          const W = s.canvas.width;
          const H = s.canvas.height;
          x.fillStyle = d.theme === 'blueprint' ? '#0d47a8' : '#ffffff';
          x.fillRect(0, 0, W, H);
          const k = Math.min(W / s.img.naturalWidth, H / s.img.naturalHeight) * 0.96;
          const w = s.img.naturalWidth * k;
          const h = s.img.naturalHeight * k;
          x.drawImage(s.img, (W - w) / 2, (H - h) / 2, w, h);
          s.ph.needsUpdate = true;
        };
        if (!s.img || s.img.dataset.src !== item.src) {
          s.img = new Image();
          s.img.dataset.src = item.src;
          s.img.onload = draw;
          s.img.src = item.src;
        } else if (s.img.complete && s.img.naturalWidth) draw();
      }
      s.mat.color.set(d.theme === 'blueprint' && s.video ? '#9fc0ff' : '#ffffff');
    });
  };
  d.setMedia = (media) => {
    d.media = media;
    d.applyScreens();
  };
  d.setLines = (lines) => {
    d.lines = lines;
    d.applyScreens();
  };
  d.setTheme = (t) => {
    d.theme = t;
    d.themeFns.forEach((f) => f(t));
    d.applyScreens();
  };
  d.update = (t, dt, cam) => {
    if (!d.loaded) return;
    if (d.rise < 1) d.rise = Math.min(1, d.rise + dt / 1.8);
    d.mats.forEach((m) => {
      m.uniforms.uRise.value = d.rise;
      m.uniforms.uTime.value = t;
    });
    const near = cam.distanceTo(d.group.position) < (d.mobile ? 26 : 36);
    d.screens.forEach((s) => {
      if (s.video && near) {
        s.video.play();
        if (s.video.ready && s.mat.map !== s.video.texture) {
          s.mat.map = s.video.texture;
          s.mat.needsUpdate = true;
        }
      } else {
        s.video?.pause();
        if (s.mat.map !== s.ph) {
          s.mat.map = s.ph;
          s.mat.needsUpdate = true;
        }
      }
    });
    d.tickers.forEach((f) => f(t, dt, cam));
  };
  return d;
}

// ---------- Японский квартал (старый город: дома-матия, пагода, фонари) ----------
export function createTokyo(opts) {
  const d = baseDistrict(districtById.tokyo, opts);
  d.labelY = 10;
  const R = rand(31);
  const mob = opts.mobile;
  // улицы (локальные координаты): главная z=0, переулки z=±7.5, поперечные x=0 (широкая), x=±8
  const streets = [
    { x0: -16, x1: 16, z0: -1.25, z1: 1.25, main: true },
    { x0: -16, x1: 16, z0: -8.0, z1: -7.0 },
    { x0: -16, x1: 16, z0: 7.0, z1: 8.0 },
    { x0: -1.25, x1: 1.25, z0: -16, z1: 16, main: true },
    { x0: -8.5, x1: -7.5, z0: -16, z1: 16 },
    { x0: 7.5, x1: 8.5, z0: -16, z1: 16 },
  ];
  const inStreet = (x, z, m) => streets.some((s) => x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m);
  const PAGODA = [-11.6, -11.6];
  const bld = [];
  const corners = [
    [2.6, -2.6],
    [-2.6, -2.6],
    [2.6, 2.6],
    [-2.6, 2.6],
  ];
  corners.forEach(([x, z]) => bld.push({ x, z, w: 2.2, floors: 3, corner: true }));
  for (let x = -14.2; x <= 14.3; x += 1.5) {
    for (let z = -14.2; z <= 14.3; z += 1.5) {
      if (inStreet(x, z, 0.72)) continue;
      if (corners.some(([a, b]) => Math.abs(a - x) < 1.9 && Math.abs(b - z) < 1.9)) continue;
      if (Math.abs(x) > 12.4 && Math.abs(z) < 3.2) continue; // площадки у тории
      if (x > 9 && z > 9) continue; // сад сакуры
      if (x < -9.2 && z < -9.2) continue; // двор пагоды
      if (R() > (mob ? 0.8 : 0.93)) continue;
      const near = Math.max(0, 1 - Math.hypot(x, z) / 15);
      bld.push({ x, z, w: 1.32, floors: R() < 0.3 + near * 0.5 ? 2 : 1, ry: R() > 0.5 ? 0 : Math.PI / 2 });
    }
  }
  bld.forEach((b) => (b.h = 1.7 + (b.floors - 1) * 1.35));
  d.bld = bld;

  const accents = new THREE.Group();
  d.group.add(accents);

  // материалы
  const [lowMap, lowGlow] = machiyaTex('low');
  const [upMap, upGlow] = machiyaTex('up');
  const lowMat = new THREE.MeshStandardMaterial({ map: lowMap, emissiveMap: lowGlow, emissive: '#ffb35a', roughness: 0.85 });
  const upMat = new THREE.MeshStandardMaterial({ map: upMap, emissiveMap: upGlow, emissive: '#ffb35a', roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: '#363b44', roughness: 0.55, metalness: 0.15, flatShading: true });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#3b2618', roughness: 0.8 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#9a958c', roughness: 0.95 });
  const lacquer = new THREE.MeshStandardMaterial({ color: '#c8321e', roughness: 0.5, emissive: '#000000' });
  const black = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.6 });

  // мощёные улицы
  const roadMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  const pc = canvas(256, 256);
  {
    const x = pc.getContext('2d');
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) {
      let cx = (r % 2) * -18;
      while (cx < 256) {
        const w = 26 + Math.random() * 22;
        x.fillStyle = `hsl(35, 6%, ${78 + Math.random() * 14}%)`;
        x.fillRect(cx + 2, r * 32 + 2, w - 4, 28);
        cx += w;
      }
    }
  }
  const pave = canvasTex(pc);
  pave.wrapS = pave.wrapT = THREE.RepeatWrapping;
  roadMat.map = pave;
  streets.forEach((s) => {
    const w = s.x1 - s.x0;
    const h = s.z1 - s.z0;
    const g = new THREE.PlaneGeometry(w, h);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 0.45, uv.getY(i) * h * 0.45);
    const m = new THREE.Mesh(g, roadMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set((s.x0 + s.x1) / 2, 0.02, (s.z0 + s.z1) / 2);
    m.receiveShadow = true;
    accents.add(m);
  });

  // ---------- дома ----------
  const town = new THREE.Group();
  accents.add(town);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const sq = Math.SQRT1_2;
  // юбка-навес между этажами и вальмовая крыша — усечённые пирамиды
  const skirtGeo = new THREE.CylinderGeometry(0.72 * sq, sq, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0);
  const hipGeo = new THREE.CylinderGeometry(0.06 * sq, sq, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0);
  const tri = new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 1)]);
  const gableGeo = new THREE.ExtrudeGeometry(tri, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
  gableGeo.computeVertexNormals();
  const T = { low: [], up: [], skirt: [], hip: [], gable: [], slab: [] };
  const put = (arr, x, y, z, sx, sy, sz, ry = 0) => arr.push([x, y, z, sx, sy, sz, ry]);
  bld.forEach((b) => {
    let y = 0;
    for (let f = 0; f < b.floors; f++) {
      const side = b.w * (f === 0 ? 1 : f === 1 ? 0.96 : 0.8);
      const fh = f === 0 ? 1.7 : 1.35;
      put(f === 0 ? T.low : T.up, b.x, y, b.z, side, fh, side);
      y += fh;
      const last = f === b.floors - 1;
      const ov = side * 1.26;
      put(T.slab, b.x, y - 0.04, b.z, ov, 0.06, ov);
      if (!last) put(T.skirt, b.x, y - 0.02, b.z, ov, 0.3, ov);
      else if (b.corner) put(T.hip, b.x, y - 0.02, b.z, ov, 0.85, ov);
      else put(T.gable, b.x, y - 0.02, b.z, ov, side * 0.42, ov, b.ry);
    }
  });
  const inst = (geo, mat, arr) => {
    const m = new THREE.InstancedMesh(geo, mat, arr.length);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();
    arr.forEach(([x, y, z, sx, sy, sz, ry], i) => m.setMatrixAt(i, m4.compose(p.set(x, y, z), q.setFromEuler(e.set(0, ry, 0)), s.set(sx, sy, sz))));
    m.castShadow = m.receiveShadow = true;
    town.add(m);
    return m;
  };

  // вывески: доски-канбан у верхних этажей и норэн над дверями
  const atlasC = canvas(1536, 768);
  const atlas = canvasTex(atlasC);
  const signMat = new THREE.MeshStandardMaterial({ map: atlas, side: THREE.DoubleSide, transparent: true, alphaTest: 0.4, roughness: 0.9 });
  const signGeos = [];
  const vUV = (i) => [(i * 96) / 1536, 1 - 384 / 768, ((i + 1) * 96) / 1536, 1];
  const hUV = (i) => {
    const cx = i % 4;
    const cy = Math.floor(i / 4);
    return [(cx * 384) / 1536, 1 - (384 + (cy + 1) * 96) / 768, ((cx + 1) * 384) / 1536, 1 - (384 + cy * 96) / 768];
  };
  let si = 0;
  bld.forEach((b) => {
    const hw = b.w / 2;
    const faces = [
      [0, 1, 0],
      [0, -1, Math.PI],
      [1, 0, Math.PI / 2],
      [-1, 0, -Math.PI / 2],
    ];
    for (const [nx, nz, ry] of faces) {
      if (!inStreet(b.x + nx * (hw + 0.3), b.z + nz * (hw + 0.3), 0.05)) continue;
      if (!b.corner && R() < 0.75) {
        const k = si++ % 16;
        signGeos.push(quad(Math.min(0.95, b.w * 0.72), 0.42, [b.x + nx * (hw + 0.03), 1.32, b.z + nz * (hw + 0.03)], ry, hUV(k)));
      }
      if (b.floors > 1 && !b.corner && R() < 0.6) {
        const side = R() > 0.5 ? 1 : -1;
        const ox = b.x + nx * (hw + 0.2) + (nz !== 0 ? side * hw * 0.7 : 0);
        const oz = b.z + nz * (hw + 0.2) + (nx !== 0 ? side * hw * 0.7 : 0);
        signGeos.push(quad(0.3, 0.95, [ox, 2.45, oz], ry + Math.PI / 2, vUV(si++ % 16)));
      }
      break;
    }
  });
  const signs = new THREE.Mesh(mergeGeometries(signGeos), signMat);
  town.add(signs);

  // гирлянды красных бумажных фонарей поперёк улиц
  const lanternPts = [];
  const strings = [];
  const addString = (a, b, n) => {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const f = i / 12;
      pts.push(new THREE.Vector3(a.x + (b.x - a.x) * f, a.y - Math.sin(Math.PI * f) * 0.3, a.z + (b.z - a.z) * f));
    }
    for (let i = 0; i < pts.length - 1; i++) strings.push(pts[i], pts[i + 1]);
    for (let i = 1; i <= n; i++) {
      const f = i / (n + 1);
      lanternPts.push([a.x + (b.x - a.x) * f, a.y - Math.sin(Math.PI * f) * 0.3 - 0.18, a.z + (b.z - a.z) * f]);
    }
  };
  for (let x = -13; x <= 13; x += mob ? 3.2 : 2.2) {
    if (Math.abs(x) < 3.6) continue;
    addString(new THREE.Vector3(x, 2.1, -7.9), new THREE.Vector3(x + 0.4, 2.1, -7.1), 1);
    addString(new THREE.Vector3(x, 2.1, 7.1), new THREE.Vector3(x - 0.4, 2.1, 7.9), 1);
    if (Math.abs(x) < 10) addString(new THREE.Vector3(x, 2.6, -1.3), new THREE.Vector3(x + 0.5, 2.6, 1.3), 3);
  }
  const lineMat = new THREE.LineBasicMaterial({ color: '#1a1420', transparent: true, opacity: 0.8 });
  accents.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(strings), lineMat));
  const lanGeo = new THREE.SphereGeometry(0.085, 12, 8);
  lanGeo.scale(1, 1.4, 1);
  const lanMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const lanterns = new THREE.InstancedMesh(lanGeo, lanMat, lanternPts.length);
  const m4 = new THREE.Matrix4();
  lanternPts.forEach(([x, y, z], i) => lanterns.setMatrixAt(i, m4.makeTranslation(x, y, z)));
  accents.add(lanterns);
  const soft = softTex();
  const lanGlow = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(lanternPts.flat()), 3)),
    new THREE.PointsMaterial({ size: 20, sizeAttenuation: false, opacity: 0.7, map: soft, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ff6a2a', toneMapped: false }),
  );
  accents.add(lanGlow);

  // каменные фонари торо вдоль главных улиц
  const toroParts = [
    new THREE.CylinderGeometry(0.13, 0.15, 0.08, 8).translate(0, 0.04, 0),
    new THREE.CylinderGeometry(0.045, 0.055, 0.34, 8).translate(0, 0.25, 0),
    new THREE.BoxGeometry(0.24, 0.05, 0.24).translate(0, 0.44, 0),
    new THREE.BoxGeometry(0.17, 0.16, 0.17).translate(0, 0.545, 0),
    new THREE.CylinderGeometry(0.02, 0.19, 0.13, 4).rotateY(Math.PI / 4).translate(0, 0.69, 0),
    new THREE.SphereGeometry(0.03, 8, 6).translate(0, 0.77, 0),
  ].map((g) => g.toNonIndexed());
  const toroGeo = mergeGeometries(toroParts);
  const toroPts = [];
  for (let s = -12; s <= 12; s += mob ? 4 : 3) {
    if (Math.abs(s) < 3.6) continue;
    toroPts.push([s, 1.05], [s, -1.05], [1.05, s], [-1.05, s]);
  }
  const toro = new THREE.InstancedMesh(toroGeo, stoneMat, toroPts.length);
  toroPts.forEach(([x, z], i) => toro.setMatrixAt(i, m4.makeTranslation(x, 0, z)));
  toro.castShadow = true;
  accents.add(toro);
  const toroGlow = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(toroPts.flatMap(([x, z]) => [x, 0.55, z])), 3)),
    new THREE.PointsMaterial({ size: 12, sizeAttenuation: false, opacity: 0.8, map: soft, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffc070', toneMapped: false }),
  );
  accents.add(toroGlow);

  // пятиярусная пагода
  const pagoda = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.35, 3.4).translate(0, 0.175, 0), stoneMat);
  pagoda.add(plinth);
  let py = 0.35;
  for (let i = 0; i < 5; i++) {
    const side = 1.9 - i * 0.24;
    const body = new THREE.Mesh(boxGeo, lacquer);
    body.scale.set(side, 0.78, side);
    body.position.y = py;
    const slab = new THREE.Mesh(boxGeo, woodMat);
    slab.scale.set(side * 1.8, 0.08, side * 1.8);
    slab.position.y = py + 0.74;
    const roof = new THREE.Mesh(skirtGeo, roofMat);
    roof.scale.set(side * 1.8, 0.34, side * 1.8);
    roof.position.y = py + 0.8;
    pagoda.add(body, slab, roof);
    py += 1.02;
  }
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.7, 8).translate(0, 0.85, 0), black);
  spire.position.y = py - 0.05;
  pagoda.add(spire);
  for (let k = 0; k < 6; k++) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.16 - k * 0.012, 0.16 - k * 0.012, 0.04, 10), black);
    ring.position.y = py + 0.3 + k * 0.18;
    pagoda.add(ring);
  }
  pagoda.position.set(PAGODA[0], 0, PAGODA[1]);
  pagoda.rotation.y = Math.PI / 4;
  pagoda.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
  accents.add(pagoda);

  // тории на въездах
  const torii = (x, ry) => {
    const g = new THREE.Group();
    const pil = new THREE.CylinderGeometry(0.13, 0.15, 3.2, 14);
    [-1.45, 1.45].forEach((z) => {
      const p = new THREE.Mesh(pil, lacquer);
      p.position.set(0, 1.6, z);
      p.castShadow = true;
      g.add(p);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.25, 14), black);
      base.position.set(0, 0.12, z);
      g.add(base);
    });
    const kasagi = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 4.4), black);
    kasagi.position.y = 3.32;
    const shimaki = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 4.0), lacquer);
    shimaki.position.y = 3.12;
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 3.6), lacquer);
    nuki.position.y = 2.5;
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.36), black);
    plaque.position.y = 2.82;
    g.add(kasagi, shimaki, nuki, plaque);
    g.position.set(x, 0, 0);
    g.rotation.y = ry;
    accents.add(g);
  };
  torii(-14.2, 0);
  torii(14.2, 0);

  // сакура: ствол + облака цветов, лепестки падают
  const sakuraPts = [
    [11, 11],
    [12.8, 12.6],
    [10.4, 13.4],
    [13.4, 10.2],
    [-13.6, 3.6],
    [-13.6, -3.6],
    [-11.4, 5.2],
    [-11.4, -5.2],
    [-9.4, -13.6],
    [-13.6, -9.4],
  ];
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#3a2626', roughness: 0.8 });
  const bloomMat = new THREE.MeshStandardMaterial({ color: '#ffb7d0', roughness: 0.7, emissive: '#5a1030', flatShading: true });
  const crownGeo = new THREE.IcosahedronGeometry(0.55, 1);
  const crowns = new THREE.InstancedMesh(crownGeo, bloomMat, sakuraPts.length * 4);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.1, 1.4, 6), trunkMat, sakuraPts.length);
  const q = new THREE.Quaternion();
  const s3 = new THREE.Vector3();
  const v3 = new THREE.Vector3();
  sakuraPts.forEach(([x, z], i) => {
    m4.compose(v3.set(x, 0.7, z), q.identity(), s3.set(1, 1, 1));
    trunks.setMatrixAt(i, m4);
    for (let k = 0; k < 4; k++) {
      const r = 0.6 + R() * 0.5;
      m4.compose(v3.set(x + (R() - 0.5) * 0.9, 1.55 + R() * 0.6, z + (R() - 0.5) * 0.9), q.identity(), s3.set(r, r * 0.75, r));
      crowns.setMatrixAt(i * 4 + k, m4);
    }
  });
  crowns.castShadow = trunks.castShadow = true;
  accents.add(trunks, crowns);
  const petalN = mob ? 90 : 220;
  const pp = new Float32Array(petalN * 3);
  const pSeed = Array.from({ length: petalN }, () => [R(), R(), R(), Math.floor(R() * sakuraPts.length)]);
  const petals = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pp, 3)),
    new THREE.PointsMaterial({ size: 0.07, color: '#ffc6da', transparent: true, opacity: 0.9, depthWrite: false }),
  );
  accents.add(petals);
  d.tickers.push((t) => {
    for (let i = 0; i < petalN; i++) {
      const [a, b, c, k] = pSeed[i];
      const f = (a + t * (0.05 + b * 0.05)) % 1;
      const [sx, sz] = sakuraPts[k];
      pp[i * 3] = sx + Math.sin(t * 0.8 + c * 20) * 0.6 + f * 1.6 - 0.8;
      pp[i * 3 + 1] = 2.2 - f * 2.2;
      pp[i * 3 + 2] = sz + Math.cos(t * 0.6 + a * 20) * 0.6 + (c - 0.5) * 1.2;
    }
    petals.geometry.attributes.position.needsUpdate = true;
    lanGlow.material.opacity = 0.6 + Math.sin(t * 2.3) * 0.05;
    // дома «вырастают» при первом появлении
    const e = 1 - Math.pow(1 - d.rise, 3);
    town.scale.y = Math.max(0.001, e);
  });

  // доски с рилсами на угловых домах у перекрёстка: деревянная рама и крыша-навес
  const screenSpots = [
    [2.6, 2.95, -1.46, 0],
    [-2.6, 2.95, -1.46, 0],
    [1.46, 2.95, 2.6, -Math.PI / 2],
    [-1.46, 2.95, 2.6, Math.PI / 2],
  ];
  screenSpots.forEach(([x, y, z, ry], i) => {
    const s = makeScreen(1.5, 'reels', i, 'tokyo');
    s.frame.material = woodMat;
    const cap = new THREE.Mesh(gableGeo, roofMat);
    cap.position.set(0, s.h / 2 + 0.06, 0.08);
    cap.rotation.y = Math.PI / 2;
    cap.scale.set(0.42, 0.34, 1.9);
    s.group.add(cap);
    s.group.position.set(x, y, z);
    s.group.rotation.y = ry;
    accents.add(s.group);
    d.screens.push(s);
    d.hotspots.push(s.screen);
  });

  d.themeFns.push((t) => {
    drawSignAtlas(atlasC, t);
    atlas.needsUpdate = true;
    const night = t === 'night';
    const blue = t === 'blueprint';
    lowMat.emissiveIntensity = upMat.emissiveIntensity = night ? 1.15 : 0;
    lowMat.color.set(blue ? '#6f9cf0' : '#ffffff');
    upMat.color.set(blue ? '#6f9cf0' : night ? '#c9c2d8' : '#ffffff');
    roofMat.color.set(blue ? '#ffffff' : night ? '#2a2e38' : '#3d434d');
    woodMat.color.set(blue ? '#cfe0ff' : '#3b2618');
    stoneMat.color.set(blue ? '#bcd2ff' : night ? '#5d5a56' : '#a49f95');
    signMat.color.setScalar(night ? 0.75 : 1);
    lanGlow.visible = toroGlow.visible = night;
    lanMat.color.set(night ? '#ff7a3a' : blue ? '#ffffff' : '#c8321e').multiplyScalar(night ? 1.3 : 1);
    lineMat.color.set(night ? '#2a1d33' : t === 'day' ? '#4a4540' : '#ffffff');
    roadMat.color.set(night ? '#4a4652' : t === 'day' ? '#e9e2d4' : '#2a63c4');
    lacquer.color.set(blue ? '#1a5bc4' : '#c8321e');
    lacquer.emissive.set(night ? '#3a0a04' : blue ? '#3f74d6' : '#000000');
    black.color.set(blue ? '#ffffff' : t === 'day' ? '#2b2724' : '#141414');
    bloomMat.color.set(blue ? '#9fc0ff' : night ? '#ff9cc4' : '#f4c3d3');
    bloomMat.emissive.set(night ? '#6a1036' : '#000000');
    trunkMat.color.set(blue ? '#ffffff' : '#3a2626');
    petals.material.color.set(blue ? '#ffffff' : '#ffc6da');
  });

  // дома строятся при первом подлёте — без загрузки моделей
  d.load = () =>
    (d.loading ||= Promise.resolve().then(() => {
      inst(boxGeo, lowMat, T.low);
      inst(boxGeo, upMat, T.up);
      inst(boxGeo, woodMat, T.slab);
      inst(skirtGeo, roofMat, T.skirt);
      inst(hipGeo, roofMat, T.hip);
      inst(gableGeo, roofMat, T.gable);
      d.loaded = true;
    }));
  d.relayout = () => {};
  return d;
}

// ---------- Рисованный квартал (cel-shading + контуры) ----------
export function createDrawn(opts) {
  const d = baseDistrict(districtById.drawn, opts);
  const R = rand(53);
  const mob = opts.mobile;
  const accents = new THREE.Group();
  d.group.add(accents);
  const roads = [
    [0, 1.8, 'x'],
    [0, 1.8, 'z'],
    [-9, 1.1, 'x'],
    [9, 1.1, 'x'],
    [-9, 1.1, 'z'],
    [9, 1.1, 'z'],
  ];
  // дорога, нарисованная от руки
  const rc = canvas(128, 1024);
  const rt = canvasTex(rc);
  rt.wrapT = THREE.RepeatWrapping;
  const roadMat = new THREE.MeshBasicMaterial({ map: rt });
  const drawRoad = (t) => {
    const x = rc.getContext('2d');
    x.fillStyle = t === 'night' ? '#2a3a7a' : t === 'day' ? '#f2ede2' : '#0e45a3';
    x.fillRect(0, 0, 128, 1024);
    x.strokeStyle = t === 'blueprint' ? '#fff' : '#141414';
    x.lineWidth = 6;
    [8, 120].forEach((ex) => {
      x.beginPath();
      for (let y = 0; y <= 1024; y += 32) x.lineTo(ex + Math.sin(y * 0.05 + ex) * 2.5, y);
      x.stroke();
    });
    x.fillStyle = t === 'night' ? '#ffd54a' : t === 'day' ? '#e0342c' : '#fff';
    for (let y = 20; y < 1024; y += 96) {
      x.beginPath();
      x.ellipse(64 + Math.sin(y) * 2, y + 22, 6, 24, 0.04, 0, 7);
      x.fill();
    }
    rt.needsUpdate = true;
  };
  roads.forEach(([v, w, ax]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 31), roadMat);
    m.rotation.x = -Math.PI / 2;
    if (ax === 'z') m.rotation.z = Math.PI / 2;
    m.position.set(ax === 'x' ? v : 0, 0.02 + (ax === 'z' ? 0.002 : 0), ax === 'x' ? 0 : v);
    rt.repeat.set(1, 3);
    accents.add(m);
  });
  const inRoad = (x, z, m) => roads.some(([v, w, ax]) => Math.abs((ax === 'x' ? x : z) - v) < w / 2 + m);
  // участки под дома вдоль дорог, фасадом к дороге
  const lots = [];
  for (let x = -13.5; x <= 13.6; x += 2.5) {
    for (let z = -13.5; z <= 13.6; z += 2.5) {
      if (inRoad(x, z, 1.0)) continue;
      if (x > 1.5 && x < 8 && z < -1.5 && z > -8) continue; // площадь с кинотеатром
      if (R() > (mob ? 0.7 : 0.9)) continue;
      // повернуть фасад к ближайшей дороге
      let best = 1e9;
      let ry = 0;
      roads.forEach(([v, , ax]) => {
        const dd = Math.abs((ax === 'x' ? x : z) - v);
        if (dd < best) {
          best = dd;
          ry = ax === 'x' ? (x < v ? Math.PI / 2 : -Math.PI / 2) : z < v ? 0 : Math.PI;
        }
      });
      lots.push({ x, z, ry });
    }
  }
  // облака
  const cloudMat = new THREE.MeshToonMaterial({ color: '#ffffff' });
  const inkMat = new THREE.MeshBasicMaterial({ color: '#141414', side: THREE.BackSide });
  const clouds = [];
  for (let i = 0; i < (mob ? 4 : 7); i++) {
    const parts = [];
    for (let k = 0; k < 4; k++) {
      const g = new THREE.SphereGeometry(0.6 + R() * 0.5, 14, 10);
      g.scale(1, 0.62, 0.8);
      g.translate(k * 0.75 - 1.1, R() * 0.25, (R() - 0.5) * 0.4);
      parts.push(g);
    }
    const geo = mergeGeometries(parts);
    const c = new THREE.Mesh(geo, cloudMat);
    const o = new THREE.Mesh(geo, inkMat);
    o.scale.setScalar(1.06);
    const g = new THREE.Group();
    g.add(c, o);
    g.position.set((R() - 0.5) * 28, 8.5 + R() * 3, (R() - 0.5) * 28);
    g.userData.sp = 0.15 + R() * 0.2;
    accents.add(g);
    clouds.push(g);
  }
  // луна / солнце — плоский рисунок
  const mc = canvas(256, 256);
  const mt = canvasTex(mc);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: mt, fog: false, toneMapped: false }));
  moon.scale.set(5, 5, 1);
  moon.position.set(-9, 15, -15);
  accents.add(moon);
  const drawMoon = (t) => {
    const x = mc.getContext('2d');
    x.clearRect(0, 0, 256, 256);
    x.lineWidth = 9;
    x.strokeStyle = t === 'blueprint' ? '#fff' : '#141414';
    x.fillStyle = t === 'night' ? '#ffe680' : t === 'day' ? '#ffd23f' : '#0d47a8';
    x.beginPath();
    if (t === 'night') {
      x.arc(128, 128, 90, 0.3 * Math.PI, 1.7 * Math.PI, false);
      x.arc(165, 110, 70, 1.55 * Math.PI, 0.45 * Math.PI, true);
    } else x.arc(128, 128, 70, 0, 7);
    x.closePath();
    x.fill();
    x.stroke();
    if (t !== 'night') {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        x.beginPath();
        x.moveTo(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88);
        x.lineTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118);
        x.stroke();
      }
    }
    mt.needsUpdate = true;
  };
  // кинотеатр под открытым небом + билборд
  const posts = new THREE.MeshToonMaterial({ color: '#e0342c' });
  const scr = [
    [4.8, -4.6, -0.62, 2.3],
    [9.0 + 1.6, 4.5, -Math.PI / 2, 1.5],
  ];
  scr.forEach(([x, z, ry, w], i) => {
    const s = makeScreen(w, 'anim', i, 'drawn');
    const h = (w * 16) / 9;
    const g = new THREE.Group();
    s.group.position.y = h / 2 + 0.7;
    g.add(s.group);
    [-w / 2 - 0.12, w / 2 + 0.12].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, h + 0.9, 0.16), posts);
      p.position.set(px, (h + 0.9) / 2, -0.06);
      const o = new THREE.Mesh(p.geometry, inkMat);
      o.position.copy(p.position);
      o.scale.set(1.5, 1.02, 1.5);
      g.add(p, o);
    });
    const fo = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, h + 0.36, 0.1), inkMat);
    fo.position.set(0, h / 2 + 0.7, -0.06);
    g.add(fo);
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    accents.add(g);
    d.screens.push(s);
    d.hotspots.push(s.screen);
  });

  d.themeFns.push((t) => {
    drawRoad(t);
    drawMoon(t);
    inkMat.color.set(t === 'blueprint' ? '#ffffff' : t === 'night' ? '#070712' : '#141414');
    cloudMat.color.set(t === 'night' ? '#6d7fd0' : t === 'day' ? '#ffffff' : '#1a5bc4');
    posts.color.set(t === 'blueprint' ? '#1a5bc4' : '#e0342c');
  });
  const walkers = [];
  d.tickers.push((t) => {
    clouds.forEach((c) => {
      c.position.x += 0.004 * c.userData.sp * 60 * 0.016;
      if (c.position.x > 18) c.position.x = -18;
    });
    walkers.forEach((w) => w(t));
  });

  d.load = () =>
    (d.loading ||= loadPack('drawn').then((lib) => {
      const houses = Object.keys(lib).filter((n) => n.startsWith('building-type'));
      const items = lots.map((l) => {
        const name = houses[Math.floor(R() * houses.length)];
        const s = fitScale(lib[name], 2.0, 2.0);
        return { name, x: l.x, z: l.z, ry: l.ry, s, sy: 1.18 };
      });
      // деревья, заборы, клумбы
      for (let i = 0; i < (mob ? 18 : 40); i++) {
        const x = (R() - 0.5) * 29;
        const z = (R() - 0.5) * 29;
        if (inRoad(x, z, 0.5) || lots.some((l) => Math.abs(l.x - x) < 1.1 && Math.abs(l.z - z) < 1.1)) continue;
        if (Math.hypot(x - 4.8, z + 4.6) < 2.2) continue;
        const name = R() > 0.5 ? 'tree-large' : 'tree-small';
        items.push({ name, x, z, s: 1.3 + R() * 0.8, sy: 1.1 });
      }
      d.group.add(placeModels(lib, items, d.mats, { toon: true, outline: true }));
      // машины и жители
      const cars = [
        { name: 'sedan', x: 0.45, z: -6, ry: 0 },
        { name: 'suv', x: -0.45, z: 7, ry: Math.PI },
        { name: 'delivery-flat', x: 6, z: 0.45, ry: Math.PI / 2 },
        { name: 'firetruck', x: -11, z: -0.45, ry: -Math.PI / 2 },
      ];
      cars.forEach((c) => (c.s = 0.62 / Math.max(lib[c.name].size.x, lib[c.name].size.z)));
      d.group.add(placeModels(lib, cars, d.mats, { toon: true, outline: true, glow: 0 }));
      const ppl = ['character-female-a', 'character-male-b', 'character-female-c', 'character-male-e'];
      ppl.forEach((name, i) => {
        const s = 0.62 / lib[name].size.y;
        const g = placeModels(lib, [{ name, x: 0, z: 0, s }], d.mats, { toon: true, outline: true, glow: 0 });
        const lane = [
          [1.2, 'z'],
          [-1.2, 'x'],
          [9.7, 'z'],
          [-8.3, 'x'],
        ][i];
        d.group.add(g);
        walkers.push((t) => {
          const k = Math.sin(t * 0.12 + i * 1.7);
          const p = k * 12;
          const dir = Math.cos(t * 0.12 + i * 1.7) > 0 ? 1 : -1;
          if (lane[1] === 'z') g.position.set(lane[0], Math.abs(Math.sin(t * 7 + i)) * 0.05, p);
          else g.position.set(p, Math.abs(Math.sin(t * 7 + i)) * 0.05, lane[0]);
          g.rotation.y = lane[1] === 'z' ? (dir > 0 ? 0 : Math.PI) : dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        });
      });
      d.mats.forEach((m) => {
        if (m.userData.outline) m.uniforms.uOutline.value = 0.022;
      });
      d.loaded = true;
    }));
  return d;
}

// ---------- Арт-техно: граффити, вывески-логотипы, неоновые роботы ----------
const GRAF = ['ANUAR', 'БРЕНД', 'BOTS', 'ЛОГО', 'is-a.dev', 'БОТ 24/7', 'STYLE', 'ПРИВЕТ'];
function drawGraffiti(c, theme, seed) {
  const x = c.getContext('2d');
  const W = c.width;
  const H = c.height;
  const R = rand(seed);
  const day = theme === 'day';
  const blue = theme === 'blueprint';
  const cols = ['#39ff88', '#b07cff', '#ff3fa4', '#ffd23f', '#4ff0ff', '#ff5a3a'];
  for (let i = 0; i < 4; i++) {
    const ox = (i % 2) * (W / 2);
    const oy = Math.floor(i / 2) * (H / 2);
    const w = W / 2;
    const h = H / 2;
    x.save();
    x.beginPath();
    x.rect(ox, oy, w, h);
    x.clip();
    x.fillStyle = blue ? '#0d47a8' : day ? '#e9e5dc' : '#1a1d1f';
    x.fillRect(ox, oy, w, h);
    if (!blue) {
      // кирпичи
      x.strokeStyle = day ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.05)';
      x.lineWidth = 2;
      for (let yy = 0; yy < h; yy += 22) {
        x.beginPath();
        x.moveTo(ox, oy + yy);
        x.lineTo(ox + w, oy + yy);
        x.stroke();
        for (let xx = (yy / 22) % 2 ? 0 : 24; xx < w; xx += 48) {
          x.beginPath();
          x.moveTo(ox + xx, oy + yy);
          x.lineTo(ox + xx, oy + yy + 22);
          x.stroke();
        }
      }
    }
    // пятна-подложка
    const a = cols[Math.floor(R() * cols.length)];
    const b = cols[Math.floor(R() * cols.length)];
    if (!blue) {
      for (let k = 0; k < 5; k++) {
        x.fillStyle = k % 2 ? a : b;
        x.globalAlpha = day ? 0.35 : 0.55;
        x.beginPath();
        x.ellipse(ox + R() * w, oy + R() * h, 30 + R() * 70, 20 + R() * 40, R() * 3, 0, 7);
        x.fill();
      }
      x.globalAlpha = 1;
    }
    const word = GRAF[(seed + i * 3) % GRAF.length];
    const fs = Math.min(h * 0.55, (w * 1.5) / word.length);
    x.font = `italic 900 ${fs}px "Inter Tight", sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.save();
    x.translate(ox + w / 2, oy + h / 2);
    x.rotate((R() - 0.5) * 0.25);
    x.lineJoin = 'round';
    x.lineWidth = fs * 0.2;
    x.strokeStyle = blue ? '#ffffff' : '#0b0b0b';
    x.strokeText(word, 0, 0);
    if (blue) {
      x.lineWidth = fs * 0.08;
      x.strokeStyle = '#0d47a8';
      x.strokeText(word, 0, 0);
    } else {
      const g = x.createLinearGradient(0, -fs / 2, 0, fs / 2);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      x.fillStyle = g;
      if (!day) {
        x.shadowColor = a;
        x.shadowBlur = 20;
      }
      x.fillText(word, 0, 0);
      x.shadowBlur = 0;
      // подтёки
      x.fillStyle = b;
      for (let k = 0; k < 6; k++) {
        const dx = (R() - 0.5) * w * 0.7;
        x.fillRect(dx, fs * 0.3, 4, 10 + R() * 40);
      }
      x.fillStyle = '#ffffff';
      x.beginPath();
      x.arc(-w * 0.32, -fs * 0.35, 6, 0, 7);
      x.arc(w * 0.3, -fs * 0.4, 4, 0, 7);
      x.fill();
    }
    x.restore();
    x.restore();
  }
}

export function createTech(opts) {
  const d = baseDistrict(districtById.tech, opts);
  const R = rand(71);
  const mob = opts.mobile;
  const accents = new THREE.Group();
  d.group.add(accents);
  const roads = [
    [-7, 'x'],
    [7, 'x'],
    [-7, 'z'],
    [7, 'z'],
  ];
  const roadMat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.4 });
  roads.forEach(([v, ax]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 31), roadMat);
    m.rotation.x = -Math.PI / 2;
    if (ax === 'z') m.rotation.z = Math.PI / 2;
    m.position.set(ax === 'x' ? v : 0, 0.02, ax === 'x' ? 0 : v);
    accents.add(m);
  });
  // площадь с голограммой
  const pad = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), new THREE.MeshStandardMaterial({ color: '#101614', roughness: 0.3, metalness: 0.6 }));
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.025;
  const ringMat = new THREE.MeshBasicMaterial({ color: '#39ff88', transparent: true, opacity: 0.9, toneMapped: false, side: THREE.DoubleSide });
  const rings = [1.4, 2.4, 4.1].map((r) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r - 0.05, r, 64), ringMat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.04;
    return m;
  });
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.4, 5, 32, 1, true),
    new THREE.MeshBasicMaterial({ color: '#39ff88', transparent: true, opacity: 0.035, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }),
  );
  beam.position.y = 2.5;
  accents.add(pad, ...rings, beam);

  // стены с граффити
  const gc = canvas(1024, 512);
  const gt = canvasTex(gc);
  const gMat = new THREE.MeshStandardMaterial({ map: gt, roughness: 0.85 });
  const walls = [
    [-3.4, -5.6, 0],
    [3.4, -5.6, 0],
    [-5.6, 3.4, Math.PI / 2],
    [5.6, 3.4, Math.PI / 2],
    [11.5, -8.2, 0],
    [-11.5, 8.2, 0],
  ];
  const wallGeos = [];
  walls.forEach(([x, z, ry], i) => {
    const g = new THREE.BoxGeometry(3.2, 1.5, 0.16);
    const uv = g.attributes.uv;
    const slot = i % 4;
    const u0 = (slot % 2) * 0.5;
    const v0 = slot < 2 ? 0.5 : 0;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) * 0.5, v0 + uv.getY(k) * 0.5);
    g.rotateY(ry);
    g.translate(x, 0.75, z);
    wallGeos.push(g);
  });
  const wallMesh = new THREE.Mesh(mergeGeometries(wallGeos), gMat);
  wallMesh.castShadow = true;
  accents.add(wallMesh);

  // вывески-логотипы вокруг площади (лайтбоксы)
  const boxes = [];
  const n = mob ? 4 : 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.4;
    const x = Math.cos(a) * 5.4;
    const z = Math.sin(a) * 5.4;
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 8), new THREE.MeshStandardMaterial({ color: '#2a2f35', metalness: 0.7, roughness: 0.4 }));
    pole.position.y = 1.1;
    const c = canvas(256, 256);
    const tex = canvasTex(c);
    const face = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    const edge = new THREE.MeshBasicMaterial({ color: '#39ff88', toneMapped: false });
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.14), [edge, edge, edge, edge, face, face]);
    box.position.y = 2.75;
    box.userData.pick = { type: 'media', list: 'logos', index: i };
    g.add(pole, box);
    g.position.set(x, 0, z);
    g.lookAt(d.group.position.x, 0, d.group.position.z);
    g.rotation.x = 0;
    g.rotation.z = 0;
    g.rotation.y = Math.atan2(-x, -z);
    accents.add(g);
    d.hotspots.push(box);
    boxes.push({ c, tex, face, edge, i, img: null });
  }
  const drawBox = (b) => {
    const x = b.c.getContext('2d');
    const t = d.theme;
    const logo = d.media?.logos?.length ? d.media.logos[b.i % d.media.logos.length] : null;
    x.fillStyle = t === 'blueprint' ? '#0d47a8' : t === 'day' ? '#faf7f1' : '#0a0f0d';
    x.fillRect(0, 0, 256, 256);
    if (logo) {
      if (!b.img || b.img.src !== logo.src) {
        b.img = new Image();
        b.img.onload = () => drawBox(b);
        b.img.src = logo.src;
      }
      if (b.img.complete && b.img.naturalWidth) {
        if (t === 'night') {
          x.fillStyle = '#ffffff';
          x.fillRect(10, 10, 236, 236);
        }
        const s = Math.min(200 / b.img.naturalWidth, 200 / b.img.naturalHeight);
        x.drawImage(b.img, 128 - (b.img.naturalWidth * s) / 2, 128 - (b.img.naturalHeight * s) / 2, b.img.naturalWidth * s, b.img.naturalHeight * s);
      }
    } else {
      const ink = t === 'blueprint' ? '#fff' : t === 'day' ? '#1d1b18' : ['#39ff88', '#b07cff', '#ff3fa4'][b.i % 3];
      x.strokeStyle = ink;
      x.setLineDash([12, 9]);
      x.lineWidth = 5;
      x.strokeRect(22, 22, 212, 212);
      x.setLineDash([]);
      x.fillStyle = ink;
      x.textAlign = 'center';
      x.font = '800 34px "Inter Tight", sans-serif';
      x.fillText(d.lines.logo || 'ВАШ ЛОГО', 128, 128);
      x.font = '600 20px "JetBrains Mono", monospace';
      x.fillText(d.lines.soon.toLowerCase(), 128, 166);
    }
    b.tex.needsUpdate = true;
    b.face.color.setScalar(t === 'night' ? 0.62 : 1);
    b.edge.color.set(t === 'night' ? ['#39ff88', '#b07cff', '#ff3fa4'][b.i % 3] : t === 'day' ? '#2a2723' : '#ffffff');
    if (t === 'night') b.edge.color.multiplyScalar(1.6);
  };

  // экраны-тотемы с мокапами
  [
    [-2.4, 6.1, Math.PI],
    [2.4, 6.1, Math.PI],
  ].forEach(([x, z, ry], i) => {
    const s = makeScreen(1.15, 'mockups', i, 'tech');
    s.group.position.set(x, 1.4, z);
    s.group.rotation.y = ry;
    accents.add(s.group);
    d.screens.push(s);
    d.hotspots.push(s.screen);
  });

  // дроны
  const droneMat = new THREE.MeshBasicMaterial({ color: '#b07cff', toneMapped: false });
  const drones = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.14, 0), droneMat, 6);
  accents.add(drones);
  const robotHit = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 4.4, 12), new THREE.MeshBasicMaterial({ visible: false }));
  robotHit.position.y = 2.2;
  robotHit.userData.pick = { type: 'bot' };
  accents.add(robotHit);
  d.hotspots.push(robotHit);
  d.robotPos = new THREE.Vector3(d.c[0], 4.6, d.c[1]);
  let robot = null;
  const minis = [];
  const m4 = new THREE.Matrix4();
  d.tickers.push((t) => {
    for (let i = 0; i < 6; i++) {
      const a = t * (0.3 + i * 0.04) + i;
      m4.makeTranslation(Math.cos(a) * (3 + i * 0.6), 3.6 + Math.sin(t * 1.3 + i) * 0.5 + i * 0.3, Math.sin(a) * (3 + i * 0.6));
      drones.setMatrixAt(i, m4);
    }
    drones.instanceMatrix.needsUpdate = true;
    rings.forEach((r, i) => (r.rotation.z = t * (i % 2 ? -0.3 : 0.4)));
    ringMat.opacity = 0.65 + Math.sin(t * 2.4) * 0.25;
    if (robot) {
      robot.position.y = 0.15 + Math.sin(t * 1.6) * 0.12;
      robot.rotation.y = Math.sin(t * 0.4) * 0.6;
    }
    minis.forEach((m, i) => {
      m.position.y = Math.abs(Math.sin(t * 3 + i)) * 0.15;
      m.rotation.y = t * (i % 2 ? 0.5 : -0.5);
    });
  });

  d.themeFns.push((t) => {
    drawGraffiti(gc, t, 3);
    gt.needsUpdate = true;
    boxes.forEach(drawBox);
    const night = t === 'night';
    roadMat.color.set(night ? '#0a0f0e' : t === 'day' ? '#dcd6ca' : '#0e45a3');
    pad.material.color.set(night ? '#0c1210' : t === 'day' ? '#f1ede5' : '#0f48a8');
    ringMat.color.set(night ? '#39ff88' : t === 'day' ? '#e0342c' : '#ffffff');
    beam.visible = night;
    droneMat.color.set(night ? '#c6a6ff' : t === 'day' ? '#2a2723' : '#ffffff');
    gMat.emissive.set(night ? '#222222' : '#000000');
    gMat.emissiveMap = night ? gt : null;
    gMat.needsUpdate = true;
  });
  const prevLines = d.setLines;
  d.setLines = (l) => {
    prevLines(l);
    boxes.forEach(drawBox);
  };
  const prevMedia = d.setMedia;
  d.setMedia = (m) => {
    prevMedia(m);
    boxes.forEach(drawBox);
  };

  d.load = () =>
    (d.loading ||= loadPack('tech').then((lib) => {
      const kinds = Object.keys(lib).filter((k) => /^building-[a-t]$/.test(k));
      const items = [];
      const trims = [];
      const quads = [
        [-11, -11],
        [11, -11],
        [-11, 11],
        [11, 11],
        [0, -11.2],
        [0, 11.2],
        [-11.2, 0],
        [11.2, 0],
      ];
      quads.forEach(([qx, qz]) => {
        for (let k = 0; k < (mob ? 2 : 4); k++) {
          const x = qx + (k % 2 ? 1.7 : -1.7) + (R() - 0.5) * 0.3;
          const z = qz + (k < 2 ? -1.7 : 1.7);
          if (Math.abs(x) < 8.2 && Math.abs(z) < 8.2) continue;
          const name = kinds[Math.floor(R() * kinds.length)];
          const m = lib[name];
          const s = fitScale(m, 3.0, 3.0);
          const sy = 1 + R() * 0.8;
          items.push({ name, x, z, s, sy, ry: Math.floor(R() * 4) * (Math.PI / 2) });
          trims.push([x, z, Math.max(m.size.x, m.size.z) * s, m.size.y * s * sy]);
        }
      });
      const extras = ['shipping-container-a', 'shipping-container-b', 'shipping-container-c'];
      for (let i = 0; i < (mob ? 4 : 9); i++) {
        const name = extras[i % 3];
        items.push({ name, x: -14 + (i % 3) * 1.4, z: -3 + Math.floor(i / 3) * 0.7, y: Math.floor(i / 3) === 2 ? 0 : 0, s: fitScale(lib[name], 1.3, 2.4), ry: Math.PI / 2 });
      }
      items.push({ name: 'water-tower', x: 13.5, z: -2.5, s: 2.2 }, { name: 'detail-tank-large', x: 13.6, z: 2.6, s: 2 }, { name: 'chimney-large', x: -13.5, z: 5, s: 2.4 }, { name: 'solar-panel-landscape-group', x: 4, z: -13.8, s: 2 });
      d.group.add(placeModels(lib, items, d.mats));
      // неоновые кромки по крышам
      const trimMat = new THREE.MeshBasicMaterial({ toneMapped: false });
      const trimMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.06, 0.06), trimMat, trims.length * 2);
      const q = new THREE.Quaternion();
      const v = new THREE.Vector3();
      const s3 = new THREE.Vector3();
      trims.forEach(([x, z, w, h], i) => {
        m4.compose(v.set(x, h + 0.03, z - w / 2), q.identity(), s3.set(w, 1, 1));
        trimMesh.setMatrixAt(i * 2, m4);
        m4.compose(v.set(x, h * 0.55, z + w / 2 + 0.02), q.identity(), s3.set(w * 0.9, 1, 1));
        trimMesh.setMatrixAt(i * 2 + 1, m4);
        const c = new THREE.Color(i % 2 ? '#39ff88' : '#b07cff');
        trimMesh.setColorAt(i * 2, c);
        trimMesh.setColorAt(i * 2 + 1, c);
      });
      d.group.add(trimMesh);
      const applyTrim = (t) => {
        trimMat.color.set(t === 'night' ? '#ffffff' : t === 'day' ? '#2a2723' : '#ffffff').multiplyScalar(t === 'night' ? 1.7 : 1);
        trimMesh.visible = t !== 'day';
      };
      d.themeFns.push(applyTrim);
      applyTrim(d.theme);
      // большой робот на голограмме и маленькие вокруг
      robot = placeModels(lib, [{ name: 'character-robot', x: 0, z: 0, s: 3.6 / lib['character-robot'].size.y }], d.mats, { glow: 0.18 });
      d.group.add(robot);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 1;
        const m = placeModels(lib, [{ name: 'character-robot', x: 0, z: 0, s: 1.1 / lib['character-robot'].size.y }], d.mats, { glow: 0.35 });
        const g = new THREE.Group();
        g.add(m);
        g.position.set(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1);
        d.group.add(g);
        minis.push(m);
      }
      const cars = [
        { name: 'race-future', x: 7.4, z: -4, ry: 0 },
        { name: 'truck-flat', x: -6.6, z: 9, ry: Math.PI },
      ];
      cars.forEach((c) => (c.s = 0.7 / Math.max(lib[c.name].size.x, lib[c.name].size.z)));
      d.group.add(placeModels(lib, cars, d.mats, { glow: 0 }));
      d.loaded = true;
    }));
  return d;
}

// ---------- Модели для Мегаполиса: детальные здания вместо части коробок, машины ----------
export function megaModels(lib, rects, mats, mobile) {
  const R = rand(97);
  const items = [];
  const replaced = [];
  const offices = Object.keys(lib).filter((n) => /^building-[a-n]$/.test(n));
  const towers = Object.keys(lib).filter((n) => n.startsWith('building-skyscraper'));
  rects.forEach((r, i) => {
    if (Math.abs(r.x) > 14.5 || Math.abs(r.z) > 14.5) return;
    if (R() > (mobile ? 0.45 : 0.7)) return;
    const tall = r.h > 3.4;
    const name = tall ? towers[Math.floor(R() * towers.length)] : offices[Math.floor(R() * offices.length)];
    const m = lib[name];
    const s = fitScale(m, r.w, r.d) * 1.04;
    const sy = Math.min(1.7, Math.max(0.75, r.h / (m.size.y * s)));
    items.push({ name, x: r.x, z: r.z, s, sy, ry: Math.floor(R() * 4) * (Math.PI / 2) });
    replaced.push(i);
  });
  const group = placeModels(lib, items, mats);
  // машины Kenney по улицам (движутся)
  const carNames = ['sedan', 'taxi', 'suv', 'van', 'police', 'delivery', 'hatchback-sports', 'ambulance', 'truck'];
  const roads = [-12, -6, 0, 6, 12];
  const movers = [];
  const per = mobile ? 1 : 3;
  const cars = new THREE.Group();
  carNames.forEach((name, ni) => {
    if (!lib[name]) return;
    const m = lib[name];
    const list = [];
    for (let i = 0; i < per; i++) {
      const axis = R() > 0.5 ? 'x' : 'z';
      const dir = R() > 0.5 ? 1 : -1;
      list.push({ axis, dir, road: roads[Math.floor(R() * roads.length)] + dir * 0.27, off: R() * 30, sp: 0.9 + R() * 1.2 });
    }
    const s = 0.5 / Math.max(m.size.x, m.size.z);
    m.parts.forEach((part) => {
      const mat = placeModels(lib, [{ name, x: 0, z: 0 }], mats, { glow: 0 }).children[0].material;
      const mesh = new THREE.InstancedMesh(part.geo, mat, list.length);
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      cars.add(mesh);
      movers.push({ mesh, list, s, ni });
    });
  });
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const sc = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const update = (t) => {
    movers.forEach(({ mesh, list, s }) => {
      list.forEach((c, i) => {
        const p = ((((c.off + t * c.sp * c.dir) % 30) + 30) % 30) - 15;
        if (c.axis === 'x') {
          v.set(p, 0.02, c.road);
          q.setFromAxisAngle(up, c.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
        } else {
          v.set(c.road, 0.02, p);
          q.setFromAxisAngle(up, c.dir > 0 ? 0 : Math.PI);
        }
        m4.compose(v, q, sc.setScalar(s));
        mesh.setMatrixAt(i, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
  };
  group.add(cars);
  return { group, replaced, update };
}
