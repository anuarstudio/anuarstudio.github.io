// ТӨБЕ — уровень «Бизнес»: свой дизайн, интерактивный бургер из фото-слоёв, меню с вкладками,
// заказ позиции в WhatsApp, три языка. Без корзины, допов и конструктора — это уровень «Премиум».
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const fmt = (n) => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸';
const LI = { ru: 0, kz: 1, en: 2 };

const T = {
  ru: {
    meta: { title: 'ТӨБЕ Burger — бургерная в Астане' },
    nav: { menu: 'Меню', how: 'Как заказать', contacts: 'Контакты' },
    hero: { k: 'Левый берег · Астана', h: 'Бургер,<br><em>собранный</em><br>на совесть', t: 'Говядина 180 г, своя бриошь, соусы по рецепту. Доставка по городу.', cta: 'Меню', cta2: 'Заказать в WhatsApp', hint: 'Наведи на бургер — он разберётся' },
    tags: ['Бриошь', 'Говядина 180 г', 'Айсберг', 'Томаты', 'Лук', 'Огурцы'],
    menu: { h: 'Меню', burgers: 'Бургеры', sides: 'Закуски', drinks: 'Напитки', order: 'Заказать' },
    how: { h: 'Как заказать', s1: 'Выбери в меню', s1t: 'Нажми «Заказать» у блюда.', s2: 'Напиши в WhatsApp', s2t: 'Сообщение уже готово — только отправить.', s3: 'Получи горячим', s3t: 'Доставка по Астане или самовывоз.' },
    ct: { h: 'Заходи <em>в гости</em>', addrL: 'Адрес', addr: 'Астана, Левый берег, ул. Сыганак, 10 (пример)', hoursL: 'Часы', hours: 'Каждый день 11:00 – 02:00', delivL: 'Доставка', deliv: 'По всей Астане', wa: 'Написать в WhatsApp', route: 'Маршрут в 2ГИС' },
    msg: 'Здравствуйте! Хочу заказать в ТӨБЕ Burger: ',
  },
  kz: {
    meta: { title: 'ТӨБЕ Burger — Астанадағы бургерхана' },
    nav: { menu: 'Мәзір', how: 'Қалай тапсырыс беру', contacts: 'Байланыс' },
    hero: { k: 'Сол жағалау · Астана', h: 'Адал<br><em>жиналған</em><br>бургер', t: 'Сиыр еті 180 г, өз бриошымыз, рецептпен тұздықтар. Қала бойынша жеткізу.', cta: 'Мәзір', cta2: 'WhatsApp арқылы тапсырыс', hint: 'Бургерге апар — ол бөлшектенеді' },
    tags: ['Бриошь', 'Сиыр еті 180 г', 'Айсберг', 'Қызанақ', 'Пияз', 'Қияр'],
    menu: { h: 'Мәзір', burgers: 'Бургерлер', sides: 'Тағамдар', drinks: 'Сусындар', order: 'Тапсырыс' },
    how: { h: 'Қалай тапсырыс беру', s1: 'Мәзірден таңда', s1t: 'Тағамның жанындағы «Тапсырыс» батырмасын бас.', s2: 'WhatsApp-қа жаз', s2t: 'Хабарлама дайын — тек жібер.', s3: 'Ыстықтай ал', s3t: 'Астана бойынша жеткізу немесе өзің алып кету.' },
    ct: { h: '<em>Қонаққа</em> кел', addrL: 'Мекенжай', addr: 'Астана, Сол жағалау, Сығанақ к-сі, 10 (мысал)', hoursL: 'Уақыты', hours: 'Күн сайын 11:00 – 02:00', delivL: 'Жеткізу', deliv: 'Бүкіл Астана бойынша', wa: 'WhatsApp-қа жазу', route: '2ГИС-те бағыт' },
    msg: 'Сәлеметсіз бе! ТӨБЕ Burger-ден тапсырыс бергім келеді: ',
  },
  en: {
    meta: { title: 'TÖBE Burger — burger joint in Astana' },
    nav: { menu: 'Menu', how: 'How to order', contacts: 'Contacts' },
    hero: { k: 'Left Bank · Astana', h: 'A burger<br><em>built</em><br>with care', t: '180 g beef, our own brioche, house sauces. Delivery across the city.', cta: 'Menu', cta2: 'Order on WhatsApp', hint: 'Hover the burger — it comes apart' },
    tags: ['Brioche', 'Beef 180 g', 'Iceberg', 'Tomato', 'Onion', 'Pickles'],
    menu: { h: 'Menu', burgers: 'Burgers', sides: 'Sides', drinks: 'Drinks', order: 'Order' },
    how: { h: 'How to order', s1: 'Pick from the menu', s1t: 'Tap “Order” next to a dish.', s2: 'Send on WhatsApp', s2t: 'The message is ready — just hit send.', s3: 'Get it hot', s3t: 'Delivery across Astana or pick-up.' },
    ct: { h: 'Come <em>say hi</em>', addrL: 'Address', addr: 'Astana, Left Bank, 10 Syganak St (sample)', hoursL: 'Hours', hours: 'Every day 11:00 – 02:00', delivL: 'Delivery', deliv: 'All over Astana', wa: 'Message on WhatsApp', route: 'Route in 2GIS' },
    msg: 'Hello! I would like to order at TÖBE Burger: ',
  },
};
const MENU = [
  { img: 'classic', cat: 'burgers', p: 2490, w: '290 г', n: ['Төбе Классик', 'Төбе Классик', 'Töbe Classic'] },
  { img: 'double', cat: 'burgers', p: 3690, w: '420 г', n: ['Дабл Төбе', 'Дабл Төбе', 'Double Töbe'] },
  { img: 'spicy', cat: 'burgers', p: 2790, w: '300 г', n: ['Спайси Дала', 'Спайси Дала', 'Spicy Dala'] },
  { img: 'bbq', cat: 'burgers', p: 3290, w: '360 г', n: ['BBQ Бекон', 'BBQ Бекон', 'BBQ Bacon'] },
  { img: 'chicken', cat: 'burgers', p: 2290, w: '280 г', n: ['Криспи Чикен', 'Криспи Чикен', 'Crispy Chicken'] },
  { img: 'mushroom', cat: 'burgers', p: 2990, w: '320 г', n: ['Грибной Свисс', 'Саңырауқұлақ Свисс', 'Mushroom Swiss'] },
  { img: 'fries', cat: 'sides', p: 990, w: '150 г', n: ['Картофель фри', 'Фри картобы', 'French fries'] },
  { img: 'rings', cat: 'sides', p: 1190, w: '160 г', n: ['Луковые кольца', 'Пияз сақиналары', 'Onion rings'] },
  { img: 'nuggets', cat: 'sides', p: 1490, w: '9 шт', n: ['Наггетсы', 'Наггетс', 'Nuggets'] },
  { img: 'cola', cat: 'drinks', p: 690, w: '500 мл', n: ['Кола со льдом', 'Мұзды кола', 'Cola on ice'] },
  { img: 'shake', cat: 'drinks', p: 1490, w: '400 мл', n: ['Шоколадный шейк', 'Шоколад шейк', 'Chocolate shake'] },
  { img: 'ayran', cat: 'drinks', p: 590, w: '400 мл', n: ['Айран', 'Айран', 'Ayran'] },
];

