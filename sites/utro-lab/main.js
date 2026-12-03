// «Утро Lab» — уровень «Премиум»: рассвет при скролле (небо, солнце, часы 6:30→7:30, напиток наливается слоями),
// лаборатория напитка: живой стакан наклоняется за курсором/телефоном, жидкость плещется, лёд падает;
// меню, корзина и предзаказ к нужной минуте в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, toast } from '../../shared/kit.js';
import { MENU, LI, IMG } from '../utro-start/data.js';
import { createGlass } from './glass.js';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const C = { esp: '#3b1d0e', water: '#5a2d14', cow: '#f4ead8', oat: '#ecdcbc', coco: '#faf6ee', car: '#c9741f', van: '#f1d68f', haz: '#8e5227', foam: '#fffaf0', cold: '#f3e6d0', cin: '#8a4a1c', cocoa: '#3a1f12' };
const OPTS = {
  temp: ['iced', 'hot'],
  shots: [1, 2, 3],
  milk: ['none', 'cow', 'oat', 'coco'],
  syr: ['none', 'car', 'van', 'haz'],
  top: ['none', 'foam', 'cream', 'cold'],
  spr: ['none', 'cin', 'cocoa'],
};
const PRESETS = {
  sunrise: { temp: 'iced', shots: 2, milk: 'oat', syr: 'car', top: 'cold', spr: 'none' },
  classic: { temp: 'hot', shots: 1, milk: 'cow', syr: 'none', top: 'foam', spr: 'cocoa' },
  black: { temp: 'hot', shots: 2, milk: 'none', syr: 'none', top: 'none', spr: 'none' },
  dessert: { temp: 'hot', shots: 1, milk: 'coco', syr: 'van', top: 'cream', spr: 'cin' },
};

