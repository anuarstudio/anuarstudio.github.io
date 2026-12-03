// GÜL Atelier — уровень «Премиум»: пион распускается при скролле (кольца лепестков раскрываются),
// конструктор букета по стеблям (цветы встают куполом, упаковка и лента, цена и размер живые),
// открытка от руки с живым предпросмотром, доставка в окно и заказ в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, nextDays, toast } from '../../shared/kit.js';
import { DELIVERY, FREE_FROM, LI } from '../gul-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// стебли: цена за штуку, цвет, тип рисунка
const STEMS = [
  ['rosep', 900, '#ff8fb8', 'rose'], ['rosew', 900, '#fff4ec', 'rose'], ['roser', 1000, '#e8173f', 'rose'],
  ['tulip', 600, '#ff6a3d', 'tulip'], ['peony', 1800, '#ff5c9a', 'peony'], ['euca', 500, '#7fae93', 'leaf'], ['gyps', 700, '#ffffff', 'dots'],
];
const WRAPS = [['kraft', '#c9a27a'], ['black', '#1b1418'], ['pink', '#ffc2d9'], ['white', '#f7f2ec']];
const RIBBONS = ['#ff3d8b', '#ffb400', '#1f7a4d', '#2b1420', '#ffffff'];
const DESIGNS = [['#fff6ef', '#ff3d8b'], ['#ffe1ec', '#2b1420'], ['#1f7a4d', '#fff6ef']];
const PRE = {
  tender: { rosep: 9, gyps: 5, euca: 3 },
  fire: { roser: 15, euca: 4 },
  spring: { tulip: 15, gyps: 3 },
  lux: { peony: 7, rosew: 6, euca: 5 },
};
const WINS = [9, 11, 13, 15, 17, 19];

