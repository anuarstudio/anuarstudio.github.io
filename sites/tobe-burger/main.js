import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { wa, CONTACT } from '../../shared/config.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
const mobile = matchMedia('(max-width: 900px), (pointer: coarse)').matches;

// ---------- тексты (коротко: клиент смотрит, а не читает) ----------
const T = {
  ru: {
    meta: { title: 'ТӨБЕ Burger — Астана' },
    nav: { order: 'Заказать' },
    hero: { t: 'Бургер, собранный<br>на совесть.', cta: 'Собрать свой →', hint: 'листай' },
    ex: { t: '7 слоёв.<br><em>Ни одного лишнего.</em>' },
    lb: { bunTop: ['Бриошь', 'своя выпечка, кунжут'], pickles: ['Огурчики', 'хрустят'], onion: ['Красный лук', 'сладкий, не злой'], tomato: ['Томаты', 'режем утром'], lettuce: ['Айсберг', 'ледяной хруст'], patty: ['Говядина 180 г', '+ тающий чеддер'], bunBottom: ['Бриошь', 'обжарена на масле'] },
    tk: ['Левый берег', 'Доставка 40 минут', 'Говядина 180 г', 'Своя бриошь', 'Астана'],
    b: { t: 'Собери<br>свой', name: 'Имя', send: 'Заказать в WhatsApp', free: 'бесплатно' },
    items: { patty2: 'Двойная котлета', lettuce: 'Салат', tomato: 'Томаты', onion: 'Лук', pickles: 'Огурцы' },
    districts: ['Есиль', 'Алматинский', 'Сарыарка', 'Байконыр', 'Нура'],
    msg: 'Здравствуйте! Заказ в ТӨБЕ Burger: {list}. Район: {dist}. Итого: {sum}. Имя: {name}.',
    base: 'ТӨБЕ классик',
    foot: 'ТӨБЕ Burger · концепт сайта бургерной',
  },
  kz: {
    meta: { title: 'ТӨБЕ Burger — Астана' },
    nav: { order: 'Тапсырыс' },
    hero: { t: 'Адал жиналған<br>бургер.', cta: 'Өзіңдікін жина →', hint: 'айналдыр' },
    ex: { t: '7 қабат.<br><em>Біреуі де артық емес.</em>' },
    lb: { bunTop: ['Бриошь', 'өз нанымыз, кунжут'], pickles: ['Қияр', 'қытырлақ'], onion: ['Қызыл пияз', 'тәтті, ащы емес'], tomato: ['Қызанақ', 'таңертең туралған'], lettuce: ['Айсберг', 'мұздай балғын'], patty: ['Сиыр еті 180 г', '+ еріген чеддер'], bunBottom: ['Бриошь', 'майға қуырылған'] },
    tk: ['Сол жағалау', '40 минутта жеткізу', 'Сиыр еті 180 г', 'Өз бриошіміз', 'Астана'],
    b: { t: 'Өзіңдікін<br>жина', name: 'Атыңыз', send: 'WhatsApp арқылы тапсырыс', free: 'тегін' },
    items: { patty2: 'Қос котлета', lettuce: 'Салат', tomato: 'Қызанақ', onion: 'Пияз', pickles: 'Қияр' },
    districts: ['Есіл', 'Алматы', 'Сарыарқа', 'Байқоңыр', 'Нұра'],
    msg: 'Сәлеметсіз бе! ТӨБЕ Burger-ге тапсырыс: {list}. Аудан: {dist}. Барлығы: {sum}. Атым: {name}.',
    base: 'ТӨБЕ классик',
    foot: 'ТӨБЕ Burger · бургерхана сайтының концепті',
  },
  en: {
    meta: { title: 'TÖBE Burger — Astana' },
    nav: { order: 'Order' },
    hero: { t: 'A burger built<br>the honest way.', cta: 'Build yours →', hint: 'scroll' },
    ex: { t: '7 layers.<br><em>Not one too many.</em>' },
    lb: { bunTop: ['Brioche', 'baked in-house, sesame'], pickles: ['Pickles', 'crunchy'], onion: ['Red onion', 'sweet, not sharp'], tomato: ['Tomatoes', 'sliced this morning'], lettuce: ['Iceberg', 'ice-cold crunch'], patty: ['Beef 180 g', '+ melting cheddar'], bunBottom: ['Brioche', 'butter-toasted'] },
    tk: ['Left Bank', '40-minute delivery', 'Beef 180 g', 'In-house brioche', 'Astana'],
    b: { t: 'Build<br>yours', name: 'Name', send: 'Order on WhatsApp', free: 'free' },
    items: { patty2: 'Double patty', lettuce: 'Lettuce', tomato: 'Tomatoes', onion: 'Onion', pickles: 'Pickles' },
    districts: ['Yesil', 'Almaty', 'Saryarka', 'Baikonur', 'Nura'],
    msg: 'Hello! Order at TÖBE Burger: {list}. District: {dist}. Total: {sum}. Name: {name}.',
    base: 'TÖBE classic',
    foot: 'TÖBE Burger · burger restaurant website concept',
  },
};
const i18n = createI18n(T);
protoBanner(i18n, 'ТӨБЕ Burger');