const T = {
  ru: {
    meta: { title: 'Утро Lab — кофейня в Астане' },
    nav: { lab: 'Лаборатория', menu: 'Меню', find: 'Контакты', cart: 'Заказ' },
    hero: { h: 'Твоё <em>утро</em><br/>начинается здесь', hint: 'Листай — рассветёт', cap: ['Город ещё спит. Бариста уже здесь.', 'Карамель на дно.', 'Овсяное молоко со льдом.', 'Двойной эспрессо — слоем сверху.', 'Холодная пенка. 7:30 — доброе утро.'] },
    lab: { k: 'Лаборатория', h: 'Собери напиток —<br/><em>посмотри, как он нальётся</em>', p: 'Каждый слой видно: сироп, молоко, эспрессо, лёд и пенка. Цена считается сразу.', tip: 'Наклони стакан курсором или телефоном — жидкость плеснёт', add: 'В заказ', price: 'Цена' },
    preset: { sunrise: 'Рассвет', classic: 'Капучино', black: 'Чёрный', dessert: 'Десерт' },
    g: { temp: 'Подача', shots: 'Эспрессо', milk: 'Молоко', syr: 'Сироп', top: 'Сверху', spr: 'Посыпка' },
    o: { iced: 'Со льдом', hot: 'Горячий', 1: '1 шот', 2: '2 шота', 3: '3 шота', none: 'Без', cow: 'Обычное', oat: 'Овсяное', coco: 'Кокосовое', car: 'Карамель', van: 'Ваниль', haz: 'Орех', foam: 'Пенка', cream: 'Сливки', cold: 'Холодная пенка', cin: 'Корица', cocoa: 'Какао' },
    nm: { ame: 'американо', lat: 'латте', cap: 'капучино', iced: 'айс-', hotP: '', car: 'Карамельный', van: 'Ванильный', haz: 'Ореховый', oat: 'на овсяном', coco: 'на кокосовом', cream: 'со сливками', cold: 'с холодной пенкой', dbl: 'двойной', trp: 'тройной' },
    menu: { k: 'Меню', h: 'Или возьми<br/><em>проверенное</em>', add: 'В заказ' },
    cart: { h: 'Твой заказ', empty: 'Пока пусто — собери напиток или выбери из меню', when: 'Заберу через', min: 'мин', at: 'к {t}', name: 'Имя', namePh: 'Чтобы бариста позвал', send: 'Отправить заказ в WhatsApp', total: 'Итого', needN: 'Напиши имя', needI: 'Заказ пуст', added: 'В заказе', st: ['Принят', 'Готовим', 'Готово к {t}'], msg: 'Здравствуйте! Предзаказ в «Утро Lab»:\n{l}\nИтого: {t}\nЗаберу к {w}\nИмя: {n}' },
    find: { h: 'Заходи<br/><em>с рассветом</em>', hk: 'Часы', h1: 'Каждый день 7:00–22:00', ak: 'Адрес', a: 'Астана, концепт-адрес', pk: 'Оплата', p: 'Kaspi QR, карта' },
    foot: '«Утро Lab» · концепт сайта кофейни (уровень «Премиум») · бренд выдуман, фото — Pexels, цены — пример',
  },
  kz: {
    meta: { title: 'Утро Lab — Астанадағы кофехана' },
    nav: { lab: 'Зертхана', menu: 'Мәзір', find: 'Байланыс', cart: 'Тапсырыс' },
    hero: { h: 'Сенің <em>таңың</em><br/>осында басталады', hint: 'Айналдыр — таң атады', cap: ['Қала әлі ұйықтап жатыр. Бариста осында.', 'Түбіне — карамель.', 'Мұзбен сұлы сүті.', 'Қос эспрессо — үстіне қабатпен.', 'Салқын көбік. 7:30 — қайырлы таң.'] },
    lab: { k: 'Зертхана', h: 'Сусынды жина —<br/><em>қалай құйылатынын көр</em>', p: 'Әр қабат көрінеді: сироп, сүт, эспрессо, мұз және көбік. Баға бірден есептеледі.', tip: 'Стақанды курсормен не телефонмен еңкейт — сұйықтық шайқалады', add: 'Тапсырысқа', price: 'Баға' },
    preset: { sunrise: 'Таң', classic: 'Капучино', black: 'Қара', dessert: 'Десерт' },
    g: { temp: 'Беру', shots: 'Эспрессо', milk: 'Сүт', syr: 'Сироп', top: 'Үстіне', spr: 'Себу' },
    o: { iced: 'Мұзбен', hot: 'Ыстық', 1: '1 шот', 2: '2 шот', 3: '3 шот', none: 'Жоқ', cow: 'Қарапайым', oat: 'Сұлы', coco: 'Кокос', car: 'Карамель', van: 'Ваниль', haz: 'Жаңғақ', foam: 'Көбік', cream: 'Кілегей', cold: 'Салқын көбік', cin: 'Даршын', cocoa: 'Какао' },
    nm: { ame: 'американо', lat: 'латте', cap: 'капучино', iced: 'айс-', hotP: '', car: 'Карамельді', van: 'Ванильді', haz: 'Жаңғақты', oat: 'сұлы сүтінде', coco: 'кокос сүтінде', cream: 'кілегеймен', cold: 'салқын көбікпен', dbl: 'қос', trp: 'үш еселі' },
    menu: { k: 'Мәзір', h: 'Немесе<br/><em>сыналғанын ал</em>', add: 'Тапсырысқа' },
    cart: { h: 'Тапсырысың', empty: 'Әзірге бос — сусын жина не мәзірден таңда', when: 'Алып кетемін', min: 'мин', at: '{t}-ге', name: 'Атың', namePh: 'Бариста шақыруы үшін', send: 'Тапсырысты WhatsApp-қа жіберу', total: 'Барлығы', needN: 'Атыңды жаз', needI: 'Тапсырыс бос', added: 'Тапсырыста', st: ['Қабылданды', 'Дайындап жатырмыз', '{t}-ге дайын'], msg: 'Сәлеметсіз бе! «Утро Lab»-қа алдын ала тапсырыс:\n{l}\nБарлығы: {t}\n{w} аламын\nАтым: {n}' },
    find: { h: 'Таңмен<br/><em>бірге кел</em>', hk: 'Уақыт', h1: 'Күн сайын 7:00–22:00', ak: 'Мекенжай', a: 'Астана, концепт-мекенжай', pk: 'Төлем', p: 'Kaspi QR, карта' },
    foot: '«Утро Lab» · кофехана сайтының концепті («Премиум» деңгейі) · бренд ойдан шығарылған, фото — Pexels, бағалар — мысал',
  },
  en: {
    meta: { title: 'Utro Lab — coffee shop in Astana' },
    nav: { lab: 'Lab', menu: 'Menu', find: 'Contacts', cart: 'Order' },
    hero: { h: 'Your <em>morning</em><br/>starts here', hint: 'Scroll — let the sun rise', cap: ['The city is asleep. The barista is already in.', 'Caramel at the bottom.', 'Oat milk over ice.', 'A double shot layered on top.', 'Cold foam. 7:30 — good morning.'] },
    lab: { k: 'The lab', h: 'Build a drink —<br/><em>watch it pour</em>', p: 'Every layer is visible: syrup, milk, espresso, ice and foam. The price updates instantly.', tip: 'Tilt the glass with your cursor or phone — it splashes', add: 'Add to order', price: 'Price' },
    preset: { sunrise: 'Sunrise', classic: 'Cappuccino', black: 'Black', dessert: 'Dessert' },
    g: { temp: 'Serve', shots: 'Espresso', milk: 'Milk', syr: 'Syrup', top: 'Top', spr: 'Dust' },
    o: { iced: 'Iced', hot: 'Hot', 1: '1 shot', 2: '2 shots', 3: '3 shots', none: 'None', cow: 'Regular', oat: 'Oat', coco: 'Coconut', car: 'Caramel', van: 'Vanilla', haz: 'Hazelnut', foam: 'Foam', cream: 'Cream', cold: 'Cold foam', cin: 'Cinnamon', cocoa: 'Cocoa' },
    nm: { ame: 'americano', lat: 'latte', cap: 'cappuccino', iced: 'iced ', hotP: '', car: 'Caramel', van: 'Vanilla', haz: 'Hazelnut', oat: 'with oat milk', coco: 'with coconut milk', cream: 'with cream', cold: 'with cold foam', dbl: 'double', trp: 'triple' },
    menu: { k: 'Menu', h: 'Or grab<br/><em>a classic</em>', add: 'Add' },
    cart: { h: 'Your order', empty: 'Empty — build a drink or pick from the menu', when: 'Pick up in', min: 'min', at: 'at {t}', name: 'Name', namePh: 'So the barista can call you', send: 'Send order to WhatsApp', total: 'Total', needN: 'Enter your name', needI: 'Order is empty', added: 'Added', st: ['Received', 'Brewing', 'Ready at {t}'], msg: 'Hello! Pre-order at Utro Lab:\n{l}\nTotal: {t}\nPick-up at {w}\nName: {n}' },
    find: { h: 'Come by<br/><em>at sunrise</em>', hk: 'Hours', h1: 'Daily 7:00–22:00', ak: 'Address', a: 'Astana, concept address', pk: 'Payment', p: 'Kaspi QR, card' },
    foot: 'Utro Lab · coffee shop website concept (Premium level) · fictional brand, photos — Pexels, sample prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Утро');
levelBar(i18n, 'utro', 'premium');
const L = () => LI[i18n.lang];
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tm) => lenis.raf(tm * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href').length > 1) { e.preventDefault(); lenis.scrollTo(a.getAttribute('href'), { offset: -60 }); }
  });
}

