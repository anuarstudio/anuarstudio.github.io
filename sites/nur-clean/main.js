import '../../shared/base.css';
import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { onScreen } from '../../shared/perf.js';
import { wa } from '../../shared/config.js';

const PHONE = '77077517008';

const T = {
  ru: {
    meta: { title: 'Nur Cleaning — клининг и химчистка в Астане 24/7' },
    nav: { cta: 'WhatsApp' },
    hero: {
      eyebrow: 'Клининг · химчистка · Астана',
      title: 'Чистота<br/><em>без стресса</em>',
      sub: '6 лет опыта и 23 000 клиентов. Работаем 24/7: вы занимаетесь своими делами, мы — чистотой.',
      cta1: 'Рассчитать уборку',
      cta2: 'До и после',
      hint: 'Проведите пальцем — протрите экран',
    },
    stats: { s1: 'лет опыта', s2: 'клиентов доверяют', s3: 'на связи без выходных' },
    srv: {
      title: 'Что мы делаем',
      items: [
        ['Уборка квартир и домов', 'Поддерживающая и генеральная — от пыли на люстре до плинтусов.'],
        ['Химчистка мягкой мебели', 'Диваны, кресла, матрасы: убираем пятна и запах, освежаем цвет.'],
        ['Срочно, 24/7', 'Нужно сегодня вечером или ночью? Пишите — подберём время.'],
      ],
    },
    ba: { title: 'До и после', p: 'Потяните ползунок. Так обычно выглядит диван до нашего приезда — и после.', before: 'до', after: 'после' },
    proc: {
      title: 'Как всё проходит',
      steps: [
        ['Заявка', 'Пишете в WhatsApp, что нужно убрать'],
        ['Расчёт', 'Уточняем детали и называем цену'],
        ['Приезд', 'Приезжаем в удобное время со своими средствами'],
        ['Результат', 'Принимаете работу — и выдыхаете'],
      ],
    },
    calc: {
      title: 'Рассчитать уборку',
      p: 'Выберите параметры — мы получим их в WhatsApp и назовём точную цену.',
      type: 'Что нужно',
      types: ['Уборка', 'Генеральная', 'Химчистка мебели'],
      rooms: 'Комнат',
      extra: 'Дополнительно',
      extras: ['Диван', 'Матрас', 'Кресла', 'Ковёр', 'Окна'],
      date: 'Желаемая дата',
      send: 'Отправить в WhatsApp',
      msg: 'Здравствуйте! Хочу заказать: {type}. Комнат: {rooms}. Дополнительно: {extra}. Дата: {date}.',
      none: 'нет',
      any: 'любая',
    },
    foot: 'Nur Cleaning · Астана',
  },
  kz: {
    meta: { title: 'Nur Cleaning — Астанадағы клининг және химтазалау 24/7' },
    nav: { cta: 'WhatsApp' },
    hero: {
      eyebrow: 'Клининг · химтазалау · Астана',
      title: 'Күйзеліссіз<br/><em>тазалық</em>',
      sub: '6 жылдық тәжірибе және 23 000 клиент. Тәулік бойы жұмыс істейміз: сіз өз ісіңізбен, біз тазалықпен айналысамыз.',
      cta1: 'Жинауды есептеу',
      cta2: 'Дейін және кейін',
      hint: 'Саусақпен сүртіп, экранды тазалаңыз',
    },
    stats: { s1: 'жыл тәжірибе', s2: 'клиент сенеді', s3: 'демалыссыз байланыста' },
    srv: {
      title: 'Не істейміз',
      items: [
        ['Пәтер мен үй жинау', 'Күнделікті және жалпы жинау — люстрадағы шаңнан плинтусқа дейін.'],
        ['Жұмсақ жиһазды химтазалау', 'Диван, кресло, матрас: дақ пен иісті кетіріп, түсін жаңартамыз.'],
        ['Шұғыл, 24/7', 'Бүгін кешке не түнде керек пе? Жазыңыз — уақыт табамыз.'],
      ],
    },
    ba: { title: 'Дейін және кейін', p: 'Жүгірткіні тартыңыз. Диван біз келгенге дейін және кейін осылай көрінеді.', before: 'дейін', after: 'кейін' },
    proc: {
      title: 'Бәрі қалай өтеді',
      steps: [
        ['Өтінім', 'WhatsApp-қа не жинау керегін жазасыз'],
        ['Есептеу', 'Толығырақ нақтылап, бағасын айтамыз'],
        ['Келу', 'Ыңғайлы уақытта өз құралдарымызбен келеміз'],
        ['Нәтиже', 'Жұмысты қабылдап, тыныстайсыз'],
      ],
    },
    calc: {
      title: 'Жинауды есептеу',
      p: 'Параметрлерді таңдаңыз — біз оларды WhatsApp-та алып, нақты бағасын айтамыз.',
      type: 'Не керек',
      types: ['Жинау', 'Жалпы жинау', 'Жиһаз химтазалауы'],
      rooms: 'Бөлме саны',
      extra: 'Қосымша',
      extras: ['Диван', 'Матрас', 'Кресло', 'Кілем', 'Терезе'],
      date: 'Қалаған күн',
      send: 'WhatsApp-қа жіберу',
      msg: 'Сәлеметсіз бе! Тапсырыс: {type}. Бөлме: {rooms}. Қосымша: {extra}. Күні: {date}.',
      none: 'жоқ',
      any: 'кез келген',
    },
    foot: 'Nur Cleaning · Астана',
  },
  en: {
    meta: { title: 'Nur Cleaning — cleaning & upholstery care in Astana, 24/7' },
    nav: { cta: 'WhatsApp' },
    hero: {
      eyebrow: 'Cleaning · upholstery · Astana',
      title: 'Clean,<br/><em>stress-free</em>',
      sub: '6 years of experience and 23,000 clients. We work 24/7: you get on with your day, we take care of the cleaning.',
      cta1: 'Get a quote',
      cta2: 'Before & after',
      hint: 'Swipe to wipe the screen clean',
    },
    stats: { s1: 'years of experience', s2: 'clients trust us', s3: 'available every day' },
    srv: {
      title: 'What we do',
      items: [
        ['Apartments & houses', 'Regular and deep cleaning — from the chandelier to the skirting boards.'],
        ['Upholstery cleaning', 'Sofas, armchairs, mattresses: stains and odours out, colour refreshed.'],
        ['Urgent, 24/7', 'Need it tonight? Message us and we’ll find a slot.'],
      ],
    },
    ba: { title: 'Before & after', p: 'Drag the slider. This is how a sofa usually looks before we arrive — and after.', before: 'before', after: 'after' },
    proc: {
      title: 'How it works',
      steps: [
        ['Request', 'Tell us on WhatsApp what needs cleaning'],
        ['Quote', 'We clarify the details and give a price'],
        ['Visit', 'We come at a time that suits you, with our own supplies'],
        ['Result', 'You check the work — and relax'],
      ],
    },
    calc: {
      title: 'Get a quote',
      p: 'Pick the options — we’ll receive them on WhatsApp and reply with an exact price.',
      type: 'Service',
      types: ['Cleaning', 'Deep cleaning', 'Upholstery'],
      rooms: 'Rooms',
      extra: 'Extras',
      extras: ['Sofa', 'Mattress', 'Armchairs', 'Carpet', 'Windows'],
      date: 'Preferred date',
      send: 'Send to WhatsApp',
      msg: 'Hello! I’d like to order: {type}. Rooms: {rooms}. Extras: {extra}. Date: {date}.',
      none: 'none',
      any: 'any',
    },
    foot: 'Nur Cleaning · Astana',
  },
};

