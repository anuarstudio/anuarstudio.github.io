// «Блеск Pro» — уровень «Премиум»: полировка при скролле (машинка идёт по кузову, паутинка исчезает,
// блик скользит, глянец 32% → 98%, цвет кузова на выбор), конфигуратор бронеплёнки по деталям кузова
// (вид сверху, пресеты, цена по классу), симулятор тонировки (светопропускание, вид снаружи и изнутри),
// запись со всем выбранным в WhatsApp.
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
import { SVC, CLS, LI } from '../blesk-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const r500 = (n) => Math.round(n / 500) * 500;
const mir = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${260 - x} ${y}`);

// детали кузова (вид сверху): [id, путь, цена плёнки для седана, зеркалить]
const PANELS = [
  ['fbump', 'M60 30 Q130 6 200 30 L206 62 L54 62 Z', 60000],
  ['lightL', 'M58 50 L92 44 L94 60 L56 62 Z', 15000, 'lightR'],
  ['hood', 'M64 64 L196 64 L190 168 L70 168 Z', 90000],
  ['fendL', 'M40 64 L62 64 L68 168 L36 176 Q28 120 40 64 Z', 40000, 'fendR'],
  ['mirL', 'M16 182 L36 178 L36 198 L14 198 Z', 10000, 'mirR'],
  ['doorFL', 'M36 178 L68 170 L80 216 L80 270 L34 270 Z', 45000, 'doorFR'],
  ['doorRL', 'M34 272 L80 272 L80 330 L70 360 L36 352 Z', 45000, 'doorRR'],
  ['roof', 'M82 216 L178 216 L178 330 L82 330 Z', 60000],
  ['rfendL', 'M36 354 L70 362 L68 450 L42 454 Q30 400 36 354 Z', 45000, 'rfendR'],
  ['trunk', 'M70 374 L190 374 L192 450 L68 450 Z', 50000],
  ['rbump', 'M42 456 L218 456 Q216 492 130 500 Q44 492 42 456 Z', 50000],
];
const ALLP = PANELS.flatMap(([id, d, p, m]) => (m ? [[id, d, p], [m, mir(d), p]] : [[id, d, p]]));
const PRE = {
  impact: ['fbump', 'lightL', 'lightR', 'mirL', 'mirR', 'hood'],
  front: ['fbump', 'lightL', 'lightR', 'mirL', 'mirR', 'hood', 'fendL', 'fendR'],
  full: ALLP.map((x) => x[0]),
};
const PAINTS = [['#ff7a3d', '#c8360b'], ['#3dd6ff', '#0b5fa8'], ['#f3f5f2', '#9aa3ab'], ['#3a3f44', '#0d0f11'], ['#c6ff3d', '#4e7d00']];

const T = {
  ru: {
    meta: { title: 'Блеск Pro — детейлинг в Астане' },
    nav: { ppf: 'Бронеплёнка', tint: 'Тонировка', book: 'Запись', cta: 'Собрать защиту' },
    hero: { k: 'Детейлинг «Блеск» · Астана', m: 'Глянец', hint: 'Листай — отполируем', w: ['Машина заслуживает<br/><em>лучшего</em>', 'Каждая<br/><em>деталь</em>', 'Паутинка —<br/><em>в прошлом</em>', 'Пена · струя ·<br/><em>блеск</em>', 'Как<br/><em>новая</em>'] },
    ppf: { k: 'Бронеплёнка', h: 'Защити то,<br/><em>что бьётся</em>', pre: { impact: 'Ударная зона', front: 'Полный перед', full: 'Весь кузов' }, tip: 'Нажимайте на детали кузова', sel: 'Выбрано деталей: {n}', total: 'Плёнка', time: 'Срок работ: {d} дн.', empty: 'Выберите детали или готовый пакет — посчитаем по вашему классу.', clear: 'Сбросить', p: { fbump: 'Передний бампер', lightL: 'Левая фара', lightR: 'Правая фара', hood: 'Капот', fendL: 'Левое крыло', fendR: 'Правое крыло', mirL: 'Левое зеркало', mirR: 'Правое зеркало', doorFL: 'Передняя левая дверь', doorFR: 'Передняя правая дверь', doorRL: 'Задняя левая дверь', doorRR: 'Задняя правая дверь', roof: 'Крыша', rfendL: 'Заднее левое крыло', rfendR: 'Заднее правое крыло', trunk: 'Багажник', rbump: 'Задний бампер' } },
    tint: { k: 'Тонировка', h: 'Насколько<br/><em>темнее?</em>', out: 'Снаружи', in: 'Изнутри', vlt: 'Светопропускание', facts: ['Тепла меньше на ~{h}%', 'УФ-лучей блокирует до 99%', 'Видно изнутри: {v}'], vis: { hi: 'отлично', mid: 'хорошо', lo: 'хуже ночью' }, add: 'Добавить тонировку задних стёкол в запись', note: 'Требования к лобовому и передним боковым стёклам уточним при записи. Иллюстрация.' },
    book: { k: 'Запись', h: 'Всё выбранное —<br/><em>в одной записи</em>', cls: 'Класс машины', extra: 'Добавить', day: 'День', time: 'Во сколько пригоните', car: 'Машина', carPh: 'Марка и модель', name: 'Имя', namePh: 'Как к вам обращаться', send: 'Отправить запись в WhatsApp', sum: 'В записи', none: 'Пока ничего — выберите плёнку, тонировку или услугу', total: 'Итого', needS: 'Выберите хоть что-нибудь', needT: 'Выберите время', needN: 'Напишите имя', noslot: 'Свободных боксов нет', ppfL: 'Бронеплёнка: {l}', tintL: 'Тонировка задних стёкол, {v}%', msg: 'Здравствуйте! Запись в «Блеск»:\nМашина: {car} ({cls})\n{l}\nКогда пригоню: {w}\nИтого: {sum}\nИмя: {n}' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], today: 'сегодня', tmr: 'завтра',
    foot: '«Блеск Pro» · концепт сайта детейлинга (уровень «Премиум») · бренд выдуман, фото — Pexels, цены — пример',
  },
  kz: {
    meta: { title: 'Блеск Pro — Астанадағы детейлинг' },
    nav: { ppf: 'Бронепленка', tint: 'Тонировка', book: 'Жазылу', cta: 'Қорғанысты жинау' },
    hero: { k: '«Блеск» детейлингі · Астана', m: 'Жылтыр', hint: 'Айналдыр — жылтыратамыз', w: ['Көлігіңіз<br/><em>ең жақсысына лайық</em>', 'Әр<br/><em>бөлшек</em>', 'Өрмек —<br/><em>өткенде</em>', 'Көбік · ағын ·<br/><em>жылтыр</em>', '<em>Жаңадай</em>'] },
    ppf: { k: 'Бронепленка', h: 'Соққы тиетін<br/><em>жерді қорға</em>', pre: { impact: 'Соққы аймағы', front: 'Толық алды', full: 'Бүкіл кузов' }, tip: 'Кузов бөлшектерін басыңыз', sel: 'Таңдалған бөлшек: {n}', total: 'Пленка', time: 'Жұмыс мерзімі: {d} күн', empty: 'Бөлшектерді не дайын пакетті таңдаңыз — класыңыз бойынша есептейміз.', clear: 'Тазалау', p: { fbump: 'Алдыңғы бампер', lightL: 'Сол фара', lightR: 'Оң фара', hood: 'Капот', fendL: 'Сол қанат', fendR: 'Оң қанат', mirL: 'Сол айна', mirR: 'Оң айна', doorFL: 'Алдыңғы сол есік', doorFR: 'Алдыңғы оң есік', doorRL: 'Артқы сол есік', doorRR: 'Артқы оң есік', roof: 'Төбе', rfendL: 'Артқы сол қанат', rfendR: 'Артқы оң қанат', trunk: 'Жүксалғыш', rbump: 'Артқы бампер' } },
    tint: { k: 'Тонировка', h: 'Қаншалықты<br/><em>күңгірт?</em>', out: 'Сырттан', in: 'Іштен', vlt: 'Жарық өткізу', facts: ['Жылу ~{h}%-ға аз', 'УК сәулесінің 99%-на дейін тосады', 'Іштен көріну: {v}'], vis: { hi: 'өте жақсы', mid: 'жақсы', lo: 'түнде нашарлау' }, add: 'Артқы әйнек тонировкасын жазылуға қосу', note: 'Алдыңғы және алдыңғы бүйір әйнектерге талаптарды жазылғанда нақтылаймыз. Иллюстрация.' },
    book: { k: 'Жазылу', h: 'Таңдалғанның бәрі —<br/><em>бір жазылуда</em>', cls: 'Көлік класы', extra: 'Қосу', day: 'Күн', time: 'Қашан әкелесіз', car: 'Көлік', carPh: 'Маркасы мен моделі', name: 'Атыңыз', namePh: 'Сізге қалай жүгінейік', send: 'Жазылуды WhatsApp-қа жіберу', sum: 'Жазылуда', none: 'Әзірге ештеңе — пленка, тонировка не қызмет таңдаңыз', total: 'Барлығы', needS: 'Бірдеңе таңдаңыз', needT: 'Уақытты таңдаңыз', needN: 'Атыңызды жазыңыз', noslot: 'Бос бокс жоқ', ppfL: 'Бронепленка: {l}', tintL: 'Артқы әйнек тонировкасы, {v}%', msg: 'Сәлеметсіз бе! «Блеск»-ке жазылу:\nКөлік: {car} ({cls})\n{l}\nҚашан әкелемін: {w}\nБарлығы: {sum}\nАтым: {n}' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'], today: 'бүгін', tmr: 'ертең',
    foot: '«Блеск Pro» · детейлинг сайтының концепті («Премиум» деңгейі) · бренд ойдан шығарылған, фото — Pexels, бағалар — мысал',
  },
  en: {
    meta: { title: 'Blesk Pro — car detailing in Astana' },
    nav: { ppf: 'Paint film', tint: 'Tint', book: 'Booking', cta: 'Build protection' },
    hero: { k: 'Blesk detailing · Astana', m: 'Gloss', hint: 'Scroll — we’ll polish it', w: ['Your car deserves<br/><em>the best</em>', 'Every<br/><em>detail</em>', 'Swirls —<br/><em>gone</em>', 'Foam · rinse ·<br/><em>shine</em>', 'Like<br/><em>new</em>'] },
    ppf: { k: 'Paint protection film', h: 'Protect what<br/><em>takes the hits</em>', pre: { impact: 'Impact zone', front: 'Full front', full: 'Whole car' }, tip: 'Tap the body panels', sel: 'Panels selected: {n}', total: 'Film', time: 'Turnaround: {d} days', empty: 'Pick panels or a ready package — we’ll price it for your car class.', clear: 'Reset', p: { fbump: 'Front bumper', lightL: 'Left headlight', lightR: 'Right headlight', hood: 'Hood', fendL: 'Left fender', fendR: 'Right fender', mirL: 'Left mirror', mirR: 'Right mirror', doorFL: 'Front left door', doorFR: 'Front right door', doorRL: 'Rear left door', doorRR: 'Rear right door', roof: 'Roof', rfendL: 'Rear left quarter', rfendR: 'Rear right quarter', trunk: 'Trunk', rbump: 'Rear bumper' } },
    tint: { k: 'Window tint', h: 'How much<br/><em>darker?</em>', out: 'Outside', in: 'Inside', vlt: 'Light transmission', facts: ['~{h}% less heat', 'Blocks up to 99% of UV', 'Visibility from inside: {v}'], vis: { hi: 'excellent', mid: 'good', lo: 'worse at night' }, add: 'Add rear window tint to the booking', note: 'We’ll confirm the rules for the windscreen and front side windows when booking. Illustration.' },
    book: { k: 'Booking', h: 'Everything you picked —<br/><em>in one booking</em>', cls: 'Car class', extra: 'Add', day: 'Day', time: 'Drop-off time', car: 'Car', carPh: 'Make and model', name: 'Name', namePh: 'How should we address you', send: 'Send booking to WhatsApp', sum: 'In the booking', none: 'Nothing yet — pick film, tint or a service', total: 'Total', needS: 'Pick something first', needT: 'Pick a time', needN: 'Enter your name', noslot: 'No free bays', ppfL: 'PPF: {l}', tintL: 'Rear window tint, {v}%', msg: 'Hello! Booking at Blesk:\nCar: {car} ({cls})\n{l}\nDrop-off: {w}\nTotal: {sum}\nName: {n}' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], today: 'today', tmr: 'tomorrow',
    foot: 'Blesk Pro · car detailing website concept (Premium level) · fictional brand, photos — Pexels, sample prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Блеск');
levelBar(i18n, 'blesk', 'premium');
const L = () => LI[i18n.lang];
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tm) => lenis.raf(tm * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ================= полировка =================
let wI = -1;
function polish(p) {
  const k = Math.min(1, p / 0.85);
  $('#swirlR').setAttribute('opacity', (0.55 * (1 - k)).toFixed(3));
  $('#dull').setAttribute('opacity', (0.45 * (1 - k)).toFixed(3));
  $('#sweepR').setAttribute('x', (-300 + p * 1300).toFixed(0));
  $('#sweepR').setAttribute('opacity', (0.25 + k * 0.6).toFixed(2));
  // машинка идёт волной по кузову
  const x = 120 + ((p * 4) % 1) * 560 * (Math.floor(p * 4) % 2 ? -1 : 1) + (Math.floor(p * 4) % 2 ? 560 : 0);
  const y = 150 + Math.sin(p * 30) * 18;
  $('#polisher').setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)})`);
  $('#polisher').style.opacity = p > 0.02 && p < 0.88 ? 1 : 0;
  $('#gV').textContent = Math.round(32 + k * 66) + '%';
  $('#gloss').style.setProperty('--k', k);
  const i = Math.min(4, Math.floor(k * 4.999));
  if (i !== wI) { wI = i; $('#gWord').innerHTML = t('hero.w')[i]; if (!reduce) gsap.fromTo('#gWord', { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }); }
}
if (!reduce) ScrollTrigger.create({ trigger: '#gloss', start: 'top top', end: '+=200%', pin: true, scrub: true, onUpdate: (s) => polish(s.progress) });
polish(reduce ? 1 : 0);
let paint = 0;
function renderPaints() {
  $('#paints').innerHTML = PAINTS.map(([a, b], i) => `<button type="button" class="${paint === i ? 'on' : ''}" data-paint="${i}" style="--a:${a};--b:${b}" aria-label="color ${i + 1}"></button>`).join('');
}
$('#paints').addEventListener('click', (e) => {
  const b = e.target.closest('[data-paint]');
  if (!b) return;
  paint = +b.dataset.paint;
  gsap.to('#p0', { attr: { 'stop-color': PAINTS[paint][0] }, duration: 0.6 });
  gsap.to('#p1', { attr: { 'stop-color': PAINTS[paint][1] }, duration: 0.6 });
  renderPaints();
});

