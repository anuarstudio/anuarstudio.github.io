// ШЕБЕР Pro — уровень «Премиум»: изометрическая квартира строится при скролле (стены растут, пол, покраска,
// мебель падает сверху, неделя 1 → 9), планировщик отделки по комнатам (пол, стены, цвет) с живой 3D-картинкой
// и сметой, график работ по датам от выбранного старта, заявка в WhatsApp.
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
import { LI } from '../sheber-start/data.js';
import { draw, ROOMS, VIEWBOX } from './iso.js';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BASE = 30000; // черновые работы, ₸/м²
const FLOORS = [['lam', 9000, '#c9a074'], ['parq', 16000, '#9c6b43'], ['tile', 14000, '#d9dde2'], ['vinyl', 11000, '#b8a28a']];
const WALLS = [['paint', 7000], ['paper', 6000], ['deco', 15000]];
const COLORS = ['#f2efe9', '#dfe8e3', '#e8dccb', '#cdd9ee', '#f3d9d4', '#ffd75a'];

const T = {
  ru: {
    meta: { title: 'ШЕБЕР Pro — ремонт квартир в Астане' },
    nav: { plan: 'Планировщик', gantt: 'График', cta: 'Спланировать ремонт' },
    hero: { k: 'ШЕБЕР · ремонт квартир · Астана', week: 'Неделя', hint: 'Листай — построим', st: ['Голый бетон', 'Возводим стены', 'Стелем полы', 'Красим стены', 'Заезжайте!'] },
    plan: { k: 'Планировщик', h: 'Выберите отделку<br/><em>для каждой комнаты</em>', tip: 'Нажимайте на комнаты на плане', floor: 'Пол', wall: 'Стены', color: 'Цвет стен', room: 'Комната', area: '{a} м²', sum: 'Комната', all: 'Вся квартира', base: 'Черновые работы', fin: 'Отделка' },
    rm: { living: 'Гостиная', bed: 'Спальня', kitchen: 'Кухня', bath: 'Санузел', hall: 'Прихожая' },
    fl: { lam: 'Ламинат', parq: 'Паркет', tile: 'Плитка', vinyl: 'Кварцвинил' },
    wl: { paint: 'Покраска', paper: 'Обои', deco: 'Декор-штукатурка' },
    gantt: { k: 'График', h: 'Когда будет<br/><em>готово</em>', start: 'Старт работ', st: ['Демонтаж', 'Электрика и сантехника', 'Стяжка и штукатурка', 'Плитка и полы', 'Стены и потолки', 'Двери, сантехника, свет', 'Уборка и приёмка'], total: 'Итого работы', ready: 'Готово примерно к {d}', namePh: 'Ваше имя', send: 'Отправить план в WhatsApp', needN: 'Напишите имя', msg: 'Здравствуйте! План ремонта с сайта ШЕБЕР:\n{r}\nИтого работы ~{t}\nСтарт: {s}, готово ~{e}\nИмя: {n}\nХочу бесплатный замер.' },
    months: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
    foot: 'ШЕБЕР Pro · концепт сайта ремонта квартир (уровень «Премиум») · бренд выдуман, расчёт и цены — пример',
  },
  kz: {
    meta: { title: 'ШЕБЕР Pro — Астанадағы пәтер жөндеу' },
    nav: { plan: 'Жоспарлағыш', gantt: 'Кесте', cta: 'Жөндеуді жоспарлау' },
    hero: { k: 'ШЕБЕР · пәтер жөндеу · Астана', week: 'Апта', hint: 'Айналдыр — саламыз', st: ['Жалаң бетон', 'Қабырға тұрғызамыз', 'Еден төсейміз', 'Қабырға бояймыз', 'Кіре беріңіз!'] },
    plan: { k: 'Жоспарлағыш', h: 'Әр бөлмеге<br/><em>әрлеу таңдаңыз</em>', tip: 'Жоспардағы бөлмелерді басыңыз', floor: 'Еден', wall: 'Қабырға', color: 'Қабырға түсі', room: 'Бөлме', area: '{a} м²', sum: 'Бөлме', all: 'Бүкіл пәтер', base: 'Қара жұмыс', fin: 'Әрлеу' },
    rm: { living: 'Қонақ бөлме', bed: 'Жатын бөлме', kitchen: 'Ас үй', bath: 'Санторап', hall: 'Дәліз' },
    fl: { lam: 'Ламинат', parq: 'Паркет', tile: 'Плитка', vinyl: 'Кварцвинил' },
    wl: { paint: 'Бояу', paper: 'Тұсқағаз', deco: 'Декор-сылақ' },
    gantt: { k: 'Кесте', h: 'Қашан<br/><em>дайын болады</em>', start: 'Жұмыс басталуы', st: ['Бөлшектеу', 'Электр және сантехника', 'Стяжка және сылақ', 'Плитка және еден', 'Қабырға мен төбе', 'Есік, сантехника, жарық', 'Тазалау және қабылдау'], total: 'Жұмыс барлығы', ready: 'Шамамен {d} дайын', namePh: 'Атыңыз', send: 'Жоспарды WhatsApp-қа жіберу', needN: 'Атыңызды жазыңыз', msg: 'Сәлеметсіз бе! ШЕБЕР сайтынан жөндеу жоспары:\n{r}\nЖұмыс барлығы ~{t}\nБасталуы: {s}, дайын ~{e}\nАтым: {n}\nТегін өлшеу керек.' },
    months: ['қаң', 'ақп', 'нау', 'сәу', 'мам', 'мау', 'шіл', 'там', 'қыр', 'қаз', 'қар', 'жел'],
    foot: 'ШЕБЕР Pro · пәтер жөндеу сайтының концепті («Премиум» деңгейі) · бренд ойдан шығарылған, есеп пен бағалар — мысал',
  },
  en: {
    meta: { title: 'SHEBER Pro — apartment renovation in Astana' },
    nav: { plan: 'Planner', gantt: 'Schedule', cta: 'Plan a renovation' },
    hero: { k: 'SHEBER · apartment renovation · Astana', week: 'Week', hint: 'Scroll — we’ll build it', st: ['Bare concrete', 'Raising walls', 'Laying floors', 'Painting walls', 'Move in!'] },
    plan: { k: 'Planner', h: 'Pick finishes<br/><em>room by room</em>', tip: 'Tap rooms on the plan', floor: 'Floor', wall: 'Walls', color: 'Wall colour', room: 'Room', area: '{a} m²', sum: 'Room', all: 'Whole apartment', base: 'Rough work', fin: 'Finishes' },
    rm: { living: 'Living room', bed: 'Bedroom', kitchen: 'Kitchen', bath: 'Bathroom', hall: 'Hallway' },
    fl: { lam: 'Laminate', parq: 'Parquet', tile: 'Tiles', vinyl: 'Vinyl' },
    wl: { paint: 'Paint', paper: 'Wallpaper', deco: 'Decorative plaster' },
    gantt: { k: 'Schedule', h: 'When will it<br/><em>be ready</em>', start: 'Start date', st: ['Strip-out', 'Wiring & plumbing', 'Screed & plaster', 'Tiles & floors', 'Walls & ceilings', 'Doors, fixtures, lights', 'Clean & sign-off'], total: 'Labour total', ready: 'Ready around {d}', namePh: 'Your name', send: 'Send the plan to WhatsApp', needN: 'Enter your name', msg: 'Hello! Renovation plan from the SHEBER site:\n{r}\nLabour total ~{t}\nStart: {s}, ready ~{e}\nName: {n}\nI’d like a free survey.' },
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    foot: 'SHEBER Pro · apartment renovation website concept (Premium level) · fictional brand, sample estimate and prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'ШЕБЕР');
levelBar(i18n, 'sheber', 'premium');
const L = () => LI[i18n.lang];
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tm) => lenis.raf(tm * 1000));
  gsap.ticker.lagSmoothing(0);
}