const i18n = createI18n(T);
protoBanner(i18n, 'Nur Cleaning');

const ICONS = [
  '<svg viewBox="0 0 48 48"><path d="M8 40V20L24 8l16 12v20H30V28H18v12z"/></svg>',
  '<svg viewBox="0 0 48 48"><path d="M6 34V24a4 4 0 0 1 8 0v2h20v-2a4 4 0 0 1 8 0v10zM12 20v-6a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v6M10 34v5M38 34v5"/></svg>',
  '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16"/><path d="M24 14v10l7 5"/></svg>',
];
let state = { type: 0, rooms: 1, extra: new Set() };

function render(l) {
  const d = T[l];
  document.querySelectorAll('.js-wa').forEach((a) => {
    a.href = wa(PHONE);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  document.getElementById('srv').innerHTML = d.srv.items
    .map(([t, p], i) => `<article class="rv in"><div class="ic">${ICONS[i]}</div><h3>${t}</h3><p>${p}</p></article>`)
    .join('');
  document.getElementById('proc').innerHTML = d.proc.steps
    .map(([t, p], i) => `<li class="rv in"><b>0${i + 1}</b><h3>${t}</h3><p>${p}</p></li>`)
    .join('');
  document.getElementById('segType').innerHTML = d.calc.types
    .map((t, i) => `<button type="button" data-v="${i}" class="${state.type === i ? 'on' : ''}">${t}</button>`)
    .join('');
  document.getElementById('segRooms').innerHTML = ['1', '2', '3', '4', '5+']
    .map((t, i) => `<button type="button" data-v="${i + 1}" class="${state.rooms === i + 1 ? 'on' : ''}">${t}</button>`)
    .join('');
  document.getElementById('chips').innerHTML = d.calc.extras
    .map((t, i) => `<button type="button" data-v="${i}" class="${state.extra.has(i) ? 'on' : ''}">${t}</button>`)
    .join('');
}
i18n.on(render);
i18n.apply();
reveal();

document.getElementById('segType').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  state.type = +b.dataset.v;
  render(i18n.lang);
});
document.getElementById('segRooms').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  state.rooms = +b.dataset.v;
  render(i18n.lang);
});
document.getElementById('chips').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const v = +b.dataset.v;
  state.extra.has(v) ? state.extra.delete(v) : state.extra.add(v);
  render(i18n.lang);
});
document.getElementById('calcForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = T[i18n.lang].calc;
  const extra = [...state.extra].map((i) => d.extras[i]).join(', ') || d.none;
  const date = document.getElementById('cDate').value || d.any;
  const msg = d.msg
    .replace('{type}', d.types[state.type])
    .replace('{rooms}', state.rooms === 5 ? '5+' : state.rooms)
    .replace('{extra}', extra)
    .replace('{date}', date);
  window.open(wa(PHONE, msg), '_blank', 'noopener');
});

