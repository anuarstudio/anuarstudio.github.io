import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { DEFS, MANNEQUIN, garment, garmentSVG, isTop } from './garments.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const mobile = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
const fmt = (n) => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸';
const LI = { ru: 0, kz: 1, en: 2 };

// ======================= тексты =======================
const T = {
  ru: {
    meta: { title: 'JEL — стритвир из Астаны (концепт)' },
    nav: { rack: 'Рейл', fit: 'Примерка', info: 'Доставка' },
    hero: {
      k: 'Drop 01 · Астана',
      t: 'Одежда, в&nbsp;которой <b>ветер степи</b>. Тяжёлый хлопок, свободный крой.',
      cta: 'Смотреть рейл',
      cta2: 'Собрать образ',
      hint: 'Проведи курсором по вещам',
    },
    rack: { h: 'Рейл', hint: 'Нажми на вещь — цвет, размер, в корзину', all: 'Всё', tops: 'Верх', bottoms: 'Низ' },
    fit: { h: 'Примерка', sub: 'Собери образ на манекене. Нажми ещё раз — другой цвет.', top: 'Верх', bottom: 'Низ', add: 'Образ в корзину', look: 'Образы' },
    info: {
      h: 'Без лишних шагов',
      p1: 'Примерка у курьера', p1t: 'Не подошло — курьер заберёт сразу.',
      p2: 'Доставка в день заказа', p2t: 'По Астане, если заказ до 16:00.',
      p3: 'Обмен 14 дней', p3t: 'Размер или цвет — без вопросов.',
      p4: 'XS — XXL', p4t: 'Свободный крой: подскажем размер в WhatsApp.',
    },
    end: { t: 'Не знаешь размер? <b>Пиши</b> — подберём по росту и весу.', cta: 'Написать в WhatsApp', note: 'JEL — вымышленный бренд: концепт магазина одежды от Ануара.' },
    sh: { color: 'Цвет', size: 'Размер', calc: 'Мой размер?', h: 'Рост, см', w: 'Вес, кг', rec: 'Советуем', try: 'Примерить', add: 'В корзину', pick: 'Выбери размер' },
    cart: { h: 'Корзина', total: 'Итого', wa: 'Заказать в WhatsApp', empty: 'Пока пусто — выбери вещь на рейле.', bar: 'Корзина' },
    kind: { hoodie: 'Худи', tee: 'Футболка', longsleeve: 'Лонгслив', track: 'Олимпийка', bomber: 'Бомбер', cargo: 'Карго', sweats: 'Джоггеры', shorts: 'Шорты' },
    msg: { hi: 'Здравствуйте! Заказ с сайта JEL:', total: 'Итого', end: 'Доставка: Астана' },
  },
  kz: {
    meta: { title: 'JEL — Астанадан стритвир (концепт)' },
    nav: { rack: 'Рейл', fit: 'Киіп көру', info: 'Жеткізу' },
    hero: {
      k: 'Drop 01 · Астана',
      t: '<b>Дала желі</b> бар киім. Қалың мақта, еркін пішім.',
      cta: 'Рейлді көру',
      cta2: 'Образ жинау',
      hint: 'Киімдердің үстінен курсормен өт',
    },
    rack: { h: 'Рейл', hint: 'Киімді бас — түс, өлшем, себетке', all: 'Бәрі', tops: 'Үсті', bottoms: 'Асты' },
    fit: { h: 'Киіп көру', sub: 'Манекенге образ жина. Қайта бассаң — басқа түс.', top: 'Үсті', bottom: 'Асты', add: 'Образды себетке', look: 'Образдар' },
    info: {
      h: 'Артық қадамсыз',
      p1: 'Курьерде киіп көру', p1t: 'Сәйкес келмесе — курьер бірден алып кетеді.',
      p2: 'Сол күні жеткізу', p2t: 'Астана бойынша, тапсырыс 16:00-ге дейін болса.',
      p3: '14 күн ішінде айырбас', p3t: 'Өлшем не түс — сұрақсыз.',
      p4: 'XS — XXL', p4t: 'Еркін пішім: өлшемді WhatsApp-та айтамыз.',
    },
    end: { t: 'Өлшеміңді білмейсің бе? <b>Жаз</b> — бой мен салмаққа қарай таңдаймыз.', cta: 'WhatsApp-қа жазу', note: 'JEL — ойдан шығарылған бренд: Ануардың киім дүкені концепті.' },
    sh: { color: 'Түсі', size: 'Өлшемі', calc: 'Менің өлшемім?', h: 'Бой, см', w: 'Салмақ, кг', rec: 'Ұсынамыз', try: 'Киіп көру', add: 'Себетке', pick: 'Өлшемді таңда' },
    cart: { h: 'Себет', total: 'Барлығы', wa: 'WhatsApp арқылы тапсырыс', empty: 'Әзірге бос — рейлден киім таңда.', bar: 'Себет' },
    kind: { hoodie: 'Худи', tee: 'Футболка', longsleeve: 'Лонгслив', track: 'Олимпийка', bomber: 'Бомбер', cargo: 'Карго', sweats: 'Джоггер', shorts: 'Шорты' },
    msg: { hi: 'Сәлеметсіз бе! JEL сайтынан тапсырыс:', total: 'Барлығы', end: 'Жеткізу: Астана' },
  },
  en: {
    meta: { title: 'JEL — streetwear from Astana (concept)' },
    nav: { rack: 'Rack', fit: 'Try-on', info: 'Delivery' },
    hero: {
      k: 'Drop 01 · Astana',
      t: 'Clothes that carry <b>the steppe wind</b>. Heavy cotton, relaxed fit.',
      cta: 'See the rack',
      cta2: 'Build a look',
      hint: 'Brush the clothes with your cursor',
    },
    rack: { h: 'The rack', hint: 'Tap a piece — colour, size, add to bag', all: 'All', tops: 'Tops', bottoms: 'Bottoms' },
    fit: { h: 'Try-on', sub: 'Dress the mannequin. Tap again for another colour.', top: 'Top', bottom: 'Bottom', add: 'Add the look', look: 'Looks' },
    info: {
      h: 'No extra steps',
      p1: 'Try on at the door', p1t: 'Doesn’t fit — the courier takes it back.',
      p2: 'Same-day delivery', p2t: 'Across Astana for orders before 4 pm.',
      p3: '14-day exchange', p3t: 'Size or colour — no questions.',
      p4: 'XS — XXL', p4t: 'Relaxed fit: we’ll suggest a size on WhatsApp.',
    },
    end: { t: 'Not sure about the size? <b>Text us</b> — we’ll pick by height and weight.', cta: 'Message on WhatsApp', note: 'JEL is a fictional brand: a clothing-store concept by Anuar.' },
    sh: { color: 'Colour', size: 'Size', calc: 'My size?', h: 'Height, cm', w: 'Weight, kg', rec: 'We suggest', try: 'Try on', add: 'Add to bag', pick: 'Pick a size' },
    cart: { h: 'Bag', total: 'Total', wa: 'Order via WhatsApp', empty: 'Empty for now — pick something on the rack.', bar: 'Bag' },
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
  { n: 'Summer', top: ['dala', 0], bottom: ['jaz', 1] },
  { n: 'Night', top: ['qys', 1], bottom: ['tau', 0] },
];

const i18n = createI18n(T);
protoBanner(i18n, 'JEL');
levelBar(i18n, 'jel', 'premium');
const tt = () => T[i18n.lang];
const li = () => LI[i18n.lang];
const colOf = (prod, ci) => C[prod.cols[ci][0]][0];
const accOf = (prod, ci) => prod.cols[ci][1];
const colName = (prod, ci) => C[prod.cols[ci][0]][1 + li()];
const title = (prod) => `${tt().kind[prod.type]} «${prod.name}»`;
$('#defs').innerHTML = DEFS;

// ======================= маятники =======================
// у каждой вещи: угол a (вокруг крючка) и «отставание ткани» a2 (скос)
const hangs = [];
function addHang(el, opts = {}) {
  const h = { el, svg: null, a: 0, v: 0, a2: 0, seed: Math.random() * 10, k: opts.k || 1, r: null, on: true };
  h.bind = () => (h.svg = el.querySelector('.gsvg'));
  h.bind();
  hangs.push(h);
  return h;
}
const ptr = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };
addEventListener('pointermove', (e) => {
  const now = performance.now();
  const dt = Math.max(8, now - ptr.t) / 1000;
  ptr.vx = ptr.vx * 0.5 + ((e.clientX - ptr.x) / dt) * 0.5;
  ptr.vy = ptr.vy * 0.5 + ((e.clientY - ptr.y) / dt) * 0.5;
  if (ptr.t === 0 || now - ptr.t > 200) ptr.vx = ptr.vy = 0;
  ptr.x = e.clientX;
  ptr.y = e.clientY;
  ptr.t = now;
}, { passive: true });

