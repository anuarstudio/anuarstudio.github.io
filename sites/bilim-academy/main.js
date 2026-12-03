// BILIM Academy — уровень «Премиум»: путь знаний рисуется при скролле (ракета летит по дороге, вехи загораются,
// месяцы считаются), генератор учебного плана под цель, уровень и срок (дорожная карта по месяцам и цена),
// мини-урок «карточки за 60 секунд», запись на пробный урок со слотами.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, nextDays, dayKey, busy, toast } from '../../shared/kit.js';
import { COURSES, LI } from '../bilim-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// цели: курс, шаги (вехи) и сколько уроков нужно на шаг
const GOALS = {
  ielts: { course: 'ielts', steps: ['A2', 'B1', 'B2', 'IELTS 6.5'], per: 24 },
  ent: { course: 'ent', steps: ['70', '90', '110', '120+'], per: 20 },
  code: { course: 'code', steps: ['Python', '🎮 Game', '🤖 Bot', '🚀 Project'], per: 16 },
  math: { course: 'math', steps: ['3', '4', '4+', '5'], per: 16 },
};
const WORDS = [['brave', ['смелый', 'батыл', 'brave = courageous']], ['library', ['библиотека', 'кітапхана', 'a place with books']], ['tomorrow', ['завтра', 'ертең', 'the day after today']], ['honest', ['честный', 'адал', 'tells the truth']], ['journey', ['путешествие', 'саяхат', 'a long trip']], ['clever', ['умный', 'ақылды', 'smart']], ['kitchen', ['кухня', 'ас үй', 'room for cooking']], ['enough', ['достаточно', 'жеткілікті', 'as much as needed']]];

