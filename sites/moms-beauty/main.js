import '../../shared/base.css';
import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { onScreen } from '../../shared/perf.js';
import { wa } from '../../shared/config.js';

const BOOK = 'https://zapis.kz/salon/3255';
const PHONE = '77057771707';
const BRANCHES = [
  { addr: { ru: 'пр. Мангилик Ел, 53', kz: 'Мәңгілік Ел даңғ., 53', en: '53 Mangilik El Ave' }, area: { ru: 'Есильский р-н', kz: 'Есіл ауданы', en: 'Yesil district' } },
  { addr: { ru: 'ул. Шамши Калдаякова, 8', kz: 'Шәмші Қалдаяқов к-сі, 8', en: '8 Shamshi Kaldayakov St' }, area: { ru: 'р-н Сарайшык', kz: 'Сарайшық ауданы', en: 'Saraishyk district' } },
  { addr: { ru: 'пр. Туран, 22/1', kz: 'Тұран даңғ., 22/1', en: '22/1 Turan Ave' }, area: { ru: 'р-н Нура', kz: 'Нұра ауданы', en: 'Nura district' } },
];

const T = {
  ru: {
    meta: { title: 'Mom’s Beauty — салон красоты для мам, Астана' },
    nav: { book: 'Записаться' },
    hero: {
      eyebrow: 'Салон красоты · Астана',
      sub: 'Первый в Казахстане салон красоты для мам и занятых женщин. Мастера работают в 4, 6 или 8 рук, а ребёнок в это время играет в детской зоне с няней.',
      cta1: 'Записаться онлайн',
      cta2: 'Выбрать филиал',
      rating: 'в 2ГИС · 3 000+ оценок',
    },
    hands: {
      title: 'Всё за <em>один визит</em>',
      p: 'Несколько мастеров работают одновременно. Выберите формат:',
      you: 'вы',
      combos: {
        4: '4 руки — например, маникюр и педикюр одновременно.',
        6: '6 рук — например, маникюр, педикюр и брови.',
        8: '8 рук — например, маникюр, педикюр, брови и укладка.',
      },
    },
    srv: {
      title: 'Услуги',
      price: 'Прайс и запись',
      items: [
        ['Волосы', 'стрижки, окрашивание, укладки', 'женская стрижка от 12 000 ₸'],
        ['Макияж', 'дневной и вечерний', ''],
        ['Брови', 'коррекция и окрашивание', ''],
        ['Ресницы', 'наращивание и ламинирование', ''],
        ['Ногти', 'маникюр и педикюр', ''],
      ],
    },
    kids: {
      eyebrow: 'Бесплатно',
      title: 'Детская зона <em>и няня</em>',
      p: 'Не с кем оставить ребёнка? Приходите вместе. Пока вы у мастера, им занимается няня в игровой зоне.',
    },
    br: { title: 'Три филиала', book: 'Записаться', route: 'Маршрут' },
    fr: {
      title: 'Франшиза <em>Mom’s Beauty</em>',
      p: 'Хотите открыть такой салон в своём городе? Расскажем, как устроена франшиза.',
      cta: 'Узнать о франшизе',
      msg: 'Здравствуйте! Хочу узнать о франшизе Mom’s Beauty.',
    },
    foot: 'Mom’s Beauty · Астана',
  },
  kz: {
    meta: { title: 'Mom’s Beauty — аналарға арналған сұлулық салоны, Астана' },
    nav: { book: 'Жазылу' },
    hero: {
      eyebrow: 'Сұлулық салоны · Астана',
      sub: 'Қазақстандағы аналар мен бос уақыты аз әйелдерге арналған алғашқы сұлулық салоны. Шеберлер 4, 6 немесе 8 қолмен жұмыс істейді, ал бала сол кезде бала күтушісімен ойын аймағында ойнайды.',
      cta1: 'Онлайн жазылу',
      cta2: 'Филиал таңдау',
      rating: '2ГИС-те · 3 000+ баға',
    },
    hands: {
      title: 'Барлығы <em>бір келгенде</em>',
      p: 'Бірнеше шебер бір уақытта жұмыс істейді. Форматты таңдаңыз:',
      you: 'сіз',
      combos: {
        4: '4 қол — мысалы, маникюр мен педикюр бір уақытта.',
        6: '6 қол — мысалы, маникюр, педикюр және қас.',
        8: '8 қол — мысалы, маникюр, педикюр, қас және шаш сәндеу.',
      },
    },
    srv: {
      title: 'Қызметтер',
      price: 'Прайс және жазылу',
      items: [
        ['Шаш', 'қию, бояу, сәндеу', 'әйелдер шаш қиюы 12 000 ₸-ден'],
        ['Макияж', 'күндізгі және кешкі', ''],
        ['Қас', 'түзету және бояу', ''],
        ['Кірпік', 'ұзарту және ламинациялау', ''],
        ['Тырнақ', 'маникюр және педикюр', ''],
      ],
    },
    kids: {
      eyebrow: 'Тегін',
      title: 'Балалар аймағы <em>және күтуші</em>',
      p: 'Баланы қалдыратын адам жоқ па? Бірге келіңіз. Сіз шеберде отырғанда, онымен ойын аймағында бала күтуші айналысады.',
    },
    br: { title: 'Үш филиал', book: 'Жазылу', route: 'Бағыт' },
    fr: {
      title: '<em>Mom’s Beauty</em> франшизасы',
      p: 'Өз қалаңызда осындай салон ашқыңыз келе ме? Франшиза қалай жұмыс істейтінін айтып береміз.',
      cta: 'Франшиза туралы білу',
      msg: 'Сәлеметсіз бе! Mom’s Beauty франшизасы туралы білгім келеді.',
    },
    foot: 'Mom’s Beauty · Астана',
  },
  en: {
    meta: { title: 'Mom’s Beauty — a beauty salon for moms, Astana' },
    nav: { book: 'Book' },
    hero: {
      eyebrow: 'Beauty salon · Astana',
      sub: 'Kazakhstan’s first beauty salon for moms and busy women. Stylists work 4, 6 or 8 hands at once while your child plays in the kids’ zone with a nanny.',
      cta1: 'Book online',
      cta2: 'Choose a salon',
      rating: 'on 2GIS · 3,000+ ratings',
    },
    hands: {
      title: 'Everything in <em>one visit</em>',
      p: 'Several stylists work on you at the same time. Pick a format:',
      you: 'you',
      combos: {
        4: '4 hands — e.g. a manicure and pedicure at once.',
        6: '6 hands — e.g. manicure, pedicure and brows.',
        8: '8 hands — e.g. manicure, pedicure, brows and styling.',
      },
    },
    srv: {
      title: 'Services',
      price: 'Prices & booking',
      items: [
        ['Hair', 'cuts, colour, styling', 'women’s cut from 12,000 ₸'],
        ['Make-up', 'day and evening', ''],
        ['Brows', 'shaping and tinting', ''],
        ['Lashes', 'extensions and lifting', ''],
        ['Nails', 'manicure and pedicure', ''],
      ],
    },
    kids: {
      eyebrow: 'Free',
      title: 'Kids’ zone <em>and a nanny</em>',
      p: 'No one to watch your child? Come together. While you’re with a stylist, a nanny looks after them in the play area.',
    },
    br: { title: 'Three salons', book: 'Book', route: 'Directions' },
    fr: {
      title: '<em>Mom’s Beauty</em> franchise',
      p: 'Want to open a salon like this in your city? We’ll tell you how the franchise works.',
      cta: 'About the franchise',
      msg: 'Hello! I’d like to learn about the Mom’s Beauty franchise.',
    },
    foot: 'Mom’s Beauty · Astana',
  },
};

