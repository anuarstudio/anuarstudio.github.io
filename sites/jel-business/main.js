// JEL — уровень «Бизнес»: свой дизайн, вещи качаются на вешалках от курсора, выбор цвета и размера,
// заказ позиции в WhatsApp, три языка. Без корзины, примерки и подбора размера — это «Премиум».
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { DEFS, garmentSVG, isTop } from '../jel-wear/garments.js';
import { C, KIND, P, SIZES, fmt } from './catalog.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const LI = { ru: 0, kz: 1, en: 2 };

const T = {
  ru: {
    meta: { title: 'JEL — стритвир из Астаны' },
    nav: { shop: 'Каталог', info: 'Доставка', contacts: 'Контакты' },
    hero: { k: 'Drop 01 · Астана', h: 'Одежда<br>с <em>ветром</em> степи', t: 'Тяжёлый хлопок, свободный крой, XS–XXL.', cta: 'Смотреть каталог', hint: '↔ проведи курсором по вещам' },
    shop: { h: 'Каталог', all: 'Всё', tops: 'Верх', bottoms: 'Низ', size: 'Размер', order: 'Заказать', pick: 'Выбери размер' },
    info: { p1: 'Примерка у курьера', p1t: 'Не подошло — курьер заберёт.', p2: 'Доставка по Астане', p2t: 'В день заказа, если до 16:00.', p3: 'Обмен 14 дней', p3t: 'Размер или цвет — без вопросов.' },
    ct: { t: 'Вопрос по размеру — пиши, подскажем.', wa: 'Написать в WhatsApp' },
    msg: (n, c, s) => `Здравствуйте! Хочу заказать: ${n}, цвет ${c}, размер ${s}.`,
    hi: 'Здравствуйте! Вопрос по одежде JEL.',
  },
  kz: {
    meta: { title: 'JEL — Астанадан стритвир' },
    nav: { shop: 'Каталог', info: 'Жеткізу', contacts: 'Байланыс' },
    hero: { k: 'Drop 01 · Астана', h: '<em>Дала желі</em><br>бар киім', t: 'Қалың мақта, еркін пішім, XS–XXL.', cta: 'Каталогты көру', hint: '↔ киімдердің үстінен курсормен өт' },
    shop: { h: 'Каталог', all: 'Бәрі', tops: 'Үсті', bottoms: 'Асты', size: 'Өлшем', order: 'Тапсырыс', pick: 'Өлшемді таңда' },
    info: { p1: 'Курьерде киіп көру', p1t: 'Сәйкес келмесе — курьер алып кетеді.', p2: 'Астана бойынша жеткізу', p2t: 'Тапсырыс 16:00-ге дейін болса, сол күні.', p3: '14 күн айырбас', p3t: 'Өлшем не түс — сұрақсыз.' },
    ct: { t: 'Өлшем бойынша сұрақ болса — жаз, айтамыз.', wa: 'WhatsApp-қа жазу' },
    msg: (n, c, s) => `Сәлеметсіз бе! Тапсырыс: ${n}, түсі ${c}, өлшемі ${s}.`,
    hi: 'Сәлеметсіз бе! JEL киімі туралы сұрақ.',
  },
  en: {
    meta: { title: 'JEL — streetwear from Astana' },
    nav: { shop: 'Shop', info: 'Delivery', contacts: 'Contacts' },
    hero: { k: 'Drop 01 · Astana', h: 'Clothes with<br>the <em>steppe wind</em>', t: 'Heavy cotton, relaxed fit, XS–XXL.', cta: 'Shop the drop', hint: '↔ brush the clothes with your cursor' },
    shop: { h: 'Shop', all: 'All', tops: 'Tops', bottoms: 'Bottoms', size: 'Size', order: 'Order', pick: 'Pick a size' },
    info: { p1: 'Try on at the door', p1t: 'Doesn’t fit — the courier takes it back.', p2: 'Delivery in Astana', p2t: 'Same day for orders before 4 pm.', p3: '14-day exchange', p3t: 'Size or colour — no questions.' },
    ct: { t: 'Size question? Text us, we’ll help.', wa: 'Message on WhatsApp' },
    msg: (n, c, s) => `Hi! I’d like to order: ${n}, colour ${c}, size ${s}.`,
    hi: 'Hi! A question about JEL clothes.',
  },
};
const i18n = createI18n(T);
const tt = () => T[i18n.lang];
const li = () => LI[i18n.lang];
protoBanner(i18n, 'JEL');
levelBar(i18n, 'jel', 'business');
$('#defs').innerHTML = DEFS;
const col = (p, i) => C[p.cols[i][0]][0];
const nameOf = (p) => `${KIND[p.type][li()]} «${p.name}»`;

