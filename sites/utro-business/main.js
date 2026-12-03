// «Утро» — уровень «Бизнес»: меню с фото по вкладкам, карточка напитка (объём, молоко, сироп), корзина,
// предзаказ ко времени, акции: утренний час −20% (по времени Астаны), комбо «кофе + круассан», карта «6-й кофе в подарок».
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, toast } from '../../shared/kit.js';
import { MENU, CATS, LI, IMG } from '../utro-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const SIZE = [['s', 0], ['m', 300], ['l', 500]];
const MILK = [['cow', 0], ['oat', 300], ['coco', 300], ['lf', 200]];
const SYR = [['none', 0], ['car', 250], ['van', 250], ['haz', 250]];
const WHEN = [10, 20, 30, 0];
const COMBO = 2000; // любой горячий кофе + круассан

const T = {
  ru: {
    meta: { title: 'Утро — кофейня в Астане' },
    nav: { deals: 'Акции', menu: 'Меню', find: 'Контакты', cart: 'Заказ' },
    hero: { k: 'Кофейня · Астана · с 7:00', h: 'Закажи заранее —<br/><em>забери горячим</em>', t: 'Собери напиток под себя: объём, молоко, сироп. Отправь заказ в WhatsApp и забери к нужной минуте — без очереди.', cta: 'Собрать заказ', badge: 'Свежий помол каждое утро' },
    clock: 'Сейчас в Астане {t}',
    deal: { a1: 'Утренний час', a2: '−20% на кофе с 7:00 до 9:00. Считается само.', on: 'Сейчас действует · ещё {m} мин', off: 'Вернётся завтра в 7:00', b1: 'Кофе + круассан', b2: 'Любой горячий кофе и круассан — 2 000 ₸.', b3: 'Добавить комбо', c1: '6-й кофе — в подарок', c2: 'Отмечаем в WhatsApp. Нажми на чашки, сколько уже было:' },
    menu: { h: 'Меню', hot: 'Горячее', cold: 'Холодное', food: 'К кофе', add: 'Добавить', pick: 'Выбрать' },
    opt: { size: 'Объём', milk: 'Молоко', syr: 'Сироп', s: 'S', m: 'M', l: 'L', cow: 'Обычное', oat: 'Овсяное', coco: 'Кокосовое', lf: 'Безлактозное', none: 'Без сиропа', car: 'Карамель', van: 'Ваниль', haz: 'Лесной орех' },
    cart: { h: 'Твой заказ', empty: 'Пока пусто — добавь что-нибудь из меню', when: 'Когда заберёшь', name: 'Имя', namePh: 'Чтобы бариста позвал', send: 'Отправить заказ в WhatsApp', w: 'через {n} мин', table: 'Выпью здесь', sub: 'Сумма', morning: 'Утренний час −20%', combo: 'Комбо', total: 'Итого', needN: 'Напиши имя', needI: 'Корзина пуста', added: 'Добавлено', msg: 'Здравствуйте! Заказ в «Утро»:\n{l}\n{d}Итого: {t}\nЗаберу: {w}\nИмя: {n}' },
    find: { h: 'Мы<br/><em>за углом</em>', hk: 'Часы', h1: 'Каждый день 7:00–22:00', ak: 'Адрес', a: 'Астана, концепт-адрес', pk: 'Оплата', p: 'Kaspi QR, карта', wk: 'Wi-Fi', w: 'Есть, пароль у бариста' },
    foot: '«Утро» · концепт сайта кофейни (уровень «Бизнес») · бренд выдуман, фото и видео — Pexels, цены — пример',
  },
  kz: {
    meta: { title: 'Утро — Астанадағы кофехана' },
    nav: { deals: 'Акциялар', menu: 'Мәзір', find: 'Байланыс', cart: 'Тапсырыс' },
    hero: { k: 'Кофехана · Астана · 7:00-ден', h: 'Алдын ала тапсыр —<br/><em>ыстықтай ал</em>', t: 'Сусынды өзіңе қарай жина: көлемі, сүті, сиробы. WhatsApp-қа жіберіп, керек минутта кезексіз ал.', cta: 'Тапсырыс жинау', badge: 'Әр таң жаңа ұнтақ' },
    clock: 'Астанада қазір {t}',
    deal: { a1: 'Таңғы сағат', a2: '7:00–9:00 аралығында кофеге −20%. Өзі есептеледі.', on: 'Қазір жүріп жатыр · тағы {m} мин', off: 'Ертең 7:00-де қайтады', b1: 'Кофе + круассан', b2: 'Кез келген ыстық кофе және круассан — 2 000 ₸.', b3: 'Комбо қосу', c1: '6-шы кофе — сыйлық', c2: 'WhatsApp-та белгілейміз. Нешеу болғанын шыныаяқтан бас:' },
    menu: { h: 'Мәзір', hot: 'Ыстық', cold: 'Салқын', food: 'Кофеге', add: 'Қосу', pick: 'Таңдау' },
    opt: { size: 'Көлемі', milk: 'Сүт', syr: 'Сироп', s: 'S', m: 'M', l: 'L', cow: 'Қарапайым', oat: 'Сұлы', coco: 'Кокос', lf: 'Лактозасыз', none: 'Сиропсыз', car: 'Карамель', van: 'Ваниль', haz: 'Орман жаңғағы' },
    cart: { h: 'Тапсырысың', empty: 'Әзірге бос — мәзірден бірдеңе қос', when: 'Қашан аласың', name: 'Атың', namePh: 'Бариста шақыруы үшін', send: 'Тапсырысты WhatsApp-қа жіберу', w: '{n} минуттан соң', table: 'Осында ішемін', sub: 'Сома', morning: 'Таңғы сағат −20%', combo: 'Комбо', total: 'Барлығы', needN: 'Атыңды жаз', needI: 'Себет бос', added: 'Қосылды', msg: 'Сәлеметсіз бе! «Утро»-ға тапсырыс:\n{l}\n{d}Барлығы: {t}\nАлам: {w}\nАтым: {n}' },
    find: { h: 'Біз<br/><em>бұрышта</em>', hk: 'Уақыт', h1: 'Күн сайын 7:00–22:00', ak: 'Мекенжай', a: 'Астана, концепт-мекенжай', pk: 'Төлем', p: 'Kaspi QR, карта', wk: 'Wi-Fi', w: 'Бар, құпия сөз баристада' },
    foot: '«Утро» · кофехана сайтының концепті («Бизнес» деңгейі) · бренд ойдан шығарылған, фото мен видео — Pexels, бағалар — мысал',
  },
  en: {
    meta: { title: 'Utro — coffee shop in Astana' },
    nav: { deals: 'Deals', menu: 'Menu', find: 'Contacts', cart: 'Order' },
    hero: { k: 'Coffee shop · Astana · from 7:00', h: 'Order ahead —<br/><em>grab it hot</em>', t: 'Build your drink: size, milk, syrup. Send the order to WhatsApp and pick it up right on time — no queue.', cta: 'Build an order', badge: 'Fresh grind every morning' },
    clock: 'Astana time {t}',
    deal: { a1: 'Morning hour', a2: '−20% on coffee from 7:00 to 9:00. Applied automatically.', on: 'On now · {m} min left', off: 'Back tomorrow at 7:00', b1: 'Coffee + croissant', b2: 'Any hot coffee and a croissant — 2 000 ₸.', b3: 'Add combo', c1: '6th coffee free', c2: 'We mark it on WhatsApp. Tap the cups you’ve had:' },
    menu: { h: 'Menu', hot: 'Hot', cold: 'Cold', food: 'With coffee', add: 'Add', pick: 'Choose' },
    opt: { size: 'Size', milk: 'Milk', syr: 'Syrup', s: 'S', m: 'M', l: 'L', cow: 'Regular', oat: 'Oat', coco: 'Coconut', lf: 'Lactose-free', none: 'No syrup', car: 'Caramel', van: 'Vanilla', haz: 'Hazelnut' },
    cart: { h: 'Your order', empty: 'Empty for now — add something from the menu', when: 'Pick-up', name: 'Name', namePh: 'So the barista can call you', send: 'Send order to WhatsApp', w: 'in {n} min', table: 'Drink here', sub: 'Subtotal', morning: 'Morning hour −20%', combo: 'Combo', total: 'Total', needN: 'Enter your name', needI: 'Cart is empty', added: 'Added', msg: 'Hello! Order at Utro:\n{l}\n{d}Total: {t}\nPick-up: {w}\nName: {n}' },
    find: { h: 'Just<br/><em>around the corner</em>', hk: 'Hours', h1: 'Daily 7:00–22:00', ak: 'Address', a: 'Astana, concept address', pk: 'Payment', p: 'Kaspi QR, card', wk: 'Wi-Fi', w: 'Yes, ask the barista' },
    foot: 'Utro · coffee shop website concept (Business level) · fictional brand, photos and video — Pexels, sample prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Утро');
levelBar(i18n, 'utro', 'business');
const L = () => LI[i18n.lang];
const byId = (id) => MENU.find((m) => m.id === id);

// ---------- корзина ----------
let lines = [];
try { lines = JSON.parse(localStorage.getItem('utro-cart') || '[]'); } catch { lines = []; }
const save = () => { try { localStorage.setItem('utro-cart', JSON.stringify(lines)); } catch { /* приватный режим */ } };
const st = { tab: 'hot', when: 10, cups: 2 };
const opt = (arr, k) => arr.find((x) => x[0] === k)[1];
const unit = (ln) => byId(ln.id).p + (ln.o ? opt(SIZE, ln.o.size) + opt(MILK, ln.o.milk) + opt(SYR, ln.o.syr) : 0);
const isMorning = () => { const d = az(); return d.getHours() >= 7 && d.getHours() < 9; };
function calc() {
  const sub = lines.reduce((a, ln) => a + unit(ln) * ln.q, 0);
  const coffee = lines.filter((ln) => ['hot', 'cold'].includes(byId(ln.id).cat));
  const coffeeSum = coffee.reduce((a, ln) => a + unit(ln) * ln.q, 0);
  const morning = isMorning() ? Math.round(coffeeSum * 0.2) : 0;
  // комбо: пары «горячий кофе + круассан» по цене COMBO (берём самые дорогие кофе — честно в пользу гостя)
  const hot = lines.filter((ln) => byId(ln.id).cat === 'hot').flatMap((ln) => Array(ln.q).fill(unit(ln))).sort((a, b) => b - a);
  const cro = lines.filter((ln) => ln.id === 'cro').reduce((a, ln) => a + ln.q, 0);
  const pairs = Math.min(hot.length, cro);
  let combo = 0;
  for (let i = 0; i < pairs; i++) combo += Math.max(0, hot[i] * (isMorning() ? 0.8 : 1) + byId('cro').p - COMBO);
  return { sub, morning, combo, total: sub - morning - combo };
}
const lineName = (ln) => {
  const m = byId(ln.id);
  const o = ln.o ? [t('opt.' + ln.o.size), ln.o.milk !== 'cow' ? t('opt.' + ln.o.milk) : '', ln.o.syr !== 'none' ? t('opt.' + ln.o.syr) : ''].filter(Boolean).join(', ') : '';
  return `${m.n[L()]}${o ? ` (${o})` : ''}`;
};
function add(id, o, q = 1) {
  const key = id + JSON.stringify(o || {});
  const ex = lines.find((ln) => ln.id + JSON.stringify(ln.o || {}) === key);
  if (ex) ex.q += q; else lines.push({ id, o, q });
  save();
  renderCart();
  toast(`${t('cart.added')}: ${byId(id).n[L()]}`);
  gsap.fromTo('#cartBtn', { scale: 1.25 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,0.4)' });
}

// ---------- отрисовка ----------
function renderTabs() {
  $('#tabs').innerHTML = CATS.map((c) => `<button type="button" class="${c === st.tab ? 'on' : ''}" data-tab="${c}">${t('menu.' + c)}</button>`).join('');
}
function renderGrid() {
  $('#grid').innerHTML = MENU.filter((m) => m.cat === st.tab).map((m) => `<article class="item" data-open="${m.id}">
    <div class="pic"><img src="${IMG(m.img)}" alt="${m.n[L()]}" loading="lazy" /></div>
    <h3>${m.n[L()]}</h3><p>${m.d[L()]} · ${m.v}</p>
    <div class="ib"><b>${money(m.p)}</b><button type="button" class="btn sm" data-${m.cat === 'food' ? 'quick' : 'open'}="${m.id}">${m.cat === 'food' ? t('menu.add') : t('menu.pick')}</button></div>
  </article>`).join('');
}
function renderDeals() {
  const d = az();
  const left = (9 - d.getHours()) * 60 - d.getMinutes();
  $('#mStatus').textContent = isMorning() ? fill(t('deal.on'), { m: left }) : t('deal.off');
  $('#mStatus').classList.toggle('on', isMorning());
  $('#cups').innerHTML = Array.from({ length: 6 }, (_, i) => `<button type="button" class="cup${i < st.cups ? ' on' : ''}${i === 5 ? ' gift' : ''}" data-cup="${i + 1}" aria-label="${i + 1}"></button>`).join('');
  $('#clock').textContent = fill(t('clock'), { t: `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` });
}
function renderCart() {
  const n = lines.reduce((a, ln) => a + ln.q, 0);
  $('#cartN').textContent = n;
  $('#lines').innerHTML = lines.length
    ? lines.map((ln, i) => `<li><img src="${IMG(byId(ln.id).img)}" alt="" /><div><b>${lineName(ln)}</b><small>${money(unit(ln))}</small></div><div class="qty sm"><button type="button" data-lq="${i}" data-d="-1">−</button><span>${ln.q}</span><button type="button" data-lq="${i}" data-d="1">+</button></div></li>`).join('')
    : `<li class="empty">${t('cart.empty')}</li>`;
  $('#when').innerHTML = WHEN.map((w) => `<button type="button" class="chip${st.when === w ? ' on' : ''}" data-when="${w}">${w ? fill(t('cart.w'), { n: w }) : t('cart.table')}</button>`).join('');
  const c = calc();
  $('#tot').innerHTML = `<p><span>${t('cart.sub')}</span><span>${money(c.sub)}</span></p>${c.morning ? `<p class="disc"><span>${t('cart.morning')}</span><span>−${money(c.morning)}</span></p>` : ''}${c.combo ? `<p class="disc"><span>${t('cart.combo')}</span><span>−${money(c.combo)}</span></p>` : ''}<p class="big"><span>${t('cart.total')}</span><b>${money(c.total)}</b></p>`;
}

// ---------- карточка напитка ----------
let cur = null;
function openSheet(id) {
  const m = byId(id);
  cur = { id, q: 1, o: m.cat === 'food' ? null : { size: 'm', milk: m.id === 'esp' ? 'cow' : 'cow', syr: 'none' } };
  $('#shImg').src = IMG(m.img);
  $('#shName').textContent = m.n[L()];
  $('#shDesc').textContent = `${m.d[L()]} · ${m.v}`;
  drawSheet();
  $('#sheet').classList.add('on');
  $('#sheet').setAttribute('aria-hidden', 'false');
  gsap.fromTo('.sh-card', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
}
function drawSheet() {
  const m = byId(cur.id);
  const group = (k, arr) => `<p class="lbl">${t('opt.' + k)}</p><div class="seg">${arr.map(([v, p]) => `<button type="button" class="${cur.o[k] === v ? 'on' : ''}" data-o="${k}" data-v="${v}">${t('opt.' + v)}${p ? `<small>+${p}</small>` : ''}</button>`).join('')}</div>`;
  $('#shOpts').innerHTML = cur.o ? group('size', SIZE) + (m.id !== 'esp' ? group('milk', MILK) : '') + group('syr', SYR) : '';
  $('#shQ').textContent = cur.q;
  $('#shAdd').textContent = `${t('menu.add')} · ${money(unit(cur) * cur.q)}`;
}
const close = () => $$('.sheet,.drawer').forEach((s) => { s.classList.remove('on'); s.setAttribute('aria-hidden', 'true'); });

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab],[data-open],[data-quick],[data-o],[data-qd],[data-close],[data-lq],[data-when],[data-cup],#shAdd,#cartBtn,#combo,#send');
  if (!b) return;
  const d = b.dataset;
  if (d.tab) { st.tab = d.tab; renderTabs(); renderGrid(); gsap.from('#grid .item', { y: 30, opacity: 0, stagger: 0.05, duration: 0.6, ease: 'expo.out' }); }
  else if (d.quick) { e.stopPropagation(); add(d.quick, null); }
  else if (d.open) openSheet(d.open);
  else if (d.o) { cur.o[d.o] = d.v; drawSheet(); }
  else if (d.qd) { cur.q = Math.max(1, cur.q + +d.qd); drawSheet(); }
  else if (d.close != null) close();
  else if (d.lq != null) { const ln = lines[+d.lq]; ln.q += +d.d; if (ln.q <= 0) lines.splice(+d.lq, 1); save(); renderCart(); }
  else if (d.when != null) { st.when = +d.when; renderCart(); }
  else if (d.cup) { st.cups = +d.cup === st.cups ? +d.cup - 1 : Math.min(5, +d.cup); renderDeals(); }
  else if (b.id === 'shAdd') { add(cur.id, cur.o ? { ...cur.o } : null, cur.q); close(); }
  else if (b.id === 'cartBtn') { renderCart(); $('#drawer').classList.add('on'); $('#drawer').setAttribute('aria-hidden', 'false'); gsap.fromTo('.dr-card', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }); }
  else if (b.id === 'combo') { add('cap', { size: 'm', milk: 'cow', syr: 'none' }); add('cro', null); }
  else if (b.id === 'send') {
    if (!lines.length) return toast(t('cart.needI'));
    const n = $('#cName').value.trim();
    if (!n) { $('#cName').focus(); return toast(t('cart.needN')); }
    const c = calc();
    const l = lines.map((ln) => `• ${lineName(ln)} ×${ln.q} — ${money(unit(ln) * ln.q)}`).join('\n');
    const dsc = [c.morning ? `${t('cart.morning')}: −${money(c.morning)}` : '', c.combo ? `${t('cart.combo')}: −${money(c.combo)}` : ''].filter(Boolean).join('\n');
    window.open(wa(CONTACT.whatsapp, fill(t('cart.msg'), { l, d: dsc ? dsc + '\n' : '', t: money(c.total), w: st.when ? fill(t('cart.w'), { n: st.when }) : t('cart.table'), n })), '_blank', 'noopener');
  }
});
addEventListener('keydown', (e) => e.key === 'Escape' && close());

function renderAll() { renderTabs(); renderGrid(); renderDeals(); renderCart(); }
i18n.on(renderAll);
i18n.apply();
setInterval(renderDeals, 30000);

gsap.from('.hero-txt > *', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out' });
gsap.from('.phone', { y: 80, rotate: 8, opacity: 0, duration: 1.4, ease: 'expo.out' });
$$('.deal, .mhead, .find > *').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