// ---------- рецепт → слои ----------
function recipe(c) {
  const out = [];
  if (c.syr !== 'none') out.push({ key: 'syr', color: C[c.syr], h: 26 });
  const espH = 34 * c.shots;
  if (c.milk === 'none') out.push({ key: 'base', color: c.temp === 'hot' ? C.water : C.water, h: espH + 150 });
  else if (c.temp === 'iced') { out.push({ key: 'milk', color: C[c.milk], h: 160 }); out.push({ key: 'esp', color: C.esp, h: espH }); }
  else out.push({ key: 'mix', color: mix(C[c.milk], C.esp, 0.22 + c.shots * 0.1), h: espH + 150 });
  return out;
}
function mix(a, b, k) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
function applyGlass(g, c, anim = true) {
  g.setLayers(recipe(c), anim);
  g.setIce(c.temp === 'iced' ? 5 : 0);
  g.setTop(c.top === 'none' ? 'none' : c.top === 'cream' ? 'cream' : 'foam', c.top === 'cold' ? C.cold : C.foam);
  g.setSprinkle(c.spr === 'none' ? null : C[c.spr]);
  g.setSteam(c.temp === 'hot');
}
const price = (c) => 900 + (c.shots - 1) * 400 + (c.milk === 'none' ? 0 : c.milk === 'cow' ? 500 : 800) + (c.syr !== 'none' ? 250 : 0) + ({ none: 0, foam: 200, cream: 300, cold: 300 }[c.top]) + (c.spr !== 'none' ? 100 : 0) + (c.temp === 'iced' ? 100 : 0);
function nameOf(c) {
  const n = t('nm');
  const kind = c.milk === 'none' ? n.ame : c.temp === 'hot' && c.top === 'foam' ? n.cap : n.lat;
  const shots = c.shots === 2 ? n.dbl + ' ' : c.shots === 3 ? n.trp + ' ' : '';
  const syr = c.syr !== 'none' ? n[c.syr] + ' ' : '';
  let s = `${syr}${shots}${c.temp === 'iced' ? n.iced : ''}${kind}`;
  s = s.charAt(0).toUpperCase() + s.slice(1);
  const tail = [c.milk === 'oat' || c.milk === 'coco' ? n[c.milk] : '', c.top === 'cream' || c.top === 'cold' ? n[c.top] : ''].filter(Boolean).join(' ');
  return tail ? `${s} ${tail}` : s;
}