// выбор отделки по комнатам
const fin = {
  living: { fl: 'parq', wl: 'paint', col: COLORS[0] },
  bed: { fl: 'lam', wl: 'paper', col: COLORS[2] },
  kitchen: { fl: 'tile', wl: 'paint', col: COLORS[1] },
  bath: { fl: 'tile', wl: 'deco', col: COLORS[3] },
  hall: { fl: 'vinyl', wl: 'paint', col: COLORS[0] },
};
const colorsOf = () => Object.fromEntries(ROOMS.map((r) => [r.id, { floor: FLOORS.find((f) => f[0] === fin[r.id].fl)[2], wall: fin[r.id].col }]));

// ================= квартира строится =================
$('#heroIso').setAttribute('viewBox', VIEWBOX);
$('#planIso').setAttribute('viewBox', VIEWBOX);
let stI = -1;
function build(p) {
  const k = Math.min(1, p / 0.9);
  const seg = (a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
  draw($('#heroIso'), { walls: seg(0.08, 0.35), floor: seg(0.35, 0.55), paint: seg(0.55, 0.72), furn: seg(0.72, 0.98) }, colorsOf(), null);
  const w = Math.max(1, Math.ceil(k * 9));
  $('#week').textContent = w;
  $('#wkBar').style.width = (k * 100).toFixed(1) + '%';
  const i = k < 0.08 ? 0 : k < 0.35 ? 1 : k < 0.55 ? 2 : k < 0.72 ? 3 : 4;
  if (i !== stI) {
    stI = i;
    $('#stage').textContent = t('hero.st')[i];
    $$('#stl li').forEach((li, j) => li.classList.toggle('on', j <= i));
    if (!reduce) gsap.fromTo('#stage', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 });
  }
}
if (!reduce) ScrollTrigger.create({ trigger: '#build', start: 'top top', end: '+=220%', pin: true, scrub: true, onUpdate: (s) => build(s.progress) });