const T = {
  ru: {
    meta: { title: 'BILIM Academy — обучение в Астане' },
    nav: { plan: 'План', game: 'Мини-урок', trial: 'Пробный', cta: 'Пробный урок' },
    hero: { k: 'BILIM Academy · Астана', h: 'Путь<br/><em>к результату</em>', t: 'Листайте — дорога рисуется, вехи загораются. Так выглядит год занятий от первого урока до цели.', m: 'Месяц', hint: 'Листай ↓', miles: ['Пробный урок', 'База', 'Уверенно', 'Сильно', 'Цель!'] },
    plan: { k: 'Учебный план', h: 'План под<br/><em>вашу цель</em>', goal: 'Цель', g: { ielts: 'IELTS 6.5', ent: 'ЕНТ 120+', code: 'Свой проект на Python', math: '«5» по математике' }, from: 'Сейчас', lvl: { ielts: ['A1', 'A2', 'B1', 'B2'], ent: ['до 60', '60–80', '80–100', '100+'], code: ['ноль', 'основы', 'пишу код', 'делаю проекты'], math: ['«3»', '«3–4»', '«4»', '«4–5»'] }, week: 'Уроков в неделю', dl: 'Нужно успеть за, мес', res: 'Ваш план', months: '{n} мес.', ok: 'Успеваем к сроку ✓', short: 'К сроку не успеть — нужно {n} мес. или интенсив 4 раза в неделю', mo: 'в месяц', total: 'За весь путь', send: 'Отправить план и записаться', msg: 'Здравствуйте! План с сайта BILIM:\nЦель: {g}, сейчас: {f}\n{w} урока в неделю, ~{m} мес.\nЭтапы: {s}\nХочу пробный урок.' },
    game: { k: 'Мини-урок', h: '8 слов<br/><em>за 60 секунд</em>', start: 'Начать', tap: 'Нажмите на карточку — увидите перевод', know: 'Знаю', dont: 'Не знаю', left: '{s} с', res: 'Знаете {k} из {n} слов', tip: { hi: 'Отлично! Вам в группу посильнее.', mid: 'Хорошая база — за месяц добавим ещё 200 слов.', lo: 'Начнём с основ — будет весело.' }, again: 'Ещё раз', go: 'На пробный урок' },
    trial: { k: 'Пробный урок', h: 'Первый урок —<br/><em>бесплатно</em>', course: 'Курс', slot: 'Время', kid: 'Имя ученика', kidPh: 'Как зовут', fmt: 'Формат', f: ['В центре', 'Онлайн'], send: 'Записаться в WhatsApp', needS: 'Выберите время', needN: 'Напишите имя', card: 'Пробный урок', what: ['Знакомство и диагностика уровня', 'Мини-урок в группе', 'Рекомендация родителям'], msg: 'Здравствуйте! Хочу на бесплатный пробный урок BILIM.\nКурс: {c}\nКогда: {s}\nФормат: {f}\nУченик: {n}', days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] },
    foot: 'BILIM Academy · концепт сайта учебного центра (уровень «Премиум») · бренд выдуман, цены и расчёты — пример',
  },
  kz: {
    meta: { title: 'BILIM Academy — Астанада оқыту' },
    nav: { plan: 'Жоспар', game: 'Мини-сабақ', trial: 'Сынақ', cta: 'Сынақ сабақ' },
    hero: { k: 'BILIM Academy · Астана', h: 'Нәтижеге<br/><em>жол</em>', t: 'Айналдырыңыз — жол сызылады, белестер жанады. Алғашқы сабақтан мақсатқа дейінгі бір жыл осылай көрінеді.', m: 'Ай', hint: 'Төмен ↓', miles: ['Сынақ сабақ', 'Негіз', 'Сенімді', 'Күшті', 'Мақсат!'] },
    plan: { k: 'Оқу жоспары', h: 'Мақсатыңызға<br/><em>сай жоспар</em>', goal: 'Мақсат', g: { ielts: 'IELTS 6.5', ent: 'ҰБТ 120+', code: 'Python-да өз жобасы', math: 'Математикадан «5»' }, from: 'Қазір', lvl: { ielts: ['A1', 'A2', 'B1', 'B2'], ent: ['60-қа дейін', '60–80', '80–100', '100+'], code: ['нөл', 'негіз', 'код жазамын', 'жоба жасаймын'], math: ['«3»', '«3–4»', '«4»', '«4–5»'] }, week: 'Аптасына сабақ', dl: 'Үлгеру керек, ай', res: 'Сіздің жоспар', months: '{n} ай', ok: 'Мерзімге үлгереміз ✓', short: 'Мерзімге үлгермейміз — {n} ай керек не аптасына 4 рет интенсив', mo: 'айына', total: 'Бүкіл жолға', send: 'Жоспарды жіберіп, жазылу', msg: 'Сәлеметсіз бе! BILIM сайтынан жоспар:\nМақсат: {g}, қазір: {f}\nАптасына {w} сабақ, ~{m} ай\nКезеңдер: {s}\nСынақ сабақ керек.' },
    game: { k: 'Мини-сабақ', h: '60 секундта<br/><em>8 сөз</em>', start: 'Бастау', tap: 'Карточканы басыңыз — аудармасы шығады', know: 'Білемін', dont: 'Білмеймін', left: '{s} с', res: '{n} сөздің {k}-ін білесіз', tip: { hi: 'Керемет! Күштірек топқа барасыз.', mid: 'Жақсы негіз — бір айда тағы 200 сөз қосамыз.', lo: 'Негізден бастаймыз — қызық болады.' }, again: 'Қайтадан', go: 'Сынақ сабаққа' },
    trial: { k: 'Сынақ сабақ', h: 'Алғашқы сабақ —<br/><em>тегін</em>', course: 'Курс', slot: 'Уақыт', kid: 'Оқушының аты', kidPh: 'Есімі', fmt: 'Формат', f: ['Орталықта', 'Онлайн'], send: 'WhatsApp арқылы жазылу', needS: 'Уақытты таңдаңыз', needN: 'Атын жазыңыз', card: 'Сынақ сабақ', what: ['Танысу және деңгейді анықтау', 'Топта мини-сабақ', 'Ата-анаға ұсыныс'], msg: 'Сәлеметсіз бе! BILIM тегін сынақ сабағына жазылғым келеді.\nКурс: {c}\nҚашан: {s}\nФормат: {f}\nОқушы: {n}', days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'] },
    foot: 'BILIM Academy · оқу орталығы сайтының концепті («Премиум» деңгейі) · бренд ойдан шығарылған, бағалар мен есептер — мысал',
  },
  en: {
    meta: { title: 'BILIM Academy — learning in Astana' },
    nav: { plan: 'Plan', game: 'Mini-lesson', trial: 'Trial', cta: 'Trial lesson' },
    hero: { k: 'BILIM Academy · Astana', h: 'The road<br/><em>to results</em>', t: 'Scroll — the road draws itself and milestones light up. This is a year of lessons from the first one to the goal.', m: 'Month', hint: 'Scroll ↓', miles: ['Trial lesson', 'Basics', 'Confident', 'Strong', 'Goal!'] },
    plan: { k: 'Study plan', h: 'A plan for<br/><em>your goal</em>', goal: 'Goal', g: { ielts: 'IELTS 6.5', ent: 'UNT 120+', code: 'Own Python project', math: 'Top marks in maths' }, from: 'Now', lvl: { ielts: ['A1', 'A2', 'B1', 'B2'], ent: ['under 60', '60–80', '80–100', '100+'], code: ['zero', 'basics', 'writing code', 'building projects'], math: ['C', 'C–B', 'B', 'B–A'] }, week: 'Lessons a week', dl: 'Deadline, months', res: 'Your plan', months: '{n} mo', ok: 'On track for the deadline ✓', short: 'Not enough time — needs {n} mo or an intensive 4×/week', mo: 'a month', total: 'Whole journey', send: 'Send the plan and sign up', msg: 'Hello! Plan from the BILIM site:\nGoal: {g}, now: {f}\n{w} lessons a week, ~{m} mo\nSteps: {s}\nI’d like a trial lesson.' },
    game: { k: 'Mini-lesson', h: '8 words<br/><em>in 60 seconds</em>', start: 'Start', tap: 'Tap the card to see the meaning', know: 'I know it', dont: 'Not yet', left: '{s} s', res: 'You know {k} of {n} words', tip: { hi: 'Great! You’d fit a stronger group.', mid: 'Good base — we’ll add 200 words in a month.', lo: 'We’ll start from basics — it’ll be fun.' }, again: 'Again', go: 'Book a trial' },
    trial: { k: 'Trial lesson', h: 'The first lesson<br/><em>is free</em>', course: 'Course', slot: 'Time', kid: 'Student’s name', kidPh: 'Name', fmt: 'Format', f: ['On site', 'Online'], send: 'Book on WhatsApp', needS: 'Pick a time', needN: 'Enter the name', card: 'Trial lesson', what: ['Meet & level check', 'A mini-lesson in a group', 'Advice for parents'], msg: 'Hello! I’d like a free BILIM trial lesson.\nCourse: {c}\nWhen: {s}\nFormat: {f}\nStudent: {n}', days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },
    foot: 'BILIM Academy · learning centre website concept (Premium level) · fictional brand, sample prices and estimates',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'BILIM');
levelBar(i18n, 'bilim', 'premium');
const L = () => LI[i18n.lang];
const C = (id) => COURSES.find((c) => c.id === id);
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tm) => lenis.raf(tm * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ================= путь =================
const fg = $('#roadFg');
const LEN = fg.getTotalLength();
fg.style.strokeDasharray = LEN;
const MILES = [0, 0.27, 0.5, 0.74, 1];
function drawMiles(p) {
  $('#miles').innerHTML = MILES.map((m, i) => {
    const pt = fg.getPointAtLength(LEN * m);
    const on = p >= m - 0.001;
    const right = pt.x < 300;
    return `<g class="ml${on ? ' on' : ''}" transform="translate(${pt.x.toFixed(0)} ${pt.y.toFixed(0)})"><circle r="16"/><text x="${right ? 26 : -26}" y="6" text-anchor="${right ? 'start' : 'end'}">${t('hero.miles')[i]}</text></g>`;
  }).join('');
}
let lastP = -1;
function fly(p) {
  const k = Math.min(1, p / 0.9);
  fg.style.strokeDashoffset = (LEN * (1 - k)).toFixed(1);
  const a = fg.getPointAtLength(LEN * k), b = fg.getPointAtLength(Math.min(LEN, LEN * k + 2));
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90;
  $('#rocket').setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${(k >= 1 ? -30 : ang).toFixed(1)})`);
  $('#mon').textContent = Math.round(k * 12);
  if (Math.abs(k - lastP) > 0.01 || k === 1) { drawMiles(k); lastP = k; }
}
if (!reduce) ScrollTrigger.create({ trigger: '#path', start: 'top top', end: '+=200%', pin: true, scrub: true, onUpdate: (s) => fly(s.progress) });

// ================= план =================
const pl = { goal: 'ielts', from: 1, week: 2, dl: 12 };
function plan() {
  const g = GOALS[pl.goal];
  const stepsLeft = g.steps.length - pl.from;
  const lessons = stepsLeft * g.per;
  const months = Math.max(1, Math.ceil(lessons / (pl.week * 4.3)));
  const price = Math.round((C(g.course).p * (pl.week / 2)) / 1000) * 1000;
  return { g, stepsLeft, months, price, total: price * months, fits: months <= pl.dl, need4: Math.ceil(lessons / (4 * 4.3)) };
}
function renderPlan() {
  const seg = (key, vals, lbl) => `<div class="seg">${vals.map((v, i) => `<button type="button" class="${pl[key] === (key === 'goal' ? v : i) ? 'on' : ''}" data-pk="${key}" data-pv="${key === 'goal' ? v : i}">${lbl(v, i)}</button>`).join('')}</div>`;
  $('#pCtl').innerHTML = `<p class="lbl">${t('plan.goal')}</p>${seg('goal', Object.keys(GOALS), (v) => t('plan.g.' + v))}
    <p class="lbl">${t('plan.from')}</p>${seg('from', t('plan.lvl.' + pl.goal), (v) => v)}
    <p class="lbl">${t('plan.week')} <b>${pl.week}</b></p><input type="range" id="pWeek" min="1" max="4" value="${pl.week}" />
    <p class="lbl">${t('plan.dl')} <b>${pl.dl}</b></p><input type="range" id="pDl" min="2" max="18" value="${pl.dl}" />`;
  const r = plan();
  const steps = r.g.steps.slice(pl.from);
  const span = r.months / steps.length;
  $('#pRes').innerHTML = `<h3>${t('plan.res')}</h3><div class="big"><b id="pM">${fill(t('plan.months'), { n: r.months })}</b><span class="${r.fits ? 'ok' : 'warn'}">${r.fits ? t('plan.ok') : fill(t('plan.short'), { n: r.months })}</span></div>
    <div class="tl">${steps.map((s, i) => `<div class="ms" style="--i:${i}"><i></i><b>${s}</b><small>${fill(t('plan.months'), { n: Math.round(span * (i + 1)) })}</small></div>`).join('')}<div class="dl" style="left:${Math.min(100, (pl.dl / Math.max(r.months, pl.dl)) * 100)}%"></div></div>
    <div class="kv"><span>${C(r.g.course).n[L()]} · ${t('plan.mo')}</span><b>${money(r.price)}</b></div><div class="kv"><span>${t('plan.total')}</span><b>${money(r.total)}</b></div>
    <a class="btn full" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, fill(t('plan.msg'), { g: t('plan.g.' + pl.goal), f: t('plan.lvl.' + pl.goal)[pl.from], w: pl.week, m: r.months, s: steps.join(' → ') }))}">${t('plan.send')}</a>`;
  $('#pWeek').addEventListener('input', (e) => { pl.week = +e.target.value; renderPlan(); });
  $('#pDl').addEventListener('input', (e) => { pl.dl = +e.target.value; renderPlan(); });
}
$('#pCtl').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pk]');
  if (!b) return;
  const k = b.dataset.pk;
  pl[k] = k === 'goal' ? b.dataset.pv : +b.dataset.pv;
  if (k === 'goal') pl.from = Math.min(pl.from, 2);
  renderPlan();
  if (!reduce) gsap.from('.tl .ms', { y: 20, opacity: 0, stagger: 0.08, duration: 0.5, ease: 'back.out(2)' });
});

