// «Сила PRO» — уровень «Премиум»: пульс растёт при скролле (живая кардиограмма, BPM, слова-удары),
// карта мышц спереди/сзади → тренировка дня и подходящие занятия, подбор программы на неделю под цель с записью,
// загруженность зала по часам с отметкой «сейчас».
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
import { DIRS, COACHES, WEEK, PASSES, LI } from '../sila-start/data.js';
import { drawBody } from './body.js';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// мышца → упражнения [название ru/kz/en, подходы] и направления
const MUS = {
  delts: { n: ['Плечи', 'Иық', 'Shoulders'], ex: [[['Жим гантелей сидя', 'Отырып гантель сығу', 'Seated dumbbell press'], '4×10'], [['Махи в стороны', 'Жанға сермеу', 'Lateral raises'], '3×15']], dirs: ['str', 'box'] },
  chest: { n: ['Грудь', 'Кеуде', 'Chest'], ex: [[['Жим штанги лёжа', 'Жатып штанга сығу', 'Bench press'], '4×8'], [['Отжимания', 'Жерден итерілу', 'Push-ups'], '3×15']], dirs: ['str', 'fun'] },
  arms: { n: ['Руки', 'Қолдар', 'Arms'], ex: [[['Подъём на бицепс', 'Бицепске көтеру', 'Biceps curl'], '3×12'], [['Французский жим', 'Француз сығуы', 'Skull crushers'], '3×12']], dirs: ['str', 'box'] },
  abs: { n: ['Пресс', 'Пресс', 'Core'], ex: [[['Планка', 'Планка', 'Plank'], '3×45 с'], [['Скручивания', 'Бұралу', 'Crunches'], '3×20']], dirs: ['fun', 'yog'] },
  quads: { n: ['Бёдра', 'Сан', 'Quads'], ex: [[['Приседания со штангой', 'Штангамен отыру', 'Back squat'], '4×8'], [['Выпады', 'Шабуыл қадамы', 'Lunges'], '3×12']], dirs: ['str', 'fun'] },
  calves: { n: ['Икры', 'Балтыр', 'Calves'], ex: [[['Подъём на носки', 'Аяқ ұшына көтерілу', 'Calf raises'], '4×15'], [['Скакалка', 'Секіртпе', 'Jump rope'], '3×1 мин']], dirs: ['car', 'box'] },
  back: { n: ['Спина', 'Арқа', 'Back'], ex: [[['Тяга верхнего блока', 'Жоғарғы блок тартуы', 'Lat pulldown'], '4×10'], [['Тяга штанги в наклоне', 'Еңкейіп штанга тарту', 'Bent-over row'], '4×8']], dirs: ['str', 'fun'] },
  glutes: { n: ['Ягодицы', 'Бөксе', 'Glutes'], ex: [[['Ягодичный мост', 'Бөксе көпірі', 'Hip thrust'], '4×10'], [['Румынская тяга', 'Румын тартуы', 'Romanian deadlift'], '3×10']], dirs: ['str', 'fun'] },
  hams: { n: ['Задняя поверхность', 'Сан арты', 'Hamstrings'], ex: [[['Сгибание ног', 'Аяқ бүгу', 'Leg curl'], '3×12'], [['Становая тяга', 'Становая тарту', 'Deadlift'], '4×6']], dirs: ['str', 'yog'] },
};
const GOALS = { lose: ['fun', 'car', 'box'], power: ['str', 'fun'], endure: ['car', 'box', 'fun'], flex: ['yog', 'fun'] };
const TIMES = { am: [6, 11], day: [11, 17], pm: [17, 23] };

