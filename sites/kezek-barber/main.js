import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);

// [id, минуты, цена]
const SVC = [['cut', 45, 5000], ['combo', 75, 8000], ['beard', 30, 4000], ['shave', 40, 6000], ['kid', 30, 4000], ['gray', 30, 5000]];
// [id, с какого часа, по какой (последний слот)]
const MASTERS = [['arman', 10, 20], ['damir', 12, 21], ['erlan', 10, 18]];

const T = {
  ru: {
    meta: { title: 'KEZEK — барбершоп без очереди' },
    nav: { price: 'Цены', team: 'Мастера', visit: 'Где мы', book: 'Записаться' },
    hero: { over: 'KEZEK · барбершоп · Астана', t: 'Стрижка<br/><em>без очереди</em>', p: 'Выбери мастера и время — запись уходит в WhatsApp. Приходишь к своему часу и садишься в кресло.', cta: 'Записаться', cta2: 'Цены', next: 'Ближайшее свободное: {d}, {t}', none: 'Сегодня всё занято — запишись на завтра' },
    tick: ['Стрижка', 'Борода', 'Королевское бритьё', 'Детская стрижка', 'Камуфляж седины'],
    price: { k: 'Цены', t: 'Без «уточняйте<br/><em>в директ»</em>', min: 'мин', book: 'Записаться' },
    svc: { cut: 'Мужская стрижка', combo: 'Стрижка + борода', beard: 'Оформление бороды', shave: 'Королевское бритьё', kid: 'Детская стрижка', gray: 'Камуфляж седины' },
    svcD: { cut: 'Мытьё головы, укладка', combo: 'Самое популярное', beard: 'Форма, контур, уход', shave: 'Опасная бритва, горячее полотенце', kid: 'До 12 лет', gray: 'Естественный тон, 20 минут' },
    team: { k: 'Мастера', t: 'Три мастера —<br/><em>выбери своего</em>', h: 'Работает {a}:00–{b}:00', pick: 'Записаться к нему' },
    m: { arman: ['Арман', 'Фейды и короткие стрижки'], damir: ['Дамир', 'Бороды и бритьё'], erlan: ['Ерлан', 'Классика и детские'] },
    book: { k: 'Запись', t: 'Запись<br/><em>за 30 секунд</em>', p: 'Серые слоты уже заняты. Остальные — свободны: выбирай и отправляй.', svc: 'Услуга', master: 'Мастер', any: 'Любой', day: 'День', time: 'Время', name: 'Имя', namePh: 'Как к тебе обращаться', send: 'Отправить запись в WhatsApp', today: 'Сегодня', tmr: 'Завтра', pickT: 'Выбери время', total: 'Итого', msg: 'Здравствуйте! Запись в KEZEK: {svc}, мастер {m}, {d} в {t}. Имя: {n}.', needT: 'Выбери свободное время', needN: 'Напиши имя', late: 'На сегодня свободного времени уже нет', full: 'В этот день всё занято — выбери другой день или мастера' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    visit: { k: 'Где мы', t: 'Заходи<br/><em>к своему часу</em>', hk: 'Часы', h: 'Каждый день 10:00–22:00', ak: 'Адрес', a: 'Астана, концепт-адрес', pk: 'Оплата', p: 'Kaspi QR, карта, наличные' },
    foot: 'KEZEK · концепт сайта барбершопа · бренд выдуман',
  },
  kz: {
    meta: { title: 'KEZEK — кезексіз барбершоп' },
    nav: { price: 'Бағалар', team: 'Шеберлер', visit: 'Біз қайдамыз', book: 'Жазылу' },
    hero: { over: 'KEZEK · барбершоп · Астана', t: 'Шаш қию<br/><em>кезексіз</em>', p: 'Шебер мен уақытты таңда — жазылу WhatsApp-қа кетеді. Өз уақытыңда келіп, бірден отырасың.', cta: 'Жазылу', cta2: 'Бағалар', next: 'Ең жақын бос уақыт: {d}, {t}', none: 'Бүгін бәрі бос емес — ертеңге жазыл' },
    tick: ['Шаш қию', 'Сақал', 'Корольдік қырыну', 'Балалар шаш қиюы', 'Ақ шашты бояу'],
    price: { k: 'Бағалар', t: '«Директке жаз»<br/><em>деген жоқ</em>', min: 'мин', book: 'Жазылу' },
    svc: { cut: 'Ерлер шаш қиюы', combo: 'Шаш + сақал', beard: 'Сақал безендіру', shave: 'Корольдік қырыну', kid: 'Балалар шаш қиюы', gray: 'Ақ шашты бояу' },
    svcD: { cut: 'Бас жуу, сәндеу', combo: 'Ең танымал', beard: 'Пішін, контур, күтім', shave: 'Ұстара, ыстық сүлгі', kid: '12 жасқа дейін', gray: 'Табиғи түс, 20 минут' },
    team: { k: 'Шеберлер', t: 'Үш шебер —<br/><em>өзіңдікін таңда</em>', h: 'Жұмыс уақыты {a}:00–{b}:00', pick: 'Осы шеберге жазылу' },
    m: { arman: ['Арман', 'Фейд және қысқа шаш'], damir: ['Дамир', 'Сақал және қырыну'], erlan: ['Ерлан', 'Классика және балалар'] },
    book: { k: 'Жазылу', t: '30 секундта<br/><em>жазылу</em>', p: 'Сұр уақыттар бос емес. Қалғаны бос: таңда да жібер.', svc: 'Қызмет', master: 'Шебер', any: 'Кез келген', day: 'Күн', time: 'Уақыт', name: 'Атың', namePh: 'Саған қалай жүгінейік', send: 'Жазылуды WhatsApp-қа жіберу', today: 'Бүгін', tmr: 'Ертең', pickT: 'Уақытты таңда', total: 'Барлығы', msg: 'Сәлеметсіз бе! KEZEK-ке жазылу: {svc}, шебер {m}, {d} {t}. Атым: {n}.', needT: 'Бос уақытты таңда', needN: 'Атыңды жаз', late: 'Бүгінге бос уақыт қалмады', full: 'Бұл күні бос уақыт жоқ — басқа күнді не шеберді таңда' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'],
    visit: { k: 'Біз қайдамыз', t: 'Өз уақытыңда<br/><em>кел</em>', hk: 'Уақыт', h: 'Күн сайын 10:00–22:00', ak: 'Мекенжай', a: 'Астана, концепт-мекенжай', pk: 'Төлем', p: 'Kaspi QR, карта, қолма-қол' },
    foot: 'KEZEK · барбершоп сайтының концепті · бренд ойдан шығарылған',
  },
  en: {
    meta: { title: 'KEZEK — barbershop, no waiting' },
    nav: { price: 'Prices', team: 'Barbers', visit: 'Visit', book: 'Book' },
    hero: { over: 'KEZEK · barbershop · Astana', t: 'A haircut<br/><em>with no queue</em>', p: 'Pick a barber and a time — the booking goes to WhatsApp. Show up at your hour and take the chair.', cta: 'Book a slot', cta2: 'Prices', next: 'Next free slot: {d}, {t}', none: 'Fully booked today — book for tomorrow' },
    tick: ['Haircut', 'Beard', 'Royal shave', 'Kids cut', 'Grey blending'],
    price: { k: 'Prices', t: 'No “DM us<br/><em>for prices”</em>', min: 'min', book: 'Book' },
    svc: { cut: 'Men’s haircut', combo: 'Haircut + beard', beard: 'Beard trim', shave: 'Royal shave', kid: 'Kids haircut', gray: 'Grey blending' },
    svcD: { cut: 'Wash and styling', combo: 'Most popular', beard: 'Shape, line-up, care', shave: 'Straight razor, hot towel', kid: 'Under 12', gray: 'Natural tone, 20 minutes' },
    team: { k: 'Barbers', t: 'Three barbers —<br/><em>pick yours</em>', h: 'Works {a}:00–{b}:00', pick: 'Book with him' },
    m: { arman: ['Arman', 'Fades and short cuts'], damir: ['Damir', 'Beards and shaves'], erlan: ['Yerlan', 'Classics and kids'] },
    book: { k: 'Booking', t: 'Book in<br/><em>30 seconds</em>', p: 'Grey slots are taken. Everything else is free: pick one and send.', svc: 'Service', master: 'Barber', any: 'Any', day: 'Day', time: 'Time', name: 'Name', namePh: 'What should we call you', send: 'Send booking to WhatsApp', today: 'Today', tmr: 'Tomorrow', pickT: 'Pick a time', total: 'Total', msg: 'Hello! Booking at KEZEK: {svc}, barber {m}, {d} at {t}. Name: {n}.', needT: 'Pick a free time', needN: 'Enter your name', late: 'No free time left today', full: 'Fully booked that day — try another day or barber' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    visit: { k: 'Visit', t: 'Come in<br/><em>at your hour</em>', hk: 'Hours', h: 'Daily 10:00–22:00', ak: 'Address', a: 'Astana, concept address', pk: 'Payment', p: 'Kaspi QR, card, cash' },
    foot: 'KEZEK · barbershop website concept · fictional brand',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'KEZEK');
levelBar(i18n, 'kezek', 'start');

const money = (n) => n.toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₸';
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
// время Астаны (UTC+5), независимо от часового пояса посетителя
const az = () => new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000);

// ---------- демо-занятость: стабильная для дня и мастера ----------
function busy(master, dayKey, h) {
  let x = 2166136261;
  for (const c of `${master}|${dayKey}|${h}`) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
  x ^= x >>> 15;
  x = Math.imul(x, 0x2c1b3c6d);
  x ^= x >>> 12;
  return (x >>> 0) % 100 < 35;
}
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
function slotsFor(master, d, isToday) {
  const now = az();
  const [, a, b] = MASTERS.find((m) => m[0] === master);
  const out = [];
  for (let h = a; h <= b; h++) {
    const past = isToday && h <= now.getHours();
    out.push({ h, free: !past && !busy(master, dayKey(d), h), past });
  }
  return out;
}

// ---------- состояние записи ----------
const st = { svc: 'combo', master: 'any', day: 0, h: null };
const days = () => {
  const base = az();
  return Array.from({ length: 7 }, (_, i) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + i));
};
const dayLabel = (i) => {
  const d = days()[i];
  if (i === 0) return t('book.today');
  if (i === 1) return t('book.tmr');
  return `${t('days')[d.getDay()]} ${d.getDate()}`;
};
// «любой мастер»: слот свободен, если свободен хоть у кого-то
function slots() {
  const d = days()[st.day];
  const list = st.master === 'any' ? MASTERS.map((m) => m[0]) : [st.master];
  const map = new Map();
  list.forEach((m) =>
    slotsFor(m, d, st.day === 0).forEach((s) => {
      const p = map.get(s.h);
      if (!p || (!p.free && s.free)) map.set(s.h, { ...s, who: s.free ? m : p?.who });
    }),
  );
  return [...map.values()].sort((a, b) => a.h - b.h);
}

const chip = (val, label, on, attr) => `<button type="button" class="chip${on ? ' on' : ''}" data-${attr}="${val}">${label}</button>`;
function renderForm() {
  $('#fSvc').innerHTML = SVC.map(([id, , p]) => chip(id, `${t('svc.' + id)} <small>${money(p)}</small>`, st.svc === id, 'svc')).join('');
  $('#fMaster').innerHTML = [chip('any', t('book.any'), st.master === 'any', 'm'), ...MASTERS.map(([id]) => chip(id, t('m.' + id)[0], st.master === id, 'm'))].join('');
  $('#fDay').innerHTML = days().map((_, i) => chip(i, dayLabel(i), st.day === i, 'd')).join('');
  const sl = slots();
  if (st.h != null && !sl.find((s) => s.h === st.h && s.free)) st.h = null;
  $('#fTime').innerHTML = sl.some((s) => s.free)
    ? sl.map((s) => `<button type="button" class="slot${s.free ? '' : ' off'}${st.h === s.h ? ' on' : ''}" data-h="${s.h}" ${s.free ? '' : 'disabled'}>${s.h}:00</button>`).join('')
    : `<p class="empty">${t(st.day === 0 ? 'book.late' : 'book.full')}</p>`;
  const svc = SVC.find((s) => s[0] === st.svc);
  $('#sum').innerHTML = `<span>${t('svc.' + svc[0])} · ${svc[1]} ${t('price.min')}${st.h != null ? ` · ${dayLabel(st.day)}, ${st.h}:00` : ''}</span><b>${money(svc[2])}</b>`;
}

$('#form').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-svc],button[data-m],button[data-d],button[data-h]');
  if (!b) return;
  if (b.dataset.svc) st.svc = b.dataset.svc;
  if (b.dataset.m) st.master = b.dataset.m;
  if (b.dataset.d != null) st.day = +b.dataset.d;
  if (b.dataset.h != null) st.h = +b.dataset.h;
  renderForm();
});

