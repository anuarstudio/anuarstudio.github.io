// ARAI Atelier — уровень «Премиум»: портрет преображается при скролле (цвет волос, ресницы, румянец, губы, сияние),
// примерочная (цвет волос, губ, ногтей и форма ногтей на руке) — из выбора собирается список услуг и цена,
// план «готова к выходу»: время события → расписание процедур в обратном порядке, запись в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, nextDays, toast } from '../../shared/kit.js';
import { SVC, LI } from '../arai-start/data.js';
import { createLook } from './look.js';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = (id) => SVC.find((s) => s.id === id);
const HAIRS = [['nat', '#3b2418', '#22140d'], ['choc', '#6b3a22', '#3e1f10'], ['honey', '#c98a3c', '#8a5520'], ['blond', '#e9cf95', '#c4a160'], ['rose', '#d98a9a', '#9c4f63'], ['plum', '#6b2d5c', '#3a1233']];
const LIPS = [['nude', '#c9877a'], ['rose', '#e0607a'], ['red', '#c81d3a'], ['berry', '#8e2552'], ['coral', '#ff6f5e']];
const NAILS = [['milk', '#f4ece6'], ['red', '#c81d3a'], ['pink', '#ff8fb8'], ['plum', '#6b2d5c'], ['black', '#1d1418'], ['gold', '#e8b04b']];
const EXTRAS = ['brow', 'lash', 'style', 'clean'];
const EVENTS = { wed: ['bride', 'tone', 'mani', 'style'], party: ['eve', 'style', 'mani'], photo: ['eve', 'brow', 'lash'], date: ['mani', 'brow', 'style'] };

