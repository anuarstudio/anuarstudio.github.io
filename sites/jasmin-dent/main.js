import '../../shared/base.css';
import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { onScreen } from '../../shared/perf.js';
import { wa } from '../../shared/config.js';

// Номер из 2ГИС/Google (в шапке у клиники только короткая ссылка WhatsApp)
const PHONE = '77028492200';

const T = {
  ru: {
    meta: { title: 'Jasmin Clinic — цифровая стоматология, Астана' },
    nav: { services: 'Услуги', smile: 'Улыбка', visit: 'Как нас найти', cta: 'Записаться' },
    hero: {
      eyebrow: 'Цифровая стоматология · Астана',
      title: 'Забота о зубах<br/>для взрослых и <em>детей</em>',
      sub: 'Современное оборудование, 3D-диагностика и лаборатория. Запись на приём прямо в WhatsApp.',
      cta1: 'Записаться на приём',
      cta2: 'Поиграть с улыбкой',
      c1: '3D-диагностика',
      c2: 'Лаборатория',
      c3: 'Лечение под севораном',
      scan: 'идёт 3D-скан',
      drag: 'Потяните зуб, чтобы повернуть',
    },
    svc: {
      title: 'Что делает клиника',
      lead: 'Список составлен по профилю клиники в Instagram и справочникам. Точные цены и сроки уточняйте при записи.',
      items: [
        ['🦷', 'Имплантация', 'Импланты за 49 990 ₸ — так написано в шапке профиля. Для сложных случаев есть All-on-4 и All-on-6.'],
        ['✨', 'Виниры и коронки', 'Протезирование и эстетика: виниры, коронки, работа с лабораторией.'],
        ['🔬', 'Лечение под микроскопом', 'Терапевтическое лечение под увеличением.'],
        ['😴', 'Севоран', 'Лечение под седацией для тех, кому тревожно.'],
        ['📡', '3D-диагностика', 'Цифровой снимок и план лечения, который видно на экране.'],
        ['📐', 'Ортодонтия', 'Исправление прикуса и выравнивание зубов.'],
        ['🧒', 'Детская стоматология', 'Лечение зубов у детей, спокойный первый визит.'],
      ],
    },
    smile: {
      title: 'Поиграйте с оттенком',
      p: 'Двигайте ползунок, и зуб станет светлее. Это просто 3D-игра на сайте: реальный результат определит врач.',
      before: 'Было',
      after: 'Стало',
      note: 'Иллюстрация, не обещание результата.',
    },
    steps: {
      title: 'Как проходит запись',
      items: [
        ['Пишете в WhatsApp', 'выбираете услугу и удобное время'],
        ['Приходите на диагностику', '3D-снимок и осмотр врача'],
        ['Получаете план', 'врач объясняет этапы и порядок лечения'],
      ],
    },
    book: {
      title: 'Записаться на приём',
      p: 'Заполните пару полей — заявка уйдёт в WhatsApp клиники.',
      name: 'Как вас зовут',
      svc: 'Что вас интересует',
      svcs: ['Консультация', 'Имплантация', 'Виниры или коронки', 'Лечение зубов', 'Ортодонтия', 'Лечение ребёнка', 'Пока не знаю'],
      time: 'Когда удобно',
      times: ['Утром (10–13)', 'Днём (13–17)', 'Вечером (17–20)'],
      send: 'Отправить в WhatsApp',
      msg: 'Здравствуйте! Меня зовут {name}. Хочу записаться в Jasmin Clinic. Интересует: {svc}. Удобное время: {time}.',
    },
    visit: {
      title: 'Как нас найти',
      addr: 'Астана, ул. Кайыма Мухамедханова, 9',
      hours: 'Ежедневно с 10:00 до 20:00',
      wa: 'Написать в WhatsApp',
      gis: 'Открыть в 2ГИС',
    },
    foot: 'Jasmin Clinic · Астана',
  },
  kz: {
    meta: { title: 'Jasmin Clinic — цифрлық стоматология, Астана' },
    nav: { services: 'Қызметтер', smile: 'Күлкі', visit: 'Біз қайдамыз', cta: 'Жазылу' },
    hero: {
      eyebrow: 'Цифрлық стоматология · Астана',
      title: 'Ересектер мен<br/><em>балалардың</em> тіс күтімі',
      sub: 'Заманауи жабдық, 3D-диагностика және зертхана. Қабылдауға тікелей WhatsApp арқылы жазылыңыз.',
      cta1: 'Қабылдауға жазылу',
      cta2: 'Күлкімен ойнау',
      c1: '3D-диагностика',
      c2: 'Зертхана',
      c3: 'Севораннан емдеу',
      scan: '3D-скан жүріп жатыр',
      drag: 'Бұру үшін тісті сүйреңіз',
    },
    svc: {
      title: 'Клиника не істейді',
      lead: 'Тізім клиниканың Instagram профилі мен анықтамалықтар бойынша жасалған. Нақты баға мен мерзімді жазылғанда нақтылаңыз.',
      items: [
        ['🦷', 'Имплантация', 'Импланттар 49 990 ₸ — профиль тақырыбында солай жазылған. Күрделі жағдайларға All-on-4 және All-on-6 бар.'],
        ['✨', 'Винирлер мен тәждер', 'Протездеу және эстетика: винирлер, тәждер, зертханамен жұмыс.'],
        ['🔬', 'Микроскоппен емдеу', 'Терапиялық емдеу ұлғайту астында.'],
        ['😴', 'Севоран', 'Мазасызданатындарға седация астында емдеу.'],
        ['📡', '3D-диагностика', 'Цифрлық сурет және экраннан көрінетін емдеу жоспары.'],
        ['📐', 'Ортодонтия', 'Тістеуді түзету және тістерді тегістеу.'],
        ['🧒', 'Балалар стоматологиясы', 'Балалардың тісін емдеу, алғашқы келу сабырлы өтеді.'],
      ],
    },
    smile: {
      title: 'Реңкпен ойнап көріңіз',
      p: 'Жүгірткіні жылжытыңыз — тіс ағарады. Бұл сайттағы 3D-ойын ғана: нақты нәтижені дәрігер анықтайды.',
      before: 'Бұрын',
      after: 'Кейін',
      note: 'Бұл иллюстрация, нәтиже кепілдігі емес.',
    },
    steps: {
      title: 'Жазылу қалай өтеді',
      items: [
        ['WhatsApp-қа жазасыз', 'қызметті және ыңғайлы уақытты таңдайсыз'],
        ['Диагностикаға келесіз', '3D-сурет және дәрігер қарауы'],
        ['Жоспар аласыз', 'дәрігер емдеу кезеңдерін түсіндіреді'],
      ],
    },
    book: {
      title: 'Қабылдауға жазылу',
      p: 'Бірнеше жолды толтырыңыз — өтінім клиниканың WhatsApp-на кетеді.',
      name: 'Атыңыз',
      svc: 'Не қызықтырады',
      svcs: ['Кеңес', 'Имплантация', 'Винир немесе тәж', 'Тіс емдеу', 'Ортодонтия', 'Баланы емдеу', 'Әзірге білмеймін'],
      time: 'Қай уақыт ыңғайлы',
      times: ['Таңертең (10–13)', 'Түсте (13–17)', 'Кешке (17–20)'],
      send: 'WhatsApp-қа жіберу',
      msg: 'Сәлеметсіз бе! Менің атым {name}. Jasmin Clinic-ке жазылғым келеді. Қызықтыратыны: {svc}. Ыңғайлы уақыт: {time}.',
    },
    visit: {
      title: 'Біз қайдамыз',
      addr: 'Астана, Қайым Мұхамедханов к-сі, 9',
      hours: 'Күн сайын 10:00–20:00',
      wa: 'WhatsApp-қа жазу',
      gis: '2ГИС-те ашу',
    },
    foot: 'Jasmin Clinic · Астана',
  },
  en: {
    meta: { title: 'Jasmin Clinic — digital dentistry in Astana' },
    nav: { services: 'Services', smile: 'Smile', visit: 'Find us', cta: 'Book a visit' },
    hero: {
      eyebrow: 'Digital dentistry · Astana',
      title: 'Dental care for<br/>adults and <em>kids</em>',
      sub: 'Modern equipment, 3D diagnostics and a dental lab. Book a visit right in WhatsApp.',
      cta1: 'Book a visit',
      cta2: 'Play with the smile',
      c1: '3D diagnostics',
      c2: 'Dental lab',
      c3: 'Treatment under sevoflurane',
      scan: '3D scan running',
      drag: 'Drag the tooth to rotate it',
    },
    svc: {
      title: 'What the clinic does',
      lead: 'Based on the clinic’s Instagram profile and directory listings. Ask for exact prices and timing when you book.',
      items: [
        ['🦷', 'Implants', 'Implants for 49,990 ₸ — that’s what their profile says. All-on-4 and All-on-6 for complex cases.'],
        ['✨', 'Veneers & crowns', 'Prosthetics and aesthetics: veneers, crowns, lab work.'],
        ['🔬', 'Microscope treatment', 'Therapeutic treatment under magnification.'],
        ['😴', 'Sevoflurane sedation', 'Treatment under sedation for anxious patients.'],
        ['📡', '3D diagnostics', 'A digital scan and a treatment plan you can see on screen.'],
        ['📐', 'Orthodontics', 'Bite correction and teeth alignment.'],
        ['🧒', 'Children’s dentistry', 'Dental care for kids and a calm first visit.'],
      ],
    },
    smile: {
      title: 'Play with the shade',
      p: 'Move the slider and the tooth gets lighter. It’s just a 3D toy on this page: the real result is decided by the dentist.',
      before: 'Before',
      after: 'After',
      note: 'An illustration, not a promise of results.',
    },
    steps: {
      title: 'How booking works',
      items: [
        ['Message on WhatsApp', 'choose a service and a convenient time'],
        ['Come for diagnostics', '3D scan and a dentist’s exam'],
        ['Get a plan', 'the dentist explains the stages and order of treatment'],
      ],
    },
    book: {
      title: 'Book a visit',
      p: 'Fill in a couple of fields — the request goes to the clinic’s WhatsApp.',
      name: 'Your name',
      svc: 'What are you interested in',
      svcs: ['Consultation', 'Implants', 'Veneers or crowns', 'Tooth treatment', 'Orthodontics', 'Treatment for a child', 'Not sure yet'],
      time: 'Preferred time',
      times: ['Morning (10–13)', 'Afternoon (13–17)', 'Evening (17–20)'],
      send: 'Send to WhatsApp',
      msg: 'Hello! My name is {name}. I’d like to book a visit to Jasmin Clinic. Interested in: {svc}. Preferred time: {time}.',
    },
    visit: {
      title: 'Find us',
      addr: 'Astana, 9 Kayym Mukhamedkhanov St',
      hours: 'Daily 10:00–20:00',
      wa: 'Message on WhatsApp',
      gis: 'Open in 2GIS',
    },
    foot: 'Jasmin Clinic · Astana',
  },
};

