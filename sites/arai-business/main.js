// ARAI — уровень «Бизнес»: визит из нескольких услуг — мастера подбираются сами, время ставится подряд
// (одна услуга за другой, без окон), скидки (маникюр+педикюр, день рождения), подарочный сертификат с живым превью.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, nextDays, dayKey, busy, toast } from '../../shared/kit.js';
import { CATS, SVC, MASTERS, LI } from '../arai-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const GIFTS = [10000, 20000, 30000, 50000];
const DES = [['#4a1d4f', '#e8b04b'], ['#ff5d73', '#fff8f4'], ['#ffd2c2', '#4a1d4f']];

const T = {
  ru: {
    meta: { title: 'ARAI — салон красоты в Астане' },
    nav: { visit: 'Запись', gift: 'Сертификаты', deals: 'Акции', book: 'Записаться' },
    hero: { k: 'Салон красоты · Астана', h: 'Всё за один<br/><em>визит</em>', t: 'Выберите несколько услуг — мы подберём мастеров и поставим время подряд, без ожидания между процедурами.', cta: 'Собрать визит', cta2: 'Сертификат в подарок' },
    deals: [['Маникюр + педикюр', '−10% вместе'], ['В день рождения', '−20% неделю до и после'], ['Приведи подругу', '−15% вам обеим']],
    v: { h: 'Соберите<br/><em>свой визит</em>', from: 'от', min: 'мин', add: '+', day: 'День', start: 'Начало визита', name: 'Имя', namePh: 'Как к вам обращаться', bday: 'У меня день рождения (−20%)', send: 'Отправить запись в WhatsApp', plan: 'Ваш визит', empty: 'Добавьте услуги слева', none: 'В этот день не получается подряд — выберите другой день', end: 'Свободны в {t}', sum: 'Сумма', combo: 'Маникюр + педикюр −10%', bd: 'День рождения −20%', total: 'Итого', needS: 'Добавьте услугу', needT: 'Выберите время начала', needN: 'Напишите имя', today: 'Сегодня', tmr: 'Завтра', msg: 'Здравствуйте! Запись в ARAI, {d}:\n{l}\nИтого: {t}{x}\nИмя: {n}', bdM: ' (день рождения)' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    g: { h: 'Подарочный<br/><em>сертификат</em>', t: 'На любые услуги, действует 6 месяцев. Пришлём электронный или красиво упакуем.', sum: 'Номинал', design: 'Дизайн', to: 'Для кого', toPh: 'Имя получательницы', send: 'Оформить в WhatsApp', card: 'Сертификат', for: 'для', msg: 'Здравствуйте! Хочу сертификат ARAI на {s}{to}.' },
    faq: { h: 'Частые<br/><em>вопросы</em>', q: [['Можно перенести запись?', 'Да, напишите в WhatsApp за 3 часа — перенесём без штрафа.'], ['Чем вы работаете?', 'Профессиональная косметика, одноразовые расходники, стерилизация в автоклаве.'], ['Есть парковка?', 'Да, бесплатная у входа.']] },
    foot: 'ARAI · концепт сайта салона красоты (уровень «Бизнес») · бренд выдуман, фото — Pexels, цены — пример',
  },
  kz: {
    meta: { title: 'ARAI — Астанадағы сұлулық салоны' },
    nav: { visit: 'Жазылу', gift: 'Сертификаттар', deals: 'Акциялар', book: 'Жазылу' },
    hero: { k: 'Сұлулық салоны · Астана', h: 'Бәрі бір<br/><em>келуде</em>', t: 'Бірнеше қызмет таңдаңыз — шеберлерді таңдап, уақытты қатарынан қоямыз, процедуралар арасында күтусіз.', cta: 'Келуді жинау', cta2: 'Сыйлық сертификаты' },
    deals: [['Маникюр + педикюр', 'Бірге −10%'], ['Туған күніңізде', 'Алдында және кейін апта −20%'], ['Құрбыңызды әкеліңіз', 'Екеуіңізге −15%']],
    v: { h: 'Өз келуіңізді<br/><em>жинаңыз</em>', from: '', min: 'мин', add: '+', day: 'Күн', start: 'Келудің басталуы', name: 'Атыңыз', namePh: 'Сізге қалай жүгінейік', bday: 'Туған күнім (−20%)', send: 'Жазылуды WhatsApp-қа жіберу', plan: 'Сіздің келу', empty: 'Сол жақтан қызмет қосыңыз', none: 'Бұл күні қатарынан болмайды — басқа күнді таңдаңыз', end: '{t}-де босайсыз', sum: 'Сома', combo: 'Маникюр + педикюр −10%', bd: 'Туған күн −20%', total: 'Барлығы', needS: 'Қызмет қосыңыз', needT: 'Басталу уақытын таңдаңыз', needN: 'Атыңызды жазыңыз', today: 'Бүгін', tmr: 'Ертең', msg: 'Сәлеметсіз бе! ARAI-ға жазылу, {d}:\n{l}\nБарлығы: {t}{x}\nАтым: {n}', bdM: ' (туған күн)' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'],
    g: { h: 'Сыйлық<br/><em>сертификаты</em>', t: 'Кез келген қызметке, 6 ай жарамды. Электронды жібереміз не әдемі ораймыз.', sum: 'Номинал', design: 'Дизайн', to: 'Кімге', toPh: 'Алушының аты', send: 'WhatsApp-та рәсімдеу', card: 'Сертификат', for: 'кімге:', msg: 'Сәлеметсіз бе! {s} сомасына ARAI сертификатын алғым келеді{to}.' },
    faq: { h: 'Жиі<br/><em>сұрақтар</em>', q: [['Жазылуды ауыстыруға бола ма?', 'Иә, 3 сағат бұрын WhatsApp-қа жазыңыз — айыппұлсыз ауыстырамыз.'], ['Немен жұмыс істейсіздер?', 'Кәсіби косметика, бір реттік құралдар, автоклавта стерилизация.'], ['Тұрақ бар ма?', 'Иә, кіреберісте тегін.']] },
    foot: 'ARAI · сұлулық салоны сайтының концепті («Бизнес» деңгейі) · бренд ойдан шығарылған, фото — Pexels, бағалар — мысал',
  },
  en: {
    meta: { title: 'ARAI — beauty salon in Astana' },
    nav: { visit: 'Booking', gift: 'Gift cards', deals: 'Deals', book: 'Book' },
    hero: { k: 'Beauty salon · Astana', h: 'Everything in<br/><em>one visit</em>', t: 'Pick several services — we’ll match the specialists and line the times up back to back, no waiting in between.', cta: 'Build a visit', cta2: 'Gift card' },
    deals: [['Manicure + pedicure', '−10% together'], ['On your birthday', '−20% a week before and after'], ['Bring a friend', '−15% for both']],
    v: { h: 'Build<br/><em>your visit</em>', from: 'from', min: 'min', add: '+', day: 'Day', start: 'Visit start', name: 'Name', namePh: 'How should we address you', bday: 'It’s my birthday (−20%)', send: 'Send booking to WhatsApp', plan: 'Your visit', empty: 'Add services on the left', none: 'Can’t fit back to back that day — try another', end: 'Done by {t}', sum: 'Subtotal', combo: 'Manicure + pedicure −10%', bd: 'Birthday −20%', total: 'Total', needS: 'Add a service', needT: 'Pick a start time', needN: 'Enter your name', today: 'Today', tmr: 'Tomorrow', msg: 'Hello! Booking at ARAI, {d}:\n{l}\nTotal: {t}{x}\nName: {n}', bdM: ' (birthday)' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    g: { h: 'Gift<br/><em>card</em>', t: 'For any service, valid 6 months. Sent digitally or beautifully wrapped.', sum: 'Amount', design: 'Design', to: 'For', toPh: 'Recipient’s name', send: 'Order on WhatsApp', card: 'Gift card', for: 'for', msg: 'Hello! I’d like an ARAI gift card for {s}{to}.' },
    faq: { h: 'Common<br/><em>questions</em>', q: [['Can I reschedule?', 'Yes, message us 3 hours ahead — no fee.'], ['What products do you use?', 'Professional brands, single-use tools, autoclave sterilisation.'], ['Is there parking?', 'Yes, free at the entrance.']] },
    foot: 'ARAI · beauty salon website concept (Business level) · fictional brand, photos — Pexels, sample prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'ARAI');
levelBar(i18n, 'arai', 'business');
const L = () => LI[i18n.lang];
const S = (id) => SVC.find((s) => s.id === id);
const pfx = () => (t('v.from') ? t('v.from') + ' ' : '');
const hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

const st = { tab: 'nails', list: ['mani', 'brow'], day: 1, start: null };
const days = () => nextDays(7);
const dayLabel = (i) => (i === 0 ? t('v.today') : i === 1 ? t('v.tmr') : `${t('days')[days()[i].getDay()]} ${days()[i].getDate()}`);
// мастер свободен на получасовом шаге?
const freeAt = (m, d, min) => { const h = Math.floor(min / 60); return h >= m.h[0] && min + 30 <= m.h[1] * 60 && !busy(`${m.id}|${dayKey(d)}|${min}`, 16); };
// построить визит подряд с начала start; вернёт шаги или null
function build(start) {
  const d = days()[st.day];
  let cur = start;
  const steps = [];
  for (const id of st.list) {
    const s = S(id);
    const ms = MASTERS.filter((m) => m.cats.includes(s.cat));
    const m = ms.find((x) => { for (let k = cur; k < cur + s.min; k += 30) if (!freeAt(x, d, k)) return false; return true; });
    if (!m) return null;
    steps.push({ s, m, from: cur, to: cur + s.min });
    cur += s.min;
  }
  return steps;
}
function starts() {
  const now = az();
  const out = [];
  for (let min = 9 * 60; min <= 19 * 60; min += 30) {
    if (st.day === 0 && min <= now.getHours() * 60 + now.getMinutes() + 30) continue;
    out.push({ min, ok: !!build(min) });
  }
  return out;
}
function calc() {
  const sum = st.list.reduce((a, id) => a + S(id).p, 0);
  const combo = st.list.includes('mani') && st.list.includes('pedi') ? Math.round((S('mani').p + S('pedi').p) * 0.1) : 0;
  const bd = $('#vBday')?.checked ? Math.round((sum - combo) * 0.2) : 0;
  return { sum, combo, bd, total: sum - combo - bd };
}
function renderVisit() {
  $('#tabs').innerHTML = CATS.map((c) => `<button type="button" class="${st.tab === c.id ? 'on' : ''}" data-tab="${c.id}">${c.n[L()]}</button>`).join('');
  $('#svcs').innerHTML = SVC.filter((s) => s.cat === st.tab).map((s) => { const on = st.list.includes(s.id); return `<button type="button" class="sv${on ? ' on' : ''}" data-sv="${s.id}"><span><b>${s.n[L()]}</b><small>${s.min} ${t('v.min')} · ${MASTERS.filter((m) => m.cats.includes(s.cat)).map((m) => m.n[L()]).join(', ')}</small></span><em>${pfx()}${money(s.p)}</em><i>${on ? '✓' : '+'}</i></button>`; }).join('');
  $('#vDay').innerHTML = days().map((_, i) => `<button type="button" class="chip${st.day === i ? ' on' : ''}" data-day="${i}">${dayLabel(i)}</button>`).join('');
  const ss = st.list.length ? starts() : [];
  if (st.start != null && !ss.find((x) => x.min === st.start && x.ok)) st.start = null;
  $('#vStart').innerHTML = !st.list.length ? '' : ss.some((x) => x.ok) ? ss.map((x) => `<button type="button" class="slot${x.ok ? '' : ' off'}${st.start === x.min ? ' on' : ''}" data-st="${x.min}" ${x.ok ? '' : 'disabled'}>${hm(x.min)}</button>`).join('') : `<p class="empty">${t('v.none')}</p>`;
  const steps = st.start != null ? build(st.start) : null;
  $('#vPlan').innerHTML = !st.list.length ? `<p class="empty">${t('v.empty')}</p>` : `<p class="lbl">${t('v.plan')}</p><ol class="tl">${(steps || st.list.map((id) => ({ s: S(id) }))).map((x) => `<li><b>${x.from != null ? hm(x.from) : '—'}</b><span>${x.s.n[L()]}${x.m ? ` · ${x.m.n[L()]}` : ''}</span><button type="button" data-rm="${x.s.id}" aria-label="×">×</button></li>`).join('')}</ol>${steps ? `<p class="end">${fill(t('v.end'), { t: hm(steps.at(-1).to) })}</p>` : ''}`;
  const c = calc();
  $('#vTot').innerHTML = `<p><span>${t('v.sum')}</span><span>${pfx()}${money(c.sum)}</span></p>${c.combo ? `<p class="disc"><span>${t('v.combo')}</span><span>−${money(c.combo)}</span></p>` : ''}${c.bd ? `<p class="disc"><span>${t('v.bd')}</span><span>−${money(c.bd)}</span></p>` : ''}<p class="big"><span>${t('v.total')}</span><b>${pfx()}${money(c.total)}</b></p>`;
}

// ---------- сертификат ----------
const gift = { sum: 20000, des: 0 };
function renderGift() {
  $('#gSum').innerHTML = GIFTS.map((g) => `<button type="button" class="chip${gift.sum === g ? ' on' : ''}" data-gs="${g}">${money(g)}</button>`).join('');
  $('#gDes').innerHTML = DES.map(([a, b], i) => `<button type="button" class="${gift.des === i ? 'on' : ''}" data-gd="${i}" style="--a:${a};--b:${b}" aria-label="design ${i + 1}"><i></i></button>`).join('');
  const [bg, fg] = DES[gift.des];
  const to = $('#gTo').value.trim();
  $('#cert').innerHTML = `<div class="cc" style="--bg:${bg};--fg:${fg}"><span>ARAI</span><small>${t('g.card')}</small><b>${money(gift.sum)}</b>${to ? `<p>${t('g.for')} ${to}</p>` : ''}<i>✦</i></div>`;
  $('#gSend').href = wa(CONTACT.whatsapp, fill(t('g.msg'), { s: money(gift.sum), to: to ? `, ${t('g.for')} ${to}` : '' }));
}
$('#gTo').addEventListener('input', renderGift);

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab],[data-sv],[data-rm],[data-day],[data-st],[data-gs],[data-gd],#vSend');
  if (!b) return;
  const d = b.dataset;
  if (d.tab) { st.tab = d.tab; renderVisit(); return; }
  if (d.sv) { const i = st.list.indexOf(d.sv); if (i >= 0) st.list.splice(i, 1); else { st.list.push(d.sv); toast('✦ ' + S(d.sv).n[L()]); } }
  if (d.rm) st.list.splice(st.list.indexOf(d.rm), 1);
  if (d.day != null) { st.day = +d.day; st.start = null; }
  if (d.st) st.start = +d.st;
  if (d.gs) { gift.sum = +d.gs; renderGift(); gsap.fromTo('.cc', { rotate: -4, scale: 0.96 }, { rotate: 0, scale: 1, duration: 0.6, ease: 'elastic.out(1,0.5)' }); return; }
  if (d.gd) { gift.des = +d.gd; renderGift(); return; }
  if (b.id === 'vSend') {
    if (!st.list.length) return toast(t('v.needS'));
    if (st.start == null) return toast(t('v.needT'));
    const n = $('#vName').value.trim();
    if (!n) { $('#vName').focus(); return toast(t('v.needN')); }
    const steps = build(st.start);
    const c = calc();
    const l = steps.map((x) => `• ${hm(x.from)}–${hm(x.to)} ${x.s.n[L()]} (${x.m.n[L()]})`).join('\n');
    window.open(wa(CONTACT.whatsapp, fill(t('v.msg'), { d: dayLabel(st.day).toLowerCase(), l, t: pfx() + money(c.total), x: c.bd ? t('v.bdM') : '', n })), '_blank', 'noopener');
    return;
  }
  renderVisit();
});
$('#vBday').addEventListener('change', renderVisit);

function renderStatic() {
  $('#deals').innerHTML = t('deals').map(([a, b], i) => `<div class="deal d${i}"><b>${a}</b><span>${b}</span></div>`).join('');
  $('#faq').innerHTML = t('faq.q').map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');
}
function renderAll() { renderStatic(); renderVisit(); renderGift(); }
i18n.on(renderAll);
i18n.apply();

gsap.from('.hero-in > *', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out' });
$$('.sec h2, .visit, .cert, .deal').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
