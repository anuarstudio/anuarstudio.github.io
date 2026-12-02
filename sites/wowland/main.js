import '../../shared/base.css';
import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { onScreen } from '../../shared/perf.js';
import { wa } from '../../shared/config.js';

const PHONE = '77711038070';

const T = {
  ru: {
    meta: { title: 'Wow Land — детские праздники под ключ, Астана' },
    nav: { cta: 'Свободные даты' },
    hero: {
      age: 'для детей 3–12 лет',
      title: 'Праздник,<br/>который <em>запомнят</em>',
      sub: 'Дни рождения и выпускные под ключ в интерактивном парке Астаны. Мы провели уже больше 2000 праздников.',
      cta1: 'Выбрать дату',
      cta2: 'Программы',
      popped: 'Лопнуто шариков:',
      hint: 'Лопни шарик!',
    },
    nums: { n1: 'счастливых праздников', n2: 'лет — возраст гостей', n3: 'рейтинг в 2ГИС' },
    prog: {
      title: 'Что можно устроить',
      items: [
        ['Дни рождения', 'Праздник под ключ: игры, ведущие, торт и фото'],
        ['Квесты', 'Командные приключения с загадками'],
        ['Челленджи', 'Весёлые испытания для всей компании'],
        ['Мастер-классы', 'Дети делают своими руками и уносят с собой'],
        ['Выпускные', 'Для садика и начальной школы'],
      ],
    },
    steps: {
      title: 'Как это работает',
      items: [
        ['Выбираете дату', 'и программу под возраст ребёнка'],
        ['Мы готовим всё', 'сценарий, ведущих и площадку'],
        ['Дети в восторге', 'а вы отдыхаете и снимаете на телефон'],
      ],
    },
    date: {
      title: 'Узнать свободные даты',
      p: 'Заполните пару полей — отправим заявку в WhatsApp, и менеджер ответит.',
      day: 'Дата праздника',
      age: 'Возраст ребёнка',
      kids: 'Сколько детей',
      fmt: 'Формат',
      fmts: ['День рождения', 'Квест', 'Мастер-класс', 'Выпускной', 'Пока не знаю'],
      send: 'Отправить в WhatsApp',
      msg: 'Здравствуйте! Хотим праздник в Wow Land. Дата: {day}. Возраст ребёнка: {age}. Детей: {kids}. Формат: {fmt}. Свободна ли дата?',
    },
    where: {
      title: 'Где мы',
      addr: 'Астана, ул. Бердибека Сокпакбаева, 5, БЦ «Арлан», 2 этаж',
      hours: 'Ежедневно 10:00–20:00, по предварительной записи',
      gis: 'Открыть в 2ГИС',
    },
    foot: 'Wow Land · Астана',
  },
  kz: {
    meta: { title: 'Wow Land — балаларға арналған мерекелер, Астана' },
    nav: { cta: 'Бос күндер' },
    hero: {
      age: '3–12 жастағы балаларға',
      title: 'Есте қалатын<br/><em>мереке</em>',
      sub: 'Астанадағы интерактивті саябақта туған күн мен бітіру кештерін толық ұйымдастырамыз. Біз 2000-нан астам мереке өткіздік.',
      cta1: 'Күнді таңдау',
      cta2: 'Бағдарламалар',
      popped: 'Жарылған шарлар:',
      hint: 'Шарды жар!',
    },
    nums: { n1: 'бақытты мереке', n2: 'жас — қонақтардың жасы', n3: '2ГИС рейтингі' },
    prog: {
      title: 'Не ұйымдастыруға болады',
      items: [
        ['Туған күн', 'Толық мереке: ойындар, жүргізушілер, торт және фото'],
        ['Квесттер', 'Жұмбақтары бар командалық шытырман оқиға'],
        ['Челлендждер', 'Бүкіл топқа арналған көңілді сынақтар'],
        ['Шеберлік сыныптары', 'Балалар өз қолымен жасап, үйге алып кетеді'],
        ['Бітіру кештері', 'Балабақша мен бастауыш мектепке'],
      ],
    },
    steps: {
      title: 'Бұл қалай жұмыс істейді',
      items: [
        ['Күнді таңдайсыз', 'және баланың жасына сай бағдарламаны'],
        ['Біз бәрін дайындаймыз', 'сценарий, жүргізушілер және алаң'],
        ['Балалар қуанышта', 'ал сіз демалып, телефонға түсіресіз'],
      ],
    },
    date: {
      title: 'Бос күндерді білу',
      p: 'Бірнеше жолды толтырыңыз — өтінімді WhatsApp-қа жібереміз, менеджер жауап береді.',
      day: 'Мереке күні',
      age: 'Баланың жасы',
      kids: 'Балалар саны',
      fmt: 'Формат',
      fmts: ['Туған күн', 'Квест', 'Шеберлік сыныбы', 'Бітіру кеші', 'Әзірге білмеймін'],
      send: 'WhatsApp-қа жіберу',
      msg: 'Сәлеметсіз бе! Wow Land-та мереке өткізгіміз келеді. Күні: {day}. Баланың жасы: {age}. Балалар: {kids}. Формат: {fmt}. Бұл күн бос па?',
    },
    where: {
      title: 'Біз қайдамыз',
      addr: 'Астана, Бердібек Сокпақбаев к-сі, 5, «Арлан» БО, 2-қабат',
      hours: 'Күн сайын 10:00–20:00, алдын ала жазылу бойынша',
      gis: '2ГИС-те ашу',
    },
    foot: 'Wow Land · Астана',
  },
  en: {
    meta: { title: 'Wow Land — turn-key kids’ parties in Astana' },
    nav: { cta: 'Free dates' },
    hero: {
      age: 'for kids aged 3–12',
      title: 'A party<br/>they’ll <em>remember</em>',
      sub: 'Turn-key birthdays and graduations at an interactive park in Astana. We’ve hosted over 2,000 parties.',
      cta1: 'Pick a date',
      cta2: 'Programmes',
      popped: 'Balloons popped:',
      hint: 'Pop a balloon!',
    },
    nums: { n1: 'happy parties', n2: 'years — guest age', n3: 'rating on 2GIS' },
    prog: {
      title: 'What we can throw',
      items: [
        ['Birthdays', 'Turn-key party: games, hosts, cake and photos'],
        ['Quests', 'Team adventures with riddles'],
        ['Challenges', 'Fun trials for the whole group'],
        ['Workshops', 'Kids make something and take it home'],
        ['Graduations', 'For kindergarten and primary school'],
      ],
    },
    steps: {
      title: 'How it works',
      items: [
        ['Pick a date', 'and a programme for your child’s age'],
        ['We prepare it all', 'script, hosts and venue'],
        ['Kids are thrilled', 'while you relax and film it'],
      ],
    },
    date: {
      title: 'Check free dates',
      p: 'Fill in a few fields — we’ll send the request to WhatsApp and a manager will reply.',
      day: 'Party date',
      age: 'Child’s age',
      kids: 'Number of kids',
      fmt: 'Format',
      fmts: ['Birthday', 'Quest', 'Workshop', 'Graduation', 'Not sure yet'],
      send: 'Send to WhatsApp',
      msg: 'Hello! We’d like a party at Wow Land. Date: {day}. Child’s age: {age}. Kids: {kids}. Format: {fmt}. Is the date free?',
    },
    where: {
      title: 'Where we are',
      addr: 'Astana, 5 Berdibek Sokpakbayev St, Arlan business centre, 2nd floor',
      hours: 'Daily 10:00–20:00, by appointment',
      gis: 'Open in 2GIS',
    },
    foot: 'Wow Land · Astana',
  },
};

