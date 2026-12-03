// KEZEK Club — уровень «Премиум»: машинка стрижёт голову при скролле (фейд растёт, волосы осыпаются),
// конструктор стрижки с живой ценой и временем, кресла онлайн, запись с кодом стрижки, клубная подписка.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, nextDays, dayKey, busy, toast } from '../../shared/kit.js';
import { createHead, FADES } from './head.js';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const FADE_P = { none: [0, 0], low: [1000, 10], mid: [1000, 10], high: [1500, 10], skin: [2000, 15] };
const BEARD_P = { none: [0, 0], stubble: [2500, 20], short: [4000, 30], full: [5000, 40] };
const PART_P = { none: 0, side: 0, hard: 500 };
const BASE = [6000, 45];
const LVL = { barber: 1, top: 1.25, art: 1.5 };
const MASTERS = [['arman', 'top', 10, 20], ['damir', 'barber', 12, 21], ['erlan', 'art', 10, 18], ['timur', 'barber', 11, 21]];
const EXTRA = [['towel', 1500], ['gray', 5000], ['style', 1000]];
const PRESETS = {
  classic: { fade: 'none', top: 4, part: 'side', beard: 'none' },
  crop: { fade: 'high', top: 3, part: 'none', beard: 'stubble' },
  pomp: { fade: 'mid', top: 8, part: 'hard', beard: 'short' },
  buzz: { fade: 'skin', top: 1, part: 'none', beard: 'full' },
};
const PLANS = [['base', 12000], ['pro', 22000], ['black', 39000]];
const PERIODS = [[1, 0], [3, 0.1], [12, 0.2]];

