// BILIM — уровень «Бизнес»: тест уровня английского (6 вопросов → уровень и подходящая группа), расписание групп
// по курсам со свободными местами, запись в несколько групп, период оплаты и семейная скидка, пример отчёта родителям.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, busy, toast } from '../../shared/kit.js';
import { COURSES, TEACHERS, GROUPS, LI } from '../bilim-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const PERIODS = [[1, 0], [3, 0.05], [9, 0.1]];
// вопросы теста: [вопрос, варианты, верный индекс]
const QUIZ = [
  ['I ___ a student.', ['am', 'is', 'are'], 0],
  ['She ___ to school every day.', ['go', 'goes', 'going'], 1],
  ['Yesterday we ___ a film.', ['watch', 'watched', 'have watched'], 1],
  ['If it rains, we ___ at home.', ['stay', 'will stay', 'stayed'], 1],
  ['I have lived here ___ 2019.', ['for', 'since', 'from'], 1],
  ['The book ___ by millions of people.', ['has read', 'has been read', 'is reading'], 1],
];
const LEVELS = ['A1', 'A2', 'B1', 'B2'];

const T = {
  ru: {
    meta: { title: 'BILIM — курсы и обучение в Астане' },
    nav: { test: 'Тест уровня', groups: 'Расписание', report: 'Отчёт', my: 'Запись' },
    hero: { k: 'Учебный центр · Астана', h: 'Узнайте уровень —<br/><em>выберите группу</em>', t: 'Короткий тест по английскому, расписание всех групп со свободными местами и запись за минуту.', cta: 'Пройти тест · 1 минута', cta2: 'Расписание' },
    deals: [['Пробный урок — 0 ₸', 'В любой группе'], ['Второй ребёнок −10%', 'Скидка на всю семью'], ['Оплата за 9 месяцев', '−10% на весь учебный год']],
    test: { h: 'Тест уровня<br/><em>английского</em>', q: 'Вопрос {i} из {n}', res: 'Ваш уровень: {l}', ok: 'Верно: {c} из {n}', rec: 'Подойдёт группа', again: 'Пройти ещё раз', see: 'Смотреть группы', ld: { A1: 'Начинаем с основ — разговор с первого урока.', A2: 'База есть — расширяем словарь и грамматику.', B1: 'Уверенный уровень — готовим к свободной речи.', B2: 'Сильный уровень — пора к IELTS.' } },
    g: { h: 'Расписание<br/><em>групп</em>', all: 'Все', left: 'Мест: {n}', full: 'Мест нет', add: 'Записаться', added: 'В записи', wait: 'В лист ожидания', days: ['', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] },
    r: { h: 'Отчёт<br/><em>родителям</em>', t: 'Каждый месяц присылаем в WhatsApp: посещаемость, оценки и что улучшить дома.', note: 'Пример отчёта, имя и цифры вымышлены.', kid: 'Алихан, 11 лет · Английский', rows: [['Посещаемость', 0.92], ['Домашние задания', 0.8], ['Разговорная речь', 0.7], ['Словарь', 0.85]], tip: 'Совет на месяц: 10 минут английских мультфильмов в день.' },
    faq: { h: 'Частые<br/><em>вопросы</em>', q: [['А если пропустили урок?', 'Пришлём запись и задание. Можно отработать с другой группой.'], ['Можно перейти в другую группу?', 'Да, если там есть места — без доплаты.'], ['Как платить?', 'Kaspi, карта. За 3 месяца −5%, за 9 месяцев −10%.']] },
    my: { h: 'Запись', empty: 'Выберите группу в расписании', kid: 'Имя ребёнка', kidPh: 'Как зовут ученика', age: 'Возраст', period: 'Оплата за', sib: 'Второй ребёнок в семье (−10%)', send: 'Отправить запись в WhatsApp', mo: 'мес', sum: 'В месяц', total: 'К оплате за период', disc: 'Скидка', needG: 'Выберите группу', needN: 'Напишите имя ребёнка', msg: 'Здравствуйте! Запись в BILIM:\n{l}\nУченик: {n}{a}\nОплата за {p} мес: {t}{s}\nХочу начать с пробного урока.', sibM: ' (второй ребёнок −10%)', ageM: ', {a} лет', wl: 'лист ожидания', lvl: 'Уровень по тесту: {l}' },
    foot: 'BILIM · концепт сайта учебного центра (уровень «Бизнес») · бренд выдуман, фото — Pexels, цены — пример',
  },
  kz: {
    meta: { title: 'BILIM — Астанадағы курстар мен оқыту' },
    nav: { test: 'Деңгей тесті', groups: 'Кесте', report: 'Есеп', my: 'Жазылу' },
    hero: { k: 'Оқу орталығы · Астана', h: 'Деңгейді біліп —<br/><em>топ таңдаңыз</em>', t: 'Ағылшыннан қысқа тест, бос орындары бар барлық топтың кестесі және бір минутта жазылу.', cta: 'Тест тапсыру · 1 минут', cta2: 'Кесте' },
    deals: [['Сынақ сабақ — 0 ₸', 'Кез келген топта'], ['Екінші балаға −10%', 'Бүкіл отбасыға жеңілдік'], ['9 айға төлем', 'Бүкіл оқу жылына −10%']],
    test: { h: 'Ағылшын<br/><em>деңгейінің тесті</em>', q: '{n} сұрақтың {i}-сі', res: 'Деңгейіңіз: {l}', ok: 'Дұрыс: {n}-нен {c}', rec: 'Сәйкес топ', again: 'Қайта тапсыру', see: 'Топтарды көру', ld: { A1: 'Негізден бастаймыз — алғашқы сабақтан сөйлейміз.', A2: 'Негіз бар — сөздік пен грамматиканы кеңейтеміз.', B1: 'Сенімді деңгей — еркін сөйлеуге дайындаймыз.', B2: 'Күшті деңгей — IELTS-ке уақыт.' } },
    g: { h: 'Топтар<br/><em>кестесі</em>', all: 'Барлығы', left: 'Орын: {n}', full: 'Орын жоқ', add: 'Жазылу', added: 'Жазылуда', wait: 'Күту тізіміне', days: ['', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'] },
    r: { h: 'Ата-анаға<br/><em>есеп</em>', t: 'Ай сайын WhatsApp-қа жібереміз: қатысу, бағалар және үйде нені жақсарту керек.', note: 'Есеп мысалы, аты мен сандар ойдан шығарылған.', kid: 'Әлихан, 11 жаста · Ағылшын', rows: [['Қатысу', 0.92], ['Үй тапсырмасы', 0.8], ['Ауызша сөйлеу', 0.7], ['Сөздік', 0.85]], tip: 'Айлық кеңес: күніне 10 минут ағылшынша мультфильм.' },
    faq: { h: 'Жиі<br/><em>сұрақтар</em>', q: [['Сабақ қалып қойса?', 'Жазба мен тапсырма жібереміз. Басқа топпен өтеуге болады.'], ['Басқа топқа ауысуға бола ма?', 'Иә, орын болса — қосымша ақысыз.'], ['Қалай төлеймін?', 'Kaspi, карта. 3 айға −5%, 9 айға −10%.']] },
    my: { h: 'Жазылу', empty: 'Кестеден топ таңдаңыз', kid: 'Баланың аты', kidPh: 'Оқушының есімі', age: 'Жасы', period: 'Төлем', sib: 'Отбасындағы екінші бала (−10%)', send: 'Жазылуды WhatsApp-қа жіберу', mo: 'ай', sum: 'Айына', total: 'Кезеңге төлем', disc: 'Жеңілдік', needG: 'Топ таңдаңыз', needN: 'Баланың атын жазыңыз', msg: 'Сәлеметсіз бе! BILIM-ге жазылу:\n{l}\nОқушы: {n}{a}\n{p} айға төлем: {t}{s}\nСынақ сабақтан бастағым келеді.', sibM: ' (екінші бала −10%)', ageM: ', {a} жаста', wl: 'күту тізімі', lvl: 'Тест бойынша деңгей: {l}' },
    foot: 'BILIM · оқу орталығы сайтының концепті («Бизнес» деңгейі) · бренд ойдан шығарылған, фото — Pexels, бағалар — мысал',
  },
  en: {
    meta: { title: 'BILIM — courses in Astana' },
    nav: { test: 'Level test', groups: 'Schedule', report: 'Report', my: 'Sign-up' },
    hero: { k: 'Learning centre · Astana', h: 'Find your level —<br/><em>pick a group</em>', t: 'A short English test, every group’s schedule with free spots, and sign-up in a minute.', cta: 'Take the test · 1 minute', cta2: 'Schedule' },
    deals: [['Trial lesson — 0 ₸', 'In any group'], ['Second child −10%', 'A family discount'], ['Pay for 9 months', '−10% for the school year']],
    test: { h: 'English<br/><em>level test</em>', q: 'Question {i} of {n}', res: 'Your level: {l}', ok: 'Correct: {c} of {n}', rec: 'Suggested group', again: 'Retake', see: 'See groups', ld: { A1: 'We start from basics — speaking from lesson one.', A2: 'You have a base — let’s grow vocabulary and grammar.', B1: 'A solid level — let’s get you speaking freely.', B2: 'A strong level — time for IELTS.' } },
    g: { h: 'Group<br/><em>schedule</em>', all: 'All', left: 'Spots: {n}', full: 'Full', add: 'Sign up', added: 'Added', wait: 'Join waitlist', days: ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },
    r: { h: 'Report<br/><em>to parents</em>', t: 'Every month on WhatsApp: attendance, grades and what to practise at home.', note: 'A sample report; name and numbers are made up.', kid: 'Alikhan, 11 · English', rows: [['Attendance', 0.92], ['Homework', 0.8], ['Speaking', 0.7], ['Vocabulary', 0.85]], tip: 'Tip of the month: 10 minutes of English cartoons a day.' },
    faq: { h: 'Common<br/><em>questions</em>', q: [['Missed a lesson?', 'We send the recording and homework; you can make it up with another group.'], ['Can we switch groups?', 'Yes, if there are spots — no extra charge.'], ['How do we pay?', 'Kaspi, card. 3 months −5%, 9 months −10%.']] },
    my: { h: 'Sign-up', empty: 'Pick a group in the schedule', kid: 'Child’s name', kidPh: 'Student’s name', age: 'Age', period: 'Pay for', sib: 'Second child in the family (−10%)', send: 'Send sign-up to WhatsApp', mo: 'mo', sum: 'Per month', total: 'Due for the period', disc: 'Discount', needG: 'Pick a group', needN: 'Enter the child’s name', msg: 'Hello! Sign-up at BILIM:\n{l}\nStudent: {n}{a}\nPaying for {p} mo: {t}{s}\nWe’d like to start with a trial lesson.', sibM: ' (second child −10%)', ageM: ', age {a}', wl: 'waitlist', lvl: 'Test level: {l}' },
    foot: 'BILIM · learning centre website concept (Business level) · fictional brand, photos — Pexels, sample prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'BILIM');
levelBar(i18n, 'bilim', 'business');
const L = () => LI[i18n.lang];
const C = (id) => COURSES.find((c) => c.id === id);
const Tc = (id) => TEACHERS.find((x) => x.id === id);
const gKey = (g) => `${g[0]}|${g[1].join('')}|${g[2]}`;
const left = (g) => { let n = 0; for (let k = 0; k < g[3]; k++) if (busy(`${gKey(g)}|${k}`, 70)) n++; return g[3] - n; };
const gLabel = (g) => `${g[1].map((d) => t('g.days')[d]).join('/')} ${g[2]}:00`;

// ---------- тест ----------
let qi = 0, ans = [], level = null;
function renderQuiz() {
  if (qi >= QUIZ.length) {
    const c = ans.filter((a, i) => a === QUIZ[i][2]).length;
    level = LEVELS[Math.min(3, Math.floor(c / 1.6))];
    const course = level === 'B2' ? 'ielts' : 'eng';
    const grp = GROUPS.find((g) => g[0] === course && left(g) > 0) || GROUPS.find((g) => g[0] === course);
    $('#quiz').innerHTML = `<div class="res"><div class="badge">${level}</div><div><h3>${fill(t('test.res'), { l: level })}</h3><p>${fill(t('test.ok'), { c, n: QUIZ.length })} · ${t('test.ld.' + level)}</p>
      <p class="lbl">${t('test.rec')}</p><div class="recg" style="--c:${C(course).c}"><b>${C(course).n[L()]}</b><span>${gLabel(grp)} · ${Tc(C(course).t).n[L()]}</span><button type="button" class="btn sm" data-pick="${gKey(grp)}">${t('g.add')}</button></div>
      <div class="row"><button type="button" class="btn ghost" data-again>${t('test.again')}</button><a class="btn ghost" href="#groups">${t('test.see')}</a></div></div></div>`;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.from('.badge', { scale: 0, rotate: -40, duration: 0.8, ease: 'elastic.out(1,0.5)' });
    return;
  }
  const [q, opts] = QUIZ[qi];
  $('#quiz').innerHTML = `<div class="qbar"><i style="width:${(qi / QUIZ.length) * 100}%"></i></div><p class="lbl">${fill(t('test.q'), { i: qi + 1, n: QUIZ.length })}</p><h3 class="qq">${q.replace('___', '<u>&nbsp;?&nbsp;</u>')}</h3><div class="opts">${opts.map((o, i) => `<button type="button" data-ans="${i}">${o}</button>`).join('')}</div>`;
}
$('#quiz').addEventListener('click', (e) => {
  const a = e.target.closest('[data-ans]');
  if (a) {
    const ok = +a.dataset.ans === QUIZ[qi][2];
    a.classList.add(ok ? 'ok' : 'bad');
    ans.push(+a.dataset.ans);
    setTimeout(() => { qi++; renderQuiz(); }, 450);
  }
  if (e.target.closest('[data-again]')) { qi = 0; ans = []; level = null; renderQuiz(); }
});

// ---------- расписание и запись ----------
let tab = 'all';
const picked = new Map();
function renderGroups() {
  $('#tabs').innerHTML = [['all', t('g.all')], ...COURSES.map((c) => [c.id, c.n[L()]])].map(([id, n]) => `<button type="button" class="${tab === id ? 'on' : ''}" data-tab="${id}">${n}</button>`).join('');
  $('#glist').innerHTML = GROUPS.filter((g) => tab === 'all' || g[0] === tab).map((g) => {
    const c = C(g[0]);
    const l = left(g);
    const on = picked.has(gKey(g));
    return `<article class="grp${on ? ' on' : ''}" style="--c:${c.c}"><div class="gi"><b>${c.n[L()]}</b><span>${gLabel(g)} · ${Tc(c.t).n[L()]} · ${c.age}</span></div>
      <div class="seats">${Array.from({ length: g[3] }, (_, i) => `<i class="${i < g[3] - l ? 'x' : ''}"></i>`).join('')}<small>${l ? fill(t('g.left'), { n: l }) : t('g.full')}</small></div>
      <b class="pr">${money(c.p)}</b><button type="button" class="btn sm${on ? ' done' : l ? '' : ' ghost'}" data-pick="${gKey(g)}">${on ? '✓ ' + t('g.added') : l ? t('g.add') : t('g.wait')}</button></article>`;
  }).join('');
  $('#myN').textContent = picked.size;
}
let per = 1;
function calc() {
  const mo = [...picked.values()].reduce((a, g) => a + C(g[0]).p, 0);
  const d = PERIODS.find((p) => p[0] === per)[1] + ($('#sib').checked ? 0.1 : 0);
  const total = Math.round((mo * per * (1 - d)) / 100) * 100;
  return { mo, d, total };
}
function renderMy() {
  $('#myList').innerHTML = picked.size ? [...picked.values()].map((g) => `<li style="--c:${C(g[0]).c}"><div><b>${C(g[0]).n[L()]}</b><small>${gLabel(g)}${left(g) ? '' : ' · ' + t('my.wl')}</small></div><button type="button" data-pick="${gKey(g)}" aria-label="×">×</button></li>`).join('') : `<li class="empty">${t('my.empty')}</li>`;
  $('#per').innerHTML = PERIODS.map(([m, d]) => `<button type="button" class="${per === m ? 'on' : ''}" data-per="${m}">${m} ${t('my.mo')}${d ? ` <small>−${d * 100}%</small>` : ''}</button>`).join('');
  const c = calc();
  $('#tot').innerHTML = `<p><span>${t('my.sum')}</span><span>${money(c.mo)}</span></p>${c.d ? `<p class="disc"><span>${t('my.disc')}</span><span>−${Math.round(c.d * 100)}%</span></p>` : ''}<p class="big"><span>${t('my.total')}</span><b>${money(c.total)}</b></p>`;
}
const close = () => { $('#drawer').classList.remove('on'); $('#drawer').setAttribute('aria-hidden', 'true'); };
const open = () => { renderMy(); $('#drawer').classList.add('on'); $('#drawer').setAttribute('aria-hidden', 'false'); gsap.fromTo('.dr-card', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }); };
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab],[data-pick],[data-per],[data-close],#myBtn,#send');
  if (!b) return;
  const d = b.dataset;
  if (d.tab) { tab = d.tab; renderGroups(); gsap.from('.grp', { y: 16, opacity: 0, stagger: 0.04, duration: 0.4 }); }
  else if (d.pick) {
    if (picked.has(d.pick)) picked.delete(d.pick);
    else { picked.set(d.pick, GROUPS.find((g) => gKey(g) === d.pick)); toast('✓ ' + C(d.pick.split('|')[0]).n[L()]); gsap.fromTo('#myBtn', { scale: 1.2 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,0.4)' }); }
    renderGroups(); renderMy();
    if (b.closest('#quiz')) open();
  }
  else if (d.per) { per = +d.per; renderMy(); }
  else if (d.close != null) close();
  else if (b.id === 'myBtn') open();
  else if (b.id === 'send') {
    if (!picked.size) return toast(t('my.needG'));
    const n = $('#kName').value.trim();
    if (!n) { $('#kName').focus(); return toast(t('my.needN')); }
    const c = calc();
    const age = $('#kAge').value.trim();
    const l = [...picked.values()].map((g) => `• ${C(g[0]).n[L()]}, ${gLabel(g)}${left(g) ? '' : ' (' + t('my.wl') + ')'}`).join('\n') + (level ? '\n' + fill(t('my.lvl'), { l: level }) : '');
    window.open(wa(CONTACT.whatsapp, fill(t('my.msg'), { l, n, a: age ? fill(t('my.ageM'), { a: age }) : '', p: per, t: money(c.total), s: $('#sib').checked ? t('my.sibM') : '' })), '_blank', 'noopener');
  }
});
$('#sib').addEventListener('change', renderMy);
addEventListener('keydown', (e) => e.key === 'Escape' && close());

function renderStatic() {
  $('#deals').innerHTML = t('deals').map(([a, b], i) => `<div class="deal d${i}"><b>${a}</b><span>${b}</span></div>`).join('');
  $('#rep').innerHTML = `<div class="rh"><b>${t('r.kid')}</b><span>BILIM</span></div>${t('r.rows').map(([n, v]) => `<div class="rr"><span>${n}</span><i><em style="width:${v * 100}%"></em></i><b>${Math.round(v * 100)}%</b></div>`).join('')}<p class="rtip">💡 ${t('r.tip')}</p>`;
  $('#faq').innerHTML = t('faq.q').map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');
}
function renderAll() { renderStatic(); renderQuiz(); renderGroups(); renderMy(); }
i18n.on(renderAll);
i18n.apply();

gsap.from('.hero-txt > *', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out' });
$$('.sec h2, .quiz, .rep, .deal').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
ScrollTrigger.create({ trigger: '#rep', start: 'top 80%', once: true, onEnter: () => gsap.from('#rep .rr em', { width: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out' }) });
