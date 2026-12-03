// JEL — уровень «Премиум»: кампания с видео, дроп (вещи на вешалках + фото на модели), лукбук, фильм, сборка образа.
// Все картинки — фото из Gemini (public/media/jel/), см. «Gemini-генерации/JEL.md».
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { garmentSVG, photoOf, isTop } from './garments.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const mobile = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (n) => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸';
const LI = { ru: 0, kz: 1, en: 2 };
const M = '../../media/jel/';

// ======================= тексты =======================
const T = {
  ru: {
    meta: { title: 'JEL — стритвир из Астаны (концепт)' },
    nav: { drop: 'Дроп', look: 'Лукбук', fit: 'Образ', info: 'Сервис' },
    hero: { k: 'Drop 01 — Астана', h1: 'Ветер', h2: 'степи', t: 'Тяжёлый хлопок, свободный крой. Сшито для города, где всегда дует.', cta: 'Смотреть дроп', sound: 'Звук' },
    man: { k: '01 — Идея', t: 'Мы шьём одежду для степного города: плотный хлопок 420 грамм, который держит форму на ветру, крой с запасом под слои и цвета, которые видно в метель.' },
    drop: { h: 'Drop 01', all: 'Всё', tops: 'Верх', bottoms: 'Низ' },
    look: { h: 'Лукбук', sub: 'Листай → нажми на вещь, чтобы выбрать цвет и размер', wear: 'На фото' },
    film: { k: '02 — Сделано в Астане', h: 'Висит. Ждёт. Твоё.' },
    fit: { h: 'Собери образ', sub: 'Верх + низ. Нажми ещё раз — другой цвет.', top: 'Верх', bottom: 'Низ', add: 'Образ в корзину' },
    info: {
      h: 'Без лишних шагов',
      p1: 'Примерка у курьера', p1t: 'Не подошло — курьер заберёт сразу.',
      p2: 'Доставка в день заказа', p2t: 'По Астане, если заказ до 16:00.',
      p3: 'Обмен 14 дней', p3t: 'Размер или цвет — без вопросов.',
      p4: 'XS — XXL', p4t: 'Свободный крой: подскажем размер в WhatsApp.',
    },
    end: { k: 'Не знаешь размер?', t: 'Напиши — подберём<br>по росту и весу', cta: 'Написать в WhatsApp', note: 'JEL — вымышленный бренд: концепт магазина одежды от Ануара. Фото и видео сгенерированы ИИ.' },
    sh: { color: 'Цвет', size: 'Размер', calc: 'Мой размер?', h: 'Рост, см', w: 'Вес, кг', rec: 'Советуем', try: 'В образ', add: 'В корзину', pick: 'Выбери размер' },
    cart: { h: 'Корзина', total: 'Итого', wa: 'Заказать в WhatsApp', empty: 'Пока пусто — выбери вещь из дропа.', bar: 'Корзина' },
    kind: { hoodie: 'Худи', tee: 'Футболка', longsleeve: 'Лонгслив', track: 'Олимпийка', bomber: 'Бомбер', cargo: 'Карго', sweats: 'Джоггеры', shorts: 'Шорты' },
    msg: { hi: 'Здравствуйте! Заказ с сайта JEL:', total: 'Итого', end: 'Доставка: Астана' },
  },
  kz: {
    meta: { title: 'JEL — Астанадан стритвир (концепт)' },
    nav: { drop: 'Дроп', look: 'Лукбук', fit: 'Образ', info: 'Сервис' },
    hero: { k: 'Drop 01 — Астана', h1: 'Дала', h2: 'желі', t: 'Қалың мақта, еркін пішім. Әрдайым жел соғатын қалаға арналған.', cta: 'Дропты көру', sound: 'Дыбыс' },
    man: { k: '01 — Идея', t: 'Біз дала қаласына киім тігеміз: желде пішінін сақтайтын 420 грамдық қалың мақта, қабаттап киюге арналған кең пішім және боранда көрінетін түстер.' },
    drop: { h: 'Drop 01', all: 'Бәрі', tops: 'Үсті', bottoms: 'Асты' },
    look: { h: 'Лукбук', sub: 'Парақта → түс пен өлшемді таңдау үшін киімді бас', wear: 'Суретте' },
    film: { k: '02 — Астанада жасалған', h: 'Ілулі тұр. Сені күтеді.' },
    fit: { h: 'Образ жина', sub: 'Үсті + асты. Қайта бассаң — басқа түс.', top: 'Үсті', bottom: 'Асты', add: 'Образды себетке' },
    info: {
      h: 'Артық қадамсыз',
      p1: 'Курьерде киіп көру', p1t: 'Сәйкес келмесе — курьер бірден алып кетеді.',
      p2: 'Сол күні жеткізу', p2t: 'Астана бойынша, тапсырыс 16:00-ге дейін болса.',
      p3: '14 күн ішінде айырбас', p3t: 'Өлшем не түс — сұрақсыз.',
      p4: 'XS — XXL', p4t: 'Еркін пішім: өлшемді WhatsApp-та айтамыз.',
    },
    end: { k: 'Өлшеміңді білмейсің бе?', t: 'Жаз — бой мен<br>салмаққа қарай таңдаймыз', cta: 'WhatsApp-қа жазу', note: 'JEL — ойдан шығарылған бренд: Ануардың киім дүкені концепті. Фото мен видеоны ЖИ жасаған.' },
    sh: { color: 'Түсі', size: 'Өлшемі', calc: 'Менің өлшемім?', h: 'Бой, см', w: 'Салмақ, кг', rec: 'Ұсынамыз', try: 'Образға', add: 'Себетке', pick: 'Өлшемді таңда' },
    cart: { h: 'Себет', total: 'Барлығы', wa: 'WhatsApp арқылы тапсырыс', empty: 'Әзірге бос — дроптан киім таңда.', bar: 'Себет' },
    kind: { hoodie: 'Худи', tee: 'Футболка', longsleeve: 'Лонгслив', track: 'Олимпийка', bomber: 'Бомбер', cargo: 'Карго', sweats: 'Джоггер', shorts: 'Шорты' },
    msg: { hi: 'Сәлеметсіз бе! JEL сайтынан тапсырыс:', total: 'Барлығы', end: 'Жеткізу: Астана' },
  },
  en: {
    meta: { title: 'JEL — streetwear from Astana (concept)' },
    nav: { drop: 'Drop', look: 'Lookbook', fit: 'Outfit', info: 'Service' },
    hero: { k: 'Drop 01 — Astana', h1: 'Steppe', h2: 'wind', t: 'Heavy cotton, relaxed fit. Made for a city where the wind never stops.', cta: 'Shop the drop', sound: 'Sound' },
    man: { k: '01 — Idea', t: 'We make clothes for a steppe city: 420 gsm cotton that holds its shape in the wind, a cut with room for layers and colours you can see through a blizzard.' },
    drop: { h: 'Drop 01', all: 'All', tops: 'Tops', bottoms: 'Bottoms' },
    look: { h: 'Lookbook', sub: 'Scroll → tap a piece to pick colour and size', wear: 'Wearing' },
    film: { k: '02 — Made in Astana', h: 'Hanging. Waiting. Yours.' },
    fit: { h: 'Build a look', sub: 'Top + bottom. Tap again for another colour.', top: 'Top', bottom: 'Bottom', add: 'Add the look' },
    info: {
      h: 'No extra steps',
      p1: 'Try on at the door', p1t: 'Doesn’t fit — the courier takes it back.',
      p2: 'Same-day delivery', p2t: 'Across Astana for orders before 4 pm.',
      p3: '14-day exchange', p3t: 'Size or colour — no questions.',
      p4: 'XS — XXL', p4t: 'Relaxed fit: we’ll suggest a size on WhatsApp.',
    },
    end: { k: 'Not sure about the size?', t: 'Text us — we’ll pick<br>by height and weight', cta: 'Message on WhatsApp', note: 'JEL is a fictional brand: a clothing-store concept by Anuar. Photos and video are AI-generated.' },
    sh: { color: 'Colour', size: 'Size', calc: 'My size?', h: 'Height, cm', w: 'Weight, kg', rec: 'We suggest', try: 'To outfit', add: 'Add to bag', pick: 'Pick a size' },
    cart: { h: 'Bag', total: 'Total', wa: 'Order via WhatsApp', empty: 'Empty for now — pick something from the drop.', bar: 'Bag' },
    kind: { hoodie: 'Hoodie', tee: 'T-shirt', longsleeve: 'Longsleeve', track: 'Track jacket', bomber: 'Bomber', cargo: 'Cargo pants', sweats: 'Joggers', shorts: 'Shorts' },
    msg: { hi: 'Hi! Order from the JEL site:', total: 'Total', end: 'Delivery: Astana' },
  },
};

