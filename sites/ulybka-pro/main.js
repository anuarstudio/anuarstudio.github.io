// «Улыбка Pro» — уровень «Премиум»: зуб-персонаж перестаёт бояться при скролле (брови, глаза, рот, цвет, блёстки),
// карта 32 зубов: отметь проблему — соберётся план лечения со сметой и числом визитов; подбор оттенка (шкала VITA)
// с превью улыбки; запись с планом в WhatsApp.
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
import { SERVICES, DOCS, LI, IMG } from '../ulybka-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = (id) => SERVICES.find((s) => s.id === id);
const Dc = (id) => DOCS.find((d) => d.id === id);

// проблема → [цвет на карте, услуга (на зуб), врач]
const PROB = { car: ['#ffd166', 'car', 'aigerim'], pain: ['#ff6b6b', 'canal', 'aigerim'], chip: ['#b78bff', 'car', 'aigerim'], miss: ['#8a99a3', 'impl', 'nurlan'], dark: ['#c28b4a', 'ven', 'aigerim'] };
const SHADES = [['BL', '#fbfbf6'], ['A1', '#f4ecd8'], ['B2', '#efe0bd'], ['A2', '#eadbb4'], ['C1', '#e2d7bc'], ['A3', '#e3cd9b'], ['A3.5', '#d9bd86'], ['C3', '#c9b48b']];