const i18n = createI18n(T);
protoBanner(i18n, 'Mom’s Beauty');
let hands = 4;

function renderOrbit() {
  const orbit = document.getElementById('orbit');
  orbit.querySelectorAll('.hand').forEach((h) => h.remove());
  for (let i = 0; i < hands; i++) {
    const h = document.createElement('i');
    h.className = 'hand';
    h.style.setProperty('--a', `${(360 / hands) * i}deg`);
    h.style.setProperty('--d', `${i * 0.06}s`);
    orbit.appendChild(h);
  }
  document.getElementById('hcombo').textContent = T[i18n.lang].hands.combos[hands];
}

function render(l) {
  const d = T[l];
  document.querySelectorAll('.js-book').forEach((a) => {
    a.href = BOOK;
    a.target = '_blank';
    a.rel = 'noopener';
  });
  document.querySelectorAll('.js-wa').forEach((a) => {
    a.href = wa(PHONE, d.fr.msg);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  document.getElementById('srv').innerHTML = d.srv.items
    .map(
      ([t, s, p], i) =>
        `<article class="rv in"><span>0${i + 1}</span><h3>${t}</h3><p>${s}</p>${p ? `<b>${p}</b>` : ''}</article>`,
    )
    .join('');
  document.getElementById('br').innerHTML = BRANCHES.map(
    (b, i) =>
      `<article class="rv in"><span>0${i + 1}</span><h3>${b.addr[l]}</h3><p>${b.area[l]}</p><div class="ctas"><a class="btn btn-plum" href="${BOOK}" target="_blank" rel="noopener">${d.br.book}</a><a class="btn btn-line" target="_blank" rel="noopener" href="https://2gis.kz/astana/search/${encodeURIComponent("Mom`s beauty " + b.addr.ru)}">${d.br.route}</a></div></article>`,
  ).join('');
  renderOrbit();
}
i18n.on(render);
i18n.apply();
reveal();

document.getElementById('hseg').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  hands = +b.dataset.n;
  document.querySelectorAll('#hseg button').forEach((x) => x.classList.toggle('on', x === b));
  renderOrbit();
});

// ---------- 3D: стеклянный цветок раскрывается скроллом ----------
const canvas = document.getElementById('flower');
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
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 2.4, 9);
  camera.lookAt(0, 0.3, 0);
  scene.add(new THREE.AmbientLight('#fff0f3', 0.8));
  const l1 = new THREE.PointLight('#ff7aa8', 30, 20);
  l1.position.set(3, 3, 3);
  const l2 = new THREE.PointLight('#ffd7a0', 20, 20);
  l2.position.set(-3, 2, 2);
  scene.add(l1, l2);

  // форма лепестка
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.55, 0.35, 0.75, 1.3, 0, 2.1);
  shape.bezierCurveTo(-0.75, 1.3, -0.55, 0.35, 0, 0);
  const pg = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 24 });
  // изгиб лепестка (чашечка)
  const pos = pg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, pos.getZ(i) + x * x * 0.55 - y * 0.08);
  }
  pg.computeVertexNormals();

  const glass = new THREE.MeshPhysicalMaterial({
    color: '#ffc2d4',
    roughness: 0.08,
    metalness: 0,
    transmission: mobile ? 0 : 0.85,
    thickness: 0.6,
    ior: 1.4,
    iridescence: 0.5,
    clearcoat: 1,
    transparent: mobile,
    opacity: mobile ? 0.85 : 1,
    attenuationColor: new THREE.Color('#ff7aa8'),
    attenuationDistance: 1.2,
    side: THREE.DoubleSide,
  });
  const flower = new THREE.Group();
  const layers = [
    { n: 6, s: 1, tilt0: 0.15, tilt1: 1.15, rot: 0 },
    { n: 6, s: 0.78, tilt0: 0.08, tilt1: 0.8, rot: Math.PI / 6 },
    { n: 5, s: 0.55, tilt0: 0.04, tilt1: 0.45, rot: 0.3 },
  ];
  const petals = [];
  layers.forEach((L, li) => {
    for (let i = 0; i < L.n; i++) {
      const holder = new THREE.Group();
      holder.rotation.y = (i / L.n) * Math.PI * 2 + L.rot;
      const m = new THREE.Mesh(pg, glass);
      m.scale.setScalar(L.s);
      holder.add(m);
      flower.add(holder);
      petals.push({ m, L, li });
    }
  });
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.28, 3),
    new THREE.MeshPhysicalMaterial({ color: '#e6b56a', metalness: 1, roughness: 0.2, clearcoat: 1 }),
  );
  core.position.y = 0.15;
  flower.add(core);
  scene.add(flower);

  // искорки
  const N = 80;
  const sp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    sp[i * 3] = (Math.random() - 0.5) * 8;
    sp[i * 3 + 1] = Math.random() * 5 - 1;
    sp[i * 3 + 2] = (Math.random() - 0.5) * 4;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#c9a26b', size: 0.04, transparent: true, opacity: 0.8 }));
  scene.add(sparks);

  const hero = document.getElementById('hero');
  let mx = 0;
  let my = 0;
  addEventListener('pointermove', (e) => {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
  });
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 0.8 ? 12 : 9;
    camera.updateProjectionMatrix();
  };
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
    if (r.bottom < 0) return;
    const target = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    p += (target - p) * (1 - Math.exp(-dt * 4));
    const open = 0.25 + p * 0.75;
    petals.forEach(({ m, L }) => {
      m.rotation.x = -(L.tilt0 + (L.tilt1 - L.tilt0) * open) + Math.sin(t * 1.2) * 0.02;
    });
    flower.rotation.y = t * 0.15 + p * 1.5 + mx * 0.4;
    flower.rotation.x = 0.35 - my * 0.2 - p * 0.15;
    flower.position.y = -0.3 + Math.sin(t * 0.8) * 0.06;
    sparks.rotation.y = t * 0.05;
    document.body.classList.toggle('bloomed', p > 0.5);
    renderer.render(scene, camera);
  })();
}
