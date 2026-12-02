import '../../shared/base.css';
import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { onScreen } from '../../shared/perf.js';
import { wa } from '../../shared/config.js';

const PHONE = '77769987077';

// 8 блюд из меню: лагман, плов, шашлыки, манты, куырдак, донер, рыба, стейки (2ГИС/Яндекс)
const DISHES = ['plov', 'lagman', 'shashlik', 'manty', 'kuyrdak', 'doner', 'fish', 'steak'];
const ICON = { plov: '🍚', lagman: '🍜', shashlik: '🍢', manty: '🥟', kuyrdak: '🍖', doner: '🌯', fish: '🐟', steak: '🥩' };

const T = {
  ru: {
    meta: { title: 'Iftar — халяль кафе и доставка, Астана' },
    nav: { menu: 'Меню', about: 'О кафе', order: 'Заказ', cart: 'Заказ' },
    hero: {
      eyebrow: 'Халяль кафе · Астана',
      title: 'Лагман, плов<br/>и шашлык <em>со вкусом дома</em>',
      sub: 'Горячие блюда готовят под заказ. Бесплатная доставка до 1 км, заказ в WhatsApp.',
      add: 'Добавить в заказ',
    },
    dishes: {
      plov: ['Плов', 'Рассыпчатый рис с морковью, мясом и головкой чеснока.'],
      lagman: ['Лагман', 'Тянутая лапша, наваристый бульон, мясо и зелень.'],
      shashlik: ['Шашлык', 'Мясо на шампуре с луком, прямо с огня.'],
      manty: ['Манты', 'Сочные паровые манты со сметаной и зеленью.'],
      kuyrdak: ['Куырдак', ''],
      doner: ['Донер', ''],
      fish: ['Рыба', ''],
      steak: ['Стейки', ''],
    },
    menu: {
      title: 'Что в меню',
      lead: 'Восточная, европейская и китайская кухня. Нажмите на блюдо, чтобы добавить его в заказ. Цены уточняйте при заказе.',
    },
    about: {
      title: 'Один из самых<br/>любимых адресов',
      p: 'Кафе на Аймауытова, 8/1: халяль-кухня, просторный зал и доставка. Заказывайте в WhatsApp или через Wolt.',
      facts: [
        ['4,8 ★', 'рейтинг в 2ГИС, 903 оценки'],
        ['08:00–02:00', 'работаем ежедневно (по 2ГИС)'],
        ['до 50', 'гостей в зале'],
        ['🕌', 'есть намазхана'],
      ],
    },
    order: {
      title: 'Ваш заказ',
      note: 'Соберите блюда и отправьте заказ в WhatsApp. Бесплатная доставка до 1 км.',
      empty: 'Пока пусто. Добавьте блюда из меню выше.',
      addr: 'Адрес доставки',
      send: 'Отправить в WhatsApp',
      msg: 'Здравствуйте! Хочу заказать доставку из Iftar:',
      msgAddr: 'Адрес',
      none: 'Блюда уточню в переписке.',
    },
    visit: {
      title: 'Как нас найти',
      addr: 'Астана, ул. Аймауытова, 8/1',
      hours: 'Ежедневно 08:00–02:00 (по данным 2ГИС)',
      wa: 'Написать в WhatsApp',
      gis: 'Открыть в 2ГИС',
    },
    foot: 'Iftar халяль кафе · Астана',
  },
  kz: {
    meta: { title: 'Iftar — халал кафе және жеткізу, Астана' },
    nav: { menu: 'Мәзір', about: 'Кафе туралы', order: 'Тапсырыс', cart: 'Тапсырыс' },
    hero: {
      eyebrow: 'Халал кафе · Астана',
      title: 'Лағман, палау<br/>және шашлық <em>үй дәмімен</em>',
      sub: 'Ыстық тағамдар тапсырыс бойынша дайындалады. 1 км-ге дейін тегін жеткізу, тапсырыс WhatsApp арқылы.',
      add: 'Тапсырысқа қосу',
    },
    dishes: {
      plov: ['Палау', 'Қызылша, ет және сарымсақ басы қосылған үгілмелі күріш.'],
      lagman: ['Лағман', 'Созылған кеспе, қою сорпа, ет және көк.'],
      shashlik: ['Шашлық', 'Шампурдағы ет пен пияз, отан жаңа алынған.'],
      manty: ['Мәнті', 'Қаймақ пен көк қосылған шырынды бумен пісірілген мәнті.'],
      kuyrdak: ['Қуырдақ', ''],
      doner: ['Дөнер', ''],
      fish: ['Балық', ''],
      steak: ['Стейк', ''],
    },
    menu: {
      title: 'Мәзірде не бар',
      lead: 'Шығыс, еуропалық және қытай тағамдары. Тапсырысқа қосу үшін тағамды басыңыз. Бағасын тапсырыс кезінде нақтылаңыз.',
    },
    about: {
      title: 'Ең сүйікті<br/>мекенжайлардың бірі',
      p: 'Жүсіпбек Аймауытов көшесі, 8/1 кафесі: халал тағам, кең зал және жеткізу. WhatsApp немесе Wolt арқылы тапсырыс беріңіз.',
      facts: [
        ['4,8 ★', '2ГИС рейтингі, 903 баға'],
        ['08:00–02:00', 'күн сайын жұмыс істейміз (2ГИС бойынша)'],
        ['50-ге дейін', 'қонақ залға сыяды'],
        ['🕌', 'намазхана бар'],
      ],
    },
    order: {
      title: 'Сіздің тапсырысыңыз',
      note: 'Тағамдарды таңдап, тапсырысты WhatsApp-қа жіберіңіз. 1 км-ге дейін тегін жеткізу.',
      empty: 'Әзірге бос. Жоғарыдағы мәзірден тағам қосыңыз.',
      addr: 'Жеткізу мекенжайы',
      send: 'WhatsApp-қа жіберу',
      msg: 'Сәлеметсіз бе! Iftar-дан жеткізуге тапсырыс бергім келеді:',
      msgAddr: 'Мекенжай',
      none: 'Тағамдарды жазбада нақтылаймын.',
    },
    visit: {
      title: 'Біз қайдамыз',
      addr: 'Астана, Аймауытов к-сі, 8/1',
      hours: 'Күн сайын 08:00–02:00 (2ГИС деректері бойынша)',
      wa: 'WhatsApp-қа жазу',
      gis: '2ГИС-те ашу',
    },
    foot: 'Iftar халал кафесі · Астана',
  },
  en: {
    meta: { title: 'Iftar — halal cafe and delivery in Astana' },
    nav: { menu: 'Menu', about: 'About', order: 'Order', cart: 'Order' },
    hero: {
      eyebrow: 'Halal cafe · Astana',
      title: 'Lagman, plov<br/>and shashlik <em>tasting like home</em>',
      sub: 'Hot dishes are cooked to order. Free delivery within 1 km, order on WhatsApp.',
      add: 'Add to order',
    },
    dishes: {
      plov: ['Plov', 'Fluffy rice with carrots, meat and a head of garlic.'],
      lagman: ['Lagman', 'Hand-pulled noodles, rich broth, meat and herbs.'],
      shashlik: ['Shashlik', 'Skewered meat with onion, straight off the fire.'],
      manty: ['Manty', 'Juicy steamed dumplings with sour cream and herbs.'],
      kuyrdak: ['Kuyrdak', ''],
      doner: ['Doner', ''],
      fish: ['Fish', ''],
      steak: ['Steaks', ''],
    },
    menu: {
      title: 'On the menu',
      lead: 'Eastern, European and Chinese cuisine. Tap a dish to add it to your order. Ask for prices when you order.',
    },
    about: {
      title: 'One of the<br/>favourite spots',
      p: 'A cafe at 8/1 Aimautov St: halal food, a spacious hall and delivery. Order on WhatsApp or via Wolt.',
      facts: [
        ['4.8 ★', 'rating on 2GIS, 903 reviews'],
        ['08:00–02:00', 'open daily (per 2GIS)'],
        ['up to 50', 'guests in the hall'],
        ['🕌', 'prayer room on site'],
      ],
    },
    order: {
      title: 'Your order',
      note: 'Pick your dishes and send the order to WhatsApp. Free delivery within 1 km.',
      empty: 'Nothing yet. Add dishes from the menu above.',
      addr: 'Delivery address',
      send: 'Send to WhatsApp',
      msg: 'Hello! I’d like to order delivery from Iftar:',
      msgAddr: 'Address',
      none: 'I’ll clarify the dishes in chat.',
    },
    visit: {
      title: 'Find us',
      addr: 'Astana, 8/1 Aimautov St',
      hours: 'Daily 08:00–02:00 (per 2GIS)',
      wa: 'Message on WhatsApp',
      gis: 'Open in 2GIS',
    },
    foot: 'Iftar halal cafe · Astana',
  },
};