let railVel = 0; // скорость рейла по X (px/с), из горизонтального скролла
let scrollVel = 0;

function physics(dt, t) {
  const pAge = performance.now() - ptr.t;
  const pvx = pAge < 80 ? ptr.vx : 0;
  for (const h of hangs) {
    if (!h.on || !h.svg) continue;
    const r = h.el.getBoundingClientRect();
    if (r.bottom < -50 || r.top > innerHeight + 50 || r.right < -50 || r.left > innerWidth + 50) continue;
    let F = Math.sin(t * 0.8 + h.seed) * 6 + Math.sin(t * 1.9 + h.seed * 2) * 3; // лёгкий сквозняк
    if (ptr.x > r.left - 10 && ptr.x < r.right + 10 && ptr.y > r.top && ptr.y < r.bottom) {
      F += Math.max(-1800, Math.min(1800, pvx)) * 0.32 * h.k;
    }
    F += -railVel * 0.06 * h.k;
    F += scrollVel * 0.025 * Math.sin(h.seed * 3.1) * h.k;
    const acc = -10 * h.a - 1.7 * h.v + F;
    h.v += acc * dt;
    h.a = Math.max(-28, Math.min(28, h.a + h.v * dt));
    h.a2 += (-h.v * 0.09 - h.a2) * Math.min(1, dt * 7);
    h.el.style.transform = `rotate(${h.a.toFixed(2)}deg)`;
    h.svg.style.transform = `skewX(${h.a2.toFixed(2)}deg)`;
  }
}