const i18n = createI18n(T);
const tt = () => T[i18n.lang];
const li = () => LI[i18n.lang];
protoBanner(i18n, 'ТӨБЕ Burger');
levelBar(i18n, 'tobe', 'business');

// ---------- бургер из слоёв: наведи — разберётся ----------
// координаты слоёв в кадре 1024 px (как у премиум-версии); собираем снизу вверх с нахлёстом c
const L = [
  ['bun-bottom', 168, 687, 204, 0.34],
  ['patty', 169, 691, 363, 0.12],
  ['lettuce', 122, 780, 214, 0.42],
  ['tomato', 172, 682, 147, 0.38],
  ['onion', 175, 671, 146, 0.42],
  ['pickles', 186, 661, 109, 0.42],
  ['bun-top', 164, 694, 284, 0.5],
];
const stack = $('#stack');
let top = 1505;
const layers = L.map(([f, x, w, h, c], i) => {
  const y = top - h;
  top = y + h * c;
  const img = document.createElement('img');
  img.src = `../../media/tobe/${f}.webp`;
  img.alt = '';
  img.style.cssText = `left:${(x / 1024) * 100}%;width:${(w / 1024) * 100}%;top:${(y / 1505) * 100}%;z-index:${i}`;
  stack.append(img);
  return { img, i };
});
const spread = { v: 0, t: 0 };
const st = $('.stack-wrap');
st.addEventListener('pointerenter', () => (spread.t = 1));
st.addEventListener('pointerleave', () => (spread.t = 0));
st.addEventListener('click', () => (spread.t = spread.t ? 0 : 1));
let mx = 0;
addEventListener('pointermove', (e) => (mx = e.clientX / innerWidth - 0.5), { passive: true });
gsap.from(layers.map((l) => l.img), { yPercent: -300, opacity: 0, duration: 0.9, ease: 'bounce.out', stagger: 0.09, delay: 0.2 });
gsap.ticker.add(() => {
  spread.v += (spread.t - spread.v) * 0.08;
  const n = layers.length;
  layers.forEach(({ img, i }) => {
    const d = i - (n - 1) / 2;
    img.style.translate = `${mx * d * 6}px ${-i * spread.v * 34 + d * 0}px`;
    img.style.rotate = `${spread.v * d * 1.6 + mx * 2}deg`;
  });
  $$('#tags li').forEach((t, i) => (t.style.opacity = spread.v));
});