const i18n = createI18n(T);
protoBanner(i18n, 'Iftar');

// ---------- корзина ----------
const cart = {};
const $ = (id) => document.getElementById(id);
let current = 0;

function renderCart() {
  const d = T[i18n.lang];
  const ids = Object.keys(cart).filter((k) => cart[k] > 0);
  $('cartN').textContent = ids.reduce((s, k) => s + cart[k], 0);
  $('empty').style.display = ids.length ? 'none' : '';
  $('lines').innerHTML = ids
    .map(
      (k) =>
        `<li><span>${ICON[k]} ${d.dishes[k][0]}</span><div class="qty"><button type="button" data-k="${k}" data-d="-1" aria-label="−">−</button><b>${cart[k]}</b><button type="button" data-k="${k}" data-d="1" aria-label="+">+</button></div></li>`,
    )
    .join('');
}
function add(k, n = 1) {
  cart[k] = Math.max(0, (cart[k] || 0) + n);
  renderCart();
}
$('lines').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) add(b.dataset.k, +b.dataset.d);
});
$('send').addEventListener('click', () => {
  const d = T[i18n.lang].order;
  const ids = Object.keys(cart).filter((k) => cart[k] > 0);
  const lines = ids.length ? ids.map((k) => `• ${T[i18n.lang].dishes[k][0]} × ${cart[k]}`).join('\n') : d.none;
  const addr = $('addr').value.trim();
  window.open(wa(PHONE, `${d.msg}\n${lines}${addr ? `\n${d.msgAddr}: ${addr}` : ''}`), '_blank', 'noopener');
});