const i18n = createI18n(T);
protoBanner(i18n, 'Jasmin Clinic');

function render(l) {
  const d = T[l];
  document.getElementById('cards').innerHTML = d.svc.items
    .map(([ic, t, p], i) => `<article class="rv in" style="--d:${i * 60}ms"><b>${ic}</b><h3>${t}</h3><p>${p}</p></article>`)
    .join('');
  document.getElementById('steps').innerHTML = d.steps.items
    .map(([t, p], i) => `<li class="rv in"><b>${i + 1}</b><h3>${t}</h3><p>${p}</p></li>`)
    .join('');
  const fill = (id, arr) => {
    const sel = document.getElementById(id);
    const v = Math.max(0, sel.selectedIndex);
    sel.innerHTML = arr.map((f, i) => `<option value="${i}">${f}</option>`).join('');
    sel.selectedIndex = v;
  };
  fill('fSvc', d.book.svcs);
  fill('fTime', d.book.times);
  document.getElementById('waBtn').href = wa(PHONE);
}
i18n.on(render);
i18n.apply();
reveal();

document.getElementById('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = T[i18n.lang].book;
  const msg = d.msg
    .replace('{name}', document.getElementById('fName').value.trim() || '—')
    .replace('{svc}', d.svcs[document.getElementById('fSvc').value])
    .replace('{time}', d.times[document.getElementById('fTime').value]);
  window.open(wa(PHONE, msg), '_blank', 'noopener');
});