// ======================= товары =======================
const C = {
  cream: ['#efe6d6', 'Крем', 'Кілегей', 'Cream'],
  white: ['#f6f4ef', 'Белый', 'Ақ', 'White'],
  black: ['#1c1c1f', 'Чёрный', 'Қара', 'Black'],
  orange: ['#ff5b23', 'Оранжевый', 'Сарғылт', 'Orange'],
  cobalt: ['#2443ff', 'Кобальт', 'Кобальт', 'Cobalt'],
  olive: ['#6b7240', 'Олива', 'Зәйтүн', 'Olive'],
  pink: ['#ff8fc8', 'Розовый', 'Қызғылт', 'Pink'],
  grey: ['#9a9aa0', 'Серый', 'Сұр', 'Grey'],
  khaki: ['#b79d6e', 'Хаки', 'Хаки', 'Khaki'],
  red: ['#d8291c', 'Красный', 'Қызыл', 'Red'],
};
const P = [
  { id: 'ayaz', type: 'hoodie', name: 'Ayaz', p: 29990, tag: 'hit', cols: [['cream', '#ff5b23'], ['black', '#ff5b23'], ['orange', '#1c1c1f'], ['pink', '#1c1c1f']] },
  { id: 'dauyl', type: 'track', name: 'Dauyl', p: 34990, tag: 'new', cols: [['cobalt', '#ffd23f'], ['black', '#ff5b23'], ['red', '#f6f4ef']] },
  { id: 'tau', type: 'cargo', name: 'Tau', p: 27990, cols: [['black', '#ff5b23'], ['khaki', '#1c1c1f'], ['grey', '#2443ff']] },
  { id: 'dala', type: 'tee', name: 'Dala', p: 12990, cols: [['white', '#2443ff'], ['black', '#ffd23f'], ['olive', '#efe6d6']] },
  { id: 'qys', type: 'bomber', name: 'Qys', p: 44990, tag: 'new', cols: [['olive', '#ff5b23'], ['black', '#ff8fc8'], ['pink', '#1c1c1f']] },
  { id: 'jel', type: 'sweats', name: 'Jel', p: 22990, cols: [['grey', '#ff5b23'], ['black', '#f6f4ef'], ['cobalt', '#ffd23f']] },
  { id: 'kok', type: 'longsleeve', name: 'Kök', p: 15990, cols: [['grey', '#ff5b23'], ['cream', '#2443ff'], ['black', '#ff8fc8']] },
  { id: 'jaz', type: 'shorts', name: 'Jaz', p: 14990, tag: 'hit', cols: [['black', '#ff5b23'], ['cobalt', '#f6f4ef'], ['khaki', '#1c1c1f']] },
];
const BY = Object.fromEntries(P.map((x) => [x.id, x]));
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const BADGE = { hit: ['Хит', 'Хит', 'Hit'], new: ['Новинка', 'Жаңа', 'New'] };
const LOOKS = [
  { n: 'Street', top: ['ayaz', 1], bottom: ['tau', 1] },
  { n: 'Sport', top: ['dauyl', 0], bottom: ['jel', 0] },
  { n: 'Summer', top: ['dala', 0], bottom: ['jaz', 2] },
  { n: 'Night', top: ['qys', 1], bottom: ['tau', 0] },
];
// лукбук: фото + что на нём
const LOOKBOOK = [
  { img: 'look-1', items: ['ayaz', 'tau'], cap: ['Площадь, 19:40', 'Алаң, 19:40', 'Plaza, 7:40 pm'] },
  { img: 'look-4', items: ['dauyl', 'jel'], cap: ['Проспект, ночь', 'Даңғыл, түн', 'Avenue, night'], wide: true },
  { img: 'look-2', items: ['dauyl', 'jel'], cap: ['Ступени, пасмурно', 'Баспалдақ, бұлтты', 'Steps, overcast'] },
  { img: 'look-3', items: ['qys', 'jaz'], cap: ['Степь, закат', 'Дала, күн бату', 'Steppe, sunset'] },
  { img: 'look-5', items: ['kok', 'dala', 'qys'], cap: ['Студия, дроп 01', 'Студия, дроп 01', 'Studio, drop 01'], wide: true },
];
const onModel = (id) => `${M}m-${id}.webp`;