const i18n = createI18n(T);
protoBanner(i18n, 'Wow Land');
const COLORS = ['#ff4fa0', '#ffd23f', '#3ad4ff', '#7c5cff', '#4dff9a', '#ff7a3d'];

function render(l) {
  const d = T[l];
  document.getElementById('cards').innerHTML = d.prog.items
    .map(
      ([t, p], i) =>
        `<article class="rv in" style="--c:${COLORS[i]};--r:${i % 2 ? 2 : -2}deg"><b>${['🎂', '🗝️', '⚡', '✂️', '🎓'][i]}</b><h3>${t}</h3><p>${p}</p></article>`,
    )
    .join('');
  document.getElementById('steps').innerHTML = d.steps.items
    .map(([t, p], i) => `<li class="rv in" style="--c:${COLORS[i + 1]}"><b>${i + 1}</b><h3>${t}</h3><p>${p}</p></li>`)
    .join('');
  const sel = document.getElementById('dFmt');
  const v = sel.selectedIndex;
  sel.innerHTML = d.date.fmts.map((f, i) => `<option value="${i}">${f}</option>`).join('');
  if (v >= 0) sel.selectedIndex = v;
}
i18n.on(render);
i18n.apply();
reveal();

const day = document.getElementById('dDay');
day.min = new Date().toISOString().slice(0, 10);
document.getElementById('dateForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = T[i18n.lang].date;
  const msg = d.msg
    .replace('{day}', day.value)
    .replace('{age}', document.getElementById('dAge').value)
    .replace('{kids}', document.getElementById('dKids').value)
    .replace('{fmt}', d.fmts[document.getElementById('dFmt').value]);
  window.open(wa(PHONE, msg), '_blank', 'noopener');
});