// счётчики
const cio = new IntersectionObserver((es) =>
  es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const to = +el.dataset.count;
    const suf = el.dataset.suf || '';
    const s = performance.now();
    const step = (n) => {
      const k = Math.min(1, (n - s) / 1200);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    cio.unobserve(el);
  }),
);
document.querySelectorAll('[data-count]').forEach((el) => cio.observe(el));

// ---------- До/после ----------
const box = document.getElementById('baBox');
const before = document.getElementById('baBefore');
const handle = document.getElementById('baHandle');
function setBA(x) {
  const r = box.getBoundingClientRect();
  const k = Math.min(0.97, Math.max(0.03, (x - r.left) / r.width));
  before.style.clipPath = `inset(0 ${100 - k * 100}% 0 0)`;
  handle.style.left = k * 100 + '%';
}
let baDrag = false;
box.addEventListener('pointerdown', (e) => {
  baDrag = true;
  box.setPointerCapture(e.pointerId);
  setBA(e.clientX);
});
box.addEventListener('pointermove', (e) => baDrag && setBA(e.clientX));
box.addEventListener('pointerup', () => (baDrag = false));
requestAnimationFrame(() => setBA(box.getBoundingClientRect().left + box.clientWidth * 0.55));

// ---------- «Грязный» экран, который протирается ----------
const dirt = document.getElementById('dirt');
const dx = dirt.getContext('2d');
function paintDirt() {
  const w = (dirt.width = dirt.clientWidth * Math.min(devicePixelRatio, 1.5));
  const h = (dirt.height = dirt.clientHeight * Math.min(devicePixelRatio, 1.5));
  dx.globalCompositeOperation = 'source-over';
  dx.fillStyle = 'rgba(146, 128, 98, 0.78)';
  dx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    const a = Math.random() * 0.25;
    dx.fillStyle = Math.random() > 0.5 ? `rgba(80,64,40,${a})` : `rgba(210,195,160,${a})`;
    const r = Math.random() * 3 * (w / 900) + 0.5;
    dx.beginPath();
    dx.arc(Math.random() * w, Math.random() * h, r, 0, 7);
    dx.fill();
  }
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = (40 + Math.random() * 140) * (w / 1200);
    const g = dx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(90,72,45,.35)');
    g.addColorStop(1, 'rgba(90,72,45,0)');
    dx.fillStyle = g;
    dx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
paintDirt();
let wiped = 0;
function wipe(x, y, r, user = false) {
  const s = dirt.width / dirt.clientWidth;
  dx.globalCompositeOperation = 'destination-out';
  const g = dx.createRadialGradient(x * s, y * s, 0, x * s, y * s, r * s);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.6, 'rgba(0,0,0,.9)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  dx.fillStyle = g;
  dx.beginPath();
  dx.arc(x * s, y * s, r * s, 0, 7);
  dx.fill();
  if (user && ++wiped > 160) dirt.classList.add('gone');
}
let last = null;
dirt.addEventListener('pointermove', (e) => {
  const r = dirt.getBoundingClientRect();
  const p = { x: e.clientX - r.left, y: e.clientY - r.top };
  if (last) {
    const d = Math.hypot(p.x - last.x, p.y - last.y);
    for (let i = 0; i < d; i += 12) wipe(last.x + ((p.x - last.x) * i) / d, last.y + ((p.y - last.y) * i) / d, 70, true);
  }
  last = p;
});
dirt.addEventListener('pointerleave', () => (last = null));
// авто-протирка «скребком» по диагонали
setTimeout(() => {
  const w = dirt.clientWidth;
  const h = dirt.clientHeight;
  const pts = [];
  const rows = 4;
  for (let i = 0; i <= rows; i++) {
    const y = (h * (i + 0.5)) / (rows + 1);
    pts.push([i % 2 ? w * 1.05 : -w * 0.05, y - h * 0.08], [i % 2 ? -w * 0.05 : w * 1.05, y + h * 0.08]);
  }
  let seg = 0;
  let k = 0;
  const run = () => {
    if (seg >= pts.length - 1) {
      setTimeout(() => dirt.classList.add('gone'), 1800);
      return;
    }
    const [x0, y0] = pts[seg];
    const [x1, y1] = pts[seg + 1];
    for (let j = 0; j < 3; j++) {
      k += 0.025;
      wipe(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, Math.max(w, h) * 0.09);
    }
    if (k >= 1) {
      k = 0;
      seg++;
    }
    requestAnimationFrame(run);
  };
  run();
}, 900);