// ======================= первый экран =======================
const HERO = [['ayaz', 0], ['dauyl', 0], ['tau', 0]];
$('#heroHangs').innerHTML = HERO.map(([id, ci]) => {
  const p = BY[id];
  return `<button class="hang hero-h" type="button" data-id="${id}" data-ci="${ci}" aria-label="${p.name}">${garmentSVG(p.type, colOf(p, ci), accOf(p, ci))}</button>`;
}).join('');
$$('.hero-h').forEach((el) => {
  addHang(el, { k: 1.2 });
  el.addEventListener('click', () => openSheet(el.dataset.id, +el.dataset.ci));
});

// ======================= рейл =======================
const track = $('#track');
const railCi = {};
let filter = 'all';
function renderRail() {
  track.innerHTML = P.filter((p) => filter === 'all' || (filter === 'tops') === isTop(p.type))
    .map((p) => {
      const ci = railCi[p.id] || 0;
      const badge = p.tag ? `<em class="badge">${BADGE[p.tag][li()]}</em>` : '';
      return `<div class="item" data-id="${p.id}">
        <button class="hang" type="button" aria-label="${title(p)}">${garmentSVG(p.type, colOf(p, ci), accOf(p, ci))}
          <span class="ptag"><small>${tt().kind[p.type]}</small><b>${p.name}</b><i>${fmt(p.p)}</i>${badge}</span></button>
        <div class="dots">${p.cols.map((c, i) => `<button type="button" class="${i === ci ? 'on' : ''}" data-ci="${i}" style="--c:${C[c[0]][0]}" aria-label="${C[c[0]][1 + li()]}"></button>`).join('')}</div>
      </div>`;
    })
    .join('');
  for (let i = hangs.length - 1; i >= 0; i--) if (hangs[i].el.closest('#track') || !hangs[i].el.isConnected) hangs.splice(i, 1);
  $$('#track .hang').forEach((el) => addHang(el));
}
track.addEventListener('click', (e) => {
  const it = e.target.closest('.item');
  if (!it) return;
  const dot = e.target.closest('.dots button');
  if (dot) {
    railCi[it.dataset.id] = +dot.dataset.ci;
    const p = BY[it.dataset.id];
    const hang = it.querySelector('.hang');
    hang.querySelector('.gsvg').outerHTML = garmentSVG(p.type, colOf(p, +dot.dataset.ci), accOf(p, +dot.dataset.ci));
    hangs.find((h) => h.el === hang)?.bind();
    const hh = hangs.find((h) => h.el === hang);
    if (hh) hh.v += 120;
    it.querySelectorAll('.dots button').forEach((b) => b.classList.toggle('on', b === dot));
    return;
  }
  if (e.target.closest('.hang')) openSheet(it.dataset.id, railCi[it.dataset.id] || 0);
});
function renderChips() {
  $('#chips').innerHTML = ['all', 'tops', 'bottoms'].map((k) => `<button type="button" data-f="${k}" class="${k === filter ? 'on' : ''}">${tt().rack[k]}</button>`).join('');
}
$('#chips').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.dataset.f === filter) return;
  filter = b.dataset.f;
  renderChips();
  gsap.to('#track .item', {
    y: -40, opacity: 0, duration: 0.25, stagger: 0.03, ease: 'power2.in',
    onComplete: () => {
      renderRail();
      gsap.from('#track .item', { y: -80, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'back.out(1.6)' });
      $$('#track .hang').forEach((el, i) => { const h = hangs.find((x) => x.el === el); if (h) h.v = (i % 2 ? 1 : -1) * 80; });
      refresh();
    },
  });
});