function renderAll() {
  const d = T[i18n.lang];
  $('grid').innerHTML = DISHES.map(
    (k, i) =>
      `<button class="tile rv in" type="button" data-k="${k}" style="--i:${i}"><b>${ICON[k]}</b><span>${d.dishes[k][0]}</span><i>+</i></button>`,
  ).join('');
  $('facts').innerHTML = d.about.facts.map(([a, b]) => `<div class="rv in"><b>${a}</b><span>${b}</span></div>`).join('');
  $('dots').innerHTML = DISHES.slice(0, 4)
    .map((k, i) => `<button type="button" data-i="${i}" class="${i === current ? 'on' : ''}">${d.dishes[k][0]}</button>`)
    .join('');
  const k = DISHES[current];
  $('dName').textContent = d.dishes[k][0];
  $('dText').textContent = d.dishes[k][1];
  renderCart();
}
i18n.on(renderAll);
i18n.apply();
reveal();
$('grid').addEventListener('click', (e) => {
  const b = e.target.closest('.tile');
  if (!b) return;
  add(b.dataset.k);
  b.classList.remove('pop');
  void b.offsetWidth;
  b.classList.add('pop');
});
$('add').addEventListener('click', () => add(DISHES[current]));

// ---------- 3D-стол ----------
const canvas = $('table');
const mobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, alpha: true });
} catch (e) {
  canvas.remove();
}
const N = 4;
const R = 3.9;
let targetAngle = 0;
let angle = 0;
function select(i) {
  current = (i + N) % N;
  // ближайший путь вращения
  const want = -(current / N) * Math.PI * 2;
  const diff = want - targetAngle;
  targetAngle += Math.atan2(Math.sin(diff), Math.cos(diff));
  renderAll();
}
$('prev').addEventListener('click', () => select(current - 1));
$('next').addEventListener('click', () => select(current + 1));
$('dots').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) select(+b.dataset.i);
});

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const key = new THREE.SpotLight('#ffe2a8', 400, 30, 0.5, 0.6);
  key.position.set(2, 10, R + 4);
  key.target.position.set(0, 0, R);
  const ruby = new THREE.PointLight('#ff4f6d', 25, 16);
  ruby.position.set(-5, 2.5, 0);
  scene.add(key, key.target, ruby, new THREE.AmbientLight('#4f8f7e', 0.5));

  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
  const ceramic = new THREE.MeshPhysicalMaterial({ color: '#f6efe0', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 });
  const blue = new THREE.MeshPhysicalMaterial({ color: '#1d4e89', roughness: 0.25, clearcoat: 1, side: THREE.DoubleSide });
  const gold = M('#e8c66a', { metalness: 1, roughness: 0.3 });
  const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const steams = [];
  const dishTicks = [];

  const plate = (r = 1.35) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(lathe([[0.001, 0], [r * 0.6, 0.0], [r * 0.95, 0.1], [r, 0.16], [r * 0.97, 0.17], [r * 0.9, 0.1], [0.001, 0.09]]), ceramic));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, 0.016, 8, 64), gold);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.165;
    g.add(rim);
    return g;
  };

  // --- плов ---
  function plov() {
    const g = plate(1.55);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M('#e6b95a', { roughness: 0.8 }));
    dome.scale.set(1.05, 0.62, 1.05);
    dome.position.y = 0.14;
    g.add(dome);
    const n = mobile ? 260 : 520;
    const grains = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.02, 0.08, 2, 6), M('#ffffff', { roughness: 0.7 }), n);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    const pal = ['#f8e2a0', '#e8b95b', '#fff1c8', '#d79a3c'];
    for (let i = 0; i < n; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(rnd(0.05, 1));
      const x = Math.sin(ph) * Math.cos(th) * 1.05;
      const y = Math.cos(ph) * 0.62;
      const z = Math.sin(ph) * Math.sin(th) * 1.05;
      q.setFromEuler(new THREE.Euler(rnd(0, 3), rnd(0, 3), rnd(0, 3)));
      m4.compose(new THREE.Vector3(x, y + 0.15, z).multiplyScalar(1.01), q, new THREE.Vector3(1, 1, 1));
      grains.setMatrixAt(i, m4);
      grains.setColorAt(i, col.set(pal[i % 4]));
    }
    g.add(grains);
    const carrot = new THREE.BoxGeometry(0.035, 0.2, 0.035);
    const cm = M('#ff8a1f', { roughness: 0.5 });
    for (let i = 0; i < 46; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(rnd(0.3, 1));
      const c = new THREE.Mesh(carrot, cm);
      c.position.set(Math.sin(ph) * Math.cos(th) * 1.0, Math.cos(ph) * 0.62 + 0.18, Math.sin(ph) * Math.sin(th) * 1.0);
      c.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3));
      g.add(c);
    }
    const meat = M('#7a3b1d', { roughness: 0.55 });
    [[0.0, 0.0], [0.35, 0.15], [-0.3, 0.2], [0.1, -0.35]].forEach(([x, z], i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), meat);
      m.scale.set(1, 0.7, 0.85);
      m.position.set(x, 0.66 - Math.hypot(x, z) * 0.5, z);
      m.rotation.y = i;
      g.add(m);
    });
    const garlic = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), M('#fbf6ea', { roughness: 0.4 }));
    garlic.scale.y = 0.9;
    garlic.position.set(0.05, 0.86, 0.02);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 10), M('#fbf6ea'));
    tip.position.set(0.05, 1.04, 0.02);
    g.add(garlic, tip);
    return g;
  }

  // --- лагман ---
  function lagman() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(lathe([[0.001, 0], [0.45, 0.0], [0.9, 0.22], [1.2, 0.62], [1.3, 0.95], [1.26, 0.97], [1.15, 0.66], [0.85, 0.34], [0.001, 0.26]]), blue));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.018, 8, 64), gold);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.96;
    g.add(rim);
    const broth = new THREE.Mesh(new THREE.CircleGeometry(1.14, 48), M('#b4521a', { roughness: 0.25 }));
    broth.rotation.x = -Math.PI / 2;
    broth.position.y = 0.7;
    g.add(broth);
    const nm = M('#f1dc9e', { roughness: 0.5 });
    for (let i = 0; i < (mobile ? 14 : 24); i++) {
      const pts = [];
      let a = rnd(0, 6.28);
      let r = rnd(0.1, 0.9);
      for (let j = 0; j < 7; j++) {
        a += rnd(0.4, 1.1);
        r = Math.max(0.05, Math.min(0.95, r + rnd(-0.3, 0.3)));
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0.72 + rnd(0, 0.12) + (j % 2) * 0.05, Math.sin(a) * r));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.035, 6), nm));
    }
    const meat = M('#6b2f17');
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.2), meat);
      const a = (i / 6) * 6.28 + 0.5;
      m.position.set(Math.cos(a) * 0.5, 0.82, Math.sin(a) * 0.5);
      m.rotation.set(rnd(0, 1), rnd(0, 3), rnd(0, 1));
      g.add(m);
    }
    const gm = M('#46c05b');
    for (let i = 0; i < 26; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), gm);
      const a = rnd(0, 6.28);
      const r = rnd(0, 0.95);
      m.position.set(Math.cos(a) * r, 0.86, Math.sin(a) * r);
      m.scale.y = 0.5;
      g.add(m);
    }
    return g;
  }

  // --- шашлык ---
  function shashlik() {
    const g = new THREE.Group();
    const plank = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.1, 1.3), M('#3b2616', { roughness: 0.8 }));
    plank.position.y = 0.05;
    g.add(plank);
    const meat = M('#8a4420', { roughness: 0.55 });
    const char = M('#4a2310', { roughness: 0.8 });
    const onion = M('#c9a6d8', { roughness: 0.4 });
    [-0.3, 0.3].forEach((z, zi) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 3.4, 8).rotateZ(Math.PI / 2), chromeLike());
      rod.position.set(0, 0.58, z);
      g.add(rod);
      for (let i = 0; i < 5; i++) {
        const cube = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), i % 2 ? meat : char);
        cube.scale.set(1.15, 1, 1);
        cube.position.set(-1.1 + i * 0.55 + zi * 0.12, 0.58, z);
        g.add(cube);
        if (i < 4) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 20), onion);
          ring.rotation.y = Math.PI / 2;
          ring.position.set(-0.82 + i * 0.55 + zi * 0.12, 0.58, z);
          g.add(ring);
        }
      }
    });
    // луковые кольца сбоку
    for (let i = 0; i < 5; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 20), onion);
      ring.rotation.x = Math.PI / 2 - 0.2;
      ring.position.set(1.15 + i * 0.03, 0.12 + i * 0.05, 0.1 - i * 0.02);
      g.add(ring);
    }
    return g;
  }
  function chromeLike() {
    return new THREE.MeshStandardMaterial({ color: '#d7dde6', metalness: 1, roughness: 0.25 });
  }

  // --- манты ---
  function manty() {
    const g = plate(1.55);
    const skin = new THREE.MeshPhysicalMaterial({ color: '#f5e5c4', roughness: 0.45, sheen: 0.6, sheenColor: new THREE.Color('#fff'), side: THREE.DoubleSide });
    const geo = lathe([[0.001, 0], [0.32, 0.01], [0.4, 0.14], [0.32, 0.34], [0.14, 0.5], [0.04, 0.56], [0.001, 0.56]], 32);
    const knot = new THREE.TorusGeometry(0.07, 0.028, 8, 14);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28 + 0.4;
      const d = new THREE.Group();
      d.add(new THREE.Mesh(geo, skin));
      const k = new THREE.Mesh(knot, skin);
      k.rotation.x = Math.PI / 2;
      k.position.y = 0.56;
      d.add(k);
      for (let j = 0; j < 9; j++) {
        const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), skin);
        const b = (j / 9) * 6.28;
        f.position.set(Math.cos(b) * 0.12, 0.54, Math.sin(b) * 0.12);
        d.add(f);
      }
      d.position.set(Math.cos(a) * 0.82, 0.16, Math.sin(a) * 0.82);
      d.rotation.y = a * 2;
      g.add(d);
    }
    const cream = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), M('#fffaf0', { roughness: 0.3 }));
    cream.scale.y = 0.55;
    cream.position.y = 0.2;
    g.add(cream);
    const dill = M('#3fae52');
    for (let i = 0; i < 14; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 0.1), dill);
      const a = rnd(0, 6.28);
      s.position.set(Math.cos(a) * 0.15, 0.34, Math.sin(a) * 0.15);
      s.rotation.y = a;
      g.add(s);
    }
    return g;
  }

  const builders = [plov, lagman, shashlik, manty];
  const ring = new THREE.Group();
  const dishes = builders.map((b, i) => {
    const holder = new THREE.Group();
    const a = (i / N) * Math.PI * 2;
    holder.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
    const d = b();
    holder.add(d);
    ring.add(holder);
    return { holder, d, a };
  });
  scene.add(ring);

  // стол
  const table = new THREE.Mesh(new THREE.CylinderGeometry(R + 2.6, R + 2.8, 0.3, 80), M('#0b2e25', { roughness: 0.45, metalness: 0.3 }));
  table.position.y = -0.17;
  scene.add(table);
  [R + 2.2, R + 1.9].forEach((r, i) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.02, 8, 140), new THREE.MeshBasicMaterial({ color: '#e8c66a', transparent: true, opacity: 0.9 - i * 0.5 }));
    t.rotation.x = Math.PI / 2;
    t.position.y = 0.0;
    scene.add(t);
  });

  // пар
  const dot = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,.9)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const SN = 36;
  const spos = new Float32Array(SN * 3);
  const sd = Array.from({ length: SN }, () => ({ k: Math.random(), a: rnd(0, 6.28), r: rnd(0, 0.7) }));
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(spos, 3));
  const steam = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.9, map: dot, transparent: true, opacity: 0.22, depthWrite: false, color: '#fff3e0' }));
  steam.frustumCulled = false;
  scene.add(steam);

  // клик по дальнему блюду выбирает его
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    for (let i = 0; i < N; i++) {
      if (ray.intersectObject(dishes[i].d, true).length) {
        if (i !== current) select(i);
        break;
      }
    }
  });

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, w / h < 0.9 ? 7.4 : 6.4, R + (w / h < 0.9 ? 13.5 : 9.8));
    camera.lookAt(0, 0.4, R);
    if (w / h > 1.1) camera.setViewOffset(w, h, -w * 0.17, h * 0.04, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.12, w, h);
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!onScreen(renderer.domElement)) return;
    if (canvas.getBoundingClientRect().bottom < 0) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    angle += (targetAngle - angle) * Math.min(1, dt * 4);
    ring.rotation.y = angle;
    dishes.forEach((o, i) => {
      o.d.rotation.y = t * 0.25 + i;
      const sel = i === current ? 1 : 0;
      const sc = 0.62 + sel * 0.38;
      o.holder.scale.setScalar(o.holder.scale.x + (sc - o.holder.scale.x) * Math.min(1, dt * 5));
    });
    // пар над выбранным блюдом (в мировых координатах)
    const cs = dishes[current];
    const wp = new THREE.Vector3();
    cs.holder.getWorldPosition(wp);
    for (let i = 0; i < SN; i++) {
      const s = sd[i];
      const k = (s.k + t * 0.16) % 1;
      spos[i * 3] = wp.x + Math.cos(s.a + t * 0.4) * s.r * (0.4 + k);
      spos[i * 3 + 1] = wp.y + 1.2 + k * 2.2;
      spos[i * 3 + 2] = wp.z + Math.sin(s.a + t * 0.4) * s.r * (0.4 + k);
    }
    sg.attributes.position.needsUpdate = true;
    steam.material.opacity = [0.2, 0.26, 0.05, 0.15][current];
    renderer.render(scene, camera);
  })();
}