// ---------- 3D-пузыри ----------
const cv = document.getElementById('bubbles');
const mobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: devicePixelRatio < 2, alpha: true });
} catch (e) {
  cv.remove();
}
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
  const scene = new THREE.Scene();
  // цветное окружение — чтобы мыльная плёнка переливалась
  const ec = document.createElement('canvas');
  ec.width = 512;
  ec.height = 256;
  const ex = ec.getContext('2d');
  const eg = ex.createLinearGradient(0, 0, 512, 0);
  ['#6ef0cf', '#ffffff', '#ff9fd0', '#8fd3ff', '#ffffff', '#ffe08a', '#6ef0cf'].forEach((c, i, a) => eg.addColorStop(i / (a.length - 1), c));
  ex.fillStyle = eg;
  ex.fillRect(0, 0, 512, 256);
  const vg = ex.createLinearGradient(0, 0, 0, 256);
  vg.addColorStop(0, 'rgba(255,255,255,.9)');
  vg.addColorStop(0.5, 'rgba(255,255,255,0)');
  vg.addColorStop(1, 'rgba(6,43,44,.6)');
  ex.fillStyle = vg;
  ex.fillRect(0, 0, 512, 256);
  const envTex = new THREE.CanvasTexture(ec);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  scene.environment = new THREE.PMREMGenerator(renderer).fromEquirectangular(envTex).texture;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 12;
  const mat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    metalness: 0,
    roughness: 0.02,
    iridescence: 1,
    iridescenceIOR: 1.33,
    iridescenceThicknessRange: [120, 800],
    transparent: true,
    opacity: 0.38,
    envMapIntensity: 1.4,
    side: THREE.DoubleSide,
  });
  const geo = new THREE.SphereGeometry(1, 40, 28);
  const N = mobile ? 14 : 24;
  const items = [];
  const spawn = (b, initial) => {
    b.r = 0.35 + Math.random() * 1.1;
    b.x = (Math.random() - 0.5) * 18;
    b.y = initial ? (Math.random() - 0.5) * 12 : -8 - Math.random() * 3;
    b.z = (Math.random() - 0.5) * 6;
    b.v = 0.4 + Math.random() * 0.7;
    b.ph = Math.random() * 6;
    b.pop = 0;
    b.m.visible = true;
  };
  for (let i = 0; i < N; i++) {
    const b = { m: new THREE.Mesh(geo, mat) };
    spawn(b, true);
    items.push(b);
    scene.add(b.m);
  }
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9, 9);
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointerdown', (e) => {
    if (!dirt.classList.contains('gone') || e.target.closest('a,button')) return;
    const r = cv.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(items.map((b) => b.m))[0];
    if (hit) {
      const b = items.find((q) => q.m === hit.object);
      b.pop = 0.001;
    }
  });
  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  });
  const resize = () => {
    renderer.setSize(cv.clientWidth, cv.clientHeight, false);
    camera.aspect = cv.clientWidth / cv.clientHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!onScreen(renderer.domElement)) return;
    if (hero.getBoundingClientRect().bottom < 0) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    for (const b of items) {
      if (b.pop > 0) {
        b.pop += dt * 6;
        b.m.scale.setScalar(b.r * (1 + b.pop * 0.6));
        mat.opacity = 0.38;
        if (b.pop > 1) spawn(b, false);
        continue;
      }
      b.y += b.v * dt;
      b.x += Math.sin(t * 0.8 + b.ph) * 0.004 + mouse.x * 0.003 * (b.z + 4);
      if (b.y > 8 + b.r) spawn(b, false);
      b.m.position.set(b.x, b.y, b.z);
      b.m.scale.set(b.r * (1 + Math.sin(t * 3 + b.ph) * 0.03), b.r * (1 - Math.sin(t * 3 + b.ph) * 0.03), b.r);
      b.m.rotation.y = t * 0.3 + b.ph;
    }
    camera.position.x += (mouse.x * 0.8 - camera.position.x) * 0.05;
    camera.position.y += (mouse.y * 0.5 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  })();
}