const T = {
  ru: {
    meta: { title: 'Сила PRO — фитнес-клуб в Астане' },
    nav: { map: 'Карта мышц', plan: 'Программа', load: 'Загруженность', trial: 'Пробная' },
    hero: { t: 'Листай — пульс растёт. Потом выбери мышцы, цель и время, а мы соберём неделю.', hint: 'Листай ↓', w: ['Не жди<br/><em>понедельника</em>', 'Каждый<br/><em>подход</em>', 'Свой<br/><em>темп</em>', 'Тренер<br/><em>рядом</em>', 'Начни<br/><em>сегодня</em>'] },
    map: { k: 'Карта мышц', h: 'Что качаем<br/><em>сегодня?</em>', tip: 'Нажимай на мышцы — можно несколько', front: 'Спереди', back: 'Сзади', empty: 'Выбери мышцы на фигуре — соберём тренировку дня.', wod: 'Тренировка дня', classes: 'Подойдут занятия', go: 'Записаться', clear: 'Сбросить', send: 'Отправить тренировку тренеру', msgW: 'Здравствуйте! Хочу тренировку в «Сила» на: {m}.\nПлан:\n{l}' },
    plan: { k: 'Программа', h: 'Неделя<br/><em>под твою цель</em>', goal: 'Цель', lvl: 'Уровень', days: 'Дней в неделю', time: 'Удобное время', gl: { lose: 'Похудеть', power: 'Сила', endure: 'Выносливость', flex: 'Гибкость' }, lv: { new: 'Новичок', mid: 'Средний', pro: 'Опытный' }, tm: { am: 'Утро', day: 'День', pm: 'Вечер' }, res: 'Твоя неделя', pass: 'Подойдёт абонемент', send: 'Записаться на эту неделю', note: { new: 'Начнём с техники, нагрузку тренер поднимет постепенно.', mid: 'Добавим рабочие веса и интервалы.', pro: 'Периодизация и контроль пульса.' }, none: 'В это время мало занятий — попробуй другое время', msg: 'Здравствуйте! Хочу программу в «Сила»: цель — {g}, уровень — {lv}, {n} дн./нед.\nЗанятия:\n{l}\nАбонемент: {p}' },
    load: { k: 'Загруженность', h: 'Когда<br/><em>свободнее?</em>', now: 'сейчас', tip: 'Спокойнее всего в {h}:00, пик — в {p}:00. Данные — пример.' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], today: 'Сегодня', tmr: 'Завтра',
    ct: { h: 'Приходи<br/><em>сегодня</em>', hk: 'Часы', hv: 'Пн–Пт 7:00–23:00, Сб–Вс 9:00–21:00', ak: 'Адрес', av: 'Астана, концепт-адрес', pk: 'Пробная', pv: 'Первая групповая — 0 ₸' },
    trial: 'Здравствуйте! Хочу записаться на пробную тренировку в «Сила».',
    foot: '«Сила PRO» · концепт сайта фитнес-клуба (уровень «Премиум») · бренд выдуман, видео — Pexels, данные и цены — пример',
  },
  kz: {
    meta: { title: 'Сила PRO — Астанадағы фитнес-клуб' },
    nav: { map: 'Бұлшықет картасы', plan: 'Бағдарлама', load: 'Жүктеме', trial: 'Сынақ' },
    hero: { t: 'Айналдыр — пульс өседі. Сосын бұлшықет, мақсат пен уақытты таңда, аптаны біз жинаймыз.', hint: 'Төмен ↓', w: ['Дүйсенбіні<br/><em>күтпе</em>', 'Әр<br/><em>тәсіл</em>', 'Өз<br/><em>қарқының</em>', 'Жаттықтырушы<br/><em>жаныңда</em>', 'Бүгін<br/><em>баста</em>'] },
    map: { k: 'Бұлшықет картасы', h: 'Бүгін<br/><em>не жаттықтырамыз?</em>', tip: 'Бұлшықеттерді бас — бірнешеуін таңдауға болады', front: 'Алдынан', back: 'Артынан', empty: 'Фигурадан бұлшықет таңда — күн жаттығуын жинаймыз.', wod: 'Күн жаттығуы', classes: 'Сәйкес сабақтар', go: 'Жазылу', clear: 'Тазалау', send: 'Жаттығуды жаттықтырушыға жіберу', msgW: 'Сәлеметсіз бе! «Сила»-да мына бұлшықеттерге жаттығу керек: {m}.\nЖоспар:\n{l}' },
    plan: { k: 'Бағдарлама', h: 'Мақсатыңа<br/><em>сай апта</em>', goal: 'Мақсат', lvl: 'Деңгей', days: 'Аптасына күн', time: 'Ыңғайлы уақыт', gl: { lose: 'Арықтау', power: 'Күш', endure: 'Төзімділік', flex: 'Икемділік' }, lv: { new: 'Жаңадан', mid: 'Орташа', pro: 'Тәжірибелі' }, tm: { am: 'Таң', day: 'Күндіз', pm: 'Кеш' }, res: 'Сенің аптаң', pass: 'Сәйкес абонемент', send: 'Осы аптаға жазылу', note: { new: 'Техникадан бастаймыз, жүктемені біртіндеп арттырамыз.', mid: 'Жұмыс салмағы мен интервалдар қосамыз.', pro: 'Кезеңдеу және пульс бақылауы.' }, none: 'Бұл уақытта сабақ аз — басқа уақытты таңда', msg: 'Сәлеметсіз бе! «Сила»-да бағдарлама керек: мақсат — {g}, деңгей — {lv}, аптасына {n} күн.\nСабақтар:\n{l}\nАбонемент: {p}' },
    load: { k: 'Жүктеме', h: 'Қашан<br/><em>бос?</em>', now: 'қазір', tip: 'Ең тыныш уақыт — {h}:00, ең көп — {p}:00. Деректер — мысал.' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'], today: 'Бүгін', tmr: 'Ертең',
    ct: { h: 'Бүгін<br/><em>кел</em>', hk: 'Уақыт', hv: 'Дс–Жм 7:00–23:00, Сн–Жс 9:00–21:00', ak: 'Мекенжай', av: 'Астана, концепт-мекенжай', pk: 'Сынақ', pv: 'Алғашқы топтық — 0 ₸' },
    trial: 'Сәлеметсіз бе! «Сила»-ға сынақ жаттығуға жазылғым келеді.',
    foot: '«Сила PRO» · фитнес-клуб сайтының концепті («Премиум» деңгейі) · бренд ойдан шығарылған, видео — Pexels, деректер мен бағалар — мысал',
  },
  en: {
    meta: { title: 'Sila PRO — fitness club in Astana' },
    nav: { map: 'Muscle map', plan: 'Program', load: 'Busy hours', trial: 'Free trial' },
    hero: { t: 'Scroll — your heart rate climbs. Then pick muscles, a goal and a time, and we’ll build your week.', hint: 'Scroll ↓', w: ['Don’t wait<br/><em>for Monday</em>', 'Every<br/><em>rep</em>', 'Your<br/><em>pace</em>', 'Coach<br/><em>by your side</em>', 'Start<br/><em>today</em>'] },
    map: { k: 'Muscle map', h: 'What are we<br/><em>training today?</em>', tip: 'Tap muscles — pick as many as you like', front: 'Front', back: 'Back', empty: 'Pick muscles on the figure — we’ll build a workout of the day.', wod: 'Workout of the day', classes: 'Matching classes', go: 'Book', clear: 'Reset', send: 'Send the workout to a coach', msgW: 'Hello! I’d like a workout at Sila for: {m}.\nPlan:\n{l}' },
    plan: { k: 'Program', h: 'A week<br/><em>for your goal</em>', goal: 'Goal', lvl: 'Level', days: 'Days a week', time: 'Preferred time', gl: { lose: 'Lose weight', power: 'Strength', endure: 'Endurance', flex: 'Flexibility' }, lv: { new: 'Beginner', mid: 'Intermediate', pro: 'Advanced' }, tm: { am: 'Morning', day: 'Daytime', pm: 'Evening' }, res: 'Your week', pass: 'Recommended pass', send: 'Book this week', note: { new: 'We start with technique; the coach raises the load gradually.', mid: 'We add working weights and intervals.', pro: 'Periodisation and heart-rate control.' }, none: 'Few classes at this time — try another', msg: 'Hello! I’d like a program at Sila: goal — {g}, level — {lv}, {n} days/week.\nClasses:\n{l}\nPass: {p}' },
    load: { k: 'Busy hours', h: 'When is it<br/><em>quiet?</em>', now: 'now', tip: 'Quietest at {h}:00, busiest at {p}:00. Sample data.' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], today: 'Today', tmr: 'Tomorrow',
    ct: { h: 'Come in<br/><em>today</em>', hk: 'Hours', hv: 'Mon–Fri 7:00–23:00, Sat–Sun 9:00–21:00', ak: 'Address', av: 'Astana, concept address', pk: 'Trial', pv: 'First group class — 0 ₸' },
    trial: 'Hello! I’d like to book a free trial session at Sila.',
    foot: 'Sila PRO · fitness club website concept (Premium level) · fictional brand, video — Pexels, sample data and prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Сила');
levelBar(i18n, 'sila', 'premium');
const L = () => LI[i18n.lang];
const D = (id) => DIRS.find((d) => d.id === id);
const Co = (id) => COACHES.find((c) => c.id === id);
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tm) => lenis.raf(tm * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ================= пульс =================
const cv = $('#ecg');
const ctx = cv.getContext('2d');
let bpm = 62, wordI = -1, phase = 0;
const pts = [];
function size() { cv.width = cv.clientWidth * devicePixelRatio; cv.height = cv.clientHeight * devicePixelRatio; }
size();
addEventListener('resize', size);
// форма одного удара: P-QRS-T
const beat = (x) => {
  if (x < 0.1) return Math.sin((x / 0.1) * Math.PI) * 0.08;
  if (x < 0.16) return 0;
  if (x < 0.19) return -0.12;
  if (x < 0.23) return 1;
  if (x < 0.27) return -0.35;
  if (x < 0.4) return 0;
  if (x < 0.55) return Math.sin(((x - 0.4) / 0.15) * Math.PI) * 0.22;
  return 0;
};
// сразу заполняем экран линией, не ждём 10 секунд
for (let i = 0, n = Math.ceil(cv.width / (2.2 * devicePixelRatio)); i < n; i++) { phase += (1 / 60) * (bpm / 60); pts.push(beat(phase % 1)); }
gsap.ticker.add((time, dt) => {
  const w = cv.width, h = cv.height;
  const speed = 2.2 * devicePixelRatio;
  phase += (dt / 1000) * (bpm / 60);
  pts.push(beat(phase % 1));
  const max = Math.ceil(w / speed);
  while (pts.length > max) pts.shift();
  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 3 * devicePixelRatio;
  ctx.lineJoin = 'round';
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, 'rgba(255,59,59,0)');
  g.addColorStop(0.7, 'rgba(255,59,59,.9)');
  g.addColorStop(1, '#c6ff3d');
  ctx.strokeStyle = g;
  ctx.shadowColor = '#ff3b3b';
  ctx.shadowBlur = 16 * devicePixelRatio;
  ctx.beginPath();
  const base = h * 0.62, amp = h * 0.22;
  pts.forEach((v, i) => { const x = w - (pts.length - i) * speed; i ? ctx.lineTo(x, base - v * amp) : ctx.moveTo(x, base - v * amp); });
  ctx.stroke();
});
function setPulse(p) {
  bpm = Math.round(62 + p * 106);
  $('#bpm').textContent = bpm;
  const i = Math.min(4, Math.floor(p * 5));
  if (i !== wordI) {
    wordI = i;
    $('#word').innerHTML = t('hero.w')[i];
    if (!reduce) gsap.fromTo('#word', { scale: 1.15, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'expo.out' });
  }
  $('#pulse').style.setProperty('--heat', p);
}
if (!reduce) ScrollTrigger.create({ trigger: '#pulse', start: 'top top', end: '+=220%', pin: true, scrub: true, onUpdate: (s) => setPulse(s.progress) });
setPulse(reduce ? 1 : 0);

// ================= карта мышц =================
const sel = new Set();
let side = 'front', hot = null;
const days = () => nextDays(7);
const dayLabel = (i) => (i === 0 ? t('today') : i === 1 ? t('tmr') : `${t('days')[days()[i].getDay()]} ${days()[i].getDate()}`);
function upcoming() {
  const now = az();
  return days().flatMap((d, i) => WEEK[(d.getDay() || 7) - 1].map((c) => ({ ...c, i })).filter((c) => !(i === 0 && c.h <= now.getHours())));
}
function renderMap() {
  $('#side').innerHTML = ['front', 'back'].map((s) => `<button type="button" class="${side === s ? 'on' : ''}" data-side="${s}">${t('map.' + s)}</button>`).join('');
  drawBody($('#body'), side, sel, hot);
  if (!sel.size) { $('#wod').innerHTML = `<p class="empty">${t('map.empty')}</p><div class="mchips">${Object.keys(MUS).map((m) => `<button type="button" class="chip" data-m="${m}">${MUS[m].n[L()]}</button>`).join('')}</div>`; return; }
  const list = [...sel];
  const ex = list.flatMap((m) => MUS[m].ex.map(([n, s]) => [n[L()], s, m]));
  const dirs = [...new Set(list.flatMap((m) => MUS[m].dirs))];
  const cls = upcoming().filter((c) => dirs.includes(c.dir)).slice(0, 4);
  $('#wod').innerHTML = `<div class="mchips">${Object.keys(MUS).map((m) => `<button type="button" class="chip${sel.has(m) ? ' on' : ''}" data-m="${m}">${MUS[m].n[L()]}</button>`).join('')}</div>
    <h3>${t('map.wod')}</h3><ol class="ex">${ex.map(([n, s]) => `<li><span>${n}</span><b>${s}</b></li>`).join('')}</ol>
    <h3>${t('map.classes')}</h3><div class="cl">${cls.map((c) => `<a target="_blank" rel="noopener" style="--c:${D(c.dir).c}" href="${wa(CONTACT.whatsapp, `${t('trial')} ${dayLabel(c.i)}, ${c.h}:00 — ${D(c.dir).n[L()]}`)}"><b>${dayLabel(c.i)}, ${c.h}:00</b><span>${D(c.dir).n[L()]} · ${Co(c.coach).n[L()]}</span></a>`).join('')}</div>
    <div class="row"><a class="btn" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, fill(t('map.msgW'), { m: list.map((m) => MUS[m].n[L()]).join(', '), l: ex.map(([n, s]) => `• ${n} — ${s}`).join('\n') }))}">${t('map.send')}</a><button type="button" class="btn ghost" data-clear>${t('map.clear')}</button></div>`;
}
$('#map').addEventListener('click', (e) => {
  const m = e.target.closest('[data-mus],[data-m]');
  const s = e.target.closest('[data-side]');
  if (s) { side = s.dataset.side; renderMap(); gsap.from('#body', { rotateY: 90, duration: 0.5, ease: 'expo.out' }); return; }
  if (e.target.closest('[data-clear]')) { sel.clear(); renderMap(); return; }
  if (!m) return;
  const id = m.dataset.mus || m.dataset.m;
  sel.has(id) ? sel.delete(id) : sel.add(id);
  if (['back', 'glutes', 'hams'].includes(id) && side === 'front' && m.dataset.m) side = 'back';
  if (['chest', 'abs', 'quads'].includes(id) && side === 'back' && m.dataset.m) side = 'front';
  renderMap();
  gsap.from('#wod .ex li', { x: 20, opacity: 0, stagger: 0.04, duration: 0.4 });
});
$('#body').addEventListener('pointerover', (e) => { const m = e.target.closest('[data-mus]'); if (m && m.dataset.mus !== hot) { hot = m.dataset.mus; $$('#body .mus').forEach((p) => p.classList.toggle('hot', p.dataset.mus === hot)); } });
$('#body').addEventListener('pointerleave', () => { hot = null; $$('#body .mus').forEach((p) => p.classList.remove('hot')); });

// ================= программа =================
const q = { goal: 'lose', lvl: 'new', days: 3, time: 'pm' };
function buildPlan() {
  const want = GOALS[q.goal];
  const [a, b] = TIMES[q.time];
  const pool = upcoming().filter((c) => want.includes(c.dir) && c.h >= a && c.h < b);
  const out = [];
  const usedDays = new Set();
  let k = 0;
  // равномерно по неделе: не два дня подряд, направления по кругу
  for (const step of [2, 1]) {
    for (const c of pool) {
      if (out.length >= q.days) break;
      if (usedDays.has(c.i) || [...usedDays].some((d) => Math.abs(d - c.i) < step)) continue;
      if (c.dir !== want[k % want.length] && pool.some((x) => x.dir === want[k % want.length] && !usedDays.has(x.i))) continue;
      out.push(c); usedDays.add(c.i); k++;
    }
    for (const c of pool) {
      if (out.length >= q.days) break;
      if (usedDays.has(c.i) || [...usedDays].some((d) => Math.abs(d - c.i) < step)) continue;
      out.push(c); usedDays.add(c.i);
    }
  }
  return out.sort((x, y) => x.i - y.i || x.h - y.h);
}
function renderPlan() {
  const g = t('plan.gl'), lv = t('plan.lv'), tm = t('plan.tm');
  const seg = (key, obj) => `<div class="seg">${Object.keys(obj).map((k) => `<button type="button" class="${q[key] === k ? 'on' : ''}" data-q="${key}" data-v="${k}">${obj[k]}</button>`).join('')}</div>`;
  $('#qCtl').innerHTML = `<p class="lbl">${t('plan.goal')}</p>${seg('goal', g)}<p class="lbl">${t('plan.lvl')}</p>${seg('lvl', lv)}
    <p class="lbl">${t('plan.days')} <b>${q.days}</b></p><input type="range" id="qDays" min="2" max="5" value="${q.days}" />
    <p class="lbl">${t('plan.time')}</p>${seg('time', tm)}`;
  const plan = buildPlan();
  const pass = q.days <= 2 ? PASSES.find((p) => p.id === 'p8') : PASSES.find((p) => p.id === 'unl');
  const grid = days().map((d, i) => {
    const c = plan.find((x) => x.i === i);
    return `<div class="dcell${c ? ' on' : ''}" style="--c:${c ? D(c.dir).c : 'transparent'}"><small>${dayLabel(i)}</small>${c ? `<b>${c.h}:00</b><span>${D(c.dir).n[L()]}</span>` : '<i></i>'}</div>`;
  }).join('');
  const lines = plan.map((c) => `• ${dayLabel(c.i)}, ${c.h}:00 — ${D(c.dir).n[L()]} (${Co(c.coach).n[L()]})`).join('\n');
  $('#qRes').innerHTML = `<h3>${t('plan.res')}</h3><div class="week">${grid}</div>
    ${plan.length < q.days ? `<p class="warn">${t('plan.none')}</p>` : ''}
    <p class="note">${t('plan.note.' + q.lvl)}</p>
    <div class="pp"><span>${t('plan.pass')}</span><b>${pass.n[L()]} · ${money(pass.p)}</b></div>
    <a class="btn big full" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, fill(t('plan.msg'), { g: g[q.goal], lv: lv[q.lvl], n: q.days, l: lines, p: `${pass.n[L()]} (${money(pass.p)})` }))}">${t('plan.send')}</a>`;
  $('#qDays').addEventListener('input', (e) => { q.days = +e.target.value; renderPlan(); });
}
$('#plan').addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]');
  if (!b) return;
  q[b.dataset.q] = b.dataset.v;
  renderPlan();
  gsap.from('.dcell.on', { y: 16, opacity: 0, stagger: 0.06, duration: 0.5, ease: 'back.out(2)' });
});