// ======================= карточка вещи =======================
const sheet = $('#sheet');
const sh = { p: null, ci: 0, size: null };
let sheetHang = null;
function drawSheetGarment() {
  $('#sheetHang').innerHTML = garmentSVG(sh.p.type, colOf(sh.p, sh.ci), accOf(sh.p, sh.ci));
  if (!sheetHang) sheetHang = addHang($('#sheetHang'), { k: 0.7 });
  sheetHang.bind();
}
function renderSheet() {
  const p = sh.p;
  $('#shKind').textContent = tt().kind[p.type];
  $('#shName').textContent = `«${p.name}»`;
  $('#shPrice').textContent = fmt(p.p);
  $('#shColorName').textContent = colName(p, sh.ci);
  $('#shColors').innerHTML = p.cols.map((c, i) => `<button type="button" class="${i === sh.ci ? 'on' : ''}" data-ci="${i}" style="--c:${C[c[0]][0]}" aria-label="${C[c[0]][1 + li()]}"></button>`).join('');
  $('#shSizes').innerHTML = SIZES.map((s) => `<button type="button" class="${s === sh.size ? 'on' : ''}" data-s="${s}">${s}</button>`).join('');
  $('#shAdd').textContent = sh.size ? `${tt().sh.add} · ${fmt(p.p)}` : tt().sh.pick;
  $('#shAdd').classList.toggle('dim', !sh.size);
  calc();
}
function openSheet(id, ci = 0) {
  sh.p = BY[id];
  sh.ci = ci;
  sh.size = null;
  drawSheetGarment();
  renderSheet();
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
  lenis.stop();
  sheetHang.a = -14;
  sheetHang.v = 0;
  gsap.fromTo('.sheet-box', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'expo.out' });
  gsap.fromTo('.sheet-stage', { y: -140 }, { y: 0, duration: 0.9, ease: 'back.out(1.4)' });
}
function closeSheet() {
  sheet.classList.remove('open');
  sheet.setAttribute('aria-hidden', 'true');
  lenis.start();
}
sheet.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) return closeSheet();
  const c = e.target.closest('#shColors button');
  if (c) {
    sh.ci = +c.dataset.ci;
    drawSheetGarment();
    sheetHang.v += 160;
    renderSheet();
  }
  const s = e.target.closest('#shSizes button');
  if (s) {
    sh.size = s.dataset.s;
    renderSheet();
  }
});
$('#shCalcBtn').addEventListener('click', () => ($('#shCalc').hidden = !$('#shCalc').hidden));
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
  addToCart(sh.p.id, sh.ci, sh.size, $('#sheetHang .gsvg'));
  closeSheet();
});
$('#shTry').addEventListener('click', () => {
  const slot = isTop(sh.p.type) ? 'top' : 'bottom';
  fit[slot] = [sh.p.id, sh.ci];
  renderFit(slot);
  closeSheet();
  lenis.scrollTo('#fit', { offset: -40, duration: 1.4 });
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeSheet(); closeCart(); }
});