// ---------- 3D-зуб ----------
const mobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const SHADE_A = new THREE.Color('#d9bf7c');
const SHADE_B = new THREE.Color('#ffffff');

function starTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.2, 'rgba(160,240,255,.8)');
  g.addColorStop(1, 'rgba(160,240,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  x.fillStyle = '#fff';
  x.beginPath();
  x.moveTo(32, 2);
  x.lineTo(35, 29);
  x.lineTo(62, 32);
  x.lineTo(35, 35);
  x.lineTo(32, 62);
  x.lineTo(29, 35);
  x.lineTo(2, 32);
  x.lineTo(29, 29);
  x.closePath();
  x.fill();
  return new THREE.CanvasTexture(c);
}

function buildTooth(crownMat, rootMat) {
  const g = new THREE.Group();
  const cg = new THREE.SphereGeometry(1, 72, 56);
  const p = cg.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 1.02;
    let y = p.getY(i) * 0.98;
    let z = p.getZ(i) * 0.9;
    // квадратизация: коронка зуба ближе к скруглённому кубу
    const q = 0.28;
    x = x * (1 - q) + Math.sign(x) * Math.pow(Math.abs(x), 0.8) * q;
    z = z * (1 - q) + Math.sign(z) * Math.pow(Math.abs(z), 0.8) * q;
    const r = Math.hypot(x, z);
    const th = Math.atan2(z, x);
    if (y > 0) {
      const k = Math.min(1, y / 0.6);
      y += (0.1 * Math.cos(2 * th + 0.4) * r * r - 0.17 * Math.exp(-(r * r) / 0.1)) * k;
    } else {
      const k = Math.min(1, -y) * 0.42;
      x *= 1 - k;
      z *= 1 - k;
    }
    p.setXYZ(i, x, y, z);
  }
  cg.computeVertexNormals();
  const crown = new THREE.Mesh(cg, crownMat);
  crown.position.y = 0.72;
  g.add(crown);
  const prof = new THREE.SplineCurve([
    new THREE.Vector2(0.34, 0),
    new THREE.Vector2(0.31, -0.35),
    new THREE.Vector2(0.22, -0.85),
    new THREE.Vector2(0.1, -1.3),
    new THREE.Vector2(0.001, -1.5),
  ]).getPoints(24);
  const rg = new THREE.LatheGeometry(prof, 28);
  [-1, 1].forEach((s) => {
    const r = new THREE.Mesh(rg, rootMat);
    r.position.set(s * 0.3, 0.22, 0);
    r.rotation.z = s * 0.07;
    g.add(r);
  });
  g.userData.crown = crown;
  return g;
}