const i18n = createI18n(T);
protoBanner(i18n, 'JEL');
levelBar(i18n, 'jel', 'premium');
const tt = () => T[i18n.lang];
const li = () => LI[i18n.lang];
const colOf = (prod, ci) => C[prod.cols[ci][0]][0];
const accOf = (prod, ci) => prod.cols[ci][1];
const colName = (prod, ci) => C[prod.cols[ci][0]][1 + li()];
const title = (prod) => `${tt().kind[prod.type]} «${prod.name}»`;
const cut = (p, ci) => photoOf(p.type, colOf(p, ci));
const dots = (p, ci) => p.cols.map((c, i) => `<button type="button" class="${i === ci ? 'on' : ''}" data-ci="${i}" style="--c:${C[c[0]][0]}" aria-label="${C[c[0]][1 + li()]}"></button>`).join('');

// ======================= качание вещей на вешалках =======================
const hangs = [];
const ptr = { x: -999, y: -999, vx: 0, t: 0 };
addEventListener('pointermove', (e) => {
  const now = performance.now();
  const dt = Math.max(8, now - ptr.t) / 1000;
  ptr.vx = now - ptr.t > 200 ? 0 : ptr.vx * 0.5 + ((e.clientX - ptr.x) / dt) * 0.5;
  ptr.x = e.clientX;
  ptr.y = e.clientY;
  ptr.t = now;
}, { passive: true });
function bindHangs() {
  hangs.length = 0;
  $$('.hang').forEach((el) => hangs.push({ el, a: 0, v: (Math.random() - 0.5) * 40, seed: Math.random() * 9 }));
}
function physics(dt, t) {
  const pvx = performance.now() - ptr.t < 80 ? ptr.vx : 0;
  for (const h of hangs) {
    const r = h.el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) continue;
    let F = Math.sin(t * 0.7 + h.seed) * 3;
    if (ptr.x > r.left && ptr.x < r.right && ptr.y > r.top && ptr.y < r.bottom) F += Math.max(-1600, Math.min(1600, pvx)) * 0.22;
    h.v += (-9 * h.a - 1.6 * h.v + F) * dt;
    h.a = Math.max(-18, Math.min(18, h.a + h.v * dt));
    h.el.style.transform = `rotate(${h.a.toFixed(2)}deg)`;
  }
}