// ======================= примерка =======================
const fit = { top: ['ayaz', 1], bottom: ['tau', 1], size: 'M' };
const dummy = $('#dummy');
dummy.innerHTML = `${MANNEQUIN}<g transform="translate(0 220)"><g id="fB"></g></g><g transform="translate(0 66)"><g id="fT"></g></g>`;
function renderFit(changed) {
  const [ti, tc] = fit.top;
  const [bi, bc] = fit.bottom;
  const tp = BY[ti];
  const bp = BY[bi];
  $('#fT').innerHTML = garment(tp.type, colOf(tp, tc), accOf(tp, tc), { hanger: false, shadow: false });
  $('#fB').innerHTML = garment(bp.type, colOf(bp, bc), accOf(bp, bc), { hanger: false, shadow: false });
  const thumb = (p, slot) => {
    const ci = fit[slot][0] === p.id ? fit[slot][1] : 0;
    return `<button type="button" class="${fit[slot][0] === p.id ? 'on' : ''}" data-id="${p.id}" data-slot="${slot}" aria-label="${title(p)}">${garmentSVG(p.type, colOf(p, ci), accOf(p, ci), { hanger: false, shadow: false })}</button>`;
  };
  $('#pickTop').innerHTML = P.filter((p) => isTop(p.type)).map((p) => thumb(p, 'top')).join('');
  $('#pickBottom').innerHTML = P.filter((p) => !isTop(p.type)).map((p) => thumb(p, 'bottom')).join('');
  $('#looks').innerHTML = LOOKS.map((l, i) => `<button type="button" data-l="${i}" class="${fit.top[0] === l.top[0] && fit.top[1] === l.top[1] && fit.bottom[0] === l.bottom[0] && fit.bottom[1] === l.bottom[1] ? 'on' : ''}">${l.n}</button>`).join('');
  $('#fitSizes').innerHTML = SIZES.map((s) => `<button type="button" class="${s === fit.size ? 'on' : ''}" data-s="${s}">${s}</button>`).join('');
  $('#fitAdd').textContent = `${tt().fit.add} · ${fmt(tp.p + bp.p)}`;
  if (changed) {
    const g = changed === 'top' ? '#fT' : changed === 'bottom' ? '#fB' : '#fT, #fB';
    gsap.fromTo(g, { y: -70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'back.out(1.7)', stagger: 0.08 });
    gsap.fromTo(dummy, { rotate: 0 }, { keyframes: [{ rotate: -2.5, duration: 0.15 }, { rotate: 1.5, duration: 0.2 }, { rotate: 0, duration: 0.4 }], transformOrigin: '50% 100%' });
  }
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
  addToCart(fit.top[0], fit.top[1], fit.size, dummy);
  addToCart(fit.bottom[0], fit.bottom[1], fit.size);
});