let toastT;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('on'), 2200);
}

$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (st.h == null) return toast(t('book.needT'));
  const n = $('#fName').value.trim();
  if (!n) {
    $('#fName').focus();
    return toast(t('book.needN'));
  }
  const s = slots().find((x) => x.h === st.h);
  const m = st.master === 'any' ? s.who : st.master;
  const msg = fill(t('book.msg'), { svc: t('svc.' + st.svc), m: t('m.' + m)[0], d: dayLabel(st.day).toLowerCase(), t: st.h + ':00', n });
  window.open(wa(CONTACT.whatsapp, msg), '_blank', 'noopener');
});

// ---------- прайс, мастера, бегущая строка ----------
function renderPrice() {
  $('#plist').innerHTML = SVC.map(
    ([id, min, p]) => `<li data-svc="${id}"><div><h3>${t('svc.' + id)}</h3><p>${t('svcD.' + id)} · ${min} ${t('price.min')}</p></div><b>${money(p)}</b><button type="button" class="pbtn" data-go="${id}">${t('price.book')} →</button></li>`,
  ).join('');
}
const TOOLS = {
  arman: '<path d="M18 50 L62 14 M18 14 L62 50" stroke-width="5"/><circle cx="14" cy="54" r="8"/><circle cx="14" cy="10" r="8"/>',
  damir: '<path d="M8 40 C 26 22, 52 20, 70 26 L 70 34 C 50 32, 28 38, 8 46 Z" fill="currentColor"/><rect x="62" y="22" width="14" height="14" rx="4"/>',
  erlan: '<rect x="10" y="26" width="60" height="10" rx="5"/><path d="M14 36 v14 M22 36 v14 M30 36 v14 M38 36 v14 M46 36 v14 M54 36 v14 M62 36 v14" stroke-width="3"/>',
};
function renderTeam() {
  $('#teamList').innerHTML = MASTERS.map(([id, a, b], i) => {
    const [name, spec] = t('m.' + id);
    return `<article class="mst" style="--i:${i}"><div class="ava"><span>${name[0]}</span><svg viewBox="0 0 80 64" fill="none" stroke="currentColor">${TOOLS[id]}</svg></div><h3>${name}</h3><p>${spec}</p><p class="hrs">${fill(t('team.h'), { a, b })}</p><button type="button" class="btn btn-line" data-pick="${id}">${t('team.pick')}</button></article>`;
  }).join('');
}
function renderTicker() {
  const row = t('tick').map((x) => `<span>${x}</span><i>✦</i>`).join('');
  $('#ticker').innerHTML = row + row + row + row;
}
function renderNext() {
  const ds = days();
  for (let i = 0; i < 2; i++) {
    for (let h = 10; h <= 21; h++) {
      if (MASTERS.some(([id, a, b]) => h >= a && h <= b && slotsFor(id, ds[i], i === 0).find((s) => s.h === h)?.free)) {
        $('#nextSlot').textContent = fill(t('hero.next'), { d: dayLabel(i).toLowerCase(), t: h + ':00' });
        return;
      }
    }
  }
  $('#nextSlot').textContent = t('hero.none');
}

const goBook = () => document.querySelector('#book').scrollIntoView({ behavior: 'smooth' });
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]');
  const p = e.target.closest('[data-pick]');
  if (g) {
    st.svc = g.dataset.go;
    renderForm();
    goBook();
  }
  if (p) {
    st.master = p.dataset.pick;
    renderForm();
    goBook();
  }
});

function renderAll() {
  renderPrice();
  renderTeam();
  renderTicker();
  renderForm();
  renderNext();
}
i18n.on(renderAll);
i18n.apply();
setInterval(() => {
  renderNext();
  if (st.day === 0) renderForm();
}, 60000);

// ---------- анимации: только появление, ничего не держит скролл ----------
gsap.from('.hero-in > *', { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' });
gsap.from('.blade', { x: 160, rotation: 12, opacity: 0, duration: 1.4, delay: 0.3, ease: 'expo.out' });
gsap.to('.blade', { yPercent: -60, rotation: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
document.querySelectorAll('.sec .over, .sec .hl, .plist li, .mst, .card, .info > div').forEach((el) => {
  gsap.from(el, { y: 36, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
});
