import '../../shared/base.css';
import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { onScreen } from '../../shared/perf.js';
import { wa } from '../../shared/config.js';

// WhatsApp из шапки Instagram (в 2ГИС указан другой номер: +7 701 909 77 17)
const PHONE = '77019001767';

const T = {
  ru: {
    meta: { title: 'Dacar Detailing — детейлинг-центр, Астана' },
    nav: { services: 'Услуги', about: 'О центре', book: 'Запись', cta: 'Узнать стоимость' },
    hero: {
      eyebrow: 'Детейлинг-центр · Астана',
      title: 'Ваш автомобиль<br/>как <em>новый</em>',
      sub: 'Бронепленка, полировка, тонировка и химчистка. Больше 16 лет опыта.',
      cta1: 'Узнать стоимость',
      cta2: 'Услуги',
    },
    cfg: {
      color: 'Цвет',
      finish: 'Покрытие',
      weather: 'Погода',
      colors: ['Красный', 'Жемчужный', 'Чёрный', 'Синий', 'Графит', 'Оранжевый'],
      finishes: ['Глянец', 'Сатин', 'Мат'],
      wx: ['Ясно', 'Дождь', 'Дождь + защита'],
    },
    svc: {
      title: 'Чем занимаемся',
      items: [
        ['🛡️', 'Бронепленка', 'Защита кузова от сколов и царапин.'],
        ['✨', 'Полировка', 'Возвращаем кузову глубину и блеск.'],
        ['🕶️', 'Тонировка', 'Комфорт и приватность в салоне.'],
        ['🧼', 'Химчистка', 'Чистый салон: сиденья, потолок, ковры.'],
      ],
    },
    about: {
      title: 'Больше 16 лет<br/>в детейлинге',
      p: 'Dacar Detailing — детейлинг-центр в Астане. Официальный представитель CarPro.',
      s1: 'лет опыта',
      s2: 'рейтинг в 2ГИС',
      s3: 'официальный представитель',
    },
    steps: {
      title: 'Как всё проходит',
      items: [
        ['Пишете в WhatsApp', 'называете марку авто и что нужно сделать'],
        ['Осмотр', 'мастер оценивает состояние кузова и салона'],
        ['Работа и выдача', 'сроки и стоимость согласуем заранее'],
      ],
    },
    book: {
      title: 'Узнать стоимость',
      p: 'Выберите услугу и тип кузова — отправим запрос в WhatsApp, менеджер ответит.',
      car: 'Марка и модель',
      cls: 'Кузов',
      clss: ['Седан', 'Кроссовер', 'Внедорожник', 'Купе', 'Минивэн'],
      svc: 'Что нужно сделать',
      svcs: ['Бронепленка', 'Полировка', 'Тонировка', 'Химчистка', 'Пока не знаю'],
      send: 'Отправить в WhatsApp',
      msg: 'Здравствуйте! Хочу узнать стоимость в Dacar Detailing. Авто: {car}. Кузов: {cls}. Услуга: {svc}.',
    },
    visit: {
      title: 'Где мы',
      addr: 'Астана, пр. Абая, 8, ЖК «Столичный»',
      note: 'График работы уточняйте при записи.',
      wa: 'Написать в WhatsApp',
      gis: 'Открыть в 2ГИС',
    },
    foot: 'Dacar Detailing · Астана',
  },
  kz: {
    meta: { title: 'Dacar Detailing — детейлинг-орталық, Астана' },
    nav: { services: 'Қызметтер', about: 'Орталық туралы', book: 'Жазылу', cta: 'Құнын білу' },
    hero: {
      eyebrow: 'Детейлинг-орталық · Астана',
      title: 'Көлігіңіз<br/><em>жаңадай</em> болады',
      sub: 'Бронепленка, жылтырату, тонировка және химиялық тазалау. 16 жылдан астам тәжірибе.',
      cta1: 'Құнын білу',
      cta2: 'Қызметтер',
    },
    cfg: {
      color: 'Түс',
      finish: 'Жабын',
      weather: 'Ауа райы',
      colors: ['Қызыл', 'Інжу', 'Қара', 'Көк', 'Графит', 'Қызғылт сары'],
      finishes: ['Жылтыр', 'Сатин', 'Мат'],
      wx: ['Ашық', 'Жаңбыр', 'Жаңбыр + қорғаныс'],
    },
    svc: {
      title: 'Немен айналысамыз',
      items: [
        ['🛡️', 'Бронепленка', 'Кузовты шағылу мен сызаттан қорғау.'],
        ['✨', 'Жылтырату', 'Кузовқа тереңдік пен жылтыр қайтарамыз.'],
        ['🕶️', 'Тонировка', 'Салондағы жайлылық пен жекелік.'],
        ['🧼', 'Химиялық тазалау', 'Таза салон: орындықтар, төбе, кілемдер.'],
      ],
    },
    about: {
      title: 'Детейлингте<br/>16 жылдан астам',
      p: 'Dacar Detailing — Астанадағы детейлинг-орталық. CarPro ресми өкілі.',
      s1: 'жыл тәжірибе',
      s2: '2ГИС рейтингі',
      s3: 'ресми өкіл',
    },
    steps: {
      title: 'Бәрі қалай өтеді',
      items: [
        ['WhatsApp-қа жазасыз', 'көлік маркасын және не істеу керегін айтасыз'],
        ['Қарап шығу', 'шебер кузов пен салонның жағдайын бағалайды'],
        ['Жұмыс және беру', 'мерзім мен құнын алдын ала келісеміз'],
      ],
    },
    book: {
      title: 'Құнын білу',
      p: 'Қызмет пен кузов түрін таңдаңыз — сұрауды WhatsApp-қа жібереміз, менеджер жауап береді.',
      car: 'Марка және модель',
      cls: 'Кузов',
      clss: ['Седан', 'Кроссовер', 'Джип', 'Купе', 'Минивэн'],
      svc: 'Не істеу керек',
      svcs: ['Бронепленка', 'Жылтырату', 'Тонировка', 'Химиялық тазалау', 'Әзірге білмеймін'],
      send: 'WhatsApp-қа жіберу',
      msg: 'Сәлеметсіз бе! Dacar Detailing-те құнын білгім келеді. Көлік: {car}. Кузов: {cls}. Қызмет: {svc}.',
    },
    visit: {
      title: 'Біз қайдамыз',
      addr: 'Астана, Абай даңғылы, 8, «Столичный» ТК',
      note: 'Жұмыс кестесін жазылғанда нақтылаңыз.',
      wa: 'WhatsApp-қа жазу',
      gis: '2ГИС-те ашу',
    },
    foot: 'Dacar Detailing · Астана',
  },
  en: {
    meta: { title: 'Dacar Detailing — detailing centre in Astana' },
    nav: { services: 'Services', about: 'About', book: 'Booking', cta: 'Get a quote' },
    hero: {
      eyebrow: 'Detailing centre · Astana',
      title: 'Your car,<br/>like <em>new</em> again',
      sub: 'Paint protection film, polishing, window tint and interior cleaning. 16+ years of experience.',
      cta1: 'Get a quote',
      cta2: 'Services',
    },
    cfg: {
      color: 'Colour',
      finish: 'Finish',
      weather: 'Weather',
      colors: ['Red', 'Pearl', 'Black', 'Blue', 'Graphite', 'Orange'],
      finishes: ['Gloss', 'Satin', 'Matte'],
      wx: ['Clear', 'Rain', 'Rain + shield'],
    },
    svc: {
      title: 'What we do',
      items: [
        ['🛡️', 'Protective film', 'Shields the body from chips and scratches.'],
        ['✨', 'Polishing', 'Brings back depth and shine to the paint.'],
        ['🕶️', 'Window tint', 'Comfort and privacy inside the car.'],
        ['🧼', 'Interior cleaning', 'A clean cabin: seats, headliner, carpets.'],
      ],
    },
    about: {
      title: '16+ years<br/>in detailing',
      p: 'Dacar Detailing is a detailing centre in Astana. Official CarPro representative.',
      s1: 'years of experience',
      s2: 'rating on 2GIS',
      s3: 'official representative',
    },
    steps: {
      title: 'How it goes',
      items: [
        ['Message on WhatsApp', 'tell us the car and what you need'],
        ['Inspection', 'a specialist checks the body and interior'],
        ['Work and handover', 'we agree timing and cost upfront'],
      ],
    },
    book: {
      title: 'Get a quote',
      p: 'Pick a service and body type — we’ll send the request to WhatsApp and a manager will reply.',
      car: 'Make and model',
      cls: 'Body type',
      clss: ['Sedan', 'Crossover', 'SUV', 'Coupe', 'Minivan'],
      svc: 'What do you need',
      svcs: ['Protective film', 'Polishing', 'Window tint', 'Interior cleaning', 'Not sure yet'],
      send: 'Send to WhatsApp',
      msg: 'Hello! I’d like a quote at Dacar Detailing. Car: {car}. Body type: {cls}. Service: {svc}.',
    },
    visit: {
      title: 'Find us',
      addr: 'Astana, 8 Abay Ave, Stolichny residential complex',
      note: 'Please ask about working hours when you book.',
      wa: 'Message on WhatsApp',
      gis: 'Open in 2GIS',
    },
    foot: 'Dacar Detailing · Astana',
  },
};