// ======================= дроп =======================
const grid = $('#grid');
const cardCi = {};
let filter = 'all';
function renderGrid() {
  grid.innerHTML = P.filter((p) => filter === 'all' || (filter === 'tops') === isTop(p.type))
    .map((p, n) => {
      const ci = cardCi[p.id] || 0;
      const badge = p.tag ? `<em class="badge">${BADGE[p.tag][li()]}</em>` : '';
      return `<article class="card" data-id="${p.id}">
        <button class="card-media" type="button" aria-label="${title(p)}">
          <span class="hang">${garmentSVG(p.type, colOf(p, ci), accOf(p, ci))}</span>
          <img class="card-model" src="${onModel(p.id)}" alt="" loading="lazy" onerror="this.remove()" />
          ${badge}<span class="idx">${String(n + 1).padStart(2, '0')}</span>
        </button>
        <div class="card-info">
          <div><h3>${p.name}</h3><small>${tt().kind[p.type]} · <span class="cname">${colName(p, ci)}</span></small></div>
          <b>${fmt(p.p)}</b>
        </div>
        <div class="dots">${dots(p, ci)}</div>
      </article>`;
    })
    .join('');
  bindHangs();
}
grid.addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card) return;
  const p = BY[card.dataset.id];
  const dot = e.target.closest('.dots button');
  if (dot) {
    const ci = +dot.dataset.ci;
    cardCi[p.id] = ci;
    card.querySelector('.hang').innerHTML = garmentSVG(p.type, colOf(p, ci), accOf(p, ci));
    card.querySelector('.cname').textContent = colName(p, ci);
    card.querySelectorAll('.dots button').forEach((b) => b.classList.toggle('on', b === dot));
    const h = hangs.find((x) => x.el === card.querySelector('.hang'));
    if (h) h.v += 90;
    return;
  }
  if (e.target.closest('.card-media')) openSheet(p.id, cardCi[p.id] || 0);
});
function renderChips() {
  $('#chips').innerHTML = ['all', 'tops', 'bottoms'].map((k) => `<button type="button" data-f="${k}" class="${k === filter ? 'on' : ''}">${tt().drop[k]}</button>`).join('');
}
$('#chips').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.dataset.f === filter) return;
  filter = b.dataset.f;
  renderChips();
  gsap.to('#grid .card', {
    opacity: 0, y: 20, duration: 0.2, stagger: 0.02,
    onComplete: () => {
      renderGrid();
      gsap.from('#grid .card', { opacity: 0, y: 40, duration: 0.7, stagger: 0.05, ease: 'expo.out' });
      refresh();
    },
  });
});