// ================= загруженность =================
let lDay = 0;
function loadFor(i) {
  const d = days()[i];
  const we = d.getDay() === 0 || d.getDay() === 6;
  const hours = we ? [9, 20] : [7, 22];
  const out = [];
  for (let h = hours[0]; h <= hours[1]; h++) {
    const peak = we ? Math.exp(-((h - 13) ** 2) / 10) : Math.exp(-((h - 8) ** 2) / 2.5) * 0.7 + Math.exp(-((h - 19) ** 2) / 4);
    const noise = busy(`${dayKey(d)}|${h}`, 50) ? 0.08 : -0.04;
    out.push([h, Math.max(0.08, Math.min(1, peak * 0.85 + 0.12 + noise))]);
  }
  return out;
}
function renderLoad() {
  $('#lDays').innerHTML = days().map((_, i) => `<button type="button" class="${lDay === i ? 'on' : ''}" data-ld="${i}">${dayLabel(i)}</button>`).join('');
  const data = loadFor(lDay);
  const nowH = az().getHours();
  $('#chart').innerHTML = data.map(([h, v]) => `<div class="bar${lDay === 0 && h === nowH ? ' now' : ''}" style="--v:${v}"><i></i><span>${h}</span>${lDay === 0 && h === nowH ? `<em>${t('load.now')}</em>` : ''}</div>`).join('');
  const sorted = [...data].sort((a, b) => a[1] - b[1]);
  $('#lTip').textContent = fill(t('load.tip'), { h: sorted[0][0], p: sorted.at(-1)[0] });
  if (!reduce) gsap.from('#chart .bar i', { scaleY: 0, transformOrigin: 'bottom', stagger: 0.02, duration: 0.6, ease: 'expo.out' });
}
$('#lDays').addEventListener('click', (e) => { const b = e.target.closest('[data-ld]'); if (b) { lDay = +b.dataset.ld; renderLoad(); } });

function renderAll() {
  $$('.js-trial').forEach((a) => (a.href = wa(CONTACT.whatsapp, t('trial'))));
  $('#word').innerHTML = t('hero.w')[Math.max(0, wordI)];
  renderMap();
  renderPlan();
  renderLoad();
}
i18n.on(renderAll);
i18n.apply();

$$('.sec h2, .sec .kick, .map, .quiz').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