// ---------- фото-слои (координаты из исходной «взрыв-схемы» 1024×1536) ----------
const SRC = (n) => `../../media/tobe/${n}.webp`;
// c — где на слое «поверхность», на которую ложится следующий (доля высоты сверху)
const META = {
  bunTop: { f: 'bun-top', x: 163, y: 29, w: 695, h: 286, c: 0.5 },
  pickles: { f: 'pickles', x: 185, y: 329, w: 663, h: 111, c: 0.42 },
  onion: { f: 'onion', x: 174, y: 447, w: 673, h: 148, c: 0.42 },
  tomato: { f: 'tomato', x: 171, y: 598, w: 684, h: 149, c: 0.38 },
  lettuce: { f: 'lettuce', x: 121, y: 741, w: 782, h: 215, c: 0.42 },
  patty: { f: 'patty', x: 168, y: 948, w: 693, h: 363, c: 0.12 },
  patty2: { f: 'patty', x: 168, y: 948, w: 693, h: 363, c: 0.12 },
  bunBottom: { f: 'bun-bottom', x: 167, y: 1300, w: 689, h: 206, c: 0.34 },
};
const STORY = ['bunBottom', 'patty', 'lettuce', 'tomato', 'onion', 'pickles', 'bunTop'];
const burger = $('#burger');
const shadow = document.createElement('div');
shadow.className = 'shadow';
burger.append(shadow);
const L = {};
// снизу вверх, чтобы верхние слои лежали поверх нижних
['bunBottom', 'patty', 'patty2', 'lettuce', 'tomato', 'onion', 'pickles', 'bunTop'].forEach((id) => {
  const m = META[id];
  const img = new Image();
  img.src = SRC(m.f);
  img.alt = '';
  img.width = m.w;
  img.height = m.h;
  img.decoding = 'async';
  img.style.left = m.x + 'px';
  img.style.top = m.y + 'px';
  img.style.opacity = 0;
  burger.append(img);
  L[id] = { id, img, ...m, ay: m.y, dy: 0, ox: 0, r: 0, o: 0, vis: false };
});
// подписи для взрыв-схемы
const LB = {};
STORY.forEach((id, i) => {
  const el = document.createElement('div');
  el.className = 'lb ' + (i % 2 ? 'l' : 'r');
  el.style.top = META[id].y + META[id].h * 0.35 + 'px';
  burger.append(el);
  LB[id] = el;
});