// ---------- маятники ----------
let hangs = [];
const ptr = { x: -1e3, y: -1e3, vx: 0, t: 0 };
addEventListener('pointermove', (e) => {
  const now = performance.now();
  const dt = Math.max(8, now - ptr.t) / 1000;
  ptr.vx = ptr.vx * 0.5 + ((e.clientX - ptr.x) / dt) * 0.5;
  if (now - ptr.t > 200) ptr.vx = 0;
  ptr.x = e.clientX;
  ptr.y = e.clientY;
  ptr.t = now;
}, { passive: true });
let scrollV = 0;
function bindHangs() {
  hangs = $$('.hang').map((el) => ({ el, a: 0, v: (Math.random() - 0.5) * 60, s: Math.random() * 9 }));
}
gsap.ticker.add((time, delta) => {
  const dt = Math.min(0.05, delta / 1000);
  const pvx = performance.now() - ptr.t < 80 ? ptr.vx : 0;
  scrollV *= 0.92;
  for (const h of hangs) {
    const r = h.el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) continue;
    let F = Math.sin(time * 0.8 + h.s) * 5 + scrollV * 0.02 * Math.sin(h.s * 3);
    if (ptr.x > r.left && ptr.x < r.right && ptr.y > r.top && ptr.y < r.bottom) F += Math.max(-1600, Math.min(1600, pvx)) * 0.3;
    h.v += (-10 * h.a - 1.8 * h.v + F) * dt;
    h.a = Math.max(-25, Math.min(25, h.a + h.v * dt));
    h.el.style.transform = `rotate(${h.a.toFixed(2)}deg)`;
  }
});

// ---------- первый экран ----------
$('#heroHangs').innerHTML = ['ayaz', 'dala', 'dauyl', 'tau']
  .map((id) => P.find((p) => p.id === id))
  .map((p, i) => `<div class="hang">${garmentSVG(p.type, col(p, i % 2), p.cols[i % 2][1])}</div>`)
  .join('');

// ---------- каталог ----------
const state = Object.fromEntries(P.map((p) => [p.id, { ci: 0, size: null }]));
let filter = 'all';
function card(p) {
  const s = state[p.id];
  const t = tt();
  const ready = !!s.size;
  const href = ready ? wa(CONTACT.whatsapp, t.msg(nameOf(p), C[p.cols[s.ci][0]][1 + li()], s.size)) : '#';
  return `<article class="item" data-id="${p.id}">
    <div class="pic"><div class="hang">${garmentSVG(p.type, col(p, s.ci), p.cols[s.ci][1])}</div></div>
    <div class="info-row"><h3>${nameOf(p)}</h3><b>${fmt(p.p)}</b></div>
    <div class="dots">${p.cols.map(([k], i) => `<button type="button" data-ci="${i}" class="${i === s.ci ? 'on' : ''}" style="--c:${C[k][0]}" aria-label="${C[k][1 + li()]}"></button>`).join('')}</div>
    <div class="sizes">${SIZES.map((z) => `<button type="button" data-s="${z}" class="${z === s.size ? 'on' : ''}">${z}</button>`).join('')}</div>
    <a class="btn order ${ready ? '' : 'dim'}" target="_blank" rel="noopener" href="${href}">${ready ? t.shop.order : t.shop.pick}</a>
  </article>`;
}
function renderShop() {
  const t = tt();
  $('#tabs').innerHTML = ['all', 'tops', 'bottoms'].map((k) => `<button type="button" data-f="${k}" class="${k === filter ? 'on' : ''}">${t.shop[k]}</button>`).join('');
  $('#grid').innerHTML = P.filter((p) => filter === 'all' || (filter === 'tops') === isTop(p.type)).map(card).join('');
  bindHangs();
}
$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.dataset.f === filter) return;
  filter = b.dataset.f;
  renderShop();
  gsap.from('#grid .item', { y: 40, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
  ScrollTrigger.refresh();
});
$('#grid').addEventListener('click', (e) => {
  const it = e.target.closest('.item');
  if (!it) return;
  const s = state[it.dataset.id];
  const d = e.target.closest('.dots button');
  const z = e.target.closest('.sizes button');
  const o = e.target.closest('.order');
  if (o && !s.size) {
    e.preventDefault();
    gsap.fromTo(it.querySelector('.sizes'), { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
    return;
  }
  if (!d && !z) return;
  if (d) s.ci = +d.dataset.ci;
  if (z) s.size = z.dataset.s;
  const old = hangs.find((h) => it.contains(h.el));
  it.outerHTML = card(P.find((p) => p.id === it.dataset.id));
  const prevA = old ? old.a : 0;
  bindHangs();
  const nh = hangs.find((h) => h.el.closest(`[data-id="${it.dataset.id}"]`));
  if (nh) { nh.a = prevA; nh.v = d ? 140 : 0; }
});

// ---------- скролл ----------
const lenis = new Lenis({ lerp: 0.1 });
lenis.on('scroll', (e) => { ScrollTrigger.update(); scrollV = e.velocity * 60; });
gsap.ticker.add((x) => lenis.raf(x * 1000));
gsap.ticker.lagSmoothing(0);
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  e.preventDefault();
  lenis.scrollTo(id === '#top' ? 0 : id, { offset: -70 });
}));
addEventListener('scroll', () => $('.nav').classList.toggle('solid', scrollY > 30), { passive: true });
gsap.from('.hero-txt > *', { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' });
gsap.from('.rail-hangs', { y: -innerHeight * 0.6, duration: 1.3, ease: 'bounce.out', delay: 0.1 });
$$('.head, .info li, .contacts > *').forEach((el) =>
  gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }),
);

i18n.on(() => {
  renderShop();
  $$('.js-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, tt().hi)));
});
i18n.apply();
bindHangs();