// ---------- 3D-шары + конфетти ----------
const canvas = document.getElementById('balloons');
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
  scene.environmentIntensity = 0.9;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 14;
  scene.add(new THREE.AmbientLight('#ffffff', 0.6));
  const key = new THREE.DirectionalLight('#ffffff', 2);
  key.position.set(4, 6, 8);
  scene.add(key);

  // форма шарика: профиль-капля, вращённый вокруг оси
  const prof = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI;
    const r = Math.sin(a) * (1 - 0.18 * Math.cos(a)) * 0.9;
    prof.push(new THREE.Vector2(Math.max(0.001, r), -Math.cos(a) * 1.1));
  }
  const bGeo = new THREE.LatheGeometry(prof, 36);
  const knotGeo = new THREE.ConeGeometry(0.12, 0.18, 12);
  const N = mobile ? 9 : 14;
  const balloons = [];
  const mats = COLORS.map(
    (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4 }),
  );
  const strMat = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 });
  const spawn = (b, initial) => {
    b.g.position.set((Math.random() - 0.5) * 20, initial ? (Math.random() - 0.5) * 12 : -10 - Math.random() * 4, (Math.random() - 0.5) * 5);
    b.v = 0.6 + Math.random() * 0.8;
    b.ph = Math.random() * 6;
    b.g.scale.setScalar(0.75 + Math.random() * 0.5);
    b.g.visible = true;
    b.dead = 0;
  };
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(bGeo, mats[i % mats.length]);
    const k = new THREE.Mesh(knotGeo, mats[i % mats.length]);
    k.position.y = -1.18;
    k.rotation.x = Math.PI;
    const pts = [];
    for (let j = 0; j < 12; j++) pts.push(new THREE.Vector3(0, -1.25 - j * 0.25, 0));
    const str = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), strMat);
    g.add(m, k, str);
    scene.add(g);
    const b = { g, m, str };
    spawn(b, true);
    balloons.push(b);
  }

  // конфетти
  const CN = 240;
  const conf = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.16, 0.08),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    CN,
  );
  const cd = [];
  const col = new THREE.Color();
  for (let i = 0; i < CN; i++) {
    cd.push({ p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), r: new THREE.Euler(), rv: new THREE.Vector3(), life: 0 });
    conf.setColorAt(i, col.set(COLORS[i % COLORS.length]));
  }
  scene.add(conf);
  let ci = 0;
  function burst(at, color) {
    for (let i = 0; i < 40; i++) {
      const c = cd[ci];
      ci = (ci + 1) % CN;
      c.p.copy(at);
      const a = Math.random() * Math.PI * 2;
      const s = 3 + Math.random() * 6;
      c.v.set(Math.cos(a) * s, Math.sin(a) * s + 3, (Math.random() - 0.5) * 4);
      c.rv.set(Math.random() * 10, Math.random() * 10, Math.random() * 10);
      c.life = 2.2;
      conf.setColorAt((ci + CN - 1) % CN, col.set(Math.random() > 0.5 ? color : COLORS[(Math.random() * 6) | 0]));
    }
    conf.instanceColor.needsUpdate = true;
  }

  const scoreEl = document.getElementById('score');
  let score = 0;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a,button')) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(balloons.map((b) => b.m))[0];
    if (!hit) return;
    const b = balloons.find((q) => q.m === hit.object);
    burst(hit.point, b.m.material.color.getStyle());
    b.g.visible = false;
    b.dead = 1.2;
    scoreEl.textContent = ++score;
    scoreEl.parentElement.classList.remove('bump');
    void scoreEl.offsetWidth;
    scoreEl.parentElement.classList.add('bump');
    hero.classList.add('played');
  });
  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  });
  const resize = () => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);
  const mw = new THREE.Vector3();
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!onScreen(renderer.domElement)) return;
    if (hero.getBoundingClientRect().bottom < 0) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    mw.set(mouse.x * 9, mouse.y * 6, 0);
    for (const b of balloons) {
      if (b.dead > 0) {
        b.dead -= dt;
        if (b.dead <= 0) spawn(b, false);
        continue;
      }
      const p = b.g.position;
      p.y += b.v * dt;
      p.x += Math.sin(t * 0.7 + b.ph) * 0.01;
      // шарики уворачиваются от курсора
      const dx = p.x - mw.x;
      const dy = p.y - mw.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 6) {
        p.x += (dx / (d2 + 0.3)) * dt * 2;
        p.y += (dy / (d2 + 0.3)) * dt * 1;
      }
      b.g.rotation.z = Math.sin(t * 1.3 + b.ph) * 0.12;
      b.g.rotation.y = t * 0.4 + b.ph;
      if (p.y > 10) spawn(b, false);
      const arr = b.str.geometry.attributes.position.array;
      for (let j = 0; j < 12; j++) arr[j * 3] = Math.sin(t * 2 + j * 0.5 + b.ph) * 0.05 * j;
      b.str.geometry.attributes.position.needsUpdate = true;
    }
    for (let i = 0; i < CN; i++) {
      const c = cd[i];
      if (c.life > 0) {
        c.life -= dt;
        c.v.y -= 9 * dt;
        c.v.multiplyScalar(0.985);
        c.p.addScaledVector(c.v, dt);
        c.r.x += c.rv.x * dt;
        c.r.y += c.rv.y * dt;
        c.r.z += c.rv.z * dt;
      } else c.p.y = -99;
      q.setFromEuler(c.r);
      m4.compose(c.p, q, one);
      conf.setMatrixAt(i, m4);
    }
    conf.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  })();
}