// ======================= лукбук =======================
function renderLook() {
  $('#lookTrack').innerHTML = LOOKBOOK.map((l, i) => `<figure class="lk${l.wide ? ' wide' : ''}">
      <div class="lk-img"><img src="${M}${l.img}.webp" alt="${l.items.map((id) => title(BY[id])).join(', ')}" loading="lazy" onerror="this.closest('figure').remove()" /></div>
      <figcaption><span class="lk-n">${String(i + 1).padStart(2, '0')} / ${LOOKBOOK.length}</span><span>${l.cap[li()]}</span>
        <span class="lk-items">${tt().look.wear}: ${l.items.map((id) => `<button type="button" data-id="${id}">${BY[id].name}</button>`).join('')}</span></figcaption>
    </figure>`).join('');
}
$('#lookTrack').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-id]');
  if (b) openSheet(b.dataset.id, 0);
});

// ======================= карточка вещи =======================
const sheet = $('#sheet');
const sh = { p: null, ci: 0, size: null };
function renderShots() {
  const p = sh.p;
  $('#shShots').innerHTML = `<div class="shot cut"><span class="hang big">${garmentSVG(p.type, colOf(p, sh.ci), accOf(p, sh.ci))}</span></div>
    <div class="shot"><img src="${onModel(p.id)}" alt="${title(p)}" onerror="this.parentElement.remove()" /></div>`;
  bindHangs();
}
function renderSheet() {
  const p = sh.p;
  $('#shKind').textContent = tt().kind[p.type];
  $('#shName').textContent = p.name;
  $('#shPrice').textContent = fmt(p.p);
  $('#shColorName').textContent = colName(p, sh.ci);
  $('#shColors').innerHTML = dots(p, sh.ci);
  $('#shSizes').innerHTML = SIZES.map((s) => `<button type="button" class="${s === sh.size ? 'on' : ''}" data-s="${s}">${s}</button>`).join('');
  $('#shAdd').textContent = sh.size ? `${tt().sh.add} · ${fmt(p.p)}` : tt().sh.pick;
  $('#shAdd').classList.toggle('dim', !sh.size);
  calc();
}
function openSheet(id, ci = 0) {
  sh.p = BY[id];
  sh.ci = ci;
  sh.size = null;
  renderShots();
  renderSheet();
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
  lenis.stop();
  $('.sheet-media').scrollTop = 0;
  gsap.fromTo('.sheet-box', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out' });
  gsap.fromTo('.shot', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.9, stagger: 0.1, ease: 'expo.out' });
  const h = hangs.find((x) => x.el.closest('#shShots'));
  if (h) h.v = 120;
}
function closeSheet() {
  sheet.classList.remove('open');
  sheet.setAttribute('aria-hidden', 'true');
  lenis.start();
  bindHangs();
}
sheet.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) return closeSheet();
  const c = e.target.closest('#shColors button');
  if (c) {
    sh.ci = +c.dataset.ci;
    renderShots();
    renderSheet();
    const h = hangs.find((x) => x.el.closest('#shShots'));
    if (h) h.v = 140;
  }
  const s = e.target.closest('#shSizes button');
  if (s) {
    sh.size = s.dataset.s;
    renderSheet();
  }
});
$('#shCalcBtn').addEventListener('click', () => {
  $('#shCalc').hidden = !$('#shCalc').hidden;
  calc();
});
function recSize() {
  const h = +$('#rH').value;
  const w = +$('#rW').value;
  let i = w < 55 ? 0 : w < 65 ? 1 : w < 76 ? 2 : w < 87 ? 3 : w < 100 ? 4 : 5;
  if (h > 188) i++;
  if (h < 160) i--;
  return SIZES[Math.max(0, Math.min(5, i))];
}
function calc() {
  $('#cH').textContent = $('#rH').value;
  $('#cW').textContent = $('#rW').value;
  const r = recSize();
  $('#cRes').innerHTML = `${tt().sh.rec}: <b>${r}</b>`;
  $$('#shSizes button').forEach((b) => b.classList.toggle('rec', b.dataset.s === r && !$('#shCalc').hidden));
}
['#rH', '#rW'].forEach((s) => $(s).addEventListener('input', () => {
  sh.size = recSize();
  renderSheet();
}));
$('#shAdd').addEventListener('click', () => {
  if (!sh.size) {
    gsap.fromTo('#shSizes', { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
    return;
  }
  addToCart(sh.p.id, sh.ci, sh.size);
  closeSheet();
});
$('#shTry').addEventListener('click', () => {
  fit[isTop(sh.p.type) ? 'top' : 'bottom'] = [sh.p.id, sh.ci];
  renderFit(isTop(sh.p.type) ? 'top' : 'bottom');
  closeSheet();
  lenis.scrollTo('#fit', { offset: -20, duration: 1.4 });
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeSheet(); closeCart(); }
});

// ======================= собери образ =======================
const fit = { top: ['ayaz', 1], bottom: ['tau', 1], size: 'M' };
function renderFit(changed) {
  const [ti, tc] = fit.top;
  const [bi, bc] = fit.bottom;
  const tp = BY[ti];
  const bp = BY[bi];
  const setImg = (el, src, alt, from) => {
    if (el.getAttribute('src') === src) return;
    el.src = src;
    el.alt = alt;
    el.dataset.t = tp.type;
    el.dataset.b = bp.type;
    if (changed && !reduce) gsap.fromTo(el, { xPercent: -50, y: from, opacity: 0 }, { xPercent: -50, y: 0, opacity: 1, duration: 0.8, ease: 'expo.out' });
  };
  setImg($('#fitTop'), cut(tp, tc), title(tp), -40);
  setImg($('#fitBottom'), cut(bp, bc), title(bp), 40);
  $('#fitStage').dataset.b = bp.type;
  $('#fitCap').textContent = `${tp.name} · ${colName(tp, tc)} — ${bp.name} · ${colName(bp, bc)}`;
  const thumb = (p, slot) => {
    const ci = fit[slot][0] === p.id ? fit[slot][1] : 0;
    return `<button type="button" class="${fit[slot][0] === p.id ? 'on' : ''}" data-id="${p.id}" data-slot="${slot}" aria-label="${title(p)}"><img src="${cut(p, ci)}" alt="" loading="lazy" /></button>`;
  };
  $('#pickTop').innerHTML = P.filter((p) => isTop(p.type)).map((p) => thumb(p, 'top')).join('');
  $('#pickBottom').innerHTML = P.filter((p) => !isTop(p.type)).map((p) => thumb(p, 'bottom')).join('');
  $('#looks').innerHTML = LOOKS.map((l, i) => `<button type="button" data-l="${i}" class="${fit.top + '' === l.top + '' && fit.bottom + '' === l.bottom + '' ? 'on' : ''}">${l.n}</button>`).join('');
  $('#fitSizes').innerHTML = SIZES.map((s) => `<button type="button" class="${s === fit.size ? 'on' : ''}" data-s="${s}">${s}</button>`).join('');
  $('#fitAdd').textContent = `${tt().fit.add} · ${fmt(tp.p + bp.p)}`;
}
$('.fit-ui').addEventListener('click', (e) => {
  const b = e.target.closest('.pick button');
  if (b) {
    const slot = b.dataset.slot;
    const p = BY[b.dataset.id];
    fit[slot] = fit[slot][0] === p.id ? [p.id, (fit[slot][1] + 1) % p.cols.length] : [p.id, 0];
    return renderFit(slot);
  }
  const l = e.target.closest('#looks button');
  if (l) {
    const look = LOOKS[+l.dataset.l];
    fit.top = [...look.top];
    fit.bottom = [...look.bottom];
    return renderFit('both');
  }
  const s = e.target.closest('#fitSizes button');
  if (s) {
    fit.size = s.dataset.s;
    renderFit();
  }
});
$('#fitAdd').addEventListener('click', () => {
  addToCart(fit.top[0], fit.top[1], fit.size);
  addToCart(fit.bottom[0], fit.bottom[1], fit.size);
});

// ======================= корзина =======================
let cart = [];
try { cart = JSON.parse(localStorage.getItem('jel-cart') || '[]').filter((l) => BY[l.id]); } catch { cart = []; }
const save = () => localStorage.setItem('jel-cart', JSON.stringify(cart));
const total = () => cart.reduce((s, l) => s + BY[l.id].p * l.q, 0);
const count = () => cart.reduce((s, l) => s + l.q, 0);
function addToCart(id, ci, size) {
  const l = cart.find((x) => x.id === id && x.ci === ci && x.size === size);
  if (l) l.q++;
  else cart.push({ id, ci, size, q: 1 });
  save();
  renderCart();
  gsap.fromTo('#cartBtn', { scale: 1.15 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
}
function waText() {
  const m = tt().msg;
  const lines = cart.map((l, i) => {
    const p = BY[l.id];
    return `${i + 1}. ${title(p)} — ${colName(p, l.ci)}, ${l.size} × ${l.q} — ${fmt(p.p * l.q)}`;
  });
  return `${m.hi}\n${lines.join('\n')}\n${m.total}: ${fmt(total())}\n${m.end}`;
}
function renderCart() {
  $('#cartN').textContent = count();
  const bar = $('#cartBar');
  bar.classList.toggle('on', count() > 0);
  bar.innerHTML = `<span>${tt().cart.bar} · ${count()}</span><b>${fmt(total())}</b>`;
  $('#cartTotal').textContent = fmt(total());
  $('#cartList').innerHTML = cart.length
    ? cart.map((l, i) => {
        const p = BY[l.id];
        return `<li><div class="cimg"><img src="${cut(p, l.ci)}" alt="" /></div>
          <div class="cinfo"><b>${title(p)}</b><small>${colName(p, l.ci)} · ${l.size}</small><span>${fmt(p.p * l.q)}</span></div>
          <div class="qty"><button type="button" data-i="${i}" data-d="-1">−</button><b>${l.q}</b><button type="button" data-i="${i}" data-d="1">+</button></div></li>`;
      }).join('')
    : `<li class="empty">${tt().cart.empty}</li>`;
  const w = $('#cartWa');
  w.href = wa(CONTACT.whatsapp, waText());
  w.classList.toggle('dim', !cart.length);
}
$('#cartList').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-d]');
  if (!b) return;
  const l = cart[+b.dataset.i];
  l.q += +b.dataset.d;
  if (l.q <= 0) cart.splice(+b.dataset.i, 1);
  save();
  renderCart();
});
$('#cartWa').addEventListener('click', (e) => { if (!cart.length) e.preventDefault(); });
const cartEl = $('#cart');
function openCart() {
  cartEl.classList.add('open');
  cartEl.setAttribute('aria-hidden', 'false');
  lenis.stop();
}
function closeCart() {
  cartEl.classList.remove('open');
  cartEl.setAttribute('aria-hidden', 'true');
  if (!sheet.classList.contains('open')) lenis.start();
}
$('#cartBtn').addEventListener('click', openCart);
$('#cartBar').addEventListener('click', openCart);
cartEl.addEventListener('click', (e) => { if (e.target.closest('[data-cclose]')) closeCart(); });
$('#endWa').href = wa(CONTACT.whatsapp, 'Здравствуйте! Подскажите размер.');