const T = {
  ru: {
    meta: { title: 'ARAI Atelier — салон красоты в Астане' },
    nav: { try: 'Примерочная', event: 'К событию', cta: 'Примерить образ' },
    hero: { k: 'ARAI Atelier · Астана', hint: 'Листай — преобразим', caps: ['Утро.<br/><em>Просто вы</em>', 'Цвет<br/><em>волос</em>', 'Брови<br/><em>и ресницы</em>', 'Румянец<br/><em>и губы</em>', 'Готова<br/><em>сиять</em>'], st: ['Окрашивание', 'Ламинирование ресниц', 'Макияж', 'Финальный штрих'] },
    try: { k: 'Примерочная', h: 'Примерьте образ —<br/><em>до записи</em>', hair: 'Цвет волос', lips: 'Губы', nails: 'Ногти', shape: 'Форма ногтей', extra: 'Добавить', look: 'Ваш образ', none: 'Выберите что-нибудь — услуги появятся здесь', total: 'Итого', min: 'мин', go: 'Записаться на этот образ', note: 'Иллюстрация — мастер подберёт оттенок под вас.', msg: 'Здравствуйте! Хочу образ в ARAI:\n{l}\nВолосы: {h}, губы: {lp}, ногти: {n} ({s})\nИтого ~{t}' },
    hair: { nat: 'Натуральный', choc: 'Шоколад', honey: 'Мёд', blond: 'Блонд', rose: 'Розовое золото', plum: 'Слива' },
    lip: { nude: 'Нюд', rose: 'Роза', red: 'Красный', berry: 'Ягода', coral: 'Коралл' },
    nail: { milk: 'Молочный', red: 'Красный', pink: 'Розовый', plum: 'Слива', black: 'Чёрный', gold: 'Золото' },
    shape: { round: 'Овал', almond: 'Миндаль', square: 'Квадрат' },
    ev: { k: 'К событию', h: 'Готова<br/><em>к выходу</em>', type: 'Событие', t: { wed: 'Свадьба', party: 'Вечеринка', photo: 'Фотосессия', date: 'Свидание' }, day: 'День', out: 'Выход из салона в', plan: 'Ваш план', start: 'Приходите к {t}', go: 'Забронировать этот план', needN: 'Напишите имя', name: 'Имя', namePh: 'Как к вам обращаться', early: 'Начать нужно раньше 9:00 — выберите выход позже', msg: 'Здравствуйте! Хочу к событию «{e}» в ARAI, {d}:\n{l}\nВыйти нужно в {o}\nИтого ~{t}\nИмя: {n}', today: 'Сегодня', tmr: 'Завтра' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    foot: 'ARAI Atelier · концепт сайта салона красоты (уровень «Премиум») · бренд выдуман, иллюстрации и цены — пример',
  },
  kz: {
    meta: { title: 'ARAI Atelier — Астанадағы сұлулық салоны' },
    nav: { try: 'Киіп көру', event: 'Іс-шараға', cta: 'Образды көру' },
    hero: { k: 'ARAI Atelier · Астана', hint: 'Айналдыр — өзгертеміз', caps: ['Таң.<br/><em>Жай ғана сіз</em>', 'Шаш<br/><em>түсі</em>', 'Қас<br/><em>пен кірпік</em>', 'Ұялу<br/><em>мен ерін</em>', 'Жарқырауға<br/><em>дайын</em>'], st: ['Бояу', 'Кірпік ламинациясы', 'Макияж', 'Соңғы штрих'] },
    try: { k: 'Киіп көру', h: 'Образды көріңіз —<br/><em>жазылғанға дейін</em>', hair: 'Шаш түсі', lips: 'Ерін', nails: 'Тырнақ', shape: 'Тырнақ пішіні', extra: 'Қосу', look: 'Сіздің образ', none: 'Бірдеңе таңдаңыз — қызметтер осында шығады', total: 'Барлығы', min: 'мин', go: 'Осы образға жазылу', note: 'Иллюстрация — шебер сізге реңкті таңдайды.', msg: 'Сәлеметсіз бе! ARAI-да образ керек:\n{l}\nШаш: {h}, ерін: {lp}, тырнақ: {n} ({s})\nБарлығы ~{t}' },
    hair: { nat: 'Табиғи', choc: 'Шоколад', honey: 'Бал', blond: 'Блонд', rose: 'Қызғылт алтын', plum: 'Қара өрік' },
    lip: { nude: 'Нюд', rose: 'Раушан', red: 'Қызыл', berry: 'Жидек', coral: 'Маржан' },
    nail: { milk: 'Сүтті', red: 'Қызыл', pink: 'Қызғылт', plum: 'Қара өрік', black: 'Қара', gold: 'Алтын' },
    shape: { round: 'Сопақ', almond: 'Бадам', square: 'Шаршы' },
    ev: { k: 'Іс-шараға', h: 'Шығуға<br/><em>дайын</em>', type: 'Іс-шара', t: { wed: 'Үйлену той', party: 'Кеш', photo: 'Фотосессия', date: 'Кездесу' }, day: 'Күн', out: 'Салоннан шығу', plan: 'Сіздің жоспар', start: '{t}-ге келіңіз', go: 'Осы жоспарды брондау', needN: 'Атыңызды жазыңыз', name: 'Атыңыз', namePh: 'Сізге қалай жүгінейік', early: '9:00-ден ерте бастау керек — кешірек шығуды таңдаңыз', msg: 'Сәлеметсіз бе! ARAI-да «{e}» іс-шарасына, {d}:\n{l}\nШығу уақыты {o}\nБарлығы ~{t}\nАтым: {n}', today: 'Бүгін', tmr: 'Ертең' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'],
    foot: 'ARAI Atelier · сұлулық салоны сайтының концепті («Премиум» деңгейі) · бренд ойдан шығарылған, иллюстрациялар мен бағалар — мысал',
  },
  en: {
    meta: { title: 'ARAI Atelier — beauty salon in Astana' },
    nav: { try: 'Try-on', event: 'For an event', cta: 'Try a look' },
    hero: { k: 'ARAI Atelier · Astana', hint: 'Scroll — the makeover begins', caps: ['Morning.<br/><em>Just you</em>', 'Hair<br/><em>colour</em>', 'Brows<br/><em>& lashes</em>', 'Blush<br/><em>& lips</em>', 'Ready<br/><em>to glow</em>'], st: ['Colour', 'Lash lift', 'Make-up', 'Final touch'] },
    try: { k: 'Try-on', h: 'Try the look —<br/><em>before booking</em>', hair: 'Hair colour', lips: 'Lips', nails: 'Nails', shape: 'Nail shape', extra: 'Add', look: 'Your look', none: 'Pick something — services will appear here', total: 'Total', min: 'min', go: 'Book this look', note: 'An illustration — your specialist will match the shade to you.', msg: 'Hello! I’d like a look at ARAI:\n{l}\nHair: {h}, lips: {lp}, nails: {n} ({s})\nTotal ~{t}' },
    hair: { nat: 'Natural', choc: 'Chocolate', honey: 'Honey', blond: 'Blonde', rose: 'Rose gold', plum: 'Plum' },
    lip: { nude: 'Nude', rose: 'Rose', red: 'Red', berry: 'Berry', coral: 'Coral' },
    nail: { milk: 'Milky', red: 'Red', pink: 'Pink', plum: 'Plum', black: 'Black', gold: 'Gold' },
    shape: { round: 'Oval', almond: 'Almond', square: 'Square' },
    ev: { k: 'For an event', h: 'Ready<br/><em>to go out</em>', type: 'Event', t: { wed: 'Wedding', party: 'Party', photo: 'Photo shoot', date: 'Date night' }, day: 'Day', out: 'Leave the salon at', plan: 'Your plan', start: 'Arrive at {t}', go: 'Book this plan', needN: 'Enter your name', name: 'Name', namePh: 'How should we address you', early: 'You’d need to start before 9:00 — pick a later time', msg: 'Hello! Getting ready for “{e}” at ARAI, {d}:\n{l}\nNeed to leave at {o}\nTotal ~{t}\nName: {n}', today: 'Today', tmr: 'Tomorrow' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    foot: 'ARAI Atelier · beauty salon website concept (Premium level) · fictional brand, sample illustrations and prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'ARAI');
levelBar(i18n, 'arai', 'premium');
const L = () => LI[i18n.lang];
const hm = (m) => `${Math.floor(m / 60)}:${String(Math.round(m % 60)).padStart(2, '0')}`;
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tm) => lenis.raf(tm * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ================= преображение =================
const hero = createLook($('#heroFace'), null, 'h');
const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) + (parseInt(b.slice(i, i + 2), 16) - parseInt(a.slice(i, i + 2), 16)) * k).toString(16).padStart(2, '0')).join('');
let capI = -1;
function glow(p) {
  const k = Math.min(1, p / 0.9);
  const seg = (a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
  const h = seg(0.1, 0.3);
  hero.set({ hair: [mix('#3b2418', '#c98a3c', h), mix('#22140d', '#8a5520', h)], lash: seg(0.3, 0.5), blush: seg(0.5, 0.65) * 0.55, lips: mix('#c9877a', '#e0607a', seg(0.55, 0.7)), glow: seg(0.75, 0.95) });
  $('#glow').style.setProperty('--k', k);
  const i = k < 0.1 ? 0 : k < 0.3 ? 1 : k < 0.5 ? 2 : k < 0.75 ? 3 : 4;
  if (i !== capI) {
    capI = i;
    $('#gCap').innerHTML = t('hero.caps')[i];
    $$('#gSteps li').forEach((li, j) => li.classList.toggle('on', j < i));
    if (!reduce) gsap.fromTo('#gCap', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
  }
}
if (!reduce) ScrollTrigger.create({ trigger: '#glow', start: 'top top', end: '+=200%', pin: true, scrub: true, onUpdate: (s) => glow(s.progress) });

// ================= примерочная =================
const tryL = createLook($('#tryFace'), $('#tryHand'), 't');
const lk = { hair: 'nat', lips: 'nude', nails: 'milk', shape: 'almond', extra: new Set(['brow']) };
function lookServices() {
  const out = [];
  if (lk.hair !== 'nat') out.push(['blond', 'rose', 'plum'].includes(lk.hair) ? 'airt' : 'tone');
  if (lk.lips !== 'nude') out.push('eve');
  if (lk.nails) out.push('mani');
  lk.extra.forEach((x) => out.push(x));
  return [...new Set(out)];
}
function renderTry() {
  const sw = (id, arr, key, lbl) => ($(id).innerHTML = arr.map(([k, a]) => `<button type="button" class="${lk[key] === k ? 'on' : ''}" data-k="${key}" data-v="${k}" style="--c:${a}" title="${t(lbl + '.' + k)}"><i></i><span>${t(lbl + '.' + k)}</span></button>`).join(''));
  sw('#sHair', HAIRS, 'hair', 'hair');
  sw('#sLips', LIPS, 'lips', 'lip');
  sw('#sNails', NAILS, 'nails', 'nail');
  $('#sShape').innerHTML = ['round', 'almond', 'square'].map((s) => `<button type="button" class="${lk.shape === s ? 'on' : ''}" data-k="shape" data-v="${s}">${t('shape.' + s)}</button>`).join('');
  $('#sExtra').innerHTML = EXTRAS.map((x) => `<button type="button" class="chip${lk.extra.has(x) ? ' on' : ''}" data-x="${x}">${S(x).n[L()]}</button>`).join('');
  const hr = HAIRS.find((h) => h[0] === lk.hair);
  tryL.set({ hair: [hr[1], hr[2]], lips: LIPS.find((l) => l[0] === lk.lips)[1], nails: NAILS.find((n) => n[0] === lk.nails)[1], shape: lk.shape, lash: lk.extra.has('lash') ? 1 : 0, blush: lk.lips !== 'nude' ? 0.45 : 0, glow: lk.extra.has('clean') ? 0.6 : 0 });
  const svcs = lookServices();
  const total = svcs.reduce((a, id) => a + S(id).p, 0);
  const mins = svcs.reduce((a, id) => a + S(id).min, 0);
  const msg = fill(t('try.msg'), { l: svcs.map((id) => `• ${S(id).n[L()]}`).join('\n'), h: t('hair.' + lk.hair), lp: t('lip.' + lk.lips), n: t('nail.' + lk.nails), s: t('shape.' + lk.shape).toLowerCase(), t: money(total) });
  $('#look').innerHTML = `<p class="lbl">${t('try.look')}</p><ul>${svcs.map((id) => `<li><span>${S(id).n[L()]}</span><b>${money(S(id).p)}</b></li>`).join('')}</ul><div class="lt"><span>${t('try.total')} · ~${hm(mins).replace(':00', ' ч')}</span><b id="lookT">${money(total)}</b></div><a class="btn full" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, msg)}">${t('try.go')}</a><p class="note">${t('try.note')}</p>`;
}
$('#try').addEventListener('click', (e) => {
  const b = e.target.closest('[data-k],[data-x]');
  if (!b) return;
  if (b.dataset.k) lk[b.dataset.k] = b.dataset.v;
  if (b.dataset.x) lk.extra.has(b.dataset.x) ? lk.extra.delete(b.dataset.x) : lk.extra.add(b.dataset.x);
  renderTry();
  if (!reduce) { gsap.fromTo('#lookT', { scale: 1.15 }, { scale: 1, duration: 0.4 }); if (b.dataset.k === 'nails' || b.dataset.k === 'shape') gsap.fromTo('#tryHand .nails path', { scale: 0.7, transformOrigin: 'center', transformBox: 'fill-box' }, { scale: 1, duration: 0.5, stagger: 0.05, ease: 'back.out(3)' }); }
});

// ================= к событию =================
const ev = { type: 'party', day: 1 };
const days = () => nextDays(7);
const dayLabel = (i) => (i === 0 ? t('ev.today') : i === 1 ? t('ev.tmr') : `${t('days')[days()[i].getDay()]} ${days()[i].getDate()}`);
function renderEvent() {
  $('#eType').innerHTML = Object.keys(EVENTS).map((k) => `<button type="button" class="chip${ev.type === k ? ' on' : ''}" data-et="${k}">${t('ev.t.' + k)}</button>`).join('');
  $('#eDay').innerHTML = days().map((_, i) => `<button type="button" class="chip${ev.day === i ? ' on' : ''}" data-ed="${i}">${dayLabel(i)}</button>`).join('');
  const out = +$('#eOut').value * 60;
  $('#eOutV').textContent = hm(out);
  // обратный отсчёт: последняя процедура заканчивается к выходу; укладка и макияж — ближе к выходу
  const order = [...EVENTS[ev.type]].sort((a, b) => ['tone', 'mani', 'brow', 'lash', 'eve', 'bride', 'style'].indexOf(a) - ['tone', 'mani', 'brow', 'lash', 'eve', 'bride', 'style'].indexOf(b));
  let cur = out;
  const steps = order.slice().reverse().map((id) => { const s = S(id); cur -= s.min; return { s, from: cur }; }).reverse();
  const total = steps.reduce((a, x) => a + x.s.p, 0);
  const early = steps[0].from < 9 * 60;
  const l = steps.map((x) => `• ${hm(x.from)} — ${x.s.n[L()]}`).join('\n');
  $('#eTl').innerHTML = `<p class="lbl">${t('ev.plan')}</p><p class="arrive">${early ? t('ev.early') : fill(t('ev.start'), { t: hm(steps[0].from) })}</p>
    <ol>${steps.map((x) => `<li><b>${hm(x.from)}</b><span>${x.s.n[L()]}</span><em>${x.s.min} ${t('try.min')}</em></li>`).join('')}<li class="out"><b>${hm(out)}</b><span>✦ ${t('ev.t.' + ev.type)}</span></li></ol>
    <div class="lt"><span>${t('try.total')}</span><b>${money(total)}</b></div>
    <button type="button" class="btn full" id="eSend" ${early ? 'disabled' : ''} data-msg="${encodeURIComponent(l)}" data-total="${total}">${t('ev.go')}</button>`;
}
$('#event').addEventListener('click', (e) => {
  const b = e.target.closest('[data-et],[data-ed],#eSend');
  if (!b) return;
  if (b.dataset.et) ev.type = b.dataset.et;
  if (b.dataset.ed != null) ev.day = +b.dataset.ed;
  if (b.id === 'eSend') {
    const n = $('#eName').value.trim();
    if (!n) { $('#eName').focus(); return toast(t('ev.needN')); }
    window.open(wa(CONTACT.whatsapp, fill(t('ev.msg'), { e: t('ev.t.' + ev.type), d: dayLabel(ev.day).toLowerCase(), l: decodeURIComponent(b.dataset.msg), o: $('#eOutV').textContent, t: money(+b.dataset.total), n })), '_blank', 'noopener');
    return;
  }
  renderEvent();
  if (!reduce) gsap.from('#eTl li', { x: 20, opacity: 0, stagger: 0.06, duration: 0.4 });
});
$('#eOut').addEventListener('input', renderEvent);

function renderAll() {
  $('#gSteps').innerHTML = t('hero.st').map((s) => `<li>${s}</li>`).join('');
  capI = -1;
  glow(reduce ? 1 : ScrollTrigger.getAll()[0]?.progress || 0);
  renderTry();
  renderEvent();
}
i18n.on(renderAll);
i18n.apply();

$$('.sec h2, .sec .kick, .tryon, .event').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