const T = {
  ru: {
    meta: { title: 'KEZEK Club — барбершоп в Астане' },
    nav: { build: 'Конструктор', chairs: 'Кресла', club: 'Клуб', book: 'Записаться' },
    hero: { over: 'KEZEK Club · Астана', t0: 'Было.', t1: 'Стрижка.', t2: '<em>Стало.</em>', p: 'Листай вниз — машинка поднимет фейд, верх станет короче, борода — аккуратнее. Потом собери свою стрижку и узнай цену до кресла.', m: 'Подстрижено', hint: 'Листай ↓' },
    tick: ['Фейд от кожи', 'Ножницы', 'Опасная бритва', 'Горячее полотенце', 'Клубная подписка', 'Кресла онлайн'],
    build: { k: 'Конструктор', t: 'Собери стрижку —<br/><em>узнай цену</em>', fade: 'Фейд', top: 'Длина сверху', cm: 'см', part: 'Пробор', beard: 'Борода', price: 'Цена', time: 'Время', min: 'мин', go: 'Записаться с этой стрижкой', from: 'от', note: 'Цена у барбера. У топ-барбера ×1,25, у арт-директора ×1,5.' },
    preset: { classic: 'Классика', crop: 'Кроп', pomp: 'Помпадур', buzz: 'Бокс + борода' },
    fade: { none: 'Без', low: 'Низкий', mid: 'Средний', high: 'Высокий', skin: 'От кожи' },
    part: { none: 'Без', side: 'Набок', hard: 'Бритый' },
    beard: { none: 'Без', stubble: 'Щетина', short: 'Короткая', full: 'Полная' },
    chairs: { k: 'Кресла онлайн', t: 'Кто свободен<br/><em>прямо сейчас</em>', p: 'Статус обновляется сам. Жми на мастера — подставим ближайшее свободное окно.', busy: 'В кресле клиент', free: 'Свободно', off: 'Отдыхает', left: 'освободится через {n} мин', from: 'с {a}:00', sit: 'Занять кресло', next: 'Записаться', chair: 'Кресло' },
    lvl: { barber: 'Барбер', top: 'Топ-барбер', art: 'Арт-директор' },
    m: { arman: 'Арман', damir: 'Дамир', erlan: 'Ерлан', timur: 'Тимур' },
    book: { k: 'Запись', t: 'Билет<br/><em>в кресло</em>', master: 'Мастер', any: 'Любой', day: 'День', time: 'Время', extra: 'Дополнительно', name: 'Имя', namePh: 'Как к тебе обращаться', send: 'Отправить запись в WhatsApp', today: 'Сегодня', tmr: 'Завтра', total: 'Итого', needT: 'Выбери свободное время', needN: 'Напиши имя', late: 'На сегодня свободного времени уже нет', full: 'В этот день всё занято', style: 'Стрижка', code: 'Код', drink: 'Кофе или чай — в подарок', msg: 'Здравствуйте! Запись в KEZEK Club.\nСтрижка: {s} (код {c})\nМастер: {m}\nКогда: {d}, {t}\n{x}Сумма: {sum}, ~{min} мин\nИмя: {n}' },
    ex: { towel: 'Горячее полотенце', gray: 'Камуфляж седины', style: 'Укладка с воском' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    club: { k: 'Клуб', t: 'Подписка —<br/><em>и ты всегда в форме</em>', mo: 'мес', per: '{n} мес', save: '−{p}%', pick: 'Вступить', msg: 'Здравствуйте! Хочу в KEZEK Club: тариф {p}, на {n} мес, {sum}.', hit: 'Выбор клуба' },
    plan: {
      base: ['Base', ['2 стрижки в месяц', 'Запись без очереди', 'Кофе в подарок']],
      pro: ['Pro', ['4 визита: стрижка или борода', 'Любой мастер', '−15% на косметику', 'Приоритет в выходные']],
      black: ['Black', ['Безлимит на стрижки и бороду', 'Арт-директор без доплаты', 'Горячее полотенце каждый раз', 'Гость раз в месяц бесплатно']],
    },
    visit: { t: 'Клуб<br/><em>на Левом берегу</em>', hk: 'Часы', h: 'Каждый день 10:00–22:00', ak: 'Адрес', a: 'Астана, концепт-адрес', pk: 'Оплата', p: 'Kaspi QR, карта, подписка' },
    foot: 'KEZEK Club · концепт сайта барбершопа (уровень «Премиум») · бренд выдуман, цены — пример',
  },
  kz: {
    meta: { title: 'KEZEK Club — Астанадағы барбершоп' },
    nav: { build: 'Конструктор', chairs: 'Креслолар', club: 'Клуб', book: 'Жазылу' },
    hero: { over: 'KEZEK Club · Астана', t0: 'Болды.', t1: 'Шаш қию.', t2: '<em>Болды!</em>', p: 'Төмен айналдыр — машинка фейдті көтереді, үсті қысқарады, сақал жинақы болады. Сосын өз шаш қиюыңды жинап, бағасын креслоға дейін біл.', m: 'Қиылды', hint: 'Төмен ↓' },
    tick: ['Теріден фейд', 'Қайшы', 'Ұстара', 'Ыстық сүлгі', 'Клуб жазылымы', 'Креслолар онлайн'],
    build: { k: 'Конструктор', t: 'Шаш қиюды жина —<br/><em>бағасын біл</em>', fade: 'Фейд', top: 'Үстіңгі ұзындық', cm: 'см', part: 'Айыру', beard: 'Сақал', price: 'Баға', time: 'Уақыт', min: 'мин', go: 'Осы шаш қиюмен жазылу', from: '', note: 'Барбер бағасы. Топ-барберде ×1,25, арт-директорда ×1,5.' },
    preset: { classic: 'Классика', crop: 'Кроп', pomp: 'Помпадур', buzz: 'Бокс + сақал' },
    fade: { none: 'Жоқ', low: 'Төмен', mid: 'Орта', high: 'Жоғары', skin: 'Теріден' },
    part: { none: 'Жоқ', side: 'Жанына', hard: 'Қырылған' },
    beard: { none: 'Жоқ', stubble: 'Қылтан', short: 'Қысқа', full: 'Толық' },
    chairs: { k: 'Креслолар онлайн', t: 'Дәл қазір<br/><em>кім бос</em>', p: 'Күйі өзі жаңарады. Шеберді бас — ең жақын бос уақытты қоямыз.', busy: 'Креслода клиент', free: 'Бос', off: 'Демалыста', left: '{n} минутта босайды', from: '{a}:00-ден', sit: 'Креслоны алу', next: 'Жазылу', chair: 'Кресло' },
    lvl: { barber: 'Барбер', top: 'Топ-барбер', art: 'Арт-директор' },
    m: { arman: 'Арман', damir: 'Дамир', erlan: 'Ерлан', timur: 'Тимур' },
    book: { k: 'Жазылу', t: 'Креслоға<br/><em>билет</em>', master: 'Шебер', any: 'Кез келген', day: 'Күн', time: 'Уақыт', extra: 'Қосымша', name: 'Атың', namePh: 'Саған қалай жүгінейік', send: 'Жазылуды WhatsApp-қа жіберу', today: 'Бүгін', tmr: 'Ертең', total: 'Барлығы', needT: 'Бос уақытты таңда', needN: 'Атыңды жаз', late: 'Бүгінге бос уақыт қалмады', full: 'Бұл күні бос уақыт жоқ', style: 'Шаш қию', code: 'Код', drink: 'Кофе не шай — сыйлық', msg: 'Сәлеметсіз бе! KEZEK Club-қа жазылу.\nШаш қию: {s} (код {c})\nШебер: {m}\nҚашан: {d}, {t}\n{x}Сома: {sum}, ~{min} мин\nАтым: {n}' },
    ex: { towel: 'Ыстық сүлгі', gray: 'Ақ шашты бояу', style: 'Балауызбен сәндеу' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'],
    club: { k: 'Клуб', t: 'Жазылым —<br/><em>әрдайым формадасың</em>', mo: 'ай', per: '{n} ай', save: '−{p}%', pick: 'Кіру', msg: 'Сәлеметсіз бе! KEZEK Club-қа кіргім келеді: {p} тарифі, {n} айға, {sum}.', hit: 'Клуб таңдауы' },
    plan: {
      base: ['Base', ['Айына 2 шаш қию', 'Кезексіз жазылу', 'Кофе сыйлыққа']],
      pro: ['Pro', ['4 келу: шаш не сақал', 'Кез келген шебер', 'Косметикаға −15%', 'Демалыста басымдық']],
      black: ['Black', ['Шаш пен сақалға шексіз', 'Арт-директор қосымша ақысыз', 'Әр жолы ыстық сүлгі', 'Айына бір қонақ тегін']],
    },
    visit: { t: 'Клуб<br/><em>Сол жағалауда</em>', hk: 'Уақыт', h: 'Күн сайын 10:00–22:00', ak: 'Мекенжай', a: 'Астана, концепт-мекенжай', pk: 'Төлем', p: 'Kaspi QR, карта, жазылым' },
    foot: 'KEZEK Club · барбершоп сайтының концепті («Премиум» деңгейі) · бренд ойдан шығарылған, бағалар — мысал',
  },
  en: {
    meta: { title: 'KEZEK Club — barbershop in Astana' },
    nav: { build: 'Builder', chairs: 'Chairs', club: 'Club', book: 'Book' },
    hero: { over: 'KEZEK Club · Astana', t0: 'Before.', t1: 'The cut.', t2: '<em>After.</em>', p: 'Scroll down — the clipper lifts the fade, the top gets shorter, the beard gets neat. Then build your own cut and see the price before the chair.', m: 'Cut', hint: 'Scroll ↓' },
    tick: ['Skin fade', 'Scissors', 'Straight razor', 'Hot towel', 'Club membership', 'Live chairs'],
    build: { k: 'Builder', t: 'Build the cut —<br/><em>see the price</em>', fade: 'Fade', top: 'Length on top', cm: 'cm', part: 'Part', beard: 'Beard', price: 'Price', time: 'Time', min: 'min', go: 'Book this cut', from: 'from', note: 'Barber price. Top barber ×1.25, art director ×1.5.' },
    preset: { classic: 'Classic', crop: 'Crop', pomp: 'Pompadour', buzz: 'Buzz + beard' },
    fade: { none: 'None', low: 'Low', mid: 'Mid', high: 'High', skin: 'Skin' },
    part: { none: 'None', side: 'Side', hard: 'Hard' },
    beard: { none: 'None', stubble: 'Stubble', short: 'Short', full: 'Full' },
    chairs: { k: 'Live chairs', t: 'Who’s free<br/><em>right now</em>', p: 'Status updates itself. Tap a barber — we’ll pick the nearest free slot.', busy: 'Client in chair', free: 'Free', off: 'Off', left: 'free in {n} min', from: 'from {a}:00', sit: 'Take the chair', next: 'Book', chair: 'Chair' },
    lvl: { barber: 'Barber', top: 'Top barber', art: 'Art director' },
    m: { arman: 'Arman', damir: 'Damir', erlan: 'Yerlan', timur: 'Timur' },
    book: { k: 'Booking', t: 'A ticket<br/><em>to the chair</em>', master: 'Barber', any: 'Any', day: 'Day', time: 'Time', extra: 'Extras', name: 'Name', namePh: 'What should we call you', send: 'Send booking to WhatsApp', today: 'Today', tmr: 'Tomorrow', total: 'Total', needT: 'Pick a free time', needN: 'Enter your name', late: 'No free time left today', full: 'Fully booked that day', style: 'Cut', code: 'Code', drink: 'Coffee or tea on us', msg: 'Hello! Booking at KEZEK Club.\nCut: {s} (code {c})\nBarber: {m}\nWhen: {d}, {t}\n{x}Total: {sum}, ~{min} min\nName: {n}' },
    ex: { towel: 'Hot towel', gray: 'Grey blending', style: 'Wax styling' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    club: { k: 'Club', t: 'Membership —<br/><em>always sharp</em>', mo: 'mo', per: '{n} mo', save: '−{p}%', pick: 'Join', msg: 'Hello! I’d like to join KEZEK Club: {p} plan, {n} months, {sum}.', hit: 'Members’ pick' },
    plan: {
      base: ['Base', ['2 haircuts a month', 'Booking with no queue', 'Free coffee']],
      pro: ['Pro', ['4 visits: cut or beard', 'Any barber', '−15% on products', 'Weekend priority']],
      black: ['Black', ['Unlimited cuts and beard', 'Art director at no extra', 'Hot towel every time', 'One free guest a month']],
    },
    visit: { t: 'The club<br/><em>on the Left Bank</em>', hk: 'Hours', h: 'Daily 10:00–22:00', ak: 'Address', a: 'Astana, concept address', pk: 'Payment', p: 'Kaspi QR, card, membership' },
    foot: 'KEZEK Club · barbershop website concept (Premium level) · fictional brand, sample prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'KEZEK');
levelBar(i18n, 'kezek', 'premium');
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tm) => lenis.raf(tm * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href').length > 1) { e.preventDefault(); lenis.scrollTo(a.getAttribute('href'), { offset: -60 }); }
  });
  window.__go = (sel) => lenis.scrollTo(sel, { offset: -60 });
}
const go = (sel) => (window.__go ? window.__go(sel) : $(sel).scrollIntoView({ behavior: 'smooth' }));

// ================= сцена: стрижка при скролле =================
const hero = createHead($('#heroHead'), 'h');
const svg = $('#heroHead');
const NS = 'http://www.w3.org/2000/svg';
const clipper = document.createElementNS(NS, 'g');
clipper.innerHTML = `<g transform="rotate(-18)"><rect x="-26" y="-14" width="120" height="34" rx="14" fill="#c9a36a"/><rect x="-26" y="-14" width="120" height="12" rx="6" fill="#e9d3a8" opacity=".6"/><rect x="-40" y="-10" width="18" height="26" rx="3" fill="#d9d9d9"/><path d="M-42 -10 v26" stroke="#555" stroke-width="2" stroke-dasharray="2 2"/><circle cx="60" cy="3" r="5" fill="#0b0a09"/><text x="20" y="9" font-family="Anton" font-size="13" fill="#0b0a09">KEZEK</text></g>`;
svg.append(clipper);

const cv = $('#clips');
const ctx = cv.getContext('2d');
let parts = [];
function sizeCanvas() {
  const r = cv.getBoundingClientRect();
  cv.width = r.width * devicePixelRatio;
  cv.height = r.height * devicePixelRatio;
}
sizeCanvas();
addEventListener('resize', sizeCanvas);
function svgToCanvas(x, y) {
  const r = svg.getBoundingClientRect(), c = cv.getBoundingClientRect();
  const k = Math.min(r.width / 400, r.height / 440);
  const ox = r.left + (r.width - 400 * k) / 2 - c.left, oy = r.top + (r.height - 440 * k) / 2 - c.top;
  return [(ox + x * k) * devicePixelRatio, (oy + y * k) * devicePixelRatio, k * devicePixelRatio];
}
function spawn(x, y, n) {
  if (reduce) return;
  const [cx, cy, k] = svgToCanvas(x, y);
  for (let i = 0; i < n; i++) parts.push({ x: cx + (Math.random() - 0.5) * 60 * k, y: cy + (Math.random() - 0.5) * 20 * k, vx: (Math.random() - 0.6) * 2 * k, vy: -Math.random() * 2 * k, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, l: (4 + Math.random() * 9) * k, life: 1 });
  if (parts.length > 500) parts = parts.slice(-500);
}
gsap.ticker.add(() => {
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.strokeStyle = '#1a1411';
  ctx.lineCap = 'round';
  parts.forEach((p) => {
    p.vy += 0.25 * devicePixelRatio * 0.4;
    p.x += p.vx; p.y += p.vy; p.a += p.va;
    p.life -= 0.006;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.lineWidth = 2 * devicePixelRatio;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + Math.cos(p.a) * p.l, p.y + Math.sin(p.a) * p.l);
    ctx.stroke();
  });
  parts = parts.filter((p) => p.life > 0 && p.y < cv.height + 20);
});

const lerp = (a, b, k) => a + (b - a) * k;
let lastP = 0;
function cutTo(p) {
  const k = Math.min(1, p / 0.8);
  const fy = lerp(330, 262, k), fw = lerp(30, 56, k);
  hero.set({ fadeY: fy, fadeW: fw, top: lerp(9, 4, k), part: k > 0.6 ? 'hard' : 'none', beard: k < 0.45 ? 'full' : k < 0.8 ? 'short' : 'stubble' });
  const cx = 150 + Math.sin(p * 40) * 26;
  clipper.setAttribute('transform', `translate(${cx} ${fy - fw * 0.5})`);
  clipper.style.opacity = p > 0.02 && p < 0.86 ? 1 : 0;
  if (Math.abs(p - lastP) > 0.002 && p < 0.86) spawn(cx, fy - fw * 0.5, Math.min(14, Math.ceil(Math.abs(p - lastP) * 600)));
  lastP = p;
  $('#cutPct').textContent = Math.round(k * 100) + '%';
  ['#w0', '#w1', '#w2'].forEach((w, i) => $(w).classList.toggle('on', i === (p < 0.2 ? 0 : p < 0.8 ? 1 : 2)));
}
cutTo(0);
if (!reduce) {
  ScrollTrigger.create({ trigger: '#stage', start: 'top top', end: '+=180%', pin: true, scrub: true, onUpdate: (s) => cutTo(s.progress) });
} else cutTo(1);

// ================= конструктор =================
const bHead = createHead($('#buildHead'), 'b');
const cfg = { ...PRESETS.pomp, preset: 'pomp' };
function headParams(c) {
  const [fy, fw] = FADES[c.fade];
  return { fadeY: fy, fadeW: fw, top: c.top };
}
function applyBuild(anim = true) {
  const to = headParams(cfg);
  bHead.set({ part: cfg.part, beard: cfg.beard });
  if (!anim || reduce) bHead.set(to);
  else {
    const o = { ...bHead.get() };
    gsap.to(o, { ...to, duration: 0.7, ease: 'expo.out', overwrite: true, onUpdate: () => bHead.set({ fadeY: o.fadeY, fadeW: o.fadeW, top: o.top }), onComplete: renderBook });
  }
  renderBuild();
}
const styleCode = () => `${cfg.fade}-${cfg.top}${cfg.part !== 'none' ? '-' + cfg.part : ''}${cfg.beard !== 'none' ? '-' + cfg.beard : ''}`.toUpperCase();
const styleName = () => `${t('fade.' + cfg.fade)} ${t('build.fade').toLowerCase()}, ${cfg.top} ${t('build.cm')}${cfg.part !== 'none' ? ', ' + t('build.part').toLowerCase() + ' ' + t('part.' + cfg.part).toLowerCase() : ''}${cfg.beard !== 'none' ? ', ' + t('build.beard').toLowerCase() + ' ' + t('beard.' + cfg.beard).toLowerCase() : ''}`;
function basePrice() {
  const p = BASE[0] + FADE_P[cfg.fade][0] + (cfg.top >= 7 ? 1000 : 0) + PART_P[cfg.part] + BEARD_P[cfg.beard][0];
  const m = BASE[1] + FADE_P[cfg.fade][1] + (cfg.top >= 7 ? 15 : 0) + BEARD_P[cfg.beard][1];
  return [p, m];
}
const seg = (id, list, key, lbl) => ($(id).innerHTML = list.map((k) => `<button type="button" class="${cfg[key] === k ? 'on' : ''}" data-${key}="${k}">${t(lbl + '.' + k)}</button>`).join(''));
function renderBuild() {
  $('#presets').innerHTML = Object.keys(PRESETS).map((k) => `<button type="button" class="pre${cfg.preset === k ? ' on' : ''}" data-preset="${k}">${t('preset.' + k)}</button>`).join('');
  seg('#cFade', Object.keys(FADES), 'fade', 'fade');
  seg('#cPart', Object.keys(PART_P), 'part', 'part');
  seg('#cBeard', Object.keys(BEARD_P), 'beard', 'beard');
  $('#cTop').value = cfg.top;
  $('#topV').textContent = `${cfg.top} ${t('build.cm')}`;
  const [p, m] = basePrice();
  $('#calc').innerHTML = `<div><span>${t('build.price')}</span><b>${t('build.from')} ${money(p)}</b></div><div><span>${t('build.time')}</span><b>~${m} ${t('build.min')}</b></div><p>${t('build.note')}</p>`;
  $('#code').innerHTML = `<small>${t('book.code')}</small>${styleCode()}`;
  renderBook();
}
$('#build').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.preset) { Object.assign(cfg, PRESETS[d.preset], { preset: d.preset }); }
  else if (d.fade || d.part || d.beard) { Object.assign(cfg, d.fade ? { fade: d.fade } : d.part ? { part: d.part } : { beard: d.beard }, { preset: '' }); }
  else return;
  applyBuild();
});
$('#cTop').addEventListener('input', (e) => { cfg.top = +e.target.value; cfg.preset = ''; applyBuild(); });
$('#toBook').addEventListener('click', () => go('#book'));