const i18n = createI18n(T);
protoBanner(i18n, 'Dacar Detailing');

const COLORS = ['#d8232a', '#f2f1ec', '#101114', '#1f4fff', '#4a4f57', '#ff7a3d'];
const FINISH = [
  { rough: 0.12, cc: 1, ccr: 0.04 },
  { rough: 0.36, cc: 0.45, ccr: 0.28 },
  { rough: 0.78, cc: 0, ccr: 0.5 },
];
const sel = { c: 0, f: 0, w: 0 };

const seg = (id, labels, key) => {
  const el = document.getElementById(id);
  el.innerHTML = labels.map((l, i) => `<button type="button" data-i="${i}" class="${sel[key] === i ? 'on' : ''}">${l}</button>`).join('');
};
function render(l) {
  const d = T[l];
  document.getElementById('sw').innerHTML = COLORS.map(
    (c, i) => `<button type="button" data-i="${i}" class="${sel.c === i ? 'on' : ''}" style="--c:${c}" aria-label="${d.cfg.colors[i]}"></button>`,
  ).join('');
  seg('fin', d.cfg.finishes, 'f');
  seg('wx', d.cfg.wx, 'w');
  document.getElementById('cfgName').textContent = `${d.cfg.colors[sel.c]} · ${d.cfg.finishes[sel.f]}`;
  document.getElementById('cards').innerHTML = d.svc.items
    .map(([ic, t, p]) => `<article class="rv in"><b>${ic}</b><h3>${t}</h3><p>${p}</p></article>`)
    .join('');
  document.getElementById('steps').innerHTML = d.steps.items
    .map(([t, p], i) => `<li class="rv in"><b>0${i + 1}</b><h3>${t}</h3><p>${p}</p></li>`)
    .join('');
  const fill = (id, arr) => {
    const s = document.getElementById(id);
    const v = Math.max(0, s.selectedIndex);
    s.innerHTML = arr.map((f, i) => `<option value="${i}">${f}</option>`).join('');
    s.selectedIndex = v;
  };
  fill('fCls', d.book.clss);
  fill('fSvc', d.book.svcs);
}
i18n.on(render);
i18n.apply();
reveal();

