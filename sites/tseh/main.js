import '../../shared/base.css';
import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { onScreen } from '../../shared/perf.js';

const TAPLINK = 'https://tsehbakeryandcoffee.taplink.kz/';

const T = {
  ru: {
    meta: { title: 'Tseh Bakery & Coffee — пироги из печи, Астана' },
    nav: { order: 'Заказать' },
    hero: {
      w1: 'ПИРОГИ',
      w2: 'ИЗ ПЕЧИ',
      sub: 'Свежая выпечка каждый день, завтраки весь день и кофе. 5 филиалов в Астане, ежедневно 08:00–21:00.',
      cta1: 'Заказать пирог',
      cta2: 'Смотреть меню',
      hint: 'Листайте — разрежем пирог',
    },
    facts: { f1: '15+ видов пирогов', f2: 'Песочное тесто', f3: 'Щедрая начинка', f4: 'Доставка по Астане' },
    mq: ['ПИРОГИ', 'САМСА', 'ХЛЕБ', 'ТОРТЫ', 'ЗАВТРАКИ', 'КОФЕ', 'ЛАНЧИ'],
    sets: {
      tag: 'Для гостей и праздника',
      title: 'Сеты <em>от 9 950 ₸</em>',
      p: 'Готовые сеты из пирогов и мини-выпечки — для гостей, праздника или семейного стола. Выгоднее, чем заказывать всё по отдельности. В меню 6 вариантов.',
      p2: 'К любому сету можно добавить салаты, булочки, самсу и компот по специальной цене.',
      cta: 'Выбрать сет',
    },
    menu: {
      title: 'Что у нас в печи',
      cta: 'Полное меню и цены',
      items: [
        ['Пироги', 'Сытные и сладкие, вкус как дома'],
        ['Сеты', 'Пироги и мини-выпечка для компании'],
        ['Завтраки', 'Весь день, с 08:00'],
        ['Хлеб', 'Свежий каждый день'],
        ['Торты', 'На праздник и просто так'],
        ['Ланчи', 'Сытный обед рядом с работой'],
      ],
    },
    how: {
      title: 'Как заказать',
      steps: [
        ['Выберите', 'Пирог, сет или торт в меню'],
        ['Напишите', 'В WhatsApp: что, куда и когда'],
        ['Получите тёплым', 'Привезём или заберёте в филиале'],
      ],
    },
    br: {
      tag: 'Рядом с вами',
      title: '5 филиалов <em>в Астане</em>',
      p: 'Ежедневно с 08:00 до 21:00. Заходите на завтрак, кофе с собой или за пирогом к ужину.',
      gis: 'Адреса на 2ГИС',
      taplink: 'Адреса и меню',
    },
    foot: 'Tseh Bakery & Coffee · Астана',
  },
  kz: {
    meta: { title: 'Tseh Bakery & Coffee — пештен шыққан бәліштер, Астана' },
    nav: { order: 'Тапсырыс' },
    hero: {
      w1: 'ПЕШТЕН ШЫҚҚАН',
      w2: 'БӘЛІШТЕР',
      sub: 'Күн сайын жаңа піскен тағамдар, күні бойы таңғы ас және кофе. Астанада 5 филиал, күн сайын 08:00–21:00.',
      cta1: 'Бәліш тапсыру',
      cta2: 'Мәзірді көру',
      hint: 'Төмен айналдырыңыз — бәлішті кесеміз',
    },
    facts: { f1: '15+ бәліш түрі', f2: 'Үгілмелі қамыр', f3: 'Мол салма', f4: 'Астана бойынша жеткізу' },
    mq: ['БӘЛІШ', 'САМСА', 'НАН', 'ТОРТ', 'ТАҢҒЫ АС', 'КОФЕ', 'ЛАНЧ'],
    sets: {
      tag: 'Қонақтар мен мерекеге',
      title: 'Сеттер <em>9 950 ₸-ден</em>',
      p: 'Бәліштер мен шағын тоқаштардан дайын сеттер — қонақтарға, мерекеге немесе отбасылық дастарқанға. Бөлек тапсырудан тиімдірек. Мәзірде 6 нұсқа.',
      p2: 'Кез келген сетке салаттар, тоқаштар, самса және компотты арнайы бағамен қосуға болады.',
      cta: 'Сет таңдау',
    },
    menu: {
      title: 'Пешімізде не бар',
      cta: 'Толық мәзір мен бағалар',
      items: [
        ['Бәліштер', 'Тоқ және тәтті, үйдегідей дәм'],
        ['Сеттер', 'Топқа арналған бәліштер мен тоқаштар'],
        ['Таңғы ас', 'Күні бойы, 08:00-ден'],
        ['Нан', 'Күн сайын жаңа'],
        ['Торттар', 'Мерекеге де, жай күнге де'],
        ['Ланчтар', 'Жұмыс жанындағы тоқ түскі ас'],
      ],
    },
    how: {
      title: 'Қалай тапсыруға болады',
      steps: [
        ['Таңдаңыз', 'Мәзірден бәліш, сет немесе торт'],
        ['Жазыңыз', 'WhatsApp-қа: не, қайда және қашан'],
        ['Жылы күйінде алыңыз', 'Жеткіземіз немесе филиалдан аласыз'],
      ],
    },
    br: {
      tag: 'Сізге жақын',
      title: 'Астанада <em>5 филиал</em>',
      p: 'Күн сайын 08:00-ден 21:00-ге дейін. Таңғы асқа, кофеге немесе кешкі асқа бәліш алуға келіңіз.',
      gis: '2ГИС-тегі мекенжайлар',
      taplink: 'Мекенжай мен мәзір',
    },
    foot: 'Tseh Bakery & Coffee · Астана',
  },
  en: {
    meta: { title: 'Tseh Bakery & Coffee — pies straight from the oven, Astana' },
    nav: { order: 'Order' },
    hero: {
      w1: 'PIES',
      w2: 'FROM THE OVEN',
      sub: 'Fresh baking every day, all-day breakfast and coffee. 5 cafés in Astana, open daily 08:00–21:00.',
      cta1: 'Order a pie',
      cta2: 'See the menu',
      hint: 'Scroll — we’ll slice the pie',
    },
    facts: { f1: '15+ kinds of pies', f2: 'Shortcrust pastry', f3: 'Generous fillings', f4: 'Delivery across Astana' },
    mq: ['PIES', 'SAMSA', 'BREAD', 'CAKES', 'BREAKFAST', 'COFFEE', 'LUNCH'],
    sets: {
      tag: 'For guests and parties',
      title: 'Sets <em>from 9,950 ₸</em>',
      p: 'Ready-made sets of pies and mini pastries — for guests, a party or a family table. Better value than ordering separately. 6 options on the menu.',
      p2: 'Add salads, buns, samsa and compote to any set at a special price.',
      cta: 'Choose a set',
    },
    menu: {
      title: 'What’s in our oven',
      cta: 'Full menu and prices',
      items: [
        ['Pies', 'Savoury and sweet, tastes like home'],
        ['Sets', 'Pies and mini pastries for a crowd'],
        ['Breakfast', 'All day, from 08:00'],
        ['Bread', 'Fresh every day'],
        ['Cakes', 'For a party or just because'],
        ['Lunch', 'A proper lunch near work'],
      ],
    },
    how: {
      title: 'How to order',
      steps: [
        ['Choose', 'A pie, set or cake from the menu'],
        ['Message us', 'On WhatsApp: what, where and when'],
        ['Get it warm', 'Delivered, or pick it up at a café'],
      ],
    },
    br: {
      tag: 'Near you',
      title: '5 cafés <em>in Astana</em>',
      p: 'Daily 08:00–21:00. Drop in for breakfast, coffee to go or a pie for dinner.',
      gis: 'Addresses on 2GIS',
      taplink: 'Addresses & menu',
    },
    foot: 'Tseh Bakery & Coffee · Astana',
  },
};

