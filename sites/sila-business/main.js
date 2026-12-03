// «Сила» — уровень «Бизнес»: расписание недели со свободными местами (фильтр по направлению и тренеру),
// запись сразу на несколько занятий одним сообщением, калькулятор абонемента (срок, персональные, опции), акции, тренеры, вопросы.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, nextDays, dayKey, busy, toast } from '../../shared/kit.js';
import { DIRS, COACHES, WEEK, LI, IMG } from '../sila-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const TYPES = [['p8', 18000], ['unl', 25000], ['day', 18000]];
const TERMS = [[1, 0], [3, 0.1], [6, 0.15], [12, 0.25]];
const PT = [[0, 0], [5, 27500], [10, 50000]];
const EXTRA = [['locker', 2000], ['towel', 1500], ['freeze', 3000]];

const T = {
  ru: {
    meta: { title: 'Сила — фитнес-клуб в Астане' },
    nav: { sched: 'Расписание', pass: 'Абонемент', team: 'Тренеры', my: 'Мои записи' },
    hero: { k: 'Фитнес-клуб · Астана', h: 'Свой темп.<br/><em>Свой зал.</em>', t: 'Расписание с живыми местами, запись на несколько занятий сразу и абонемент, который считается при тебе.', cta: 'Расписание', cta2: 'Посчитать абонемент', next: 'Ближайшее занятие: {d} {t} — {n}, мест: {s}' },
    deals: [['Пробная — 0 ₸', 'Первая групповая тренировка бесплатно'], ['Приведи друга', '−20% на первый месяц вам обоим'], ['Дневной безлимит', 'Зал и группы до 16:00 — 18 000 ₸']],
    sched: { h: 'Расписание<br/><em>недели</em>', all: 'Все', anyC: 'Любой тренер', left: 'Мест: {n}', full: 'Мест нет', add: 'Записаться', added: 'Записан', wait: 'В лист ожидания', min: '60 мин', none: 'В этот день по фильтру занятий нет' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], today: 'Сегодня', tmr: 'Завтра',
    pass: { h: 'Посчитай<br/><em>абонемент</em>', type: 'Тип', term: 'Срок', pt: 'Персональные тренировки', extra: 'Опции', mo: 'мес', save: '−{p}%', perMo: '{s} в месяц', total: 'Итого за срок', buy: 'Оформить в WhatsApp', msg: 'Здравствуйте! Хочу абонемент в «Сила»: {t}, {m} мес{pt}{x}. Итого {s}.', ptN: '{n} тренировок', no: 'Без' },
    type: { p8: '8 занятий', unl: 'Безлимит', day: 'Дневной' },
    ex: { locker: 'Личный шкафчик', towel: 'Полотенца', freeze: 'Доп. заморозка +14 дней' },
    team: { h: 'Тренеры', see: 'Его занятия', see2: 'Её занятия' },
    faq: { h: 'Частые<br/><em>вопросы</em>', q: [['Я никогда не занимался. Мне можно?', 'Да. На пробной тренер покажет технику и подберёт нагрузку.'], ['Если занятие полное?', 'Встань в лист ожидания — напишем, когда освободится место.'], ['Можно заморозить абонемент?', 'Да, до 14 дней бесплатно. Дольше — опция в калькуляторе.'], ['Есть душ и раздевалки?', 'Да, с фенами. Шкафчик на день — бесплатно.']] },
    my: { h: 'Мои записи', empty: 'Пока ничего — выбери занятия в расписании', name: 'Имя', namePh: 'Как тебя записать', trial: 'Это моя первая (пробная) тренировка', send: 'Отправить запись в WhatsApp', needN: 'Напиши имя', needI: 'Выбери хотя бы одно занятие', msg: 'Здравствуйте! Запись в «Сила»:\n{l}\n{tr}Имя: {n}', tr: 'Первая тренировка — пробная.\n', wl: 'лист ожидания' },
    foot: '«Сила» · концепт сайта фитнес-клуба (уровень «Бизнес») · бренд выдуман, фото и видео — Pexels, цены — пример',
  },
  kz: {
    meta: { title: 'Сила — Астанадағы фитнес-клуб' },
    nav: { sched: 'Кесте', pass: 'Абонемент', team: 'Жаттықтырушылар', my: 'Жазылуларым' },
    hero: { k: 'Фитнес-клуб · Астана', h: 'Өз қарқының.<br/><em>Өз залың.</em>', t: 'Бос орындары көрінетін кесте, бірнеше сабаққа бірден жазылу және көз алдыңда есептелетін абонемент.', cta: 'Кесте', cta2: 'Абонементті есептеу', next: 'Ең жақын сабақ: {d} {t} — {n}, орын: {s}' },
    deals: [['Сынақ — 0 ₸', 'Алғашқы топтық жаттығу тегін'], ['Досыңды әкел', 'Екеуіңе бірінші айға −20%'], ['Күндізгі шексіз', 'Зал мен топтар 16:00-ге дейін — 18 000 ₸']],
    sched: { h: 'Апта<br/><em>кестесі</em>', all: 'Барлығы', anyC: 'Кез келген жаттықтырушы', left: 'Орын: {n}', full: 'Орын жоқ', add: 'Жазылу', added: 'Жазылдың', wait: 'Күту тізіміне', min: '60 мин', none: 'Бұл күні сүзгі бойынша сабақ жоқ' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'], today: 'Бүгін', tmr: 'Ертең',
    pass: { h: 'Абонементті<br/><em>есепте</em>', type: 'Түрі', term: 'Мерзімі', pt: 'Жеке жаттығулар', extra: 'Опциялар', mo: 'ай', save: '−{p}%', perMo: 'айына {s}', total: 'Мерзімге барлығы', buy: 'WhatsApp-та рәсімдеу', msg: 'Сәлеметсіз бе! «Сила»-ға абонемент алғым келеді: {t}, {m} ай{pt}{x}. Барлығы {s}.', ptN: '{n} жаттығу', no: 'Жоқ' },
    type: { p8: '8 сабақ', unl: 'Шексіз', day: 'Күндізгі' },
    ex: { locker: 'Жеке шкаф', towel: 'Сүлгілер', freeze: 'Қосымша тоқтату +14 күн' },
    team: { h: 'Жаттықтырушылар', see: 'Сабақтары', see2: 'Сабақтары' },
    faq: { h: 'Жиі<br/><em>сұрақтар</em>', q: [['Ешқашан жаттықпадым. Болады ма?', 'Иә. Сынақта жаттықтырушы техниканы көрсетіп, жүктемені таңдайды.'], ['Сабақ толы болса?', 'Күту тізіміне тұр — орын босағанда жазамыз.'], ['Абонементті тоқтатуға бола ма?', 'Иә, 14 күнге дейін тегін. Ұзағырақ — калькулятордағы опция.'], ['Душ пен киім ауыстыратын орын бар ма?', 'Иә, фендерімен. Бір күнге шкаф — тегін.']] },
    my: { h: 'Жазылуларым', empty: 'Әзірге ештеңе — кестеден сабақ таңда', name: 'Атың', namePh: 'Қалай жазайық', trial: 'Бұл менің алғашқы (сынақ) жаттығуым', send: 'Жазылуды WhatsApp-қа жіберу', needN: 'Атыңды жаз', needI: 'Кемінде бір сабақ таңда', msg: 'Сәлеметсіз бе! «Сила»-ға жазылу:\n{l}\n{tr}Атым: {n}', tr: 'Алғашқы жаттығу — сынақ.\n', wl: 'күту тізімі' },
    foot: '«Сила» · фитнес-клуб сайтының концепті («Бизнес» деңгейі) · бренд ойдан шығарылған, фото мен видео — Pexels, бағалар — мысал',
  },
  en: {
    meta: { title: 'Sila — fitness club in Astana' },
    nav: { sched: 'Schedule', pass: 'Pass', team: 'Coaches', my: 'My bookings' },
    hero: { k: 'Fitness club · Astana', h: 'Your pace.<br/><em>Your gym.</em>', t: 'A schedule with live spots, booking several classes at once and a membership priced right in front of you.', cta: 'Schedule', cta2: 'Price a pass', next: 'Next class: {d} {t} — {n}, spots: {s}' },
    deals: [['Trial — 0 ₸', 'Your first group class is free'], ['Bring a friend', '−20% on the first month for both'], ['Daytime unlimited', 'Gym and classes until 16:00 — 18 000 ₸']],
    sched: { h: 'This<br/><em>week</em>', all: 'All', anyC: 'Any coach', left: 'Spots: {n}', full: 'Full', add: 'Book', added: 'Booked', wait: 'Join waitlist', min: '60 min', none: 'No classes match this filter today' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], today: 'Today', tmr: 'Tomorrow',
    pass: { h: 'Price<br/><em>your pass</em>', type: 'Type', term: 'Term', pt: 'Personal training', extra: 'Extras', mo: 'mo', save: '−{p}%', perMo: '{s} a month', total: 'Total for the term', buy: 'Get it on WhatsApp', msg: 'Hello! I’d like a Sila pass: {t}, {m} mo{pt}{x}. Total {s}.', ptN: '{n} sessions', no: 'None' },
    type: { p8: '8 classes', unl: 'Unlimited', day: 'Daytime' },
    ex: { locker: 'Own locker', towel: 'Towels', freeze: 'Extra freeze +14 days' },
    team: { h: 'Coaches', see: 'His classes', see2: 'Her classes' },
    faq: { h: 'Common<br/><em>questions</em>', q: [['I’ve never trained. Is that OK?', 'Yes. On the trial a coach shows technique and sets the load.'], ['What if a class is full?', 'Join the waitlist — we’ll message you when a spot opens.'], ['Can I freeze my pass?', 'Yes, up to 14 days free. Longer — an extra in the calculator.'], ['Showers and lockers?', 'Yes, with hair dryers. Day lockers are free.']] },
    my: { h: 'My bookings', empty: 'Nothing yet — pick classes in the schedule', name: 'Name', namePh: 'Name for the booking', trial: 'This is my first (trial) session', send: 'Send booking to WhatsApp', needN: 'Enter your name', needI: 'Pick at least one class', msg: 'Hello! Booking at Sila:\n{l}\n{tr}Name: {n}', tr: 'First session — trial.\n', wl: 'waitlist' },
    foot: 'Sila · fitness club website concept (Business level) · fictional brand, photos and video — Pexels, sample prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Сила');
levelBar(i18n, 'sila', 'business');
const L = () => LI[i18n.lang];
const D = (id) => DIRS.find((d) => d.id === id);
const Co = (id) => COACHES.find((c) => c.id === id);

// ---------- расписание ----------
const days = () => nextDays(7);
const dayLabel = (i) => (i === 0 ? t('today') : i === 1 ? t('tmr') : `${t('days')[days()[i].getDay()]} ${days()[i].getDate()}`);
function classesOn(i) {
  const d = days()[i];
  const wd = d.getDay() || 7;
  const now = az();
  return WEEK[wd - 1].map((c) => {
    const key = `${dayKey(d)}|${c.h}|${c.dir}`;
    let taken = 0;
    for (let k = 0; k < c.cap; k++) if (busy(`${key}|${k}`, 62)) taken++;
    return { ...c, i, key, left: c.cap - taken, past: i === 0 && c.h <= now.getHours() };
  });
}
const st = { day: 0, dir: 'all', coach: 'all' };
const picked = new Map(); // key → class
function renderSched() {
  $('#days').innerHTML = days().map((_, i) => `<button type="button" class="${st.day === i ? 'on' : ''}" data-day="${i}">${dayLabel(i)}</button>`).join('');
  $('#fDir').innerHTML = [['all', t('sched.all'), '#fff'], ...DIRS.map((d) => [d.id, d.n[L()], d.c])].map(([id, n, c]) => `<button type="button" class="chip${st.dir === id ? ' on' : ''}" style="--c:${c}" data-dir="${id}">${n}</button>`).join('');
  $('#fCoach').innerHTML = [['all', t('sched.anyC')], ...COACHES.map((c) => [c.id, c.n[L()]])].map(([id, n]) => `<button type="button" class="chip${st.coach === id ? ' on' : ''}" data-coach="${id}">${n}</button>`).join('');
  const list = classesOn(st.day).filter((c) => !c.past && (st.dir === 'all' || c.dir === st.dir) && (st.coach === 'all' || c.coach === st.coach));
  $('#classes').innerHTML = list.length ? list.map((c) => {
    const d = D(c.dir);
    const on = picked.has(c.key);
    const pct = (1 - c.left / c.cap) * 100;
    return `<article class="cls${on ? ' on' : ''}" style="--c:${d.c}">
      <b class="tm">${c.h}:00</b>
      <div class="ci"><h3>${d.n[L()]}</h3><p>${Co(c.coach).n[L()]} · ${t('sched.min')}</p></div>
      <div class="seats"><span>${c.left > 0 ? fill(t('sched.left'), { n: c.left }) : t('sched.full')}</span><i style="--w:${pct}%"></i></div>
      <button type="button" class="btn ${on ? 'done' : c.left ? '' : 'ghost'}" data-pick="${c.key}">${on ? '✓ ' + t('sched.added') : c.left ? t('sched.add') : t('sched.wait')}</button>
    </article>`;
  }).join('') : `<p class="none">${t('sched.none')}</p>`;
  $('#myN').textContent = picked.size;
}
function renderNext() {
  for (let i = 0; i < 2; i++) {
    const c = classesOn(i).find((x) => !x.past && x.left > 0);
    if (c) { $('#next').textContent = fill(t('hero.next'), { d: dayLabel(i).toLowerCase(), t: c.h + ':00', n: D(c.dir).n[L()], s: c.left }); return; }
  }
}
function renderMy() {
  $('#myList').innerHTML = picked.size
    ? [...picked.values()].map((c) => `<li style="--c:${D(c.dir).c}"><div><b>${D(c.dir).n[L()]}</b><small>${dayLabel(c.i)}, ${c.h}:00 · ${Co(c.coach).n[L()]}${c.left ? '' : ' · ' + t('my.wl')}</small></div><button type="button" data-pick="${c.key}" aria-label="×">×</button></li>`).join('')
    : `<li class="empty">${t('my.empty')}</li>`;
}

// ---------- калькулятор ----------
const calc = { type: 'unl', term: 3, pt: 0, extra: new Set() };
function renderCalc() {
  const seg = (id, arr, key, label) => ($(id).innerHTML = arr.map(([v, , d]) => `<button type="button" class="${calc[key] === v ? 'on' : ''}" data-${key}="${v}">${label(v)}</button>`).join(''));
  seg('#cType', TYPES, 'type', (v) => t('type.' + v));
  $('#cTerm').innerHTML = TERMS.map(([m, d]) => `<button type="button" class="${calc.term === m ? 'on' : ''}" data-term="${m}">${m} ${t('pass.mo')}${d ? ` <small>${fill(t('pass.save'), { p: d * 100 })}</small>` : ''}</button>`).join('');
  seg('#cPt', PT, 'pt', (v) => (v ? fill(t('pass.ptN'), { n: v }) : t('pass.no')));
  $('#cExtra').innerHTML = EXTRA.map(([id, p]) => `<button type="button" class="chip${calc.extra.has(id) ? ' on' : ''}" data-ex="${id}">${t('ex.' + id)} <small>+${money(p)}${id === 'freeze' ? '' : '/' + t('pass.mo')}</small></button>`).join('');
  const base = TYPES.find((x) => x[0] === calc.type)[1];
  const disc = TERMS.find((x) => x[0] === calc.term)[1];
  const mo = Math.round((base * (1 - disc)) / 100) * 100;
  const ex = [...calc.extra].reduce((a, id) => a + EXTRA.find((x) => x[0] === id)[1] * (id === 'freeze' ? 1 : calc.term), 0);
  const pt = PT.find((x) => x[0] === calc.pt)[1];
  const total = mo * calc.term + ex + pt;
  const ptTxt = calc.pt ? ', ' + fill(t('pass.ptN'), { n: calc.pt }) : '';
  const xTxt = calc.extra.size ? ', ' + [...calc.extra].map((id) => t('ex.' + id)).join(', ') : '';
  $('#cRes').innerHTML = `<p class="lbl">${t('type.' + calc.type)} · ${calc.term} ${t('pass.mo')}</p><p class="pm">${fill(t('pass.perMo'), { s: money(mo) })}</p><p class="lbl">${t('pass.total')}</p><b class="tot" id="tot">${money(total)}</b>
    <a class="btn big full" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, fill(t('pass.msg'), { t: t('type.' + calc.type), m: calc.term, pt: ptTxt, x: xTxt, s: money(total) }))}">${t('pass.buy')}</a>`;
}

function renderStatic() {
  $('#deals').innerHTML = t('deals').map(([a, b], i) => `<div class="deal d${i}"><b>${a}</b><span>${b}</span></div>`).join('');
  $('#teamList').innerHTML = COACHES.map((c, i) => `<article class="coach"><img src="${IMG(c.img)}" alt="" loading="lazy" /><h3>${c.n[L()]}</h3><p>${c.s[L()]}</p><div class="tags">${c.dirs.map((d) => `<span style="--c:${D(d).c}">${D(d).n[L()]}</span>`).join('')}</div><button type="button" class="btn ghost" data-see="${c.id}">${i === 1 || i === 3 ? t('team.see2') : t('team.see')}</button></article>`).join('');
  $('#faq').innerHTML = t('faq.q').map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');
}
const close = () => { $('#drawer').classList.remove('on'); $('#drawer').setAttribute('aria-hidden', 'true'); };
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-day],[data-dir],[data-coach],[data-pick],[data-see],[data-type],[data-term],[data-pt],[data-ex],[data-close],#myBtn,#mSend');
  if (!b) return;
  const d = b.dataset;
  if (d.day) { st.day = +d.day; renderSched(); gsap.from('.cls', { x: 30, opacity: 0, stagger: 0.04, duration: 0.5, ease: 'expo.out' }); }
  else if (d.dir) { st.dir = d.dir; renderSched(); }
  else if (d.coach) { st.coach = d.coach; renderSched(); }
  else if (d.see) { st.coach = d.see; st.dir = 'all'; renderSched(); $('#sched').scrollIntoView({ behavior: 'smooth' }); }
  else if (d.pick) {
    if (picked.has(d.pick)) picked.delete(d.pick);
    else {
      const c = days().flatMap((_, i) => classesOn(i)).find((x) => x.key === d.pick);
      picked.set(d.pick, c);
      toast(`✓ ${D(c.dir).n[L()]}, ${c.h}:00`);
      gsap.fromTo('#myBtn', { scale: 1.2 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,0.4)' });
    }
    renderSched(); renderMy();
  }
  else if (d.type) { calc.type = d.type; renderCalc(); }
  else if (d.term) { calc.term = +d.term; renderCalc(); }
  else if (d.pt != null) { calc.pt = +d.pt; renderCalc(); }
  else if (d.ex) { calc.extra.has(d.ex) ? calc.extra.delete(d.ex) : calc.extra.add(d.ex); renderCalc(); }
  else if (d.close != null) close();
  else if (b.id === 'myBtn') { renderMy(); $('#drawer').classList.add('on'); $('#drawer').setAttribute('aria-hidden', 'false'); gsap.fromTo('.dr-card', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }); }
  else if (b.id === 'mSend') {
    if (!picked.size) return toast(t('my.needI'));
    const n = $('#mName').value.trim();
    if (!n) { $('#mName').focus(); return toast(t('my.needN')); }
    const l = [...picked.values()].map((c) => `• ${dayLabel(c.i)}, ${c.h}:00 — ${D(c.dir).n[L()]} (${Co(c.coach).n[L()]})${c.left ? '' : ' — ' + t('my.wl')}`).join('\n');
    window.open(wa(CONTACT.whatsapp, fill(t('my.msg'), { l, tr: $('#mTrial').checked ? t('my.tr') : '', n })), '_blank', 'noopener');
  }
});
addEventListener('keydown', (e) => e.key === 'Escape' && close());

function renderAll() { renderStatic(); renderSched(); renderNext(); renderCalc(); renderMy(); }
i18n.on(renderAll);
i18n.apply();

gsap.from('.hero-in > *', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out' });
$$('.sec h2, .calc, .coach, .deal').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