const T = {
  ru: {
    meta: { title: 'Улыбка Pro — стоматология в Астане' },
    nav: { chart: 'Карта зубов', shade: 'Оттенок', plan: 'Запись', cta: 'Составить план' },
    hero: { k: 'Стоматология «Улыбка» · Астана', fear: 'Страх', hint: 'Листай ↓', caps: ['Боитесь<br/><em>стоматолога?</em>', 'Объясним<br/><em>каждый шаг</em>', 'Анестезия —<br/><em>не почувствуете</em>', 'Лечение<br/><em>без стресса</em>', 'Бояться<br/><em>не нужно</em>'] },
    chart: { k: 'Карта зубов', h: 'Отметьте,<br/><em>что беспокоит</em>', p: 'Нажмите на зуб и выберите проблему — план лечения и смета соберутся справа. Это предварительный расчёт, точный — после осмотра.', top: 'Верхняя челюсть', bot: 'Нижняя челюсть', tooth: 'Зуб {n}', clear: 'Здоров', crook: 'Зубы стоят неровно', hyg: 'Профгигиена перед лечением', plan: 'Предварительный план', empty: 'Пока всё здорово 🙂 Отметьте зуб на карте.', visits: 'Визитов: ~{n}', total: 'Итого', go: 'Записаться с этим планом', reset: 'Очистить' },
    prob: { car: 'Кариес', pain: 'Болит', chip: 'Скол', miss: 'Нет зуба', dark: 'Потемнел' },
    shade: { k: 'Оттенок', h: 'Какой улыбка<br/><em>может стать</em>', now: 'Сейчас', want: 'Хочу', ok: 'Оттенок уже светлый — хватит профгигиены.', need: 'Разница {n} тонов — поможет отбеливание: до 8 тонов за визит.', ven: 'Разница больше 8 тонов — обсудим виниры.', add: 'Добавить в план', added: 'Добавлено в план', note: 'Шкала VITA. Иллюстрация, цвет на экране примерный.' },
    book: { k: 'Запись', h: 'Записаться<br/><em>на осмотр</em>', doc: 'Врач', any: 'Любой', day: 'День', time: 'Время', name: 'Имя', namePh: 'Как к вам обращаться', send: 'Отправить в WhatsApp', sum: 'В записи', svcOnly: 'Осмотр и консультация', needT: 'Выберите время', needN: 'Напишите имя', none: 'Окон нет — выберите другой день', msg: 'Здравствуйте! Запись в «Улыбку» на осмотр.\nВрач: {d}\nКогда: {w}\n{p}Имя: {n}', planM: 'Предварительный план с сайта:\n{l}\nИтого ~{t}\n' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], today: 'Сегодня', tmr: 'Завтра',
    foot: '«Улыбка Pro» · концепт сайта стоматологии (уровень «Премиум») · бренд выдуман, цены и расчёт — пример, не медицинская консультация',
  },
  kz: {
    meta: { title: 'Улыбка Pro — Астанадағы стоматология' },
    nav: { chart: 'Тіс картасы', shade: 'Реңк', plan: 'Жазылу', cta: 'Жоспар құру' },
    hero: { k: '«Улыбка» стоматологиясы · Астана', fear: 'Қорқыныш', hint: 'Төмен ↓', caps: ['Стоматологтан<br/><em>қорқасыз ба?</em>', 'Әр қадамды<br/><em>түсіндіреміз</em>', 'Анестезия —<br/><em>сезбейсіз</em>', 'Күйзеліссіз<br/><em>емдеу</em>', 'Қорқудың<br/><em>қажеті жоқ</em>'] },
    chart: { k: 'Тіс картасы', h: 'Не мазалайтынын<br/><em>белгілеңіз</em>', p: 'Тісті басып, мәселені таңдаңыз — емдеу жоспары мен смета оң жақта жиналады. Бұл алдын ала есеп, нақтысы — тексеруден кейін.', top: 'Жоғарғы жақ', bot: 'Төменгі жақ', tooth: '{n} тіс', clear: 'Сау', crook: 'Тістер қисық тұр', hyg: 'Емдеу алдында кәсіби гигиена', plan: 'Алдын ала жоспар', empty: 'Әзірге бәрі сау 🙂 Картадан тісті белгілеңіз.', visits: 'Келу саны: ~{n}', total: 'Барлығы', go: 'Осы жоспармен жазылу', reset: 'Тазалау' },
    prob: { car: 'Тісжегі', pain: 'Ауырады', chip: 'Сынған', miss: 'Тіс жоқ', dark: 'Қараңғыланған' },
    shade: { k: 'Реңк', h: 'Күлкіңіз<br/><em>қандай болуы мүмкін</em>', now: 'Қазір', want: 'Қалаймын', ok: 'Реңк онсыз да ашық — кәсіби гигиена жеткілікті.', need: '{n} тон айырма — ағарту көмектеседі: бір келуде 8 тонға дейін.', ven: '8 тоннан көп айырма — винирлерді талқылаймыз.', add: 'Жоспарға қосу', added: 'Жоспарға қосылды', note: 'VITA шкаласы. Иллюстрация, экрандағы түс шамамен.' },
    book: { k: 'Жазылу', h: 'Тексеруге<br/><em>жазылу</em>', doc: 'Дәрігер', any: 'Кез келген', day: 'Күн', time: 'Уақыт', name: 'Атыңыз', namePh: 'Сізге қалай жүгінейік', send: 'WhatsApp-қа жіберу', sum: 'Жазылуда', svcOnly: 'Тексеру және кеңес', needT: 'Уақытты таңдаңыз', needN: 'Атыңызды жазыңыз', none: 'Бос уақыт жоқ — басқа күнді таңдаңыз', msg: 'Сәлеметсіз бе! «Улыбка»-ға тексеруге жазылу.\nДәрігер: {d}\nҚашан: {w}\n{p}Атым: {n}', planM: 'Сайттағы алдын ала жоспар:\n{l}\nБарлығы ~{t}\n' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'], today: 'Бүгін', tmr: 'Ертең',
    foot: '«Улыбка Pro» · стоматология сайтының концепті («Премиум» деңгейі) · бренд ойдан шығарылған, бағалар мен есеп — мысал, медициналық кеңес емес',
  },
  en: {
    meta: { title: 'Ulybka Pro — dental clinic in Astana' },
    nav: { chart: 'Teeth map', shade: 'Shade', plan: 'Booking', cta: 'Build a plan' },
    hero: { k: 'Ulybka dental · Astana', fear: 'Fear', hint: 'Scroll ↓', caps: ['Scared of<br/><em>the dentist?</em>', 'We explain<br/><em>every step</em>', 'Anaesthesia —<br/><em>you won’t feel it</em>', 'Treatment<br/><em>without stress</em>', 'Nothing<br/><em>to fear</em>'] },
    chart: { k: 'Teeth map', h: 'Mark what<br/><em>bothers you</em>', p: 'Tap a tooth and pick the problem — the treatment plan and estimate build on the right. It’s a rough estimate; the exact one comes after a check-up.', top: 'Upper jaw', bot: 'Lower jaw', tooth: 'Tooth {n}', clear: 'Healthy', crook: 'My teeth are crooked', hyg: 'Professional cleaning first', plan: 'Draft plan', empty: 'All healthy so far 🙂 Mark a tooth on the map.', visits: 'Visits: ~{n}', total: 'Total', go: 'Book with this plan', reset: 'Clear' },
    prob: { car: 'Cavity', pain: 'Hurts', chip: 'Chipped', miss: 'Missing', dark: 'Darkened' },
    shade: { k: 'Shade', h: 'What your smile<br/><em>could look like</em>', now: 'Now', want: 'I want', ok: 'Already light — a professional cleaning is enough.', need: '{n} shades apart — whitening will do it: up to 8 shades per visit.', ven: 'More than 8 shades apart — let’s discuss veneers.', add: 'Add to plan', added: 'Added to plan', note: 'VITA scale. An illustration; on-screen colour is approximate.' },
    book: { k: 'Booking', h: 'Book<br/><em>a check-up</em>', doc: 'Dentist', any: 'Any', day: 'Day', time: 'Time', name: 'Name', namePh: 'How should we address you', send: 'Send to WhatsApp', sum: 'In your booking', svcOnly: 'Check-up and consultation', needT: 'Pick a time', needN: 'Enter your name', none: 'No slots — pick another day', msg: 'Hello! Check-up booking at Ulybka.\nDentist: {d}\nWhen: {w}\n{p}Name: {n}', planM: 'Draft plan from the site:\n{l}\nTotal ~{t}\n' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], today: 'Today', tmr: 'Tomorrow',
    foot: 'Ulybka Pro · dental clinic website concept (Premium level) · fictional brand, sample prices and estimates, not medical advice',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Улыбка');
levelBar(i18n, 'ulybka', 'premium');
const L = () => LI[i18n.lang];
const fromP = () => ({ ru: 'от ', kz: '', en: 'from ' }[i18n.lang]);
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tm) => lenis.raf(tm * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ================= зуб перестаёт бояться =================
const lerp = (a, b, k) => a + (b - a) * k;
const mixC = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join('');
let capI = -1;
function calm(p) {
  const k = Math.min(1, p / 0.85);
  // брови: домиком (страх) → расслаблены
  $('#browL').setAttribute('d', `M95 ${lerp(100, 90, k)} L130 ${lerp(84, 92, k)}`);
  $('#browR').setAttribute('d', `M205 ${lerp(100, 90, k)} L170 ${lerp(84, 92, k)}`);
  const ey = lerp(18, k > 0.8 ? 4 : 14, k);
  $('#eyeL').setAttribute('ry', ey); $('#eyeR').setAttribute('ry', ey);
  // рот: волнистый страх → улыбка
  const w = (1 - k) * 8;
  $('#mouth').setAttribute('d', k < 0.5 ? `M118 175 Q127 ${175 - w} 134 175 Q142 ${175 + w} 150 175 Q158 ${175 - w} 166 175 Q174 ${175 + w} 182 175` : `M115 165 Q150 ${lerp(165, 205, (k - 0.5) * 2)} 185 165`);
  $('#sweat').setAttribute('opacity', Math.max(0, 1 - k * 2));
  $('#blushL').setAttribute('opacity', k * 0.7); $('#blushR').setAttribute('opacity', k * 0.7);
  $('#tgEnd').setAttribute('stop-color', mixC('#e9d9a8', '#f2fbff', k));
  $('#spark').setAttribute('opacity', k > 0.8 ? (k - 0.8) * 5 : 0);
  $('#tBody').style.transform = `translate(${Math.sin(p * 90) * (1 - k) * 4}px, 0) rotate(${(1 - k) * Math.sin(p * 60) * 3}deg)`;
  const fear = Math.round(90 * (1 - k));
  $('#fearV').textContent = fear + '%';
  $('#fearBar').style.width = fear + '%';
  $('#calm').style.setProperty('--k', k);
  const i = Math.min(4, Math.floor(k * 4.999));
  if (i !== capI) { capI = i; $('#cap').innerHTML = t('hero.caps')[i]; if (!reduce) gsap.fromTo('#cap', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }); }
}
if (!reduce) ScrollTrigger.create({ trigger: '#calm', start: 'top top', end: '+=200%', pin: true, scrub: true, onUpdate: (s) => calm(s.progress) });
calm(reduce ? 1 : 0);
gsap.to('#spark', { rotate: 15, transformOrigin: '150px 150px', duration: 2, yoyo: true, repeat: -1, ease: 'sine.inOut' });

// ================= карта зубов =================
const NS = 'http://www.w3.org/2000/svg';
const teeth = []; // {n, x, y, a, w, h}
(function geom() {
  const half = (cx, cy, rx, ry, a0, a1, nums) => nums.forEach((n, i) => {
    const a = ((a0 + ((a1 - a0) * (i + 0.5)) / nums.length) * Math.PI) / 180;
    const pos = n % 10; // 1–2 резцы, 3 клык, 4–5 премоляры, 6–8 моляры
    const w = pos <= 2 ? 31 : pos === 3 ? 33 : pos <= 5 ? 36 : 42;
    teeth.push({ n, x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a), a: (a * 180) / Math.PI + 90, w, h: pos <= 3 ? 50 : 46, pos });
  });
  const up = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
  const lo = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
  half(300, 262, 232, 196, 186, 354, up);
  half(300, 298, 222, 188, 174, 6, lo);
})();
const marks = new Map(); // n → проблема
const opts = { crook: false, hyg: true, white: false };
let shadeNow = 5, shadeWant = 1;
function drawJaw() {
  const fillT = SHADES[shadeNow][1];
  $('#jaw').innerHTML = `<text x="300" y="250" class="jl">${t('chart.top')}</text><text x="300" y="322" class="jl">${t('chart.bot')}</text>` +
    teeth.map((d) => {
      const m = marks.get(d.n);
      const col = m ? PROB[m][0] : fillT;
      const r = d.pos <= 3 ? 10 : 12;
      return `<g class="tooth${m ? ' m' : ''}${m === 'miss' ? ' miss' : ''}" data-n="${d.n}" transform="translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${d.a.toFixed(1)})">
        <rect x="${-d.w / 2}" y="${-d.h / 2}" width="${d.w}" height="${d.h}" rx="${r}" fill="${col}" />
        <text y="5" transform="rotate(${-d.a.toFixed(1)})">${d.n}</text></g>`;
    }).join('');
  $('#legend').innerHTML = Object.keys(PROB).map((k) => `<span><i style="background:${PROB[k][0]}"></i>${t('prob.' + k)}</span>`).join('');
}
function planItems() {
  const items = [];
  const by = {};
  marks.forEach((p, n) => { (by[p] ||= []).push(n); });
  if (opts.hyg && (marks.size || opts.white)) items.push({ s: 'hyg', q: 1, teeth: [] });
  Object.entries(by).forEach(([p, ns]) => {
    items.push({ s: PROB[p][1], q: ns.length, teeth: ns, p });
    if (p === 'pain') items.push({ s: 'car', q: ns.length, teeth: ns, p: 'pain' });
  });
  if (opts.white) items.push({ s: 'white', q: 1, teeth: [] });
  if (opts.crook) items.push({ s: 'align', q: 1, teeth: [] });
  // одинаковые услуги — одной строкой
  const merged = [];
  items.forEach((x) => { const m = merged.find((y) => y.s === x.s); if (m) { m.q += x.q; m.teeth = [...new Set([...m.teeth, ...x.teeth])]; } else merged.push({ ...x, teeth: [...x.teeth] }); });
  return merged;
}
function renderPlan() {
  const it = planItems();
  const total = it.reduce((a, x) => a + S(x.s).p * x.q, 0);
  const mins = it.reduce((a, x) => a + S(x.s).min * x.q, 0);
  const visits = Math.max(1, Math.ceil(mins / 120)) + (it.some((x) => x.s === 'impl') ? 2 : 0);
  const extra = `<label class="chk"><input type="checkbox" data-opt="crook" ${opts.crook ? 'checked' : ''}/> ${t('chart.crook')}</label><label class="chk"><input type="checkbox" data-opt="hyg" ${opts.hyg ? 'checked' : ''}/> ${t('chart.hyg')}</label>`;
  $('#planBox').innerHTML = `<h3>${t('chart.plan')}</h3>${it.length ? `<ul>${it.map((x) => `<li><div><b>${S(x.s).n[L()]}${x.q > 1 ? ` ×${x.q}` : ''}</b>${x.teeth.length ? `<small>${x.teeth.sort().join(', ')}</small>` : ''}</div><span>${fromP()}${money(S(x.s).p * x.q)}</span></li>`).join('')}</ul>
    <div class="ptot"><span>${t('chart.total')} · ${fill(t('chart.visits'), { n: visits })}</span><b>${fromP()}${money(total)}</b></div>` : `<p class="empty">${t('chart.empty')}</p>`}
    ${extra}<div class="row"><a class="btn" href="#plan" data-gobook>${t('chart.go')}</a>${marks.size ? `<button type="button" class="btn ghost" data-reset>${t('chart.reset')}</button>` : ''}</div>`;
  renderBook();
}
const pop = $('#pop');
function openPop(n, el) {
  const r = el.getBoundingClientRect(), box = $('.jaw').getBoundingClientRect();
  pop.hidden = false;
  pop.innerHTML = `<b>${fill(t('chart.tooth'), { n })}</b><div>${Object.keys(PROB).map((k) => `<button type="button" class="${marks.get(n) === k ? 'on' : ''}" data-pr="${k}" data-tn="${n}"><i style="background:${PROB[k][0]}"></i>${t('prob.' + k)}</button>`).join('')}<button type="button" data-pr="ok" data-tn="${n}">✓ ${t('chart.clear')}</button></div>`;
  const x = Math.min(box.width - 190, Math.max(0, r.left - box.left + r.width / 2 - 95));
  const y = r.top - box.top + (n < 30 ? r.height + 6 : -pop.offsetHeight - 6);
  pop.style.left = x + 'px';
  pop.style.top = Math.max(0, y) + 'px';
  gsap.fromTo(pop, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' });
}
$('#jaw').addEventListener('click', (e) => {
  const g = e.target.closest('.tooth');
  if (!g) return;
  openPop(+g.dataset.n, g);
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-pr]');
  if (b) {
    const n = +b.dataset.tn;
    if (b.dataset.pr === 'ok') marks.delete(n); else marks.set(n, b.dataset.pr);
    pop.hidden = true;
    drawJaw();
    renderPlan();
    const g = $(`.tooth[data-n="${n}"] rect`);
    if (g) gsap.fromTo(g, { scale: 1.4, transformOrigin: 'center' }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' });
    return;
  }
  if (!e.target.closest('#pop') && !e.target.closest('.tooth')) pop.hidden = true;
  if (e.target.closest('[data-reset]')) { marks.clear(); drawJaw(); renderPlan(); }
});
$('#planBox').addEventListener('change', (e) => { const o = e.target.dataset.opt; if (o) { opts[o] = e.target.checked; renderPlan(); } });

// ================= оттенок =================
function renderShade() {
  const sw = (id, cur, key) => ($(id).innerHTML = SHADES.map(([n, c], i) => `<button type="button" class="${cur === i ? 'on' : ''}" data-${key}="${i}" style="--c:${c}"><i></i>${n}</button>`).join(''));
  sw('#swNow', shadeNow, 'sn');
  sw('#swWant', shadeWant, 'sw');
  const diff = shadeNow - shadeWant;
  const c1 = SHADES[shadeNow][1], c2 = SHADES[shadeWant][1];
  const row = (c) => Array.from({ length: 8 }, (_, i) => `<i style="background:${c};--h:${[34, 40, 46, 52, 52, 46, 40, 34][i]}px"></i>`).join('');
  $('#smile').innerHTML = `<div class="lips"><span>${t('shade.now')}</span><div class="teeth">${row(c1)}</div></div><div class="arrow">→</div><div class="lips"><span>${t('shade.want')}</span><div class="teeth">${row(c2)}</div></div>`;
  const msg = diff <= 0 ? t('shade.ok') : diff > 6 ? t('shade.ven') : fill(t('shade.need'), { n: diff });
  $('#sRes').innerHTML = `<p>${msg}</p>${diff > 0 && diff <= 6 ? `<button type="button" class="btn" data-white>${opts.white ? '✓ ' + t('shade.added') : t('shade.add')}</button>` : ''}<p class="note">${t('shade.note')}</p>`;
}
$('#shade').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sn],[data-sw],[data-white]');
  if (!b) return;
  if (b.dataset.sn) shadeNow = +b.dataset.sn;
  if (b.dataset.sw) shadeWant = +b.dataset.sw;
  if (b.dataset.white != null) { opts.white = !opts.white; renderPlan(); if (opts.white) toast(t('shade.added')); }
  renderShade();
  drawJaw();
  gsap.from('#smile .teeth i', { y: 6, stagger: 0.02, duration: 0.3 });
});