const i18n = createI18n(T);
protoBanner(i18n, 'Tseh Bakery & Coffee');

const HUES = ['#d98b3a', '#9b1d33', '#e8b04b', '#b5651d', '#f2c9a0', '#6b3a1f'];
function render(l) {
  document.querySelectorAll('.js-order, .js-menu').forEach((a) => {
    a.href = TAPLINK;
    a.target = '_blank';
    a.rel = 'noopener';
  });
  const mq = T[l].mq.map((w) => `<span>${w}</span><i>●</i>`).join('');
  document.getElementById('mq').innerHTML = mq + mq + mq;
  document.getElementById('cards').innerHTML = T[l].menu.items
    .map(
      ([t, d], i) =>
        `<article class="card rv in" style="--h:${HUES[i]}"><div class="blob"></div><h3>${t}</h3><p>${d}</p><span>0${i + 1}</span></article>`,
    )
    .join('');
  document.getElementById('how').innerHTML = T[l].how.steps
    .map(([t, d], i) => `<li class="rv in"><b>${i + 1}</b><h3>${t}</h3><p>${d}</p></li>`)
    .join('');
}
i18n.on(render);
i18n.apply();
reveal();

// карточки меню: наклон за курсором
document.addEventListener('pointermove', (e) => {
  const c = e.target.closest?.('.card');
  if (!c) return;
  const r = c.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  c.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
});
document.addEventListener(
  'pointerout',
  (e) => {
    const c = e.target.closest?.('.card');
    if (c && !c.contains(e.relatedTarget)) c.style.transform = '';
  },
  true,
);