// ---------- меню ----------
let cat = 'burgers';
function renderMenu() {
  const t = tt();
  $('#tabs').innerHTML = ['burgers', 'sides', 'drinks'].map((k) => `<button type="button" data-c="${k}" class="${k === cat ? 'on' : ''}">${t.menu[k]}</button>`).join('');
  $('#grid').innerHTML = MENU.filter((m) => m.cat === cat).map((m) => {
    const n = m.n[li()];
    return `<article class="item"><div class="pic"><img src="../../media/tobe/menu/${m.img}.webp" alt="${n}" loading="lazy" /></div>
      <h3>${n}</h3><p class="w">${m.w}</p>
      <div class="buy"><b>${fmt(m.p)}</b><a class="btn sm" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t.msg + n)}">${t.menu.order}</a></div></article>`;
  }).join('');
  gsap.from('#grid .item', { y: 30, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'expo.out' });
}
$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.dataset.c === cat) return;
  cat = b.dataset.c;
  renderMenu();
});

function renderMisc() {
  const t = tt();
  $('#tags').innerHTML = t.tags.map((x, i) => `<li style="--i:${i}">${x}</li>`).join('');
  $$('.js-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, t.msg)));
}

// ---------- скролл и появление ----------
const lenis = new Lenis({ lerp: 0.1 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((x) => lenis.raf(x * 1000));
gsap.ticker.lagSmoothing(0);
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  e.preventDefault();
  lenis.scrollTo(id === '#top' ? 0 : id, { offset: -70 });
}));
gsap.from('.hero-txt > *', { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' });
gsap.to('.ticker div', { xPercent: -50, ease: 'none', repeat: -1, duration: 22 });
$$('.head, .how li, .contacts > *').forEach((el) =>
  gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }),
);
$('.nav').classList.toggle('solid', scrollY > 30);
addEventListener('scroll', () => $('.nav').classList.toggle('solid', scrollY > 30), { passive: true });

i18n.on(() => {
  renderMenu();
  renderMisc();
});
i18n.apply();