// ---------- рассвет ----------
const hero = createGlass($('#heroGlass'), 'h');
const STEPS = [
  { temp: 'iced', shots: 2, milk: 'none', syr: 'none', top: 'none', spr: 'none' },
  { temp: 'iced', shots: 2, milk: 'none', syr: 'car', top: 'none', spr: 'none' },
  { temp: 'iced', shots: 2, milk: 'oat', syr: 'car', top: 'none', spr: 'none' },
  { temp: 'iced', shots: 2, milk: 'oat', syr: 'car', top: 'none', spr: 'none', esp: 1 },
  { temp: 'iced', shots: 2, milk: 'oat', syr: 'car', top: 'cold', spr: 'none', esp: 1 },
];
let step = -1;
function heroStep(i) {
  if (i === step) return;
  step = i;
  const s = STEPS[i];
  let layers = recipe(s);
  if (s.milk === 'oat' && !s.esp) layers = layers.filter((l) => l.key !== 'esp');
  if (i === 0) layers = [];
  if (i === 1) layers = layers.filter((l) => l.key === 'syr');
  hero.setLayers(layers, true);
  hero.setIce(i >= 2 ? 5 : 0);
  hero.setTop(s.top === 'cold' ? 'foam' : 'none', C.cold);
  $('#dCap').textContent = t('hero.cap')[i];
}
const SKY = [['#1b1435', '#5a2a4a'], ['#ff7a5c', '#ffcf8a'], ['#ffe2bf', '#fff3e3']];
function dawn(p) {
  const k = Math.min(1, p / 0.9);
  const seg = k < 0.5 ? [SKY[0], SKY[1], k * 2] : [SKY[1], SKY[2], (k - 0.5) * 2];
  $('#sky').style.background = `linear-gradient(180deg, ${mix(seg[0][0], seg[1][0], seg[2])}, ${mix(seg[0][1], seg[1][1], seg[2])})`;
  $('#sun').style.transform = `translate(-50%, ${(1 - k) * 70}%)`;
  $('#sun').style.opacity = 0.4 + k * 0.6;
  const mins = 30 + Math.round(k * 60);
  $('#dClock').textContent = `0${6 + Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`;
  $('#dawn').classList.toggle('day', k > 0.55);
  heroStep(Math.min(4, Math.floor(k * 4.999)));
  hero.tilt(Math.sin(p * 12) * 4);
}
if (!reduce) ScrollTrigger.create({ trigger: '#dawn', start: 'top top', end: '+=200%', pin: true, scrub: true, onUpdate: (s) => dawn(s.progress) });
dawn(reduce ? 1 : 0);