// ======================= корзина =======================
let cart = [];
try { cart = JSON.parse(localStorage.getItem('jel-cart') || '[]').filter((l) => BY[l.id]); } catch { cart = []; }
const save = () => localStorage.setItem('jel-cart', JSON.stringify(cart));
const total = () => cart.reduce((s, l) => s + BY[l.id].p * l.q, 0);
const count = () => cart.reduce((s, l) => s + l.q, 0);
function addToCart(id, ci, size, flyFrom) {
  const l = cart.find((x) => x.id === id && x.ci === ci && x.size === size);
  if (l) l.q++;
  else cart.push({ id, ci, size, q: 1 });
  save();
  renderCart();
  if (flyFrom) fly(flyFrom);
  gsap.fromTo('#cartBtn', { scale: 1.25 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
}
function fly(src) {
  const r = src.getBoundingClientRect();
  const to = (getComputedStyle($('#cartBar')).display !== 'none' ? $('#cartBar') : $('#cartBtn')).getBoundingClientRect();
  const c = src.cloneNode(true);
  c.removeAttribute('id');
  Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', zIndex: 300, pointerEvents: 'none', margin: 0, transform: 'none' });
  document.body.append(c);
  gsap.to(c, {
    x: to.left + to.width / 2 - (r.left + r.width / 2),
    y: to.top + to.height / 2 - (r.top + r.height / 2),
    scale: 0.08, rotate: 30, duration: 0.8, ease: 'power3.in', onComplete: () => c.remove(),
  });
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
  $('#cartSum').textContent = fmt(total());
  $('#cartN').textContent = count();
  $('#cartN').classList.toggle('on', count() > 0);
  const bar = $('#cartBar');
  bar.classList.toggle('on', count() > 0);
  bar.innerHTML = `<span>${tt().cart.bar} · ${count()}</span><b>${fmt(total())}</b>`;
  $('#cartTotal').textContent = fmt(total());
  $('#cartList').innerHTML = cart.length
    ? cart.map((l, i) => {
        const p = BY[l.id];
        return `<li><div class="cimg">${garmentSVG(p.type, colOf(p, l.ci), accOf(p, l.ci), { hanger: false, shadow: false })}</div>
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

// ======================= фон по секциям =======================
let zones = [];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function measure() {
  zones = $$('[data-bg]').map((s) => {
    const box = s.parentElement.classList.contains('pin-spacer') ? s.parentElement : s;
    const r = box.getBoundingClientRect();
    return { a: r.top + scrollY, b: r.bottom + scrollY, c: hex(s.dataset.bg) };
  });
}
const smooth = (x) => x * x * (3 - 2 * x);
function bgAt(y) {
  const band = innerHeight * 0.45;
  for (let i = 0; i < zones.length; i++) {
    const z = zones[i];
    const n = zones[i + 1];
    if (y < z.b || !n) {
      if (n && y > z.b - band / 2) {
        const t = smooth(Math.min(1, (y - (z.b - band / 2)) / band));
        return z.c.map((v, k) => v + (n.c[k] - v) * t);
      }
      const pz = zones[i - 1];
      if (pz && y < z.a + band / 2) {
        const t = smooth(Math.max(0, (y - (z.a - band / 2)) / band));
        return pz.c.map((v, k) => v + (z.c[k] - v) * t);
      }
      return z.c;
    }
  }
  return zones[0]?.c || [255, 91, 35];
}

// ======================= скролл =======================
const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
lenis.on('scroll', (e) => {
  ScrollTrigger.update();
  scrollVel = e.velocity * 60;
});
gsap.ticker.add((x) => lenis.raf(x * 1000));
gsap.ticker.lagSmoothing(0);

const railDist = () => Math.max(0, track.scrollWidth - innerWidth + (mobile ? 40 : 120));
let lastX = 0;
gsap.to(track, {
  x: () => -railDist(),
  ease: 'none',
  scrollTrigger: {
    trigger: '#rack', pin: true, start: 'top top', end: () => '+=' + railDist() * (mobile ? 1.1 : 1.3), scrub: 0.6, invalidateOnRefresh: true,
  },
});
gsap.to('.giant span', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
gsap.to('.ticker div', { xPercent: -50, ease: 'none', repeat: -1, duration: 18 });

const nav = $('.nav');
let t0 = performance.now();
(function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  const dt = Math.min(0.05, (now - t0) / 1000 || 0.016);
  t0 = now;
  const c = bgAt(scrollY + innerHeight * 0.5).map(Math.round);
  const bg = `rgb(${c})`;
  document.body.style.backgroundColor = bg;
  const lumv = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
  document.body.style.setProperty('--fg', lumv > 0.6 ? '#141414' : '#fffaf0');
  nav.classList.toggle('solid', scrollY > innerHeight * 0.6);
  document.body.style.setProperty('--bgc', bg);
  const x = gsap.getProperty(track, 'x');
  railVel = railVel * 0.8 + ((x - lastX) / dt) * 0.2;
  lastX = x;
  scrollVel *= 0.92;
  physics(dt, now / 1000);
})(t0);

function reveal() {
  $$('.perks li, .fit-ui > *, .end > *').forEach((el) => {
    gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
  gsap.from('.dummy', { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.fit', start: 'top 70%', once: true } });
}
function refresh() {
  const pb = document.querySelector('.proto-bar');
  const r = pb && getComputedStyle(pb).display !== 'none' ? pb.getBoundingClientRect() : null;
  document.body.style.setProperty('--pb', r && r.top > innerHeight / 2 ? Math.ceil(innerHeight - r.top) + 'px' : '0px');
  ScrollTrigger.refresh();
  measure();
}

// ======================= язык и старт =======================
function renderAll() {
  renderChips();
  renderRail();
  renderFit();
  renderCart();
  if (sh.p) renderSheet();
}
i18n.on(renderAll);
i18n.apply();
reveal();
// вход: вещи «падают» на стойку и раскачиваются
gsap.from('#heroHangs', { y: -innerHeight * 0.8, duration: 1.3, ease: 'bounce.out', delay: 0.15 });
gsap.delayedCall(0.6, () => hangs.slice(0, 3).forEach((h, i) => (h.v = (i % 2 ? -1 : 1) * 90)));
gsap.from('.giant span', { yPercent: 100, duration: 1.2, ease: 'expo.out' });
gsap.from('.hero-l > *', { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, delay: 0.4, ease: 'expo.out' });
addEventListener('load', refresh);
addEventListener('resize', () => { clearTimeout(refresh.t); refresh.t = setTimeout(refresh, 200); });
document.fonts?.ready.then(refresh);
setTimeout(refresh, 300);