let list = [];
function assemble(ids) {
  // складываем слои снизу вверх: низ слоя — на «поверхность» предыдущего
  let surface = 0;
  let top = 0;
  const pos = {};
  ids.forEach((id, i) => {
    const m = META[id];
    const y = i === 0 ? -m.h : surface - m.h;
    pos[id] = y;
    surface = y + m.c * m.h;
    top = Math.min(top, y);
  });
  // центрируем стопку по середине «холста» 1536
  const shift = 768 - top / 2;
  Object.keys(pos).forEach((id) => (pos[id] += shift));
  return { pos, h: -top };
}
let A = assemble(STORY);
const storyH = A.h;

// ---------- звук ----------
let actx = null;
let soundOn = false;
function thud(k = 0) {
  if (!soundOn) return;
  actx ||= new AudioContext();
  const t = actx.currentTime + k * 0.06;
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(170, t);
  o.frequency.exponentialRampToValueAtTime(52, t + 0.15);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.3, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  o.connect(g).connect(actx.destination);
  o.start(t);
  o.stop(t + 0.22);
}
$('#snd').addEventListener('click', (e) => {
  soundOn = !soundOn;
  e.currentTarget.setAttribute('aria-pressed', soundOn);
  if (soundOn) thud();
});

function setList(ids, intro) {
  const added = ids.filter((id) => !list.includes(id));
  const removed = list.filter((id) => !ids.includes(id));
  A = assemble(ids);
  removed.forEach((id, i) => {
    const l = L[id];
    const dir = i % 2 ? -1 : 1;
    gsap.to(l, { ox: dir * 1300, r: dir * 35, duration: 0.55, ease: 'power2.in', onComplete: () => !list.includes(id) && (l.vis = false) });
  });
  ids.forEach((id) => {
    const l = L[id];
    const isNew = added.includes(id);
    if (isNew) {
      const k = intro ? ids.indexOf(id) : added.indexOf(id);
      l.vis = true;
      l.o = 1;
      l.ox = 0;
      l.ay = A.pos[id];
      gsap.fromTo(l, { dy: -1700 - k * 120, r: (k % 2 ? -1 : 1) * 14 }, { dy: 0, r: 0, duration: 0.75, delay: k * (intro ? 0.11 : 0.08), ease: 'bounce.out', onStart: () => thud(0) });
    } else gsap.to(l, { ay: A.pos[id], duration: 0.5, ease: 'back.out(1.6)' });
  });
  list = [...ids];
}

// ---------- состояние сцены ----------
const st = { p: 0, s: 1, x: 0, y: 0, spin: 0 };
const vw = () => innerWidth;
const vh = () => innerHeight;
const S = {
  hero: () => Math.min((vh() * (mobile ? 0.44 : 0.6)) / storyH, (vw() * (mobile ? 0.8 : 0.42)) / 1024),
  ex: () => Math.min((vh() * 0.86) / 1480, (vw() * (mobile ? 0.9 : 0.4)) / 1024),
  build: () => (mobile ? Math.min((vh() * 0.34) / storyH, (vw() * 0.7) / 1024) : Math.min((vh() * 0.58) / storyH, (vw() * 0.38) / 1024)),
};
const P = {
  heroY: () => (mobile ? -vh() * 0.06 : -vh() * 0.02),
  buildX: () => (mobile ? 0 : vw() * 0.2),
  buildY: () => (mobile ? -vh() * 0.29 : 0),
};
if (import.meta.env.DEV) window.__st = st;
st.s = S.hero();
st.y = P.heroY();

// курсор
let mx = 0;
let my = 0;
let tmx = 0;
let tmy = 0;
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  tmx = e.clientX / vw() - 0.5;
  tmy = e.clientY / vh() - 0.5;
});