// ================= мини-урок =================
let gm = { on: false, i: 0, know: 0, left: 60, timer: null, flipped: false };
function renderGame() {
  const box = $('#gameBox');
  if (!gm.on && gm.i === 0) { box.innerHTML = `<div class="gstart"><p>${t('game.tap')}</p><button type="button" class="btn big" data-g="start">${t('game.start')}</button></div>`; return; }
  if (gm.i >= WORDS.length || gm.left <= 0) {
    clearInterval(gm.timer);
    const r = gm.know / WORDS.length;
    box.innerHTML = `<div class="gend"><b>${gm.know}/${WORDS.length}</b><h3>${fill(t('game.res'), { k: gm.know, n: WORDS.length })}</h3><p>${t('game.tip.' + (r > 0.7 ? 'hi' : r > 0.4 ? 'mid' : 'lo'))}</p><div class="row"><button type="button" class="btn ghost" data-g="again">${t('game.again')}</button><a class="btn" href="#trial">${t('game.go')}</a></div></div>`;
    return;
  }
  const [w, tr] = WORDS[gm.i];
  box.innerHTML = `<div class="ghead"><span>${gm.i + 1} / ${WORDS.length}</span><b class="${gm.left < 15 ? 'hot' : ''}">${fill(t('game.left'), { s: gm.left })}</b></div>
    <button type="button" class="card${gm.flipped ? ' flip' : ''}" data-g="flip"><span class="f">${w}</span><span class="b">${tr[L()]}</span></button>
    <div class="row c"><button type="button" class="btn ghost" data-g="no">${t('game.dont')}</button><button type="button" class="btn" data-g="yes">${t('game.know')}</button></div>`;
}
$('#gameBox').addEventListener('click', (e) => {
  const b = e.target.closest('[data-g]');
  if (!b) return;
  const g = b.dataset.g;
  if (g === 'start' || g === 'again') {
    clearInterval(gm.timer);
    gm = { on: true, i: 0, know: 0, left: 60, flipped: false, timer: setInterval(() => { gm.left--; if (gm.left <= 0) renderGame(); else { const el = $('.ghead b'); if (el) { el.textContent = fill(t('game.left'), { s: gm.left }); el.classList.toggle('hot', gm.left < 15); } } }, 1000) };
  }
  if (g === 'flip') { gm.flipped = !gm.flipped; $('.card').classList.toggle('flip', gm.flipped); return; }
  if (g === 'yes' || g === 'no') {
    if (g === 'yes') gm.know++;
    gm.i++; gm.flipped = false;
    if (!reduce) gsap.fromTo('#gameBox', { x: g === 'yes' ? 20 : -20 }, { x: 0, duration: 0.3 });
  }
  renderGame();
});