// ---------- 3D-пирог ----------
const canvas = document.getElementById('pie');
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
  renderer.shadowMap.enabled = !mobile;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 5.2, 7.4);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight('#fff3e0', '#6b3a1f', 1.1));
  const key = new THREE.DirectionalLight('#ffd9a8', 2.4);
  key.position.set(4, 7, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const rimL = new THREE.DirectionalLight('#ff9a4a', 1.4);
  rimL.position.set(-5, 2, -4);
  scene.add(rimL);

  // текстура решётки (альфа)
  const lc = document.createElement('canvas');
  lc.width = lc.height = 512;
  const lx = lc.getContext('2d');
  lx.fillStyle = '#000';
  lx.fillRect(0, 0, 512, 512);
  lx.fillStyle = '#fff';
  for (let i = 0; i < 7; i++) {
    const p = 40 + i * 72;
    lx.fillRect(p, 0, 34, 512);
    lx.fillRect(0, p, 512, 34);
  }
  const lattice = new THREE.CanvasTexture(lc);

  const R = 1.6;
  const SL = 8;
  const crust = new THREE.MeshStandardMaterial({ color: '#d68a3c', roughness: 0.62 });
  const crustTop = new THREE.MeshStandardMaterial({ color: '#e7a456', roughness: 0.5, alphaMap: lattice, alphaTest: 0.5, side: THREE.DoubleSide });
  const filling = new THREE.MeshStandardMaterial({ color: '#8e1b30', roughness: 0.28, metalness: 0.0 });
  const inner = new THREE.MeshStandardMaterial({ color: '#f1d3a1', roughness: 0.9 });

  function sector(r, a0, a1) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.absarc(0, 0, r, a0, a1, false);
    s.lineTo(0, 0);
    return s;
  }
  function slab(r, a0, a1, depth, mat, y, bevel = 0) {
    const g = new THREE.ExtrudeGeometry(sector(r, a0, a1), {
      depth,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 3,
      curveSegments: 18,
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, y, 0);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / (2 * R) + 0.5, uv.getY(i) / (2 * R) + 0.5);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  const pie = new THREE.Group();
  const slices = [];
  const gap = 0.012;
  for (let i = 0; i < SL; i++) {
    const a0 = (i / SL) * Math.PI * 2 + gap;
    const a1 = ((i + 1) / SL) * Math.PI * 2 - gap;
    const s = new THREE.Group();
    s.add(slab(R, a0, a1, 0.42, crust, 0, 0.04));
    s.add(slab(R - 0.12, a0 + 0.02, a1 - 0.02, 0.1, inner, 0.36));
    s.add(slab(R - 0.14, a0 + 0.02, a1 - 0.02, 0.06, filling, 0.44));
    s.add(slab(R - 0.08, a0, a1, 0.05, crustTop, 0.52));
    // бортик
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R - 0.05, 0.11, 10, 24, a1 - a0), crust);
    rim.rotation.x = Math.PI / 2;
    rim.rotation.z = -a1;
    rim.position.y = 0.5;
    rim.castShadow = true;
    s.add(rim);
    const mid = (a0 + a1) / 2;
    s.userData.dir = new THREE.Vector3(Math.cos(mid), 0, -Math.sin(mid));
    pie.add(s);
    slices.push(s);
  }
  pie.rotation.x = 0.25;
  scene.add(pie);

  // тарелка
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.2, 0.12, 64),
    new THREE.MeshPhysicalMaterial({ color: '#fbf6ee', roughness: 0.25, clearcoat: 1 }),
  );
  plate.position.y = -0.08;
  plate.receiveShadow = true;
  pie.add(plate);

  // пар
  const sc = document.createElement('canvas');
  sc.width = sc.height = 64;
  const sx = sc.getContext('2d');
  const gr = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,.9)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  sx.fillStyle = gr;
  sx.fillRect(0, 0, 64, 64);
  const NS = 40;
  const sp = new Float32Array(NS * 3);
  const seeds = Array.from({ length: NS }, () => Math.random());
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const steam = new THREE.Points(
    sg,
    new THREE.PointsMaterial({ size: 0.9, map: new THREE.CanvasTexture(sc), transparent: true, opacity: 0.35, depthWrite: false }),
  );
  scene.add(steam);

  const hero = document.getElementById('hero');
  const facts = [...document.querySelectorAll('.facts li')];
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
    camera.position.z = w / h < 0.8 ? 10.5 : 7.4;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  let p = 0;
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!onScreen(renderer.domElement)) return;
    const dt = Math.min(clock.getDelta(), 0.5);
    const t = clock.elapsedTime;
    const r = hero.getBoundingClientRect();
    const target = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    p += (target - p) * (1 - Math.exp(-dt * 5));
    if (r.bottom < -50) return;
    const e = p < 0.15 ? 0 : Math.min(1, (p - 0.15) / 0.6);
    const ease = e * e * (3 - 2 * e);
    slices.forEach((s, i) => {
      s.position.copy(s.userData.dir).multiplyScalar(ease * (0.42 + (i % 2) * 0.16));
      s.position.y = ease * (0.25 + Math.sin(i * 1.7) * 0.12);
      s.rotation.x = s.userData.dir.z * ease * 0.25;
      s.rotation.z = -s.userData.dir.x * ease * 0.25;
    });
    pie.rotation.y = t * 0.18 + p * 2.4 + mx * 0.3;
    pie.rotation.x = 0.25 + my * 0.15 + ease * 0.2;
    for (let i = 0; i < NS; i++) {
      const k = (seeds[i] + t * 0.12) % 1;
      sp[i * 3] = Math.sin(seeds[i] * 40 + t * 0.7) * (0.4 + k * 0.9);
      sp[i * 3 + 1] = 0.6 + k * 3;
      sp[i * 3 + 2] = Math.cos(seeds[i] * 60 + t * 0.5) * (0.4 + k * 0.6);
    }
    sg.attributes.position.needsUpdate = true;
    steam.material.opacity = 0.35 * (1 - ease);
    facts.forEach((f, i) => f.classList.toggle('on', ease > 0.35 + i * 0.12));
    document.body.classList.toggle('sliced', ease > 0.2);
    renderer.render(scene, camera);
  })();
}