const T = {
  ru: {
    meta: { title: 'GÜL Atelier — цветочная студия в Астане' },
    nav: { build: 'Собрать букет', card: 'Открытка', order: 'Доставка', cta: 'Собрать букет' },
    hero: { k: 'GÜL Atelier · Астана', hint: 'Листай — распустится', t: 'Соберите букет по стеблям, напишите открытку от руки — флорист повторит его вживую и пришлёт фото до доставки.', caps: ['Бутон<br/><em>ждёт</em>', 'Лепесток<br/><em>за лепестком</em>', 'Цветы, которые<br/><em>говорят за вас</em>'] },
    build: { k: 'Конструктор', h: 'Соберите<br/><em>свой букет</em>', stems: 'Цветы и зелень', wrap: 'Упаковка', ribbon: 'Лента', pcs: 'шт', total: 'Букет', size: { s: 'Компактный', m: 'Средний', l: 'Пышный', xl: 'Роскошный' }, empty: 'Добавьте цветы', add: 'К открытке →', note: 'Цены за стебель — пример. Флорист подберёт оттенки по наличию.' },
    pre: { tender: 'Нежность', fire: 'Страсть', spring: 'Весна', lux: 'Люкс' },
    st: { rosep: 'Роза розовая', rosew: 'Роза кремовая', roser: 'Роза красная', tulip: 'Тюльпан', peony: 'Пион', euca: 'Эвкалипт', gyps: 'Гипсофила' },
    wr: { kraft: 'Крафт', black: 'Чёрная', pink: 'Розовая', white: 'Белая' },
    rib: ['фуксия', 'золотая', 'зелёная', 'шоколадная', 'белая'],
    card: { k: 'Открытка', h: 'Пара слов —<br/><em>от руки</em>', design: 'Дизайн', text: 'Текст', ph: 'Напишите пожелание…', sign: 'Подпись', signPh: 'От кого (можно пусто)', ideas: ['С днём рождения! Пусть каждый день будет как этот букет 🌸', 'Мама, спасибо тебе за всё ❤️', 'Просто так. Потому что ты — лучшая', 'Прости меня 🙏'], def: 'Ваш текст появится здесь…' },
    order: { k: 'Доставка', h: 'Доставим<br/><em>в нужный час</em>', date: 'Дата', win: 'Время', to: 'Кому', toPh: 'Имя получателя', addr: 'Адрес', addrPh: 'Улица, дом, квартира', photo: 'Прислать фото букета до доставки', anon: 'Анонимно', send: 'Оформить заказ в WhatsApp', bq: 'Букет', card: 'Открытка', dlv: 'Доставка', free: 'бесплатно', total: 'Итого', today: 'Сегодня', tmr: 'Завтра', needB: 'Соберите букет', needW: 'Выберите время', needA: 'Укажите адрес', msg: 'Здравствуйте! Заказ в GÜL Atelier — авторский букет:\n{l}\nУпаковка: {w}, лента {r}\n{c}Доставка: {d}, {win}\nКому: {to}\nАдрес: {a}\n{ph}{an}Итого: {t}', cardM: 'Открытка: «{c}»{s}\n', photoM: 'Пришлите фото до доставки.\n', anonM: 'Анонимно.\n' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    foot: 'GÜL Atelier · концепт сайта цветочной студии (уровень «Премиум») · бренд выдуман, цены — пример',
  },
  kz: {
    meta: { title: 'GÜL Atelier — Астанадағы гүл студиясы' },
    nav: { build: 'Шоқ жинау', card: 'Ашықхат', order: 'Жеткізу', cta: 'Шоқ жинау' },
    hero: { k: 'GÜL Atelier · Астана', hint: 'Айналдыр — гүл ашылады', t: 'Шоқты сабақ бойынша жинап, ашықхатты қолмен жазыңыз — флорист оны шынайы қайталап, жеткізуге дейін суретін жібереді.', caps: ['Бүршік<br/><em>күтеді</em>', 'Күлте<br/><em>артынан күлте</em>', 'Сіздің орныңызға<br/><em>сөйлейтін гүлдер</em>'] },
    build: { k: 'Конструктор', h: 'Өз шоғыңызды<br/><em>жинаңыз</em>', stems: 'Гүлдер мен жасыл', wrap: 'Орам', ribbon: 'Таспа', pcs: 'дана', total: 'Шоқ', size: { s: 'Шағын', m: 'Орташа', l: 'Үлкен', xl: 'Сәнді' }, empty: 'Гүл қосыңыз', add: 'Ашықхатқа →', note: 'Бір сабақтың бағасы — мысал. Флорист реңкін бар гүлге қарай таңдайды.' },
    pre: { tender: 'Нәзіктік', fire: 'Құштарлық', spring: 'Көктем', lux: 'Люкс' },
    st: { rosep: 'Қызғылт раушан', rosew: 'Кремді раушан', roser: 'Қызыл раушан', tulip: 'Қызғалдақ', peony: 'Пион', euca: 'Эвкалипт', gyps: 'Гипсофила' },
    wr: { kraft: 'Крафт', black: 'Қара', pink: 'Қызғылт', white: 'Ақ' },
    rib: ['фуксия', 'алтын', 'жасыл', 'шоколад', 'ақ'],
    card: { k: 'Ашықхат', h: 'Бірер сөз —<br/><em>қолмен</em>', design: 'Дизайн', text: 'Мәтін', ph: 'Тілегіңізді жазыңыз…', sign: 'Қолтаңба', signPh: 'Кімнен (бос болуы мүмкін)', ideas: ['Туған күніңмен! Әр күнің осы шоқтай болсын 🌸', 'Анашым, бәрі үшін рақмет ❤️', 'Жай ғана. Себебі сен — ең жақсысың', 'Кешір мені 🙏'], def: 'Мәтініңіз осында шығады…' },
    order: { k: 'Жеткізу', h: 'Керек сағатта<br/><em>жеткіземіз</em>', date: 'Күні', win: 'Уақыт', to: 'Кімге', toPh: 'Алушының аты', addr: 'Мекенжай', addrPh: 'Көше, үй, пәтер', photo: 'Жеткізуге дейін шоқ суретін жіберу', anon: 'Анонимді', send: 'Тапсырысты WhatsApp-та рәсімдеу', bq: 'Шоқ', card: 'Ашықхат', dlv: 'Жеткізу', free: 'тегін', total: 'Барлығы', today: 'Бүгін', tmr: 'Ертең', needB: 'Шоқ жинаңыз', needW: 'Уақытты таңдаңыз', needA: 'Мекенжайды жазыңыз', msg: 'Сәлеметсіз бе! GÜL Atelier-ге тапсырыс — авторлық шоқ:\n{l}\nОрам: {w}, таспа {r}\n{c}Жеткізу: {d}, {win}\nКімге: {to}\nМекенжай: {a}\n{ph}{an}Барлығы: {t}', cardM: 'Ашықхат: «{c}»{s}\n', photoM: 'Жеткізуге дейін сурет жіберіңіз.\n', anonM: 'Анонимді.\n' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'],
    foot: 'GÜL Atelier · гүл студиясы сайтының концепті («Премиум» деңгейі) · бренд ойдан шығарылған, бағалар — мысал',
  },
  en: {
    meta: { title: 'GÜL Atelier — flower studio in Astana' },
    nav: { build: 'Build a bouquet', card: 'Card', order: 'Delivery', cta: 'Build a bouquet' },
    hero: { k: 'GÜL Atelier · Astana', hint: 'Scroll — let it bloom', t: 'Build a bouquet stem by stem and write a hand-lettered card — our florist recreates it and sends a photo before delivery.', caps: ['A bud<br/><em>waiting</em>', 'Petal<br/><em>by petal</em>', 'Flowers that<br/><em>say it for you</em>'] },
    build: { k: 'Builder', h: 'Build<br/><em>your bouquet</em>', stems: 'Flowers & greens', wrap: 'Wrap', ribbon: 'Ribbon', pcs: 'pcs', total: 'Bouquet', size: { s: 'Petite', m: 'Medium', l: 'Lush', xl: 'Grand' }, empty: 'Add some flowers', add: 'To the card →', note: 'Per-stem prices are a sample. The florist matches shades to what’s in stock.' },
    pre: { tender: 'Tender', fire: 'Passion', spring: 'Spring', lux: 'Luxe' },
    st: { rosep: 'Pink rose', rosew: 'Cream rose', roser: 'Red rose', tulip: 'Tulip', peony: 'Peony', euca: 'Eucalyptus', gyps: 'Gypsophila' },
    wr: { kraft: 'Kraft', black: 'Black', pink: 'Pink', white: 'White' },
    rib: ['fuchsia', 'gold', 'green', 'chocolate', 'white'],
    card: { k: 'Card', h: 'A few words —<br/><em>by hand</em>', design: 'Design', text: 'Text', ph: 'Write your wish…', sign: 'Signature', signPh: 'From (optional)', ideas: ['Happy birthday! May every day be like this bouquet 🌸', 'Mum, thank you for everything ❤️', 'Just because. You’re the best', 'I’m sorry 🙏'], def: 'Your text will appear here…' },
    order: { k: 'Delivery', h: 'Delivered<br/><em>right on time</em>', date: 'Date', win: 'Time', to: 'To', toPh: 'Recipient’s name', addr: 'Address', addrPh: 'Street, building, flat', photo: 'Send me a photo before delivery', anon: 'Anonymous', send: 'Place order on WhatsApp', bq: 'Bouquet', card: 'Card', dlv: 'Delivery', free: 'free', total: 'Total', today: 'Today', tmr: 'Tomorrow', needB: 'Build a bouquet', needW: 'Pick a time', needA: 'Enter the address', msg: 'Hello! Order at GÜL Atelier — custom bouquet:\n{l}\nWrap: {w}, ribbon {r}\n{c}Delivery: {d}, {win}\nTo: {to}\nAddress: {a}\n{ph}{an}Total: {t}', cardM: 'Card: “{c}”{s}\n', photoM: 'Please send a photo before delivery.\n', anonM: 'Anonymous.\n' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    foot: 'GÜL Atelier · flower studio website concept (Premium level) · fictional brand, sample prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'GÜL');
levelBar(i18n, 'gul', 'premium');
const L = () => LI[i18n.lang];
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tm) => lenis.raf(tm * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ================= пион распускается =================
const RINGS = [[5, 34, '#ff2f74'], [7, 58, '#ff4f8b'], [9, 86, '#ff76a5'], [11, 116, '#ff9cbe'], [13, 146, '#ffc4d8']];
const petal = (len, w) => `M0 0 C ${w} ${-len * 0.3}, ${w * 0.9} ${-len * 0.95}, 0 ${-len} C ${-w * 0.9} ${-len * 0.95}, ${-w} ${-len * 0.3}, 0 0 Z`;
(function buildFlower() {
  let h = '<circle r="180" fill="url(#fglow)"/><defs><radialGradient id="fglow"><stop offset="0" stop-color="#ffd1e2" stop-opacity=".9"/><stop offset="1" stop-color="#ffd1e2" stop-opacity="0"/></radialGradient></defs>';
  for (let ri = RINGS.length - 1; ri >= 0; ri--) {
    const [n, len, col] = RINGS[ri];
    for (let i = 0; i < n; i++) h += `<g class="pt" data-r="${ri}" data-a="${(360 / n) * i + ri * 17}"><path d="${petal(len, len * 0.55)}" fill="${col}" stroke="#e01f62" stroke-opacity=".25" stroke-width="1.5"/></g>`;
  }
  h += '<g id="core">' + Array.from({ length: 18 }, (_, i) => `<circle cx="${Math.cos(i * 2.4) * (4 + i * 0.9)}" cy="${Math.sin(i * 2.4) * (4 + i * 0.9)}" r="3" fill="#ffb400"/>`).join('') + '</g>';
  $('#flower').innerHTML = h;
})();
let capI = -1;
function bloom(p) {
  const k = Math.min(1, p / 0.85);
  $$('#flower .pt').forEach((g) => {
    const ri = +g.dataset.r, a = +g.dataset.a;
    // каждое кольцо раскрывается со своей задержкой: внешние — раньше
    const local = Math.max(0, Math.min(1, (k - (RINGS.length - 1 - ri) * 0.08) / 0.6));
    const open = 0.18 + local * 0.82;
    const spin = a + (1 - local) * 40;
    g.setAttribute('transform', `rotate(${spin.toFixed(1)}) scale(${(0.35 + open * 0.65).toFixed(3)} ${open.toFixed(3)})`);
  });
  $('#core').setAttribute('transform', `scale(${(0.4 + k * 0.8).toFixed(2)})`);
  $('#flower').style.transform = `rotate(${(k * 30).toFixed(1)}deg)`;
  $('#bloom').style.setProperty('--k', k);
  $('#bloom').classList.toggle('day', k > 0.45);
  const i = k < 0.3 ? 0 : k < 0.75 ? 1 : 2;
  if (i !== capI) { capI = i; $('#bCap').innerHTML = t('hero.caps')[i]; if (!reduce) gsap.fromTo('#bCap', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }); }
}
if (!reduce) ScrollTrigger.create({ trigger: '#bloom', start: 'top top', end: '+=180%', pin: true, scrub: true, onUpdate: (s) => bloom(s.progress) });
bloom(reduce ? 1 : 0);

// ================= конструктор букета =================
const cnt = { ...PRE.tender };
let wrap = 'pink', ribbon = 0, preset = 'tender';
const S = (id) => STEMS.find((s) => s[0] === id);
const total = () => Object.entries(cnt).reduce((a, [id, n]) => a + S(id)[1] * n, 0) + (Object.keys(cnt).length ? 1500 : 0);
const pcs = () => Object.values(cnt).reduce((a, b) => a + b, 0);
const sizeKey = () => { const n = pcs(); return n < 10 ? 's' : n < 20 ? 'm' : n < 32 ? 'l' : 'xl'; };
function drawFlower(type, col, x, y, r, rot) {
  if (type === 'rose') return `<g transform="translate(${x} ${y}) rotate(${rot})"><circle r="${r}" fill="${col}" stroke="rgba(0,0,0,.12)"/><path d="M${-r * 0.6} 0 A ${r * 0.6} ${r * 0.6} 0 1 1 ${r * 0.3} ${r * 0.5}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/><path d="M${-r * 0.25} ${-r * 0.1} A ${r * 0.28} ${r * 0.28} 0 1 1 ${r * 0.15} ${r * 0.22}" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="2"/></g>`;
  if (type === 'tulip') return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${-r * 0.8} ${-r * 0.2} Q${-r * 0.9} ${r} 0 ${r} Q${r * 0.9} ${r} ${r * 0.8} ${-r * 0.2} L${r * 0.4} ${-r * 0.9} L0 ${-r * 0.3} L${-r * 0.4} ${-r * 0.9} Z" fill="${col}" stroke="rgba(0,0,0,.12)"/></g>`;
  if (type === 'peony') return `<g transform="translate(${x} ${y}) rotate(${rot})">${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${Math.cos(i * 1.05) * r * 0.45}" cy="${Math.sin(i * 1.05) * r * 0.45}" r="${r * 0.62}" fill="${col}" stroke="rgba(0,0,0,.08)"/>`).join('')}<circle r="${r * 0.5}" fill="#ff8fb8"/></g>`;
  if (type === 'leaf') return `<g transform="translate(${x} ${y}) rotate(${rot})">${[-1, 0, 1].map((i) => `<ellipse cx="${i * r * 0.5}" cy="${-Math.abs(i) * r * 0.3}" rx="${r * 0.38}" ry="${r * 0.28}" fill="${col}"/>`).join('')}</g>`;
  return `<g transform="translate(${x} ${y})">${Array.from({ length: 9 }, (_, i) => `<circle cx="${Math.cos(i * 2.4) * r * 0.6}" cy="${Math.sin(i * 2.4) * r * 0.6}" r="${r * 0.18}" fill="${col}" stroke="rgba(0,0,0,.08)"/>`).join('')}</g>`;
}
function drawBouquet(svg, scale = 1) {
  const list = [];
  STEMS.forEach(([id, , col, type]) => { for (let i = 0; i < (cnt[id] || 0); i++) list.push({ type, col }); });
  // зелень и гипсофила — за цветами
  const order = { leaf: 0, dots: 1, tulip: 2, rose: 3, peony: 4 };
  const N = list.length;
  const R = 70 + Math.sqrt(N) * 16;
  const placed = list.map((f, i) => {
    const r = Math.sqrt((i + 0.5) / Math.max(1, N)) * R;
    const a = i * 2.39996;
    return { ...f, x: 200 + Math.cos(a) * r * 1.15, y: 190 - Math.sin(a) * r * 0.62 - (R - r) * 0.25, i };
  }).sort((a, b) => order[a.type] - order[b.type] || a.y - b.y);
  const wc = WRAPS.find((w) => w[0] === wrap)[1];
  const rc = RIBBONS[ribbon];
  const fr = 26 * scale;
  let h = `<path d="M${200 - R * 1.35} ${190 - R * 0.1} L200 470 L${200 + R * 1.35} ${190 - R * 0.1} Q200 ${150 - R * 0.6} ${200 - R * 1.35} ${190 - R * 0.1} Z" fill="${wc}" opacity=".9"/>`;
  h += placed.map((f) => `<line x1="${f.x.toFixed(1)}" y1="${f.y.toFixed(1)}" x2="200" y2="420" stroke="#3f7a4f" stroke-width="3"/>`).join('');
  h += placed.map((f) => drawFlower(f.type, f.col, f.x.toFixed(1), f.y.toFixed(1), f.type === 'peony' ? fr * 1.15 : f.type === 'dots' || f.type === 'leaf' ? fr * 0.9 : fr, (f.i * 47) % 360)).join('');
  h += `<path d="M${200 - R * 0.9} ${280} L200 500 L${200 + R * 0.9} ${280} L${200 + R * 0.5} ${300} L200 300 L${200 - R * 0.5} ${300} Z" fill="${wc}" stroke="rgba(0,0,0,.12)"/>`;
  h += `<path d="M178 405 Q200 395 222 405 L222 418 Q200 410 178 418 Z" fill="${rc}" stroke="rgba(0,0,0,.15)"/><path d="M200 410 L182 450 L192 452 L200 425 L208 452 L218 450 Z" fill="${rc}" stroke="rgba(0,0,0,.15)"/>`;
  svg.innerHTML = N ? h : `<text x="200" y="260" text-anchor="middle" class="empty">${t('build.empty')}</text>`;
}
function renderBuild(pop) {
  $('#presets').innerHTML = Object.keys(PRE).map((p) => `<button type="button" class="${preset === p ? 'on' : ''}" data-pre="${p}">${t('pre.' + p)}</button>`).join('');
  $('#stems').innerHTML = STEMS.map(([id, p, col]) => `<div class="stem"><i style="background:${col}"></i><span><b>${t('st.' + id)}</b><small>${money(p)}</small></span><div class="qty"><button type="button" data-sd="-1" data-s="${id}">−</button><b>${cnt[id] || 0}</b><button type="button" data-sd="1" data-s="${id}">+</button></div></div>`).join('');
  $('#wrap').innerHTML = WRAPS.map(([id, c]) => `<button type="button" class="${wrap === id ? 'on' : ''}" data-wrap="${id}" style="--c:${c}"><i></i>${t('wr.' + id)}</button>`).join('');
  $('#ribbon').innerHTML = RIBBONS.map((c, i) => `<button type="button" class="dot${ribbon === i ? ' on' : ''}" data-rib="${i}" style="--c:${c}" aria-label="ribbon ${i + 1}"><i></i></button>`).join('');
  drawBouquet($('#bouquet'));
  $('#size').textContent = pcs() ? `${t('build.size.' + sizeKey())} · ${pcs()} ${t('build.pcs')}` : '';
  $('#sum').innerHTML = `<div><span>${t('build.total')}</span><b id="bTot">${money(pcs() ? total() : 0)}</b></div><a class="btn" href="#card">${t('build.add')}</a><p class="note">${t('build.note')}</p>`;
  if (pop && !reduce) gsap.from('#bouquet g', { scale: 0.6, transformOrigin: 'center', transformBox: 'fill-box', duration: 0.5, stagger: 0.008, ease: 'back.out(2)' });
  renderOrder();
}
$('#build').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pre],[data-s],[data-wrap],[data-rib]');
  if (!b) return;
  const d = b.dataset;
  if (d.pre) { preset = d.pre; Object.keys(cnt).forEach((k) => delete cnt[k]); Object.assign(cnt, PRE[d.pre]); renderBuild(true); return; }
  if (d.s) { const n = Math.max(0, Math.min(25, (cnt[d.s] || 0) + +d.sd)); if (n) cnt[d.s] = n; else delete cnt[d.s]; preset = ''; }
  if (d.wrap) wrap = d.wrap;
  if (d.rib != null) ribbon = +d.rib;
  renderBuild(false);
  if (d.s && !reduce) gsap.fromTo('#bTot', { scale: 1.15 }, { scale: 1, duration: 0.4 });
});

// ================= открытка =================
let design = 0;
function renderCard() {
  const [bg, ink] = DESIGNS[design];
  $('#postcard').style.setProperty('--bg', bg);
  $('#postcard').style.setProperty('--ink', ink);
  const v = $('#cText').value.trim();
  $('#cardTxt').textContent = v || t('card.def');
  $('#cardTxt').classList.toggle('ph', !v);
  $('#cardSign').textContent = $('#cSign').value.trim() ? '— ' + $('#cSign').value.trim() : '';
  $('#cN').textContent = `${$('#cText').value.length}/140`;
  $('#cDesign').innerHTML = DESIGNS.map(([a, b], i) => `<button type="button" class="dot${design === i ? ' on' : ''}" data-des="${i}" style="--c:${a};--d:${b}" aria-label="design ${i + 1}"><i></i></button>`).join('');
  $('#ideas').innerHTML = t('card.ideas').map((x, i) => `<button type="button" class="chip" data-idea="${i}">${x.length > 34 ? x.slice(0, 32) + '…' : x}</button>`).join('');
  renderOrder();
}
$('#card').addEventListener('click', (e) => {
  const b = e.target.closest('[data-des],[data-idea]');
  if (!b) return;
  if (b.dataset.des != null) design = +b.dataset.des;
  if (b.dataset.idea != null) { $('#cText').value = t('card.ideas')[+b.dataset.idea]; gsap.fromTo('#postcard', { rotate: -3 }, { rotate: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' }); }
  renderCard();
});
$('#cText').addEventListener('input', renderCard);
$('#cSign').addEventListener('input', renderCard);

// ================= доставка =================
const od = { day: 0, win: null };
const days = () => nextDays(7);
const dayLabel = (i) => (i === 0 ? t('order.today') : i === 1 ? t('order.tmr') : `${t('days')[days()[i].getDay()]} ${days()[i].getDate()}`);
function orderCalc() {
  const bq = pcs() ? total() : 0;
  const card = $('#cText')?.value.trim() ? 1000 : 0;
  const dlv = !bq || bq + card >= FREE_FROM ? 0 : DELIVERY;
  return { bq, card, dlv, total: bq + card + dlv };
}
function renderOrder() {
  if (!$('#oSum')) return;
  const c = orderCalc();
  $('#oSum').innerHTML = `<svg viewBox="0 0 400 520" class="mini" id="miniB"></svg><p><span>${t('order.bq')} · ${pcs()} ${t('build.pcs')}</span><b>${money(c.bq)}</b></p>${c.card ? `<p><span>${t('order.card')}</span><b>${money(c.card)}</b></p>` : ''}<p><span>${t('order.dlv')}</span><b>${c.dlv ? money(c.dlv) : t('order.free')}</b></p><p class="big"><span>${t('order.total')}</span><b>${money(c.total)}</b></p>`;
  drawBouquet($('#miniB'));
  $('#oDay').innerHTML = days().map((_, i) => `<button type="button" class="chip${od.day === i ? ' on' : ''}" data-oday="${i}">${dayLabel(i)}</button>`).join('');
  const now = az();
  $('#oWin').innerHTML = WINS.map((h) => { const past = od.day === 0 && h + 1 <= now.getHours() + 2; return `<button type="button" class="slot${od.win === h ? ' on' : ''}${past ? ' off' : ''}" data-owin="${h}" ${past ? 'disabled' : ''}>${h}–${h + 2}</button>`; }).join('');
}
$('#order').addEventListener('click', (e) => {
  const b = e.target.closest('[data-oday],[data-owin],#oSend');
  if (!b) return;
  if (b.dataset.oday != null) { od.day = +b.dataset.oday; od.win = null; }
  if (b.dataset.owin) od.win = +b.dataset.owin;
  if (b.id === 'oSend') {
    if (!pcs()) return toast(t('order.needB'));
    if (od.win == null) return toast(t('order.needW'));
    const a = $('#oAddr').value.trim();
    if (!a) { $('#oAddr').focus(); return toast(t('order.needA')); }
    const l = Object.entries(cnt).map(([id, n]) => `• ${t('st.' + id)} ×${n}`).join('\n');
    const txt = $('#cText').value.trim();
    const sg = $('#cSign').value.trim();
    window.open(wa(CONTACT.whatsapp, fill(t('order.msg'), { l, w: t('wr.' + wrap), r: t('rib')[ribbon], c: txt ? fill(t('order.cardM'), { c: txt, s: sg ? ` — ${sg}` : '' }) : '', d: dayLabel(od.day).toLowerCase(), win: `${od.win}:00–${od.win + 2}:00`, to: $('#oTo').value.trim() || '—', a, ph: $('#oPhoto').checked ? t('order.photoM') : '', an: $('#oAnon').checked ? t('order.anonM') : '', t: money(orderCalc().total) })), '_blank', 'noopener');
    return;
  }
  renderOrder();
});

function renderAll() {
  $('#bCap').innerHTML = t('hero.caps')[Math.max(0, capI)];
  renderBuild(false);
  renderCard();
}
i18n.on(renderAll);
i18n.apply();

$$('.sec h2, .sec .kick, .builder, .cardbox, .order').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