// ================= планировщик =================
let sel = 'living';
const roomCost = (id) => {
  const r = ROOMS.find((x) => x.id === id);
  const f = FLOORS.find((x) => x[0] === fin[id].fl)[1];
  const w = WALLS.find((x) => x[0] === fin[id].wl)[1];
  const wallArea = (r.w + r.d) * 2 * 2.6 * 0.85 * (r.area / (r.w * r.d));
  return { base: BASE * r.area, fin: Math.round((f * r.area + w * wallArea) / 1000) * 1000 };
};
const totalCost = () => ROOMS.reduce((a, r) => { const c = roomCost(r.id); return a + c.base + c.fin; }, 0);
const totalArea = () => ROOMS.reduce((a, r) => a + r.area, 0);
function renderPlan() {
  draw($('#planIso'), { walls: 1, floor: 1, paint: 1, furn: 1 }, colorsOf(), sel);
  $('#rtabs').innerHTML = ROOMS.map((r) => `<button type="button" class="${sel === r.id ? 'on' : ''}" data-room="${r.id}">${t('rm.' + r.id)}</button>`).join('');
  const r = ROOMS.find((x) => x.id === sel);
  $('#rName').textContent = `${t('rm.' + sel)} · ${fill(t('plan.area'), { a: r.area })}`;
  $('#mFloor').innerHTML = FLOORS.map(([id, p, c]) => `<button type="button" class="${fin[sel].fl === id ? 'on' : ''}" data-fl="${id}"><i style="background:${c}"></i><b>${t('fl.' + id)}</b><small>${money(p)}/м²</small></button>`).join('');
  $('#mWall').innerHTML = WALLS.map(([id, p]) => `<button type="button" class="${fin[sel].wl === id ? 'on' : ''}" data-wl="${id}"><i class="w-${id}"></i><b>${t('wl.' + id)}</b><small>${money(p)}/м²</small></button>`).join('');
  $('#mCol').innerHTML = COLORS.map((c) => `<button type="button" class="${fin[sel].col === c ? 'on' : ''}" data-col="${c}" style="--c:${c}" aria-label="${c}"><i></i></button>`).join('');
  const c = roomCost(sel);
  $('#rSum').innerHTML = `<div class="kv"><span>${t('plan.base')}</span><b>${money(c.base)}</b></div><div class="kv"><span>${t('plan.fin')}</span><b>${money(c.fin)}</b></div><div class="kv big"><span>${t('plan.sum')}</span><b>${money(c.base + c.fin)}</b></div><div class="kv all"><span>${t('plan.all')} · ${totalArea()} м²</span><b id="allV">${money(totalCost())}</b></div>`;
  renderGantt();
}
$('#plan').addEventListener('click', (e) => {
  const b = e.target.closest('[data-room],[data-fl],[data-wl],[data-col]');
  if (!b) return;
  const d = b.dataset;
  if (d.room) sel = d.room;
  if (d.fl) fin[sel].fl = d.fl;
  if (d.wl) fin[sel].wl = d.wl;
  if (d.col) fin[sel].col = d.col;
  renderPlan();
  if (!d.room && !reduce) gsap.fromTo('#allV', { scale: 1.15 }, { scale: 1, duration: 0.4 });
});