// ---------- лаборатория ----------
const lab = createGlass($('#labGlass'), 'l');
const cfg = { ...PRESETS.sunrise };
let preset = 'sunrise';
function renderLab() {
  $('#presets').innerHTML = Object.keys(PRESETS).map((k) => `<button type="button" class="pre${preset === k ? ' on' : ''}" data-pre="${k}">${t('preset.' + k)}</button>`).join('');
  $('#ctl').innerHTML = Object.entries(OPTS).map(([g, vals]) => {
    const dis = (v) => (g === 'top' && ((v === 'cold' && cfg.temp === 'hot') || (v === 'foam' && cfg.temp === 'iced'))) || (g === 'spr' && v !== 'none' && cfg.top === 'none');
    return `<div class="grp"><p class="lbl">${t('g.' + g)}</p><div class="seg">${vals.map((v) => `<button type="button" class="${cfg[g] === v ? 'on' : ''}" data-g="${g}" data-v="${v}" ${dis(v) ? 'disabled' : ''}>${t('o.' + v)}</button>`).join('')}</div></div>`;
  }).join('') + `<div class="buy"><div><span>${t('lab.price')}</span><b id="lPrice">${money(price(cfg))}</b></div><button type="button" class="btn" id="labAdd">${t('lab.add')}</button></div>`;
  $('#dName').textContent = nameOf(cfg);
}
function fix() {
  if (cfg.temp === 'hot' && cfg.top === 'cold') cfg.top = 'foam';
  if (cfg.temp === 'iced' && cfg.top === 'foam') cfg.top = 'cold';
  if (cfg.top === 'none') cfg.spr = 'none';
}
$('#lab').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.pre) { preset = b.dataset.pre; Object.assign(cfg, PRESETS[preset]); }
  else if (b.dataset.g) { const v = b.dataset.v; cfg[b.dataset.g] = b.dataset.g === 'shots' ? +v : v; preset = ''; fix(); }
  else if (b.id === 'labAdd') { addLine({ kind: 'lab', cfg: { ...cfg }, q: 1 }); return; }
  else return;
  applyGlass(lab, cfg);
  renderLab();
});
const stand = $('#stand');
stand.addEventListener('pointermove', (e) => { const r = stand.getBoundingClientRect(); lab.tilt(((e.clientX - r.left) / r.width - 0.5) * 32); });
stand.addEventListener('pointerleave', () => lab.tilt(0));
stand.addEventListener('pointerdown', () => lab.nudge(1.2));
addEventListener('deviceorientation', (e) => { if (e.gamma != null && matchMedia('(pointer: coarse)').matches) lab.tilt(e.gamma * 0.6); });