const clamp = (v) => Math.max(0, Math.min(1, v));
let t0 = performance.now();
(function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  const dt = Math.min(0.05, (now - t0) / 1000 || 0);
  t0 = now;
  const t = now / 1000;
  if (mobile) {
    tmx = Math.sin(t * 0.6) * 0.25;
    tmy = Math.cos(t * 0.45) * 0.15;
  }
  mx += (tmx - mx) * Math.min(1, dt * 5);
  my += (tmy - my) * Math.min(1, dt * 5);
  const p = st.p;
  const pe = Math.min(1, p);
  // вся стопка: тянется к курсору и наклоняется
  burger.style.transform = `translate3d(${st.x + mx * 46}px, ${st.y + my * 30}px, 0) perspective(2400px) rotateY(${mx * 16 + st.spin}deg) rotateX(${-my * 9}deg) scale(${st.s})`;
  const n = list.length;
  let bottomY = 0;
  list.forEach((id, i) => {
    const l = L[id];
    if (!l.vis) return;
    const ey = META[id === 'patty2' ? 'patty' : id].y; // в разобранном виде слой на своём месте
    const depth = i - (n - 1) / 2;
    const y = l.ay + (ey - l.ay) * pe + l.dy + Math.sin(t * 1.5 + i * 0.9) * 9 * pe - (p > 1 ? (p - 1) * depth * 60 : 0);
    const x = l.ox + mx * depth * (5 + 34 * pe);
    l.img.style.transform = `translate3d(${x}px, ${y - l.y}px, 0) rotate(${l.r + mx * depth * 1.2 * pe}deg)`;
    l.img.style.opacity = l.o;
    if (id === 'bunBottom') bottomY = y + l.h;
  });
  Object.values(L).forEach((l) => {
    if (!l.vis) l.img.style.opacity = 0;
    else if (!list.includes(l.id)) l.img.style.transform = `translate3d(${l.ox}px, ${l.ay + l.dy - l.y}px, 0) rotate(${l.r}deg)`;
  });
  shadow.style.transform = `translate3d(${mx * -20}px, ${bottomY - 50}px, 0) scale(${1 - pe * 0.15})`;
  STORY.forEach((id, i) => {
    const o = clamp((p - 0.55 - i * 0.05) / 0.25);
    LB[id].style.opacity = o;
    LB[id].style.transform = `translate3d(${(1 - o) * (i % 2 ? -40 : 40) + mx * (i - 3) * 30}px, ${Math.sin(t * 1.5 + i * 0.9) * 9}px, 0)`;
  });
})(t0);