// ================= график =================
const starts = () => nextDays(36).filter((d) => d.getDay() === 1).slice(0, 4);
let startI = 0;
const fmt = (d) => `${d.getDate()} ${t('months')[d.getMonth()]}`;
function renderGantt() {
  const area = totalArea();
  const tiles = ROOMS.filter((r) => ['tile'].includes(fin[r.id].fl)).reduce((a, r) => a + r.area, 0);
  const deco = ROOMS.some((r) => fin[r.id].wl === 'deco');
  // длительность этапов в днях
  const dur = [3, Math.ceil(area / 10), Math.ceil(area / 8), Math.ceil(area / 12 + tiles / 4), Math.ceil(area / 10 + (deco ? 4 : 0)), 5, 2];
  const off = [0, 2, 0, 0, -2, 0, 0]; // частичное перекрытие этапов
  let cur = 0;
  const bars = dur.map((d, i) => { const s = Math.max(0, cur + off[i]); cur = s + d; return [s, d]; });
  const totalDays = cur;
  const st = starts();
  $('#gStart').innerHTML = st.map((d, i) => `<button type="button" class="chip${startI === i ? ' on' : ''}" data-st="${i}">${fmt(d)}</button>`).join('');
  const s0 = st[startI];
  const end = new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + Math.ceil(totalDays * 7 / 6));
  $('#gChart').innerHTML = t('gantt.st').map((name, i) => {
    const [s, d] = bars[i];
    const ds = new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + Math.round(s * 7 / 6));
    return `<div class="gr"><span>${name}</span><div class="gt"><i style="left:${(s / totalDays) * 100}%;width:${(d / totalDays) * 100}%" class="g${i}"><em>${fmt(ds)}</em></i></div></div>`;
  }).join('');
  $('#gTot').innerHTML = `<p class="lbl">${t('gantt.total')}</p><b>${money(totalCost())}</b><p>${fill(t('gantt.ready'), { d: fmt(end) })}</p>`;
  $('#gTot').dataset.end = fmt(end);
  $('#gTot').dataset.start = fmt(s0);
}
$('#gantt').addEventListener('click', (e) => {
  const b = e.target.closest('[data-st],#gSend');
  if (!b) return;
  if (b.dataset.st != null) { startI = +b.dataset.st; renderGantt(); if (!reduce) gsap.from('.gt i', { scaleX: 0, transformOrigin: 'left', stagger: 0.05, duration: 0.5 }); return; }
  const n = $('#gName').value.trim();
  if (!n) { $('#gName').focus(); return toast(t('gantt.needN')); }
  const r = ROOMS.map((x) => `• ${t('rm.' + x.id)} ${x.area} м²: ${t('fl.' + fin[x.id].fl).toLowerCase()}, ${t('wl.' + fin[x.id].wl).toLowerCase()}`).join('\n');
  window.open(wa(CONTACT.whatsapp, fill(t('gantt.msg'), { r, t: money(totalCost()), s: $('#gTot').dataset.start, e: $('#gTot').dataset.end, n })), '_blank', 'noopener');
});

function renderAll() {
  $('#stl').innerHTML = t('hero.st').map((s) => `<li>${s}</li>`).join('');
  stI = -1;
  build(reduce ? 1 : ScrollTrigger.getAll()[0]?.progress || 0);
  renderPlan();
}
i18n.on(renderAll);
i18n.apply();

$$('.sec h2, .sec .kick, .planner, .gchart').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