// ================= запись =================
const st = { master: 'any', day: 0, h: null, extra: new Set() };
const days = () => nextDays(7);
const dayLabel = (i) => (i === 0 ? t('book.today') : i === 1 ? t('book.tmr') : `${t('days')[days()[i].getDay()]} ${days()[i].getDate()}`);
function slotsFor(m, d, today) {
  const [, , a, b] = MASTERS.find((x) => x[0] === m);
  const now = az();
  const out = [];
  for (let h = a; h <= b; h++) out.push({ h, free: !(today && h <= now.getHours()) && !busy(`${m}|${dayKey(d)}|${h}`, 40) });
  return out;
}
function slots() {
  const d = days()[st.day];
  const list = st.master === 'any' ? MASTERS.map((m) => m[0]) : [st.master];
  const map = new Map();
  list.forEach((m) => slotsFor(m, d, st.day === 0).forEach((s) => {
    const p = map.get(s.h);
    if (!p || (!p.free && s.free)) map.set(s.h, { ...s, who: s.free ? m : p?.who });
  }));
  return [...map.values()].sort((a, b) => a.h - b.h);
}
function total() {
  const sl = st.h != null ? slots().find((s) => s.h === st.h) : null;
  const who = st.master === 'any' ? sl?.who : st.master;
  const k = who ? LVL[MASTERS.find((x) => x[0] === who)[1]] : 1;
  const [p, m] = basePrice();
  const ex = [...st.extra].reduce((a, id) => a + EXTRA.find((x) => x[0] === id)[1], 0);
  return { who, sum: Math.round((p * k) / 500) * 500 + ex, min: m + (st.extra.has('towel') ? 10 : 0) + (st.extra.has('gray') ? 20 : 0), exact: !!who };
}
const chip = (v, label, on, a) => `<button type="button" class="chip${on ? ' on' : ''}" data-${a}="${v}">${label}</button>`;
function renderBook() {
  $('#fMaster').innerHTML = [chip('any', t('book.any'), st.master === 'any', 'm'), ...MASTERS.map(([id, l]) => chip(id, `${t('m.' + id)} <small>${t('lvl.' + l)}</small>`, st.master === id, 'm'))].join('');
  $('#fDay').innerHTML = days().map((_, i) => chip(i, dayLabel(i), st.day === i, 'd')).join('');
  const sl = slots();
  if (st.h != null && !sl.find((s) => s.h === st.h && s.free)) st.h = null;
  $('#fTime').innerHTML = sl.some((s) => s.free)
    ? sl.map((s) => `<button type="button" class="slot${s.free ? '' : ' off'}${st.h === s.h ? ' on' : ''}" data-h="${s.h}" ${s.free ? '' : 'disabled'}>${s.h}:00</button>`).join('')
    : `<p class="empty">${t(st.day === 0 ? 'book.late' : 'book.full')}</p>`;
  $('#fExtra').innerHTML = EXTRA.map(([id, p]) => chip(id, `${t('ex.' + id)} <small>+${money(p)}</small>`, st.extra.has(id), 'x')).join('');
  const c = total();
  const pre = c.exact ? '' : t('build.from') + ' ';
  $('#sum').innerHTML = `<span>${t('book.total')} · ~${c.min} ${t('build.min')}</span><b>${pre}${money(c.sum)}</b>`;
  $('#ticket').innerHTML = `<div class="tk-head"><span>KEZEK CLUB</span><span>${t('book.code')} ${styleCode()}</span></div>
    <svg class="tk-svg" viewBox="0 0 400 440" aria-hidden="true">${$('#buildHead').innerHTML.replace(/(id="|url\(#)(\w+?)b(["\)])/g, '$1$2t$3')}</svg>
    <dl><div><dt>${t('book.style')}</dt><dd>${styleName()}</dd></div>
    <div><dt>${t('book.master')}</dt><dd>${c.who ? t('m.' + c.who) : t('book.any')}</dd></div>
    <div><dt>${t('book.day')}</dt><dd>${dayLabel(st.day)}${st.h != null ? ', ' + st.h + ':00' : ''}</dd></div></dl>
    <p class="tk-drink">☕ ${t('book.drink')}</p>`;
}
$('#form').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.m) st.master = d.m;
  if (d.d != null) st.day = +d.d;
  if (d.h != null) st.h = +d.h;
  if (d.x) st.extra.has(d.x) ? st.extra.delete(d.x) : st.extra.add(d.x);
  renderBook();
});
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (st.h == null) return toast(t('book.needT'));
  const n = $('#fName').value.trim();
  if (!n) { $('#fName').focus(); return toast(t('book.needN')); }
  const c = total();
  const x = st.extra.size ? `${t('book.extra')}: ${[...st.extra].map((id) => t('ex.' + id)).join(', ')}\n` : '';
  const mm = MASTERS.find((m) => m[0] === c.who);
  const msg = fill(t('book.msg'), { s: styleName(), c: styleCode(), m: `${t('m.' + c.who)} (${t('lvl.' + mm[1])})`, d: dayLabel(st.day).toLowerCase(), t: st.h + ':00', x, sum: money(c.sum), min: c.min, n });
  window.open(wa(CONTACT.whatsapp, msg), '_blank', 'noopener');
});