// ---------- скролл ----------
const lenis = new Lenis({ lerp: 0.11 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((tt) => lenis.raf(tt * 1000));
gsap.ticker.lagSmoothing(0);

const body = document.body;
// одна шкала на всё: разлёт → пауза с подписями → сборка в «Собери сам»
const exH = mobile ? 2 : 2.6; // высота секции взрыва в экранах
const endB = mobile ? 0.9 : 0.75;
gsap
  .timeline({ scrollTrigger: { trigger: '#explode', start: 'top bottom', endTrigger: '#build', end: mobile ? 'top 10%' : 'top 25%', scrub: 0.7, invalidateOnRefresh: true } })
  .fromTo(st, { p: 0, s: () => S.hero(), x: 0, y: () => P.heroY() }, { p: 1, s: () => S.ex(), x: 0, y: 0, ease: 'power1.inOut', duration: 1 }, 0)
  .fromTo(body, { backgroundColor: '#d8291c' }, { backgroundColor: '#151210', ease: 'none', duration: 1 }, 0)
  .to(st, { p: 1.12, spin: 14, ease: 'none', duration: exH - 1 }, 1)
  .to(st, { p: 0, spin: 0, s: () => S.build(), x: () => P.buildX(), y: () => P.buildY(), ease: 'power2.inOut', duration: endB }, exH)
  .to(body, { backgroundColor: '#f2b21b', ease: 'none', duration: endB }, exH);
ScrollTrigger.create({
  trigger: '#build',
  start: 'top 30%',
  onEnter: () => setList(buildList()),
  onLeaveBack: () => setList(STORY),
});
// гигантское слово уезжает медленнее страницы
gsap.to('.giant span', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

// ---------- «Собери сам» ----------
const PRICE = { base: 2490, patty2: 1190, lettuce: 150, tomato: 200, onion: 100, pickles: 150 };
const DELIV = [0, 500, 700, 700, 900];
const cfg = { patty2: 0, lettuce: 1, tomato: 1, onion: 1, pickles: 1 };
const THUMB = { patty2: 'patty', lettuce: 'lettuce', tomato: 'tomato', onion: 'onion', pickles: 'pickles' };
let inBuild = false;
ScrollTrigger.create({ trigger: '#build', start: 'top 30%', onToggle: (s) => (inBuild = s.isActive || s.progress > 0) });
function buildList() {
  const ids = ['bunBottom', 'patty'];
  if (cfg.patty2) ids.push('patty2');
  ['lettuce', 'tomato', 'onion', 'pickles'].forEach((id) => cfg[id] && ids.push(id));
  ids.push('bunTop');
  return ids;
}
const fmt = (n) => n.toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₸';
const sum = () => PRICE.base + Object.entries(cfg).reduce((s, [k, v]) => s + (k === 'patty2' ? v * PRICE[k] : (v - 1) * PRICE[k]), 0) + DELIV[$('#fDist').selectedIndex || 0];
function renderBuild(l) {
  const t = T[l];
  $('#chips').innerHTML = Object.keys(cfg)
    .map((k) => {
      const delta = k === 'patty2' ? `+${PRICE[k]}` : `−${PRICE[k]}`;
      return `<button class="chip ${cfg[k] ? 'on' : ''}" data-k="${k}" type="button"><img src="${SRC(META[THUMB[k]].f)}" alt="" />${t.items[k]}<small>${cfg[k] ? (k === 'patty2' ? delta : '') : k === 'patty2' ? delta : delta}</small></button>`;
    })
    .join('');
  const ds = $('#fDist');
  const v = Math.max(0, ds.selectedIndex);
  ds.innerHTML = t.districts.map((d, i) => `<option>${d} — ${DELIV[i] ? fmt(DELIV[i]) : t.b.free}</option>`).join('');
  ds.selectedIndex = v;
  $('#total').textContent = fmt(sum());
  $('#tk').innerHTML = [...t.tk, ...t.tk, ...t.tk, ...t.tk].map((s) => `<span>${s}</span>`).join('');
}
$('#chips').addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (!b) return;
  const k = b.dataset.k;
  cfg[k] = cfg[k] ? 0 : 1;
  renderBuild(i18n.lang);
  gsap.fromTo('#total', { scale: 1.15 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
  if (inBuild) setList(buildList());
});
$('#fDist').addEventListener('change', () => ($('#total').textContent = fmt(sum())));
$('#send').addEventListener('click', () => {
  const t = T[i18n.lang];
  const parts = [t.base, ...Object.keys(cfg).filter((k) => k === 'patty2' ? cfg[k] : !cfg[k]).map((k) => (k === 'patty2' ? t.items[k] : `без: ${t.items[k]}`))];
  const msg = t.msg.replace('{list}', parts.join(', ')).replace('{dist}', t.districts[$('#fDist').selectedIndex]).replace('{sum}', fmt(sum())).replace('{name}', $('#fName').value.trim() || '—');
  window.open(wa(CONTACT.whatsapp, msg + ' (демо-сайт)'), '_blank', 'noopener');
});

i18n.on((l) => {
  renderBuild(l);
  STORY.forEach((id) => (LB[id].innerHTML = `${T[l].lb[id][0]}<small>${T[l].lb[id][1]}</small>`));
  ScrollTrigger.refresh();
});
i18n.apply();

document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    e.preventDefault();
    lenis.scrollTo(id, { duration: 1.6 });
  }),
);

// вход: слои падают друг на друга, когда фото загрузились
Promise.all(Object.values(L).map((l) => l.img.decode().catch(() => {}))).then(() => {
  setList(STORY, true);
  gsap.from('.giant span', { yPercent: 40, opacity: 0, duration: 1, ease: 'expo.out' });
  gsap.from('.hero-foot > *', { y: 30, opacity: 0, duration: 0.8, stagger: 0.1, delay: 0.7, ease: 'expo.out' });
});