// ---------- меню и заказ ----------
let lines = [];
try { lines = JSON.parse(localStorage.getItem('utro-lab-cart') || '[]'); } catch { lines = []; }
const save = () => { try { localStorage.setItem('utro-lab-cart', JSON.stringify(lines)); } catch { /* приватный режим */ } };
const unitOf = (ln) => (ln.kind === 'lab' ? price(ln.cfg) : MENU.find((m) => m.id === ln.id).p);
const nameLn = (ln) => (ln.kind === 'lab' ? nameOf(ln.cfg) : MENU.find((m) => m.id === ln.id).n[L()]);
function addLine(ln) {
  const key = JSON.stringify({ ...ln, q: 0 });
  const ex = lines.find((x) => JSON.stringify({ ...x, q: 0 }) === key);
  if (ex) ex.q++; else lines.push(ln);
  save();
  renderCart();
  toast(`${t('cart.added')}: ${nameLn(ln)}`);
  gsap.fromTo('#cartBtn', { scale: 1.3 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1,0.4)' });
}
function renderMenu() {
  $('#mgrid').innerHTML = MENU.map((m) => `<article class="mi"><img src="${IMG(m.img)}" alt="" loading="lazy" /><div><h3>${m.n[L()]}</h3><p>${m.d[L()]}</p></div><b>${money(m.p)}</b><button type="button" class="plus" data-add="${m.id}" aria-label="${t('menu.add')}">+</button></article>`).join('');
}
const pickAt = () => { const d = new Date(az().getTime() + +$('#pick').value * 60000); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
function renderCart() {
  $('#cartN').textContent = lines.reduce((a, l) => a + l.q, 0);
  $('#lines').innerHTML = lines.length
    ? lines.map((ln, i) => `<li><span class="dot" style="background:${ln.kind === 'lab' ? recipe(ln.cfg).at(-1).color : '#ff7a1a'}"></span><div><b>${nameLn(ln)}</b><small>${money(unitOf(ln))}</small></div><div class="qty"><button type="button" data-lq="${i}" data-d="-1">−</button><span>${ln.q}</span><button type="button" data-lq="${i}" data-d="1">+</button></div></li>`).join('')
    : `<li class="empty">${t('cart.empty')}</li>`;
  const at = pickAt();
  $('#pickV').textContent = `${$('#pick').value} ${t('cart.min')} · ${fill(t('cart.at'), { t: at })}`;
  const stl = t('cart.st');
  $('#road').innerHTML = stl.map((s, i) => `<span class="${i === 2 ? 'end' : ''}"><i></i>${fill(s, { t: at })}</span>`).join('');
  $('#tot').innerHTML = `<span>${t('cart.total')}</span><b>${money(lines.reduce((a, l) => a + unitOf(l) * l.q, 0))}</b>`;
}
$('#pick').addEventListener('input', renderCart);
const close = () => { $('#drawer').classList.remove('on'); $('#drawer').setAttribute('aria-hidden', 'true'); };
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add],[data-lq],[data-close],#cartBtn,#send');
  if (!b) return;
  if (b.dataset.add) addLine({ kind: 'menu', id: b.dataset.add, q: 1 });
  else if (b.dataset.lq != null) { const ln = lines[+b.dataset.lq]; ln.q += +b.dataset.d; if (ln.q <= 0) lines.splice(+b.dataset.lq, 1); save(); renderCart(); }
  else if (b.dataset.close != null) close();
  else if (b.id === 'cartBtn') { renderCart(); $('#drawer').classList.add('on'); $('#drawer').setAttribute('aria-hidden', 'false'); gsap.fromTo('.dr-card', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }); }
  else if (b.id === 'send') {
    if (!lines.length) return toast(t('cart.needI'));
    const n = $('#cName').value.trim();
    if (!n) { $('#cName').focus(); return toast(t('cart.needN')); }
    const l = lines.map((ln) => `• ${nameLn(ln)} ×${ln.q} — ${money(unitOf(ln) * ln.q)}`).join('\n');
    const total = money(lines.reduce((a, x) => a + unitOf(x) * x.q, 0));
    window.open(wa(CONTACT.whatsapp, fill(t('cart.msg'), { l, t: total, w: pickAt(), n })), '_blank', 'noopener');
  }
});
addEventListener('keydown', (e) => e.key === 'Escape' && close());

function renderAll() {
  renderLab();
  renderMenu();
  renderCart();
  $('#dCap').textContent = t('hero.cap')[Math.max(0, step)];
}
i18n.on(renderAll);
applyGlass(lab, cfg, false);
i18n.apply();

$$('.lab .kick, .lab h2, .lab .lead, .lab-grid, .mi, .find h2').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