// ================= кресла онлайн =================
function renderChairs() {
  const now = az();
  const h = now.getHours(), mi = now.getMinutes();
  const d = days()[0];
  $('#chairList').innerHTML = MASTERS.map(([id, l, a, b], i) => {
    const working = h >= a && h <= b;
    const isBusy = working && busy(`${id}|${dayKey(d)}|${h}`, 40);
    const state = !working ? 'off' : isBusy ? 'busy' : 'free';
    const left = 60 - mi;
    const ring = state === 'busy' ? mi / 60 : state === 'free' ? 1 : 0;
    const sub = state === 'busy' ? fill(t('chairs.left'), { n: left }) : state === 'off' ? fill(t('chairs.from'), { a }) : '';
    return `<article class="chair s-${state}">
      <div class="ring" style="--p:${ring}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="arc" cx="60" cy="60" r="52"/></svg>
        <svg class="seat" viewBox="0 0 64 64"><path d="M18 8h28v24H18z M12 32h40v10H12z M30 42h4v12h-4z M18 56h28" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg></div>
      <p class="cn">${t('chairs.chair')} ${i + 1}</p><h3>${t('m.' + id)}</h3><p class="lv">${t('lvl.' + l)}</p>
      <p class="stt"><i></i>${t('chairs.' + state)}</p><p class="sub">${sub}</p>
      <button type="button" class="btn ${state === 'free' ? 'gold' : 'line'}" data-chair="${id}">${state === 'free' ? t('chairs.sit') : t('chairs.next')}</button>
    </article>`;
  }).join('');
}
$('#chairList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-chair]');
  if (!b) return;
  st.master = b.dataset.chair;
  st.day = 0;
  st.h = null;
  const free = slots().find((s) => s.free);
  if (free) st.h = free.h;
  renderBook();
  go('#book');
});