// ================= бронеплёнка =================
const sel = new Set(PRE.impact);
let cls = 'sedan', hot = null;
const kCls = () => CLS.find((c) => c.id === cls).k;
const ppfSum = () => [...sel].reduce((a, id) => a + r500(ALLP.find((x) => x[0] === id)[2] * kCls()), 0);
const curPre = () => Object.keys(PRE).find((p) => PRE[p].length === sel.size && PRE[p].every((x) => sel.has(x)));
function drawTop() {
  const glass = ['M70 170 L190 170 L178 214 L82 214 Z', 'M82 332 L178 332 L188 372 L72 372 Z'];
  const wheels = [[22, 92], [22, 386], [222, 92], [222, 386]];
  $('#carTop').innerHTML = `<rect x="20" y="20" width="220" height="490" rx="90" fill="#0a0f0a" opacity=".001"/>` +
    wheels.map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="60" rx="6" fill="#222" />`).join('') +
    ALLP.map(([id, d]) => `<path class="pnl${sel.has(id) ? ' on' : ''}${hot === id ? ' hot' : ''}" data-p="${id}" d="${d}" />`).join('') +
    glass.map((d) => `<path d="${d}" fill="#0d1a22" stroke="#2a3a44" stroke-width="2" />`).join('');
}
function renderPPF() {
  $('#presets').innerHTML = Object.keys(PRE).map((p) => `<button type="button" class="${curPre() === p ? 'on' : ''}" data-pre="${p}">${t('ppf.pre.' + p)}</button>`).join('');
  drawTop();
  $('#tip').textContent = hot ? t('ppf.p.' + hot) : t('ppf.tip');
  const list = [...sel];
  $('#pInfo').innerHTML = list.length
    ? `<p class="lbl">${fill(t('ppf.sel'), { n: list.length })}</p><ul>${list.map((id) => `<li><span>${t('ppf.p.' + id)}</span><b>${money(r500(ALLP.find((x) => x[0] === id)[2] * kCls()))}</b><button type="button" data-rm="${id}" aria-label="×">×</button></li>`).join('')}</ul>
      <div class="ptot"><span>${t('ppf.total')} · ${CLS.find((c) => c.id === cls).n[L()]}</span><b id="ppfT">${money(ppfSum())}</b></div><p class="time">${fill(t('ppf.time'), { d: Math.max(1, Math.ceil(list.length / 6)) })}</p>
      <div class="row"><a class="btn" href="#book">${t('nav.book')} →</a><button type="button" class="btn ghost" data-clear>${t('ppf.clear')}</button></div>`
    : `<p class="empty">${t('ppf.empty')}</p>`;
  renderBook();
}
$('#ppf').addEventListener('click', (e) => {
  const b = e.target.closest('[data-p],[data-pre],[data-rm],[data-clear]');
  if (!b) return;
  const d = b.dataset;
  if (d.p) sel.has(d.p) ? sel.delete(d.p) : sel.add(d.p);
  if (d.pre) { sel.clear(); PRE[d.pre].forEach((x) => sel.add(x)); }
  if (d.rm) sel.delete(d.rm);
  if (d.clear != null) sel.clear();
  renderPPF();
  if (d.p) gsap.fromTo(`.pnl[data-p="${d.p}"]`, { scale: 0.92, transformOrigin: 'center', transformBox: 'fill-box' }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' });
  if (!reduce) gsap.fromTo('#ppfT', { scale: 1.15 }, { scale: 1, duration: 0.4 });
});
$('#carTop').addEventListener('pointerover', (e) => { const p = e.target.closest('[data-p]'); if (p && p.dataset.p !== hot) { hot = p.dataset.p; $('#tip').textContent = t('ppf.p.' + hot); $$('.pnl').forEach((x) => x.classList.toggle('hot', x.dataset.p === hot)); } });
$('#carTop').addEventListener('pointerleave', () => { hot = null; $('#tip').textContent = t('ppf.tip'); $$('.pnl').forEach((x) => x.classList.remove('hot')); });

// ================= тонировка =================
const vlt = $('#vlt');
function renderTint() {
  const v = +vlt.value;
  $('#vltV').textContent = v + '%';
  $('#tOut').style.opacity = ((100 - v) / 100) * 0.95;
  $('#tIn').style.opacity = ((100 - v) / 100) * 0.7;
  const heat = Math.round(30 + (70 - v) * 0.6);
  const vis = v >= 35 ? 'hi' : v >= 20 ? 'mid' : 'lo';
  const f = t('tint.facts');
  $('#tFacts').innerHTML = `<p>☀ ${fill(f[0], { h: heat })}</p><p>🛡 ${f[1]}</p><p>👁 ${fill(f[2], { v: t('tint.vis.' + vis) })}</p>`;
  renderBook();
}
vlt.addEventListener('input', renderTint);
$('#tOn').addEventListener('change', renderBook);

// ================= запись =================
const ex = new Set();
const EXTRA = ['dwash', 'polish', 'cer', 'dry'];
const bk = { day: 0, h: null };
const days = () => nextDays(7);
const dayLabel = (i) => (i === 0 ? t('today') : i === 1 ? t('tmr') : `${t('days')[days()[i].getDay()]} ${days()[i].getDate()}`);
function slots() {
  const d = days()[bk.day];
  const now = az();
  return Array.from({ length: 10 }, (_, i) => 9 + i).map((h) => ({ h, free: !(bk.day === 0 && h <= now.getHours()) && [0, 1].some((b) => !busy(`bay${b}|${dayKey(d)}|${h}`, 55)) }));
}
function lines() {
  const out = [];
  if (sel.size) out.push([fill(t('book.ppfL'), { l: [...sel].map((id) => t('ppf.p.' + id)).join(', ') }), ppfSum()]);
  if ($('#tOn').checked) out.push([fill(t('book.tintL'), { v: vlt.value }), r500(SVC.find((s) => s.id === 'tint').p * kCls())]);
  ex.forEach((id) => { const s = SVC.find((x) => x.id === id); out.push([s.n[L()], r500(s.p * kCls())]); });
  return out;
}
function renderBook() {
  if (!$('#bCls')) return;
  $('#bCls').innerHTML = CLS.map((c) => `<button type="button" class="${cls === c.id ? 'on' : ''}" data-cls="${c.id}">${c.n[L()]}</button>`).join('');
  $('#bEx').innerHTML = EXTRA.map((id) => { const s = SVC.find((x) => x.id === id); return `<button type="button" class="chip${ex.has(id) ? ' on' : ''}" data-ex="${id}">${s.n[L()]} <small>${money(r500(s.p * kCls()))}</small></button>`; }).join('');
  $('#bDay').innerHTML = days().map((_, i) => `<button type="button" class="chip${bk.day === i ? ' on' : ''}" data-day="${i}">${dayLabel(i)}</button>`).join('');
  const sl = slots();
  if (bk.h != null && !sl.find((x) => x.h === bk.h && x.free)) bk.h = null;
  $('#bTime').innerHTML = sl.some((x) => x.free) ? sl.map((x) => `<button type="button" class="slot${x.free ? '' : ' off'}${bk.h === x.h ? ' on' : ''}" data-h="${x.h}" ${x.free ? '' : 'disabled'}>${x.h}:00</button>`).join('') : `<p class="empty">${t('book.noslot')}</p>`;
  const ls = lines();
  $('#bSum').innerHTML = `<p class="lbl">${t('book.sum')}</p>${ls.length ? `<ul>${ls.map(([n, p]) => `<li><span>${n}</span><b>${money(p)}</b></li>`).join('')}</ul><div class="ptot"><span>${t('book.total')}</span><b>${money(ls.reduce((a, x) => a + x[1], 0))}</b></div>` : `<p class="empty">${t('book.none')}</p>`}
    <svg viewBox="0 0 260 520" class="mini">${$('#carTop').innerHTML}</svg>`;
}
$('#book').addEventListener('click', (e) => {
  const b = e.target.closest('[data-cls],[data-ex],[data-day],[data-h],#bSend');
  if (!b) return;
  const d = b.dataset;
  if (d.cls) { cls = d.cls; renderPPF(); return; }
  if (d.ex) ex.has(d.ex) ? ex.delete(d.ex) : ex.add(d.ex);
  if (d.day != null) bk.day = +d.day;
  if (d.h != null) bk.h = +d.h;
  if (b.id === 'bSend') {
    const ls = lines();
    if (!ls.length) return toast(t('book.needS'));
    if (bk.h == null) return toast(t('book.needT'));
    const n = $('#bName').value.trim();
    if (!n) { $('#bName').focus(); return toast(t('book.needN')); }
    window.open(wa(CONTACT.whatsapp, fill(t('book.msg'), { car: $('#bCar').value.trim() || '—', cls: CLS.find((c) => c.id === cls).n[L()], l: ls.map(([x, p]) => `• ${x} — ${money(p)}`).join('\n'), w: `${dayLabel(bk.day)}, ${bk.h}:00`, sum: money(ls.reduce((a, x) => a + x[1], 0)), n })), '_blank', 'noopener');
    return;
  }
  renderBook();
});

function renderAll() {
  $('#gWord').innerHTML = t('hero.w')[Math.max(0, wI)];
  renderPaints();
  renderPPF();
  renderTint();
}
i18n.on(renderAll);
i18n.apply();

$$('.sec h2, .sec .kick, .ppf, .tint, .bk').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
