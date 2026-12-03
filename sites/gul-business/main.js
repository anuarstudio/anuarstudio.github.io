// GÜL — уровень «Бизнес»: букет дня со скидкой и таймером до полуночи, каталог с фильтрами (повод, цвет, цена),
// корзина с подарками, доставка на дату и в 2-часовое окно, открытка (анонимно можно), подписка на цветы, WhatsApp.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, nextDays, dayKey, toast } from '../../shared/kit.js';
import { BOUQ, ADDONS, OCC, DELIVERY, FREE_FROM, LI, IMG } from '../gul-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const COLS = ['pink', 'white', 'red', 'mix'];
const WINS = [9, 11, 13, 15, 17, 19];
const SUBS = [['week', 15000], ['two', 16000], ['month', 18000]];

const T = {
  ru: {
    meta: { title: 'GÜL — цветы и подарки в Астане' },
    nav: { day: 'Букет дня', cat: 'Каталог', sub: 'Подписка', cart: 'Корзина' },
    hero: { k: 'Букет дня · −15% до полуночи', h: 'Сегодня<br/><em>в фаворитах</em>', all: 'Весь каталог', add: 'В корзину · {p}', left: 'До конца акции: {t}' },
    perks: [['📸', 'Фото букета до доставки'], ['🚚', 'Бесплатно от 30 000 ₸'], ['💌', 'Открытка от руки'], ['⏱', 'Доставка за 2 часа']],
    cat: { h: 'Каталог<br/><em>букетов</em>', max: 'До', all: 'Все', add: 'В корзину', none: 'Под фильтр ничего — ослабьте условия', day: 'Букет дня' },
    occ: { bday: 'День рождения', love: 'Любимой', mom: 'Маме', thanks: 'Спасибо', just: 'Просто так' },
    col: { pink: 'Розовые', white: 'Белые', red: 'Яркие', mix: 'Микс' },
    sub: { h: 'Цветы<br/><em>по подписке</em>', t: 'Свежий сезонный букет домой или в офис — каждую неделю, раз в две недели или раз в месяц. Пропустить или отменить — одним сообщением.', week: 'Каждую неделю', two: 'Раз в 2 недели', month: 'Раз в месяц', per: 'за букет', go: 'Оформить', msg: 'Здравствуйте! Хочу подписку GÜL: {n} ({p} за букет).' },
    cart: { h: 'Корзина', empty: 'Корзина пуста — выберите букет', add: 'Добавить к букету', date: 'Дата доставки', win: 'Время', to: 'Кому', toPh: 'Имя получателя', addr: 'Адрес', addrPh: 'Улица, дом, квартира', card: 'Текст открытки', cardPh: 'Например: С днём рождения, мама!', anon: 'Анонимно — не говорить, от кого', send: 'Оформить заказ в WhatsApp', sum: 'Букеты и подарки', disc: 'Букет дня −15%', dlv: 'Доставка', free: 'бесплатно', total: 'Итого', needI: 'Добавьте букет', needW: 'Выберите время доставки', needA: 'Укажите адрес', today: 'Сегодня', tmr: 'Завтра', msg: 'Здравствуйте! Заказ в GÜL:\n{l}\nДоставка: {d}, {w}\nКому: {to}\nАдрес: {a}\n{c}{an}Итого: {t}', cardM: 'Открытка: «{c}»\n', anonM: 'Анонимно.\n' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    foot: 'GÜL · концепт сайта цветочной студии (уровень «Бизнес») · бренд выдуман, фото — Pexels, цены — пример',
  },
  kz: {
    meta: { title: 'GÜL — Астанадағы гүлдер мен сыйлықтар' },
    nav: { day: 'Күн шоғы', cat: 'Каталог', sub: 'Жазылым', cart: 'Себет' },
    hero: { k: 'Күн шоғы · түн ортасына дейін −15%', h: 'Бүгін<br/><em>таңдаулыда</em>', all: 'Бүкіл каталог', add: 'Себетке · {p}', left: 'Акция аяқталуына: {t}' },
    perks: [['📸', 'Жеткізуге дейін шоқ суреті'], ['🚚', '30 000 ₸-ден тегін'], ['💌', 'Қолмен жазылған ашықхат'], ['⏱', '2 сағатта жеткізу']],
    cat: { h: 'Гүл шоқтарының<br/><em>каталогы</em>', max: 'Дейін', all: 'Барлығы', add: 'Себетке', none: 'Сүзгіге ештеңе сай емес — шартты жеңілдетіңіз', day: 'Күн шоғы' },
    occ: { bday: 'Туған күн', love: 'Сүйіктіге', mom: 'Анаға', thanks: 'Рақмет', just: 'Жай ғана' },
    col: { pink: 'Қызғылт', white: 'Ақ', red: 'Ашық', mix: 'Микс' },
    sub: { h: 'Жазылым<br/><em>бойынша гүлдер</em>', t: 'Үйге не кеңсеге маусымдық жаңа шоқ — апта сайын, екі аптада бір рет не айына бір рет. Өткізіп жіберу не болдырмау — бір хабарламамен.', week: 'Апта сайын', two: '2 аптада бір', month: 'Айына бір', per: 'бір шоқ', go: 'Рәсімдеу', msg: 'Сәлеметсіз бе! GÜL жазылымын алғым келеді: {n} (бір шоқ {p}).' },
    cart: { h: 'Себет', empty: 'Себет бос — шоқ таңдаңыз', add: 'Шоққа қосу', date: 'Жеткізу күні', win: 'Уақыт', to: 'Кімге', toPh: 'Алушының аты', addr: 'Мекенжай', addrPh: 'Көше, үй, пәтер', card: 'Ашықхат мәтіні', cardPh: 'Мысалы: Туған күніңмен, анашым!', anon: 'Анонимді — кімнен екенін айтпау', send: 'Тапсырысты WhatsApp-та рәсімдеу', sum: 'Шоқтар мен сыйлықтар', disc: 'Күн шоғы −15%', dlv: 'Жеткізу', free: 'тегін', total: 'Барлығы', needI: 'Шоқ қосыңыз', needW: 'Жеткізу уақытын таңдаңыз', needA: 'Мекенжайды жазыңыз', today: 'Бүгін', tmr: 'Ертең', msg: 'Сәлеметсіз бе! GÜL-ге тапсырыс:\n{l}\nЖеткізу: {d}, {w}\nКімге: {to}\nМекенжай: {a}\n{c}{an}Барлығы: {t}', cardM: 'Ашықхат: «{c}»\n', anonM: 'Анонимді.\n' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'],
    foot: 'GÜL · гүл студиясы сайтының концепті («Бизнес» деңгейі) · бренд ойдан шығарылған, фото — Pexels, бағалар — мысал',
  },
  en: {
    meta: { title: 'GÜL — flowers & gifts in Astana' },
    nav: { day: 'Bouquet of the day', cat: 'Catalogue', sub: 'Subscription', cart: 'Cart' },
    hero: { k: 'Bouquet of the day · −15% till midnight', h: 'Today’s<br/><em>favourite</em>', all: 'Full catalogue', add: 'Add to cart · {p}', left: 'Deal ends in: {t}' },
    perks: [['📸', 'Photo before delivery'], ['🚚', 'Free from 30 000 ₸'], ['💌', 'Hand-written card'], ['⏱', 'Delivery in 2 hours']],
    cat: { h: 'Bouquet<br/><em>catalogue</em>', max: 'Up to', all: 'All', add: 'Add to cart', none: 'Nothing matches — loosen the filters', day: 'Bouquet of the day' },
    occ: { bday: 'Birthday', love: 'For her', mom: 'For mum', thanks: 'Thank you', just: 'Just because' },
    col: { pink: 'Pink', white: 'White', red: 'Bright', mix: 'Mixed' },
    sub: { h: 'Flowers<br/><em>on subscription</em>', t: 'A fresh seasonal bouquet at home or the office — weekly, every two weeks or monthly. Skip or cancel with one message.', week: 'Weekly', two: 'Every 2 weeks', month: 'Monthly', per: 'per bouquet', go: 'Subscribe', msg: 'Hello! I’d like a GÜL subscription: {n} ({p} per bouquet).' },
    cart: { h: 'Cart', empty: 'Your cart is empty — pick a bouquet', add: 'Add to the bouquet', date: 'Delivery date', win: 'Time', to: 'To', toPh: 'Recipient’s name', addr: 'Address', addrPh: 'Street, building, flat', card: 'Card text', cardPh: 'E.g. Happy birthday, mum!', anon: 'Anonymous — don’t say who it’s from', send: 'Place order on WhatsApp', sum: 'Bouquets & gifts', disc: 'Bouquet of the day −15%', dlv: 'Delivery', free: 'free', total: 'Total', needI: 'Add a bouquet', needW: 'Pick a delivery time', needA: 'Enter the address', today: 'Today', tmr: 'Tomorrow', msg: 'Hello! Order at GÜL:\n{l}\nDelivery: {d}, {w}\nTo: {to}\nAddress: {a}\n{c}{an}Total: {t}', cardM: 'Card: “{c}”\n', anonM: 'Anonymous.\n' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    foot: 'GÜL · flower studio website concept (Business level) · fictional brand, photos — Pexels, sample prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'GÜL');
levelBar(i18n, 'gul', 'business');
const L = () => LI[i18n.lang];
const B = (id) => BOUQ.find((b) => b.id === id);

// букет дня меняется каждый день
const dayBq = () => BOUQ[az().getDate() % BOUQ.length];
const unit = (id) => (id === dayBq().id ? Math.round((B(id).p * 0.85) / 100) * 100 : B(id).p);

// ---------- корзина ----------
let cart = [];
try { cart = JSON.parse(localStorage.getItem('gul-cart') || '[]'); } catch { cart = []; }
const save = () => { try { localStorage.setItem('gul-cart', JSON.stringify(cart)); } catch { /* приватный режим */ } };
const adds = new Set();
const st = { occ: 'all', col: 'all', max: 32000, day: 0, win: null };
function add(id) {
  const ex = cart.find((x) => x.id === id);
  if (ex) ex.q++; else cart.push({ id, q: 1 });
  save();
  renderCart();
  toast('✿ ' + B(id).n[L()]);
  gsap.fromTo('#cartBtn', { scale: 1.25 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,0.4)' });
}
function calc() {
  const bq = cart.reduce((a, x) => a + B(x.id).p * x.q, 0);
  const disc = cart.reduce((a, x) => a + (B(x.id).p - unit(x.id)) * x.q, 0);
  const ad = [...adds].reduce((a, id) => a + ADDONS.find((x) => x.id === id).p, 0);
  const sub = bq - disc + ad;
  const dlv = !cart.length || sub >= FREE_FROM ? 0 : DELIVERY;
  return { bq, disc, ad, dlv, total: sub + dlv };
}
const days = () => nextDays(7);
const dayLabel = (i) => (i === 0 ? t('cart.today') : i === 1 ? t('cart.tmr') : `${t('days')[days()[i].getDay()]} ${days()[i].getDate()}`);

// ---------- отрисовка ----------
function renderDay() {
  const b = dayBq();
  $('#dayImg').src = IMG(b.img);
  $('#dayTxt').innerHTML = `<b>${b.n[L()]}</b> — ${b.d[L()]}. <s>${money(b.p)}</s>`;
  $('#dayAdd').textContent = fill(t('hero.add'), { p: money(unit(b.id)) });
}
function tick() {
  const n = az();
  const s = 86400 - (n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds());
  const p = (x) => String(x).padStart(2, '0');
  $('#timer').textContent = fill(t('hero.left'), { t: `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}` });
}
function renderCat() {
  $('#fOcc').innerHTML = ['all', ...OCC].map((o) => `<button type="button" class="chip${st.occ === o ? ' on' : ''}" data-occ="${o}">${o === 'all' ? t('cat.all') : t('occ.' + o)}</button>`).join('');
  $('#fCol').innerHTML = ['all', ...COLS].map((c) => `<button type="button" class="chip c-${c}${st.col === c ? ' on' : ''}" data-col="${c}">${c === 'all' ? t('cat.all') : t('col.' + c)}</button>`).join('');
  $('#maxV').textContent = money(st.max);
  const list = BOUQ.filter((b) => (st.occ === 'all' || b.occ.includes(st.occ)) && (st.col === 'all' || b.col === st.col) && unit(b.id) <= st.max);
  $('#grid').innerHTML = list.length ? list.map((b) => {
    const day = b.id === dayBq().id;
    return `<article class="bq"><div class="pic"><img src="${IMG(b.img)}" alt="${b.n[L()]}" loading="lazy" />${day ? `<span class="tag">${t('cat.day')}</span>` : ''}</div><h3>${b.n[L()]}</h3><p>${b.d[L()]}</p><div class="tags">${b.occ.map((o) => `<span>${t('occ.' + o)}</span>`).join('')}</div><div class="bb"><b>${day ? `<s>${money(b.p)}</s> ` : ''}${money(unit(b.id))}</b><button type="button" class="btn sm" data-add="${b.id}">${t('cat.add')}</button></div></article>`;
  }).join('') : `<p class="none">${t('cat.none')}</p>`;
}
function renderCart() {
  $('#cartN').textContent = cart.reduce((a, x) => a + x.q, 0);
  $('#lines').innerHTML = cart.length ? cart.map((x, i) => `<li><img src="${IMG(B(x.id).img)}" alt="" /><div><b>${B(x.id).n[L()]}</b><small>${money(unit(x.id))}</small></div><div class="qty"><button type="button" data-lq="${i}" data-d="-1">−</button><span>${x.q}</span><button type="button" data-lq="${i}" data-d="1">+</button></div></li>`).join('') : `<li class="empty">${t('cart.empty')}</li>`;
  $('#adds').innerHTML = ADDONS.map((a) => `<button type="button" class="chip${adds.has(a.id) ? ' on' : ''}" data-ad="${a.id}">${a.n[L()]} <small>+${money(a.p)}</small></button>`).join('');
  $('#dDay').innerHTML = days().map((_, i) => `<button type="button" class="chip${st.day === i ? ' on' : ''}" data-day="${i}">${dayLabel(i)}</button>`).join('');
  const now = az();
  $('#dWin').innerHTML = WINS.map((h) => { const past = st.day === 0 && h + 1 <= now.getHours() + 2; return `<button type="button" class="slot${st.win === h ? ' on' : ''}${past ? ' off' : ''}" data-win="${h}" ${past ? 'disabled' : ''}>${h}–${h + 2}</button>`; }).join('');
  const c = calc();
  $('#tot').innerHTML = `<p><span>${t('cart.sum')}</span><span>${money(c.bq + c.ad)}</span></p>${c.disc ? `<p class="disc"><span>${t('cart.disc')}</span><span>−${money(c.disc)}</span></p>` : ''}<p><span>${t('cart.dlv')}</span><span>${c.dlv ? money(c.dlv) : t('cart.free')}</span></p><p class="big"><span>${t('cart.total')}</span><b>${money(c.total)}</b></p>`;
}
function renderStatic() {
  $('#perks').innerHTML = t('perks').map(([i, x]) => `<div><i>${i}</i><span>${x}</span></div>`).join('');
  $('#subs').innerHTML = SUBS.map(([id, p], i) => `<article class="sb${i === 0 ? ' hit' : ''}"><img src="${IMG(['tulipmix', 'peony', 'wild'][i])}" alt="" loading="lazy" /><div><b>${t('sub.' + id)}</b><span>${money(p)} ${t('sub.per')}</span></div><a class="btn sm" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, fill(t('sub.msg'), { n: t('sub.' + id), p: money(p) }))}">${t('sub.go')}</a></article>`).join('');
}

const close = () => { $('#drawer').classList.remove('on'); $('#drawer').setAttribute('aria-hidden', 'true'); };
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-occ],[data-col],[data-add],[data-lq],[data-ad],[data-day],[data-win],[data-close],#cartBtn,#dayAdd,#send');
  if (!b) return;
  const d = b.dataset;
  if (d.occ) { st.occ = d.occ; renderCat(); gsap.from('#grid .bq', { y: 20, opacity: 0, stagger: 0.04, duration: 0.4 }); }
  else if (d.col) { st.col = d.col; renderCat(); }
  else if (d.add) add(d.add);
  else if (b.id === 'dayAdd') add(dayBq().id);
  else if (d.lq != null) { const x = cart[+d.lq]; x.q += +d.d; if (x.q <= 0) cart.splice(+d.lq, 1); save(); renderCart(); }
  else if (d.ad) { adds.has(d.ad) ? adds.delete(d.ad) : adds.add(d.ad); renderCart(); }
  else if (d.day != null) { st.day = +d.day; st.win = null; renderCart(); }
  else if (d.win) { st.win = +d.win; renderCart(); }
  else if (d.close != null) close();
  else if (b.id === 'cartBtn') { renderCart(); $('#drawer').classList.add('on'); $('#drawer').setAttribute('aria-hidden', 'false'); gsap.fromTo('.dr-card', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }); }
  else if (b.id === 'send') {
    if (!cart.length) return toast(t('cart.needI'));
    if (st.win == null) return toast(t('cart.needW'));
    const a = $('#dAddr').value.trim();
    if (!a) { $('#dAddr').focus(); return toast(t('cart.needA')); }
    const c = calc();
    const l = [...cart.map((x) => `• ${B(x.id).n[L()]} ×${x.q} — ${money(unit(x.id) * x.q)}`), ...[...adds].map((id) => { const ad = ADDONS.find((y) => y.id === id); return `• ${ad.n[L()]} — ${money(ad.p)}`; })].join('\n');
    const card = $('#dCard').value.trim();
    window.open(wa(CONTACT.whatsapp, fill(t('cart.msg'), { l, d: dayLabel(st.day).toLowerCase(), w: `${st.win}:00–${st.win + 2}:00`, to: $('#dTo').value.trim() || '—', a, c: card ? fill(t('cart.cardM'), { c: card }) : '', an: $('#dAnon').checked ? t('cart.anonM') : '', t: money(c.total) })), '_blank', 'noopener');
  }
});
$('#fMax').addEventListener('input', (e) => { st.max = +e.target.value; renderCat(); });
$('#dCard').addEventListener('input', (e) => ($('#cardN').textContent = `${e.target.value.length}/120`));
addEventListener('keydown', (e) => e.key === 'Escape' && close());

function renderAll() { renderDay(); renderStatic(); renderCat(); renderCart(); tick(); }
i18n.on(renderAll);
i18n.apply();
setInterval(tick, 1000);

gsap.from('.hero-txt > *', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out' });
gsap.from('.day-pic', { rotate: 8, scale: 0.85, opacity: 0, duration: 1.2, ease: 'expo.out' });
$$('.sec h2, .filters, .sb').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