// ================= клуб =================
let period = 1;
function renderClub() {
  $('#period').innerHTML = PERIODS.map(([n, d]) => `<button type="button" class="${n === period ? 'on' : ''}" data-per="${n}">${fill(t('club.per'), { n })}${d ? ` <small>${fill(t('club.save'), { p: d * 100 })}</small>` : ''}</button>`).join('');
  const disc = PERIODS.find((p) => p[0] === period)[1];
  $('#plans').innerHTML = PLANS.map(([id, p]) => {
    const [name, list] = t('plan.' + id);
    const mo = Math.round((p * (1 - disc)) / 100) * 100;
    const sum = mo * period;
    return `<article class="plan p-${id}">${id === 'pro' ? `<span class="hit">${t('club.hit')}</span>` : ''}<h3>${name}</h3>
      <p class="pp"><b>${money(mo)}</b> / ${t('club.mo')}</p>
      <ul>${list.map((x) => `<li>${x}</li>`).join('')}</ul>
      <a class="btn ${id === 'black' ? 'gold' : 'line'} full" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, fill(t('club.msg'), { p: name, n: period, sum: money(sum) }))}">${t('club.pick')}</a></article>`;
  }).join('');
}
$('#period').addEventListener('click', (e) => {
  const b = e.target.closest('[data-per]');
  if (!b) return;
  period = +b.dataset.per;
  renderClub();
  gsap.from('.plan .pp b', { y: -14, opacity: 0, duration: 0.4, stagger: 0.05 });
});

function renderAll() {
  const row = t('tick').map((x) => `<span>${x}</span><i>✦</i>`).join('');
  $('#ticker').innerHTML = row + row + row;
  renderBuild();
  renderChairs();
  renderClub();
}
i18n.on(renderAll);
applyBuild(false);
i18n.apply();
setInterval(renderChairs, 30000);

// ================= появление =================
gsap.from('.st-txt > *', { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' });
gsap.from('.head-box', { scale: 0.9, opacity: 0, duration: 1.4, ease: 'expo.out' });
$$('.sec .over, .sec .hl, .chair, .plan, .builder, .card, .ticket').forEach((el) => {
  gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
});
// причёска «дышит» на конструкторе
if (!reduce) gsap.to({ v: 0 }, { v: 1, duration: 2.4, repeat: -1, yoyo: true, ease: 'sine.inOut', onUpdate() { bHead.set({ sway: (this.targets()[0].v - 0.5) * 0.3 }); } });