for (const [id, key] of [['sw', 'c'], ['fin', 'f'], ['wx', 'w']]) {
  document.getElementById(id).addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    sel[key] = +b.dataset.i;
    render(i18n.lang);
  });
}

document.getElementById('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = T[i18n.lang].book;
  const msg = d.msg
    .replace('{car}', document.getElementById('fCar').value.trim() || '—')
    .replace('{cls}', d.clss[document.getElementById('fCls').value])
    .replace('{svc}', d.svcs[document.getElementById('fSvc').value]);
  window.open(wa(PHONE, msg), '_blank', 'noopener');
});

// ---------- 3D-машина ----------
const canvas = document.getElementById('car');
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
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.9;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const key = new THREE.DirectionalLight('#ffffff', 2.4);
  key.position.set(4, 7, 5);
  const rim = new THREE.PointLight('#ff7a3d', 60, 18);
  rim.position.set(-5, 2.2, -3);
  scene.add(key, rim, new THREE.AmbientLight('#8a93ad', 0.35));

  const paint = new THREE.MeshPhysicalMaterial({ color: COLORS[0], roughness: 0.12, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.04 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#0a0d14', roughness: 0.05, metalness: 0.9, clearcoat: 1 });
  const dark = new THREE.MeshStandardMaterial({ color: '#08090c', roughness: 0.7 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#cfd5df', roughness: 0.2, metalness: 1 });

  const car = new THREE.Group();
  // кузов — боковой профиль, выдавленный в ширину
  const sh = new THREE.Shape();
  sh.moveTo(-2.2, 0.3);
  sh.lineTo(-2.2, 0.72);
  sh.quadraticCurveTo(-2.18, 0.86, -1.9, 0.9);
  sh.lineTo(-1.35, 0.95);
  sh.bezierCurveTo(-1.0, 1.0, -0.8, 1.42, -0.3, 1.45);
  sh.lineTo(0.35, 1.45);
  sh.bezierCurveTo(0.75, 1.44, 1.0, 1.05, 1.25, 0.95);
  sh.lineTo(1.9, 0.82);
  sh.quadraticCurveTo(2.2, 0.76, 2.2, 0.5);
  sh.lineTo(2.2, 0.3);
  sh.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 8, curveSegments: 28 });
  bodyGeo.translate(0, 0, -0.75);
  const body = new THREE.Mesh(bodyGeo, paint);
  car.add(body);

  const gs = new THREE.Shape();
  gs.moveTo(-1.15, 1.0);
  gs.bezierCurveTo(-0.9, 1.03, -0.75, 1.33, -0.32, 1.36);
  gs.lineTo(0.33, 1.36);
  gs.bezierCurveTo(0.68, 1.35, 0.88, 1.07, 1.08, 1.0);
  gs.closePath();
  const glassGeo = new THREE.ExtrudeGeometry(gs, { depth: 1.77, bevelEnabled: false, curveSegments: 20 });
  glassGeo.translate(0, 0, -0.885);
  car.add(new THREE.Mesh(glassGeo, glassMat));

  // колёса
  const tireGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.34, 40).rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.36, 32).rotateX(Math.PI / 2);
  const wheels = [];
  [
    [-1.42, -1],
    [-1.42, 1],
    [1.38, -1],
    [1.38, 1],
  ].forEach(([x, s]) => {
    const w = new THREE.Group();
    w.add(new THREE.Mesh(tireGeo, dark), new THREE.Mesh(rimGeo, chrome));
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.05), dark);
      sp.rotation.z = (i / 5) * Math.PI * 2 + Math.PI / 5;
      sp.position.z = s * 0.185;
      w.add(sp);
    }
    w.position.set(x, 0.42, s * 0.67);
    car.add(w);
    wheels.push(w);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), dark);
    arch.position.set(x, 0.44, s * 0.8785);
    if (s < 0) arch.rotation.y = Math.PI;
    car.add(arch);
  });

  // фары и решётка
  const headMat = new THREE.MeshBasicMaterial({ color: '#dff6ff' });
  const tailMat = new THREE.MeshBasicMaterial({ color: '#ff2a2a' });
  [-1, 1].forEach((s) => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.4), headMat);
    h.position.set(2.3, 0.74, s * 0.55);
    car.add(h);
  });
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 1.4), tailMat);
  tail.position.set(-2.33, 0.8, 0);
  car.add(tail);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.8), dark);
  grille.position.set(2.31, 0.5, 0);
  car.add(grille);
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 1.5), dark);
  splitter.position.set(2.25, 0.3, 0);
  car.add(splitter);

  car.position.y = 0.02;
  scene.add(car);

  // пол и кольца
  const floor = new THREE.Mesh(new THREE.CircleGeometry(5.2, 64), new THREE.MeshStandardMaterial({ color: '#0f1116', roughness: 0.55, metalness: 0.4 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  [3.1, 4.1].forEach((r, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 120), new THREE.MeshBasicMaterial({ color: '#ff7a3d', transparent: true, opacity: 0.8 - i * 0.4 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.005;
    scene.add(ring);
  });

  // защитный купол
  const hex = document.createElement('canvas');
  hex.width = hex.height = 128;
  const hx = hex.getContext('2d');
  hx.strokeStyle = '#ffb27a';
  hx.lineWidth = 3;
  for (let row = -1; row < 4; row++) {
    for (let col = -1; col < 3; col++) {
      const cx = col * 74 + (row % 2 ? 37 : 0);
      const cy = row * 32;
      hx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        hx[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * 21, cy + Math.sin(a) * 21);
      }
      hx.closePath();
      hx.stroke();
    }
  }
  const hexTex = new THREE.CanvasTexture(hex);
  hexTex.wrapS = hexTex.wrapT = THREE.RepeatWrapping;
  hexTex.repeat.set(6, 3);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 28, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: hexTex, color: '#ff9a55', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  dome.scale.set(3.05, 2.2, 1.7);
  scene.add(dome);

  // дождь
  const N = mobile ? 160 : 320;
  const rp = new Float32Array(N * 6);
  const drops = [];
  const spawn = (d, top) => {
    d.x = (Math.random() - 0.5) * 12;
    d.y = top ? 6 + Math.random() * 3 : Math.random() * 9;
    d.z = (Math.random() - 0.5) * 8;
    d.v = 11 + Math.random() * 5;
  };
  for (let i = 0; i < N; i++) {
    const d = {};
    spawn(d, false);
    drops.push(d);
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#a9c6ff', transparent: true, opacity: 0.0 }));
  rain.frustumCulled = false;
  scene.add(rain);
  const SN = 90;
  const sp = new Float32Array(SN * 3).fill(-99);
  const splashes = Array.from({ length: SN }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }));
  let si = 0;
  const splashGeo = new THREE.BufferGeometry();
  splashGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const splashPts = new THREE.Points(splashGeo, new THREE.PointsMaterial({ color: '#ffd2ad', size: 0.07, transparent: true, opacity: 0.9, depthWrite: false }));
  splashPts.frustumCulled = false;
  scene.add(splashPts);

  // камера: вращение мышью
  const st = { yaw: -0.7, vel: 0.25, pitch: 0.2, drag: false, x: 0, y: 0, dist: 11 };
  canvas.addEventListener('pointerdown', (e) => {
    st.drag = true;
    st.x = e.clientX;
    st.y = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!st.drag) return;
    const dx = (e.clientX - st.x) * 0.008;
    st.yaw -= dx;
    st.vel = Math.max(-4, Math.min(4, -dx * 60));
    st.pitch = Math.max(0.05, Math.min(0.7, st.pitch + (e.clientY - st.y) * 0.004));
    st.x = e.clientX;
    st.y = e.clientY;
  });
  const up = () => (st.drag = false);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.style.touchAction = 'pan-y';

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    st.dist = camera.aspect < 0.9 ? 17 : camera.aspect < 1.4 ? 13.5 : 11.5;
    // сдвиг сцены: вправо на десктопе, вниз на телефоне
    if (camera.aspect > 1.1) camera.setViewOffset(w, h, -w * 0.16, h * 0.03, w, h);
    else camera.setViewOffset(w, h, 0, -h * 0.2, w, h);
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  const target = new THREE.Color();
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!onScreen(renderer.domElement)) return;
    if (canvas.getBoundingClientRect().bottom < 0) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (!st.drag) {
      st.vel += (0.22 - st.vel) * Math.min(1, dt * 1.2);
      st.yaw += st.vel * dt;
    }
    camera.position.set(Math.sin(st.yaw) * st.dist * Math.cos(st.pitch), Math.sin(st.pitch) * st.dist + 0.6, Math.cos(st.yaw) * st.dist * Math.cos(st.pitch));
    camera.lookAt(0, 0.7, 0);

    // перекраска и покрытие
    paint.color.lerp(target.set(COLORS[sel.c]), Math.min(1, dt * 6));
    const f = FINISH[sel.f];
    const k = Math.min(1, dt * 6);
    paint.roughness += (f.rough - paint.roughness) * k;
    paint.clearcoat += (f.cc - paint.clearcoat) * k;
    paint.clearcoatRoughness += (f.ccr - paint.clearcoatRoughness) * k;
    wheels.forEach((w) => (w.rotation.z -= dt * 0.4));

    // дождь + купол
    const raining = sel.w >= 1;
    const prot = sel.w === 2;
    rain.material.opacity += ((raining ? 0.55 : 0) - rain.material.opacity) * Math.min(1, dt * 4);
    dome.material.opacity += ((prot ? 0.22 + Math.sin(t * 2) * 0.04 : 0) - dome.material.opacity) * Math.min(1, dt * 4);
    hexTex.offset.y = (t * 0.03) % 1;
    for (let i = 0; i < N; i++) {
      const d = drops[i];
      d.y -= d.v * dt;
      d.x -= dt * 1.2;
      let hit = false;
      if (prot && d.y > 0) {
        const e = (d.x / 3.05) ** 2 + (d.y / 2.2) ** 2 + (d.z / 1.7) ** 2;
        if (e < 1) hit = true;
      }
      if (hit && raining) {
        const s = splashes[si];
        si = (si + 1) % SN;
        s.life = 0.35;
        s.x = d.x;
        s.y = d.y;
        s.z = d.z;
        const a = Math.random() * 6.28;
        s.vx = Math.cos(a) * 1.6;
        s.vz = Math.sin(a) * 1.6;
        s.vy = 1.5 + Math.random();
        spawn(d, true);
      } else if (d.y < 0) spawn(d, true);
      rp[i * 6] = d.x;
      rp[i * 6 + 1] = d.y;
      rp[i * 6 + 2] = d.z;
      rp[i * 6 + 3] = d.x + 0.06;
      rp[i * 6 + 4] = d.y + 0.45;
      rp[i * 6 + 5] = d.z;
    }
    rainGeo.attributes.position.needsUpdate = true;
    for (let i = 0; i < SN; i++) {
      const s = splashes[i];
      if (s.life > 0) {
        s.life -= dt;
        s.vy -= 9 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
        sp[i * 3] = s.x;
        sp[i * 3 + 1] = s.y;
        sp[i * 3 + 2] = s.z;
      } else sp[i * 3 + 1] = -99;
    }
    splashGeo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  })();
}