function makeStage(canvas, { scan, shadeFn }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, alpha: true });
  } catch (e) {
    canvas.remove();
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 1;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0.4, 7.6);
  const key = new THREE.DirectionalLight('#ffffff', 2.2);
  key.position.set(3, 5, 6);
  scene.add(key, new THREE.AmbientLight('#cfefff', 0.5));

  const crownMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.6, sheenColor: new THREE.Color('#bff3ff') });
  const rootMat = new THREE.MeshPhysicalMaterial({ color: '#ecdcb6', roughness: 0.45, clearcoat: 0.3 });
  const tooth = buildTooth(crownMat, rootMat);
  const holder = new THREE.Group();
  holder.add(tooth);
  holder.position.y = -0.2;
  scene.add(holder);

  let ring;
  let wire;
  if (scan) {
    ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.012, 8, 96),
      new THREE.MeshBasicMaterial({ color: '#27d3ee', transparent: true, opacity: 0.9 }),
    );
    ring.rotation.x = Math.PI / 2;
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(1.55, 64),
      new THREE.MeshBasicMaterial({ color: '#27d3ee', transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }),
    );
    ring.add(disc);
    holder.add(ring);
    wire = { material: { opacity: 0 } };
  }

  // искры
  const tex = starTex();
  const sparks = [];
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.userData = { ph: Math.random() * 6, a: Math.random() * 6.28, r: 1.4 + Math.random() * 0.7, y: -0.2 + Math.random() * 1.8, sp: 0.6 + Math.random() * 0.6 };
    scene.add(s);
    sparks.push(s);
  }

  // вращение мышью
  const st = { yaw: 0.5, vel: 0.4, drag: false, x: 0, tilt: 0 };
  canvas.addEventListener('pointerdown', (e) => {
    st.drag = true;
    st.x = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!st.drag) return;
    const d = (e.clientX - st.x) * 0.012;
    st.vel = Math.max(-6, Math.min(6, d * 60));
    st.yaw += d;
    st.x = e.clientX;
  });
  const up = () => (st.drag = false);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.style.touchAction = 'pan-y';

  const resize = () => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  return {
    canvas,
    frame(t, dt) {
      const r = canvas.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      if (!st.drag) {
        st.vel += (0.35 - st.vel) * Math.min(1, dt * 1.5);
        st.yaw += st.vel * dt;
      }
      holder.rotation.y = st.yaw;
      holder.rotation.x = Math.sin(t * 0.6) * 0.05;
      holder.position.y = -0.2 + Math.sin(t * 1.1) * 0.05;
      const sh = shadeFn(t);
      crownMat.color.copy(SHADE_A).lerp(SHADE_B, sh);
      rootMat.color.set('#e7d3a5').lerp(new THREE.Color('#f4ead2'), sh);
      if (ring) {
        const k = (Math.sin(t * 0.9) * 0.5 + 0.5) * 3.2;
        ring.position.y = -1.6 + k;
        ring.material.opacity = 0.9;
        wire.material.opacity = 0.1 + 0.06 * Math.sin(t * 3);
      }
      sparks.forEach((s) => {
        const u = s.userData;
        const q = Math.max(0, Math.sin(t * u.sp + u.ph));
        s.position.set(Math.cos(u.a + t * 0.3) * u.r, u.y, Math.sin(u.a + t * 0.3) * u.r * 0.6 + 0.4);
        s.scale.setScalar(0.06 + q * 0.26 * (0.35 + 0.65 * sh));
        s.material.opacity = q * (0.3 + 0.7 * sh);
      });
      renderer.render(scene, camera);
    },
  };
}

const range = document.getElementById('shade');
let shade = 0;
let shadeTarget = 0;
range.addEventListener('input', () => (shadeTarget = range.value / 100));

const stages = [
  makeStage(document.getElementById('tooth'), { scan: true, shadeFn: () => 1 }),
  makeStage(document.getElementById('tooth2'), { scan: false, shadeFn: () => shade }),
].filter(Boolean);

const clock = new THREE.Clock();
(function loop() {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  shade += (shadeTarget - shade) * Math.min(1, dt * 6);
  stages.forEach((s) => s.frame(t, dt));
})();
