// «Улыбка» — уровень «Бизнес»: каталог услуг по вкладкам, запись по шагам (услуга → врач → день и время → имя),
// акции, до/после отбеливания (иллюстрация), калькулятор рассрочки, вопросы.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, nextDays, dayKey, busy, toast } from '../../shared/kit.js';
import { SERVICES, DOCS, CATS, LI, IMG } from '../ulybka-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const TERMS = [3, 6, 12, 24];

const T = {
  ru: {
    meta: { title: 'Улыбка — стоматология в Астане' },
    nav: { svc: 'Услуги', book: 'Запись', pay: 'Рассрочка', cta: 'Записаться' },
    hero: { k: 'Стоматология · Астана', h: 'Запись к врачу —<br/><em>за минуту</em>', t: 'Выберите услугу, врача и свободное время. Смету покажем до лечения, оплатить можно в рассрочку.', cta: 'Записаться онлайн', cta2: 'Услуги и цены', stats: [['4', 'врача'], ['6 дней', 'в неделю'], ['0 ₸', 'консультация ортодонта']], slot: 'Ближайшее окно: {d}, {t}' },
    deals: [['Консультация ортодонта — 0 ₸', 'Скажем, нужны ли элайнеры или брекеты'], ['Гигиена 2 раза в год', '−20% на вторую чистку в течение года'], ['Семейная скидка', '−10%, если лечитесь от трёх человек']],
    svc: { h: 'Услуги<br/><em>и цены</em>', from: 'от', min: 'мин', book: 'Записаться' },
    cat: { check: 'Осмотр', treat: 'Лечение', beauty: 'Эстетика', kids: 'Дети' },
    book: { h: 'Запись<br/><em>по шагам</em>', st: ['Услуга', 'Врач', 'Время', 'Готово'], next: 'Дальше', back: 'Назад', any: 'Любой свободный', day: 'День', time: 'Время', name: 'Имя', namePh: 'Как к вам обращаться', first: 'Я у вас впервые', send: 'Отправить запись в WhatsApp', sum: 'Проверьте запись', s: 'Услуга', d: 'Врач', w: 'Когда', p: 'Цена', none: 'В этот день окон нет — выберите другой', needT: 'Выберите время', needN: 'Напишите имя', msg: 'Здравствуйте! Запись в «Улыбку»:\nУслуга: {s}\nВрач: {d}\nКогда: {w}\n{f}Имя: {n}', firstM: 'Первый визит.\n' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], today: 'Сегодня', tmr: 'Завтра',
    ba: { h: 'До и после<br/><em>отбеливания</em>', t: 'Потяните ползунок. Отбеливание осветляет эмаль до 8 тонов за визит.', note: 'Иллюстрация, а не фото пациента.', b: 'До', a: 'После' },
    pay: { h: 'Рассрочка<br/><em>без переплат</em>', svc: 'Что лечим', qty: 'Количество', term: 'Срок, мес', mo: 'в месяц', total: 'Сумма', go: 'Обсудить план в WhatsApp', note: 'Условия рассрочки — пример, точные — у банка.', msg: 'Здравствуйте! Хочу {s} ×{q} в рассрочку на {m} мес (~{p} в месяц).' },
    faq: { h: 'Частые<br/><em>вопросы</em>', q: [['Будет больно?', 'Нет: современная анестезия, а перед уколом — обезболивающий гель.'], ['Сколько стоит лечение?', 'Точную смету покажем после осмотра и снимка, до начала лечения.'], ['Можно с ребёнком?', 'Да, у нас детский стоматолог и игровая зона.'], ['Есть гарантия?', 'Да, на пломбы, коронки и импланты — письменная.']] },
    foot: '«Улыбка» · концепт сайта стоматологии (уровень «Бизнес») · бренд выдуман, фото — Pexels, цены — пример',
  },
  kz: {
    meta: { title: 'Улыбка — Астанадағы стоматология' },
    nav: { svc: 'Қызметтер', book: 'Жазылу', pay: 'Бөліп төлеу', cta: 'Жазылу' },
    hero: { k: 'Стоматология · Астана', h: 'Дәрігерге жазылу —<br/><em>бір минутта</em>', t: 'Қызметті, дәрігерді және бос уақытты таңдаңыз. Сметаны емдеуге дейін көрсетеміз, бөліп төлеуге болады.', cta: 'Онлайн жазылу', cta2: 'Қызметтер мен бағалар', stats: [['4', 'дәрігер'], ['6 күн', 'аптасына'], ['0 ₸', 'ортодонт кеңесі']], slot: 'Ең жақын уақыт: {d}, {t}' },
    deals: [['Ортодонт кеңесі — 0 ₸', 'Элайнер не брекет керек пе — айтамыз'], ['Жылына 2 рет гигиена', 'Жыл ішіндегі екінші тазалауға −20%'], ['Отбасылық жеңілдік', 'Үш адамнан бастап емделсеңіз −10%']],
    svc: { h: 'Қызметтер<br/><em>мен бағалар</em>', from: '', min: 'мин', book: 'Жазылу' },
    cat: { check: 'Тексеру', treat: 'Емдеу', beauty: 'Эстетика', kids: 'Балалар' },
    book: { h: 'Қадаммен<br/><em>жазылу</em>', st: ['Қызмет', 'Дәрігер', 'Уақыт', 'Дайын'], next: 'Әрі қарай', back: 'Артқа', any: 'Кез келген бос', day: 'Күн', time: 'Уақыт', name: 'Атыңыз', namePh: 'Сізге қалай жүгінейік', first: 'Сіздерде бірінші ретпін', send: 'Жазылуды WhatsApp-қа жіберу', sum: 'Жазылуды тексеріңіз', s: 'Қызмет', d: 'Дәрігер', w: 'Қашан', p: 'Баға', none: 'Бұл күні бос уақыт жоқ — басқасын таңдаңыз', needT: 'Уақытты таңдаңыз', needN: 'Атыңызды жазыңыз', msg: 'Сәлеметсіз бе! «Улыбка»-ға жазылу:\nҚызмет: {s}\nДәрігер: {d}\nҚашан: {w}\n{f}Атым: {n}', firstM: 'Алғашқы келу.\n' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'], today: 'Бүгін', tmr: 'Ертең',
    ba: { h: 'Ағартуға<br/><em>дейін және кейін</em>', t: 'Жүгірткіні тартыңыз. Ағарту бір келуде кіреукені 8 тонға дейін ағартады.', note: 'Бұл иллюстрация, пациент суреті емес.', b: 'Дейін', a: 'Кейін' },
    pay: { h: 'Үстемесіз<br/><em>бөліп төлеу</em>', svc: 'Не емдейміз', qty: 'Саны', term: 'Мерзім, ай', mo: 'айына', total: 'Сома', go: 'Жоспарды WhatsApp-та талқылау', note: 'Бөліп төлеу шарттары — мысал, нақтысы — банкте.', msg: 'Сәлеметсіз бе! {s} ×{q} бөліп төлеуге {m} айға керек (~айына {p}).' },
    faq: { h: 'Жиі<br/><em>сұрақтар</em>', q: [['Ауырта ма?', 'Жоқ: заманауи анестезия, инъекция алдында ауырсынуды басатын гель.'], ['Емдеу қанша тұрады?', 'Нақты сметаны тексеру мен суреттен кейін, емдеуге дейін көрсетеміз.'], ['Баламен келуге бола ма?', 'Иә, балалар стоматологы және ойын аймағы бар.'], ['Кепілдік бар ма?', 'Иә, пломба, коронка және имплантқа — жазбаша.']] },
    foot: '«Улыбка» · стоматология сайтының концепті («Бизнес» деңгейі) · бренд ойдан шығарылған, фото — Pexels, бағалар — мысал',
  },
  en: {
    meta: { title: 'Ulybka — dental clinic in Astana' },
    nav: { svc: 'Services', book: 'Booking', pay: 'Instalments', cta: 'Book' },
    hero: { k: 'Dental clinic · Astana', h: 'Book a dentist —<br/><em>in a minute</em>', t: 'Pick a service, a dentist and a free time. We show the estimate before treatment; pay in instalments.', cta: 'Book online', cta2: 'Services & prices', stats: [['4', 'dentists'], ['6 days', 'a week'], ['0 ₸', 'orthodontic consult']], slot: 'Next free slot: {d}, {t}' },
    deals: [['Orthodontic consult — 0 ₸', 'We’ll tell you if you need aligners or braces'], ['Cleaning twice a year', '−20% on your second cleaning within a year'], ['Family discount', '−10% when three or more of you are treated']],
    svc: { h: 'Services<br/><em>& prices</em>', from: 'from', min: 'min', book: 'Book' },
    cat: { check: 'Check-up', treat: 'Treatment', beauty: 'Cosmetic', kids: 'Kids' },
    book: { h: 'Book<br/><em>step by step</em>', st: ['Service', 'Dentist', 'Time', 'Done'], next: 'Next', back: 'Back', any: 'Any available', day: 'Day', time: 'Time', name: 'Name', namePh: 'How should we address you', first: 'It’s my first visit', send: 'Send booking to WhatsApp', sum: 'Check your booking', s: 'Service', d: 'Dentist', w: 'When', p: 'Price', none: 'No slots that day — pick another', needT: 'Pick a time', needN: 'Enter your name', msg: 'Hello! Booking at Ulybka:\nService: {s}\nDentist: {d}\nWhen: {w}\n{f}Name: {n}', firstM: 'First visit.\n' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], today: 'Today', tmr: 'Tomorrow',
    ba: { h: 'Before & after<br/><em>whitening</em>', t: 'Drag the slider. Whitening lightens enamel by up to 8 shades in one visit.', note: 'An illustration, not a patient photo.', b: 'Before', a: 'After' },
    pay: { h: 'Instalments<br/><em>with no mark-up</em>', svc: 'Treatment', qty: 'Quantity', term: 'Term, months', mo: 'a month', total: 'Total', go: 'Discuss the plan on WhatsApp', note: 'Instalment terms are a sample; the bank sets the real ones.', msg: 'Hello! I’d like {s} ×{q} in instalments over {m} months (~{p} a month).' },
    faq: { h: 'Common<br/><em>questions</em>', q: [['Will it hurt?', 'No: modern anaesthesia, plus a numbing gel before the injection.'], ['How much will it cost?', 'We show the exact estimate after a check-up and X-ray, before treatment.'], ['Can I bring my child?', 'Yes, we have a paediatric dentist and a play corner.'], ['Is there a guarantee?', 'Yes, written, for fillings, crowns and implants.']] },
    foot: 'Ulybka · dental clinic website concept (Business level) · fictional brand, photos — Pexels, sample prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Улыбка');
levelBar(i18n, 'ulybka', 'business');
const L = () => LI[i18n.lang];
const S = (id) => SERVICES.find((s) => s.id === id);
const Dc = (id) => DOCS.find((d) => d.id === id);
const pfx = () => (t('svc.from') ? t('svc.from') + ' ' : '');

// ---------- запись по шагам ----------
const days = () => nextDays(10).filter((d) => d.getDay() !== 0);
const dayLabel = (d) => { const n = nextDays(2); return dayKey(d) === dayKey(n[0]) ? t('today') : dayKey(d) === dayKey(n[1]) ? t('tmr') : `${t('days')[d.getDay()]} ${d.getDate()}`; };
const st = { step: 0, svc: 'cons', doc: 'any', day: 0, h: null, tab: 'check' };
function slotsFor(doc, d) {
  const [a, b] = Dc(doc).h;
  const now = az();
  const today = dayKey(d) === dayKey(now);
  const out = [];
  for (let h = a; h < b; h++) for (const m of [0, 30]) {
    const past = today && (h < now.getHours() || (h === now.getHours() && m <= now.getMinutes()));
    out.push({ t: `${h}:${m ? '30' : '00'}`, free: !past && !busy(`${doc}|${dayKey(d)}|${h}|${m}`, 45) });
  }
  return out;
}
function slots() {
  const d = days()[st.day];
  const docs = st.doc === 'any' ? S(st.svc).doc : [st.doc];
  const map = new Map();
  docs.forEach((doc) => slotsFor(doc, d).forEach((s) => { const p = map.get(s.t); if (!p || (!p.free && s.free)) map.set(s.t, { ...s, who: s.free ? doc : p?.who }); }));
  return [...map.values()].sort((a, b) => parseFloat(a.t.replace(':', '.')) - parseFloat(b.t.replace(':', '.')));
}
const chip = (v, label, on, a) => `<button type="button" class="chip${on ? ' on' : ''}" data-${a}="${v}">${label}</button>`;
function renderWiz() {
  $('#steps').innerHTML = t('book.st').map((s, i) => `<li class="${i < st.step ? 'done' : i === st.step ? 'on' : ''}"><b>${i + 1}</b>${s}</li>`).join('');
  const s = S(st.svc);
  let h = '';
  if (st.step === 0) {
    h = CATS.map((c) => `<p class="lbl">${t('cat.' + c)}</p><div class="chips">${SERVICES.filter((x) => x.cat === c).map((x) => chip(x.id, `${x.n[L()]} <small>${pfx()}${money(x.p)}</small>`, st.svc === x.id, 'ws')).join('')}</div>`).join('');
  } else if (st.step === 1) {
    h = `<div class="dpick">${['any', ...s.doc].map((id) => id === 'any'
      ? `<button type="button" class="dcard${st.doc === 'any' ? ' on' : ''}" data-wd="any"><span class="ava">★</span><b>${t('book.any')}</b></button>`
      : `<button type="button" class="dcard${st.doc === id ? ' on' : ''}" data-wd="${id}"><img src="${IMG(Dc(id).img)}" alt="" /><b>${Dc(id).n[L()]}</b><small>${Dc(id).s[L()]}</small></button>`).join('')}</div>`;
  } else if (st.step === 2) {
    const sl = slots();
    if (st.h && !sl.find((x) => x.t === st.h && x.free)) st.h = null;
    h = `<p class="lbl">${t('book.day')}</p><div class="chips days">${days().map((d, i) => chip(i, dayLabel(d), st.day === i, 'wday')).join('')}</div>
      <p class="lbl">${t('book.time')}</p>${sl.some((x) => x.free) ? `<div class="slots">${sl.map((x) => `<button type="button" class="slot${x.free ? '' : ' off'}${st.h === x.t ? ' on' : ''}" data-wt="${x.t}" ${x.free ? '' : 'disabled'}>${x.t}</button>`).join('')}</div>` : `<p class="empty">${t('book.none')}</p>`}`;
  } else {
    const sl = slots().find((x) => x.t === st.h);
    const doc = st.doc === 'any' ? sl?.who : st.doc;
    h = `<div class="sum"><p class="lbl">${t('book.sum')}</p>
      <dl><div><dt>${t('book.s')}</dt><dd>${s.n[L()]}</dd></div><div><dt>${t('book.d')}</dt><dd>${doc ? Dc(doc).n[L()] : '—'}</dd></div><div><dt>${t('book.w')}</dt><dd>${dayLabel(days()[st.day])}, ${st.h}</dd></div><div><dt>${t('book.p')}</dt><dd>${pfx()}${money(s.p)}</dd></div></dl>
      <label class="lbl" for="wName">${t('book.name')}</label><input class="inp" id="wName" maxlength="40" placeholder="${t('book.namePh')}" />
      <label class="chk"><input type="checkbox" id="wFirst" /> ${t('book.first')}</label></div>`;
  }
  const nav = `<div class="wnav">${st.step ? `<button type="button" class="btn ghost" data-wback>${t('book.back')}</button>` : '<span></span>'}${st.step < 3 ? `<button type="button" class="btn" data-wnext>${t('book.next')} →</button>` : `<button type="button" class="btn" data-wsend>${t('book.send')}</button>`}</div>`;
  $('#wiz').innerHTML = `<div class="wbody">${h}</div>${nav}`;
}
function goStep(n) {
  if (n === 3 && !st.h) { st.step = 2; renderWiz(); return toast(t('book.needT')); }
  st.step = Math.max(0, Math.min(3, n));
  renderWiz();
  gsap.from('#wiz .wbody', { x: 30, opacity: 0, duration: 0.45, ease: 'expo.out' });
}

// ---------- каталог, акции ----------
function renderCards() {
  $('#tabs').innerHTML = CATS.map((c) => `<button type="button" class="${st.tab === c ? 'on' : ''}" data-tab="${c}">${t('cat.' + c)}</button>`).join('');
  $('#cards').innerHTML = SERVICES.filter((s) => s.cat === st.tab).map((s) => `<article class="card"><h3>${s.n[L()]}</h3><p>${s.d[L()]}</p><div class="cm"><span>${s.min} ${t('svc.min')}</span><span>${s.doc.map((d) => Dc(d).n[L()]).join(', ')}</span></div><div class="cb"><b>${pfx()}${money(s.p)}</b><button type="button" class="btn" data-bk="${s.id}">${t('svc.book')}</button></div></article>`).join('');
}
function renderStatic() {
  $('#stats').innerHTML = t('hero.stats').map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('');
  $('#deals').innerHTML = t('deals').map(([a, b], i) => `<div class="deal d${i}"><b>${a}</b><span>${b}</span></div>`).join('');
  $('#faq').innerHTML = t('faq.q').map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');
  for (const [i, d] of days().entries()) {
    const fr = S('cons').doc.flatMap((doc) => slotsFor(doc, d).filter((x) => x.free).map((x) => x.t)).sort((a, b) => parseFloat(a.replace(':', '.')) - parseFloat(b.replace(':', '.')))[0];
    if (fr) { $('#slotBubble').textContent = fill(t('hero.slot'), { d: dayLabel(d).toLowerCase(), t: fr }); break; }
    if (i > 2) break;
  }
}

// ---------- рассрочка ----------
const pay = { svc: 'impl', q: 1, m: 12 };
const PAYSVC = ['impl', 'ven', 'align', 'canal', 'white'];
function renderPay() {
  $('#pSvc').innerHTML = PAYSVC.map((id) => chip(id, S(id).n[L()], pay.svc === id, 'ps')).join('');
  $('#pTerm').innerHTML = TERMS.map((m) => `<button type="button" class="${pay.m === m ? 'on' : ''}" data-pm="${m}">${m}</button>`).join('');
  const single = ['align', 'white'].includes(pay.svc);
  if (single) pay.q = 1;
  $('#pQ').disabled = single;
  $('#pQ').value = pay.q;
  $('#pQv').textContent = pay.q;
  const sum = S(pay.svc).p * pay.q;
  const mo = Math.ceil(sum / pay.m / 100) * 100;
  $('#pRes').innerHTML = `<p class="lbl">${t('pay.total')}</p><b class="sumv">${pfx()}${money(sum)}</b><div class="mo"><b id="moV">${money(mo)}</b><span>${t('pay.mo')} · ${pay.m}</span></div><p class="note">${t('pay.note')}</p>
    <a class="btn big" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, fill(t('pay.msg'), { s: S(pay.svc).n[L()], q: pay.q, m: pay.m, p: money(mo) }))}">${t('pay.go')}</a>`;
}
$('#pQ').addEventListener('input', (e) => { pay.q = +e.target.value; renderPay(); });

// ---------- до/после ----------
const baR = $('#baR');
const setBA = () => { $('#before').style.clipPath = `inset(0 ${100 - baR.value}% 0 0)`; $('#handle').style.left = baR.value + '%'; };
baR.addEventListener('input', setBA);
setBA();

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab],[data-bk],[data-ws],[data-wd],[data-wday],[data-wt],[data-wnext],[data-wback],[data-wsend],[data-ps],[data-pm]');
  if (!b) return;
  const d = b.dataset;
  if (d.tab) { st.tab = d.tab; renderCards(); gsap.from('#cards .card', { y: 24, opacity: 0, stagger: 0.05, duration: 0.5 }); }
  else if (d.bk) { st.svc = d.bk; st.doc = 'any'; st.h = null; goStep(1); $('#book').scrollIntoView({ behavior: 'smooth' }); }
  else if (d.ws) { st.svc = d.ws; st.doc = 'any'; st.h = null; renderWiz(); }
  else if (d.wd) { st.doc = d.wd; st.h = null; renderWiz(); }
  else if (d.wday != null) { st.day = +d.wday; renderWiz(); }
  else if (d.wt) { st.h = d.wt; renderWiz(); }
  else if (d.wnext != null) goStep(st.step + 1);
  else if (d.wback != null) goStep(st.step - 1);
  else if (d.wsend != null) {
    const n = $('#wName').value.trim();
    if (!n) { $('#wName').focus(); return toast(t('book.needN')); }
    const sl = slots().find((x) => x.t === st.h);
    const doc = st.doc === 'any' ? sl?.who : st.doc;
    window.open(wa(CONTACT.whatsapp, fill(t('book.msg'), { s: S(st.svc).n[L()], d: Dc(doc).n[L()], w: `${dayLabel(days()[st.day]).toLowerCase()}, ${st.h}`, f: $('#wFirst').checked ? t('book.firstM') : '', n })), '_blank', 'noopener');
  }
  else if (d.ps) { pay.svc = d.ps; renderPay(); }
  else if (d.pm) { pay.m = +d.pm; renderPay(); gsap.from('#moV', { y: -12, opacity: 0, duration: 0.4 }); }
});

function renderAll() { renderStatic(); renderCards(); renderWiz(); renderPay(); }
i18n.on(renderAll);
i18n.apply();

gsap.from('.hero-txt > *', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out' });
gsap.from('.hero-pic', { scale: 0.85, opacity: 0, duration: 1.2, ease: 'expo.out' });
$$('.sec h2, .deal, .wiz, .cmp, .pay').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