// ======================= видео =======================
const heroV = $('#heroV');
$('#sound').addEventListener('click', (e) => {
  heroV.muted = !heroV.muted;
  e.currentTarget.setAttribute('aria-pressed', String(!heroV.muted));
  if (!heroV.muted) heroV.play();
});
// фильм играет только когда виден
const io = new IntersectionObserver((es) => es.forEach((x) => (x.isIntersecting ? x.target.play().catch(() => {}) : x.target.pause())), { threshold: 0.15 });
$$('.film-v').forEach((v) => {
  io.observe(v);
  v.addEventListener('error', () => { v.closest('.film').hidden = true; refresh(); }); // нет ролика — секции нет
});

// ======================= скролл и движение =======================
const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((x) => lenis.raf(x * 1000));
gsap.ticker.lagSmoothing(0);

// манифест: слова проявляются по скроллу
function splitWords(el) {
  el.innerHTML = el.textContent.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');
  return el.querySelectorAll('.w');
}
let manTween;
function setupManifesto() {
  manTween?.scrollTrigger?.kill();
  manTween?.kill();
  const words = splitWords($('#manText'));
  manTween = gsap.fromTo(words, { opacity: 0.12 }, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top 75%', end: 'bottom 55%', scrub: true } });
}

function motion() {
  if (reduce) return;
  // первый экран: видео уходит в масштаб, текст уезжает
  gsap.to('.hero-v', { scale: 1.12, yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-in', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '70% top', scrub: true } });
  // лукбук: горизонтально с закреплением (на телефоне — свайп)
  if (!mobile) {
    const tr = $('#lookTrack');
    const dist = () => Math.max(0, tr.scrollWidth - innerWidth + 80);
    gsap.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.look', pin: '.look-pin', start: 'top top', end: () => '+=' + dist(), scrub: 0.6, invalidateOnRefresh: true } });
    gsap.utils.toArray('.lk-img img').forEach((img) => gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: '.look', start: 'top top', end: () => '+=' + dist(), scrub: true } }));
  }
  // фильм: рамка раскрывается во весь экран
  gsap.fromTo('.film-frame', { clipPath: 'inset(14% 18% 14% 18% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.film', start: 'top 80%', end: 'top top', scrub: true } });
  gsap.from('.film-txt > *', { y: 60, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.film', start: 'top 20%', once: true } });
  // финал: фото медленно приближается
  gsap.fromTo('.end-img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.end', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  // появление блоков
  $$('.sec-head, .perks li, .fit-ui > *, .end-in > *, .look-head > *').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
  ScrollTrigger.batch('.card', { start: 'top 92%', once: true, onEnter: (els) => gsap.from(els, { y: 60, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }) });
}

const nav = $('#nav');
let t0 = performance.now();
(function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  const dt = Math.min(0.05, (now - t0) / 1000 || 0.016);
  t0 = now;
  nav.classList.toggle('solid', scrollY > innerHeight * 0.85);
  physics(dt, now / 1000);
})(t0);

function refresh() {
  ScrollTrigger.refresh();
}

// ======================= язык и старт =======================
function renderAll() {
  renderChips();
  renderGrid();
  renderLook();
  renderFit();
  renderCart();
  setupManifesto();
  if (sh.p && sheet.classList.contains('open')) { renderShots(); renderSheet(); }
  refresh();
}
i18n.on(renderAll);
i18n.apply();
motion();
// вход: строки заголовка выезжают из-под маски
gsap.from('.hero-h .ln > span', { yPercent: 110, duration: 1.4, stagger: 0.12, ease: 'expo.out', delay: 0.2 });
gsap.from('.hero .kick, .hero-row > *, .hero-meta, .sound', { y: 20, opacity: 0, duration: 1, stagger: 0.08, delay: 0.6, ease: 'expo.out' });
addEventListener('load', refresh);
addEventListener('resize', () => { clearTimeout(refresh.t); refresh.t = setTimeout(refresh, 200); });
document.fonts?.ready.then(refresh);