// ================= пробный урок =================
const tr = { course: 'eng', slot: null };
const slots = () => {
  const out = [];
  nextDays(7).forEach((d, di) => {
    if (d.getDay() === 0) return;
    [11, 15, 17].forEach((h) => { if (di === 0) return; if (!busy(`trial|${tr.course}|${dayKey(d)}|${h}`, 40)) out.push({ k: `${dayKey(d)}|${h}`, d, h }); });
  });
  return out.slice(0, 9);
};
const slotLbl = (s) => `${t('trial.days')[s.d.getDay()]} ${s.d.getDate()}, ${s.h}:00`;
function renderTrial() {
  $('#tCourse').innerHTML = COURSES.map((c) => `<button type="button" class="chip${tr.course === c.id ? ' on' : ''}" data-tc="${c.id}" style="--c:${c.c}">${c.n[L()]}</button>`).join('');
  const sl = slots();
  if (tr.slot && !sl.find((s) => s.k === tr.slot)) tr.slot = null;
  $('#tSlot').innerHTML = sl.map((s) => `<button type="button" class="slot${tr.slot === s.k ? ' on' : ''}" data-ts="${s.k}">${slotLbl(s)}</button>`).join('');
  const cur = $('#tFmt').value || '0';
  $('#tFmt').innerHTML = t('trial.f').map((f, i) => `<option value="${i}"${cur === String(i) ? ' selected' : ''}>${f}</option>`).join('');
  const c = C(tr.course);
  const s = sl.find((x) => x.k === tr.slot);
  $('#tCard').innerHTML = `<div class="tk" style="--c:${c.c}"><span>${t('trial.card')}</span><b>${c.n[L()]}</b><p>${s ? slotLbl(s) : '—'}</p><ul>${t('trial.what').map((w) => `<li>${w}</li>`).join('')}</ul><strong>0 ₸</strong></div>`;
}
$('#trial').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tc],[data-ts],#tSend');
  if (!b) return;
  if (b.dataset.tc) tr.course = b.dataset.tc;
  if (b.dataset.ts) tr.slot = b.dataset.ts;
  if (b.id === 'tSend') {
    const s = slots().find((x) => x.k === tr.slot);
    if (!s) return toast(t('trial.needS'));
    const n = $('#tKid').value.trim();
    if (!n) { $('#tKid').focus(); return toast(t('trial.needN')); }
    window.open(wa(CONTACT.whatsapp, fill(t('trial.msg'), { c: C(tr.course).n[L()], s: slotLbl(s), f: t('trial.f')[+$('#tFmt').value], n })), '_blank', 'noopener');
    return;
  }
  renderTrial();
});

function renderAll() {
  lastP = -1;
  fly(reduce ? 1 : ScrollTrigger.getAll()[0]?.progress || 0);
  renderPlan();
  renderGame();
  renderTrial();
}
i18n.on(renderAll);
i18n.apply();

$$('.sec h2, .sec .kick, .planner, .game, .trial').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