// ================= запись =================
const bk = { doc: 'any', day: 0, h: null };
const days = () => nextDays(10).filter((d) => d.getDay() !== 0);
const dayLabel = (d) => { const n = nextDays(2); return dayKey(d) === dayKey(n[0]) ? t('today') : dayKey(d) === dayKey(n[1]) ? t('tmr') : `${t('days')[d.getDay()]} ${d.getDate()}`; };
function slots() {
  const d = days()[bk.day];
  const docs = bk.doc === 'any' ? DOCS.map((x) => x.id) : [bk.doc];
  const now = az();
  const map = new Map();
  docs.forEach((doc) => {
    const [a, b] = Dc(doc).h;
    for (let h = a; h < b; h++) {
      const past = dayKey(d) === dayKey(now) && h <= now.getHours();
      const free = !past && !busy(`${doc}|${dayKey(d)}|${h}`, 45);
      const p = map.get(h);
      if (!p || (!p.free && free)) map.set(h, { h, free, who: free ? doc : p?.who });
    }
  });
  return [...map.values()].sort((a, b) => a.h - b.h);
}
const chip = (v, label, on, a) => `<button type="button" class="chip${on ? ' on' : ''}" data-${a}="${v}">${label}</button>`;
function renderBook() {
  // врач по умолчанию — под план: имплант → хирург, элайнеры → ортодонт
  const it = planItems();
  $('#bDoc').innerHTML = [chip('any', t('book.any'), bk.doc === 'any', 'bd'), ...DOCS.map((d) => chip(d.id, `${d.n[L()]} <small>${d.s[L()]}</small>`, bk.doc === d.id, 'bd'))].join('');
  $('#bDay').innerHTML = days().map((d, i) => chip(i, dayLabel(d), bk.day === i, 'bday')).join('');
  const sl = slots();
  if (bk.h != null && !sl.find((x) => x.h === bk.h && x.free)) bk.h = null;
  $('#bTime').innerHTML = sl.some((x) => x.free) ? sl.map((x) => `<button type="button" class="slot${x.free ? '' : ' off'}${bk.h === x.h ? ' on' : ''}" data-bh="${x.h}" ${x.free ? '' : 'disabled'}>${x.h}:00</button>`).join('') : `<p class="empty">${t('book.none')}</p>`;
  const total = it.reduce((a, x) => a + S(x.s).p * x.q, 0);
  $('#bSum').innerHTML = `<p class="lbl">${t('book.sum')}</p><div class="tk"><b>${t('book.svcOnly')}</b><span>${money(S('cons').p)}</span></div>${it.length ? `<ul>${it.map((x) => `<li>${S(x.s).n[L()]}${x.q > 1 ? ` ×${x.q}` : ''}</li>`).join('')}</ul><p class="pt">${t('chart.total')}: <b>${fromP()}${money(total)}</b></p>` : ''}
    <svg viewBox="0 0 600 560" class="mini">${$('#jaw').innerHTML}</svg>`;
}
$('#plan').addEventListener('click', (e) => {
  const b = e.target.closest('[data-bd],[data-bday],[data-bh],#bSend');
  if (!b) return;
  const d = b.dataset;
  if (d.bd) { bk.doc = d.bd; bk.h = null; }
  if (d.bday != null) bk.day = +d.bday;
  if (d.bh != null) bk.h = +d.bh;
  if (b.id === 'bSend') {
    if (bk.h == null) return toast(t('book.needT'));
    const n = $('#bName').value.trim();
    if (!n) { $('#bName').focus(); return toast(t('book.needN')); }
    const it = planItems();
    const who = bk.doc === 'any' ? slots().find((x) => x.h === bk.h)?.who : bk.doc;
    const l = it.map((x) => `• ${S(x.s).n[L()]}${x.q > 1 ? ` ×${x.q}` : ''}${x.teeth.length ? ` (${x.teeth.join(', ')})` : ''}`).join('\n');
    const p = it.length ? fill(t('book.planM'), { l, t: money(it.reduce((a, x) => a + S(x.s).p * x.q, 0)) }) : '';
    window.open(wa(CONTACT.whatsapp, fill(t('book.msg'), { d: Dc(who).n[L()], w: `${dayLabel(days()[bk.day]).toLowerCase()}, ${bk.h}:00`, p, n })), '_blank', 'noopener');
    return;
  }
  renderBook();
});

function renderAll() {
  $('#cap').innerHTML = t('hero.caps')[Math.max(0, capI)];
  drawJaw();
  renderShade();
  renderPlan();
}
i18n.on(renderAll);
i18n.apply();

$$('.sec h2, .sec .kick, .cwrap, .shade, .bk').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
