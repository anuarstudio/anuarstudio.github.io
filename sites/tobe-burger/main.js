import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { onScreen } from '../../shared/perf.js';
import { wa, CONTACT } from '../../shared/config.js';
import { makeLayers, createStage } from './burger.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const mobile = matchMedia('(max-width: 900px), (pointer: coarse)').matches;

const T = {
  ru: {
    meta: { title: 'ТӨБЕ Burger — бургер, собранный на совесть' },
    nav: { sound: 'Звук', order: 'Собрать' },
    s0: { over: 'ТӨБЕ Burger · Астана', t: 'Бургер,<br/><em>собранный на совесть</em>', p: 'Каждый слой — на своём месте. Листайте вниз — соберём его вместе.', cta: 'Собрать свой' },
    s1: { over: '01 — Основа', t: 'Говядина.<br/><em>180 грамм честности.</em>', p: 'Котлету жарим на открытом огне, сверху — тающий чеддер.' },
    s2: { over: '02 — Свежесть', t: 'Свежее,<br/><em>чем ветер на Левом берегу</em>', p: 'Салат и томаты режем утром, а не вчера.' },
    s3: { over: '03 — Характер', t: 'Огонёк<br/><em>для смелых</em>', p: 'Красный лук, хрустящие огурцы и фирменный соус ТӨБЕ.' },
    s4: { over: '04 — Вершина', t: 'Төбе —<br/><em>значит вершина</em>', p: 'Верхняя булка с кунжутом — и готово. Доставим по Астане за 40 минут.' },
    b: { over: '05 — Ваш', t: 'Собери<br/><em>свой бургер</em>', district: 'Район доставки', name: 'Имя', total: 'Итого', send: 'Заказать в WhatsApp', free: 'бесплатно' },
    hint: 'Наведите — бургер раскроется',
    notes: { bunBottom: 'бриошь, обжарена', patty: 'говядина 180 г', cheese: 'чеддер', lettuce: 'айсберг', tomato: 'томаты', onion: 'красный лук', pickles: 'огурчики', sauce: 'соус ТӨБЕ', bunTop: 'кунжут сверху' },
    items: { patty: 'Котлета', cheese: 'Чеддер', bacon: 'Бекон', lettuce: 'Салат', tomato: 'Томаты', onion: 'Лук', pickles: 'Огурцы', jalapeno: 'Халапеньо', sauce: 'Соус' },
    districts: ['Есиль (Левый берег)', 'Алматинский', 'Сарыарка', 'Байконыр', 'Нура'],
    msg: 'Здравствуйте! Заказ в ТӨБЕ Burger: {list}. Район: {dist}. Итого: {sum}. Имя: {name}.',
    foot: 'ТӨБЕ Burger · концепт сайта бургерной',
  },
  kz: {
    meta: { title: 'ТӨБЕ Burger — адал жиналған бургер' },
    nav: { sound: 'Дыбыс', order: 'Жинау' },
    s0: { over: 'ТӨБЕ Burger · Астана', t: 'Адал<br/><em>жиналған бургер</em>', p: 'Әр қабат өз орнында. Төмен айналдырыңыз — бірге жинаймыз.', cta: 'Өзіңдікін жина' },
    s1: { over: '01 — Негіз', t: 'Сиыр еті.<br/><em>180 грамм адалдық.</em>', p: 'Котлетті ашық отта қуырамыз, үстінде — еріген чеддер.' },
    s2: { over: '02 — Балғын', t: 'Сол жағалаудағы<br/><em>желден де балғын</em>', p: 'Салат пен қызанақты кеше емес, таңертең турап аламыз.' },
    s3: { over: '03 — Мінез', t: 'Батылдарға<br/><em>арналған от</em>', p: 'Қызыл пияз, қытырлақ қияр және ТӨБЕ фирмалық тұздығы.' },
    s4: { over: '04 — Шың', t: 'Төбе —<br/><em>яғни шың</em>', p: 'Кунжутты үстіңгі тоқаш — және дайын. Астана бойынша 40 минутта жеткіземіз.' },
    b: { over: '05 — Сіздікі', t: 'Өз бургеріңді<br/><em>жина</em>', district: 'Жеткізу ауданы', name: 'Атыңыз', total: 'Барлығы', send: 'WhatsApp арқылы тапсырыс', free: 'тегін' },
    hint: 'Курсорды апарыңыз — бургер ашылады',
    notes: { bunBottom: 'бриошь, қуырылған', patty: 'сиыр еті 180 г', cheese: 'чеддер', lettuce: 'айсберг', tomato: 'қызанақ', onion: 'қызыл пияз', pickles: 'қияр', sauce: 'ТӨБЕ тұздығы', bunTop: 'үсті кунжут' },
    items: { patty: 'Котлета', cheese: 'Чеддер', bacon: 'Бекон', lettuce: 'Салат', tomato: 'Қызанақ', onion: 'Пияз', pickles: 'Қияр', jalapeno: 'Халапеньо', sauce: 'Тұздық' },
    districts: ['Есіл (Сол жағалау)', 'Алматы ауданы', 'Сарыарқа', 'Байқоңыр', 'Нұра'],
    msg: 'Сәлеметсіз бе! ТӨБЕ Burger-ге тапсырыс: {list}. Аудан: {dist}. Барлығы: {sum}. Атым: {name}.',
    foot: 'ТӨБЕ Burger · бургерхана сайтының концепті',
  },
  en: {
    meta: { title: 'TÖBE Burger — built the honest way' },
    nav: { sound: 'Sound', order: 'Build' },
    s0: { over: 'TÖBE Burger · Astana', t: 'A burger<br/><em>built the honest way</em>', p: 'Every layer in its place. Scroll down and we will build it together.', cta: 'Build yours' },
    s1: { over: '01 — Base', t: 'Beef.<br/><em>180 grams of honesty.</em>', p: 'Flame-grilled patty, topped with melting cheddar.' },
    s2: { over: '02 — Fresh', t: 'Fresher than<br/><em>the Left Bank wind</em>', p: 'Lettuce and tomatoes are cut in the morning, not yesterday.' },
    s3: { over: '03 — Character', t: 'A spark<br/><em>for the bold</em>', p: 'Red onion, crunchy pickles and the signature TÖBE sauce.' },
    s4: { over: '04 — The top', t: 'Töbe<br/><em>means the top</em>', p: 'A sesame top bun and it is done. Delivered across Astana in 40 minutes.' },
    b: { over: '05 — Yours', t: 'Build<br/><em>your burger</em>', district: 'Delivery district', name: 'Name', total: 'Total', send: 'Order on WhatsApp', free: 'free' },
    hint: 'Hover — the burger opens up',
    notes: { bunBottom: 'toasted brioche', patty: 'beef 180 g', cheese: 'cheddar', lettuce: 'iceberg', tomato: 'tomatoes', onion: 'red onion', pickles: 'pickles', sauce: 'TÖBE sauce', bunTop: 'sesame top' },
    items: { patty: 'Patty', cheese: 'Cheddar', bacon: 'Bacon', lettuce: 'Lettuce', tomato: 'Tomatoes', onion: 'Onion', pickles: 'Pickles', jalapeno: 'Jalapeño', sauce: 'Sauce' },
    districts: ['Yesil (Left Bank)', 'Almaty district', 'Saryarka', 'Baikonur', 'Nura'],
    msg: 'Hello! Order at TÖBE Burger: {list}. District: {dist}. Total: {sum}. Name: {name}.',
    foot: 'TÖBE Burger · burger restaurant website concept',
  },
};
const i18n = createI18n(T);
protoBanner(i18n, 'ТӨБЕ Burger');

// ---------- сцена ----------
const canvas = $('#c');
const st = createStage(canvas);
if (!st.ok) document.body.classList.add('no3d');
const L = makeLayers();
Object.entries(L).forEach(([id, l]) => {
  l.id = id;
  l.obj.visible = false;
  st.root.add(l.obj);
});
// копии для «Собери сам»: вторая/третья котлета, второй сыр
['patty', 'cheese'].forEach((id) =>
  [2, 3].forEach((n) => {
    const c = { id: `${id}${n}`, obj: L[id].obj.clone(), h: L[id].h };
    c.obj.visible = false;
    st.root.add(c.obj);
    L[c.id] = c;
  }),
);

const STORY = [
  ['bunBottom'],
  ['bunBottom', 'patty', 'cheese'],
  ['bunBottom', 'patty', 'cheese', 'lettuce', 'tomato'],
  ['bunBottom', 'patty', 'cheese', 'lettuce', 'tomato', 'onion', 'pickles', 'sauce'],
  ['plate', 'bunBottom', 'patty', 'cheese', 'lettuce', 'tomato', 'onion', 'pickles', 'sauce', 'bunTop'],
];
let current = [];
let spread = 0; // «взрыв-схема» при наведении

// ---------- звук падения ----------
let actx = null;
let soundOn = false;
function thud(k = 0) {
  if (!soundOn) return;
  actx ||= new AudioContext();
  const t = actx.currentTime + k * 0.07;
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(55, t + 0.16);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  o.connect(g).connect(actx.destination);
  o.start(t);
  o.stop(t + 0.25);
}
$('#snd').addEventListener('click', (e) => {
  soundOn = !soundOn;
  e.currentTarget.setAttribute('aria-pressed', soundOn);
  if (soundOn) thud();
});

function layout(list) {
  // высоты слоёв в стопке
  let y = 0;
  const pos = {};
  list.forEach((id, i) => {
    pos[id] = y + i * spread * 0.22;
    y += id === 'plate' ? 0.06 : L[id].h * 0.92;
  });
  return pos;
}
function setStack(list, instant) {
  const pos = layout(list);
  const added = list.filter((id) => !current.includes(id));
  const removed = current.filter((id) => !list.includes(id));
  removed.forEach((id) => {
    const o = L[id].obj;
    gsap.to(o.position, { y: o.position.y + 3, duration: 0.45, ease: 'power2.in', onComplete: () => (o.visible = false) });
    gsap.to(o.rotation, { z: 0.4, duration: 0.45 });
  });
  list.forEach((id) => {
    const o = L[id].obj;
    const isNew = added.includes(id);
    if (isNew) {
      o.visible = true;
      if (id === 'plate') {
        o.position.set(4, 0, 0);
        gsap.to(o.position, { x: 0, duration: instant ? 0 : 0.9, ease: 'expo.out' });
      } else {
        o.position.set(0, pos[id] + 4.5, 0);
        o.rotation.set(0.35, Math.random() * 3, -0.25);
        gsap.to(o.rotation, { x: 0, z: 0, duration: instant ? 0 : 0.9, ease: 'expo.out' });
      }
    }
    if (id !== 'plate') {
      const d = isNew ? 0.85 : 0.6;
      gsap.to(o.position, { y: pos[id], duration: instant ? 0 : d, delay: isNew ? added.indexOf(id) * 0.12 : 0, ease: isNew ? 'bounce.out' : 'expo.out', onStart: () => isNew && !instant && thud(added.indexOf(id)) });
    }
  });
  current = [...list];
  drawNotes();
}

// подписи-выноски у слоёв
function drawNotes() {
  const box = $('#notes');
  if (mobile) return (box.innerHTML = '');
  const n = T[i18n.lang].notes;
  const pos = layout(current);
  const show = current.filter((id) => n[id]).slice(-3);
  box.innerHTML = show
    .map((id, i) => {
      const side = i % 2 ? 'r' : 'l';
      const y = 1.1 + pos[id] + (i - 1) * 0.35;
      return `<span class="note ${side}" data-y="${y}">${n[id]}</span>`;
    })
    .join('');
  placeNotes();
  gsap.from('#notes .note', { opacity: 0, x: (i) => (i % 2 ? 20 : -20), duration: 0.6, stagger: 0.08, delay: 0.5 });
}
const v3 = { x: 0, y: 0, z: 0 };
function placeNotes() {
  $$('#notes .note').forEach((el) => {
    const y = +el.dataset.y;
    const p = st.root.localToWorld(new st.root.position.constructor(el.classList.contains('r') ? 1.2 : -1.2, y - 1.1, 0)).project(st.camera);
    void v3;
    el.style.transform = `translate(${(p.x * 0.5 + 0.5) * canvas.clientWidth}px, ${(-p.y * 0.5 + 0.5) * canvas.clientHeight}px)`;
  });
}

// ---------- курсор: поворот и раскрытие ----------
let mx = 0;
let my = 0;
let hover = 0;
addEventListener('pointermove', (e) => {
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
});
canvas.addEventListener('pointerenter', () => (hover = 1));
canvas.addEventListener('pointerleave', () => (hover = 0));
// на телефоне — перетаскивание пальцем
let drag = null;
canvas.addEventListener('pointerdown', (e) => (drag = { x: e.clientX, r: st.root.rotation.y }));
addEventListener('pointerup', () => (drag = null));
addEventListener('pointermove', (e) => drag && (st.root.rotation.y = drag.r + (e.clientX - drag.x) * 0.01));

const clock = { t: performance.now() };
let ry = 0;
(function loop() {
  requestAnimationFrame(loop);
  if (!onScreen(canvas)) return;
  const now = performance.now();
  const dt = Math.min(0.05, (now - clock.t) / 1000);
  clock.t = now;
  const sp = spread + (hover * (mobile ? 0 : 1) - spread) * Math.min(1, dt * 4);
  if (Math.abs(sp - spread) > 0.002) {
    spread = sp;
    const pos = layout(current);
    current.forEach((id) => id !== 'plate' && !gsap.isTweening(L[id].obj.position) && (L[id].obj.position.y = pos[id]));
  }
  if (!drag) {
    ry += (mx * 1.2 + now * 0.00012 - ry) * Math.min(1, dt * 3);
    st.root.rotation.y = ry;
  }
  st.root.rotation.x = my * 0.15;
  st.root.position.y = Math.sin(now * 0.0015) * 0.04;
  st.renderer.render(st.scene, st.camera);
  placeNotes();
})();

// ---------- скролл ----------
const lenis = new Lenis({ lerp: 0.12 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
const blocks = $$('.blk');
$('#dots').innerHTML = blocks.map((b, i) => `<button data-i="${i}" aria-label="${i + 1}"></button>`).join('');
$('#dots').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) lenis.scrollTo(blocks[+b.dataset.i], { duration: 1.2 });
});
blocks.forEach((b, k) =>
  ScrollTrigger.create({
    trigger: b,
    start: 'top 55%',
    end: 'bottom 55%',
    onToggle: (s) => {
      if (!s.isActive) return;
      gsap.to('body', { backgroundColor: b.dataset.bg, duration: 0.7 });
      document.body.classList.toggle('is-dark', b.classList.contains('dark'));
      $$('#dots button').forEach((d, i) => d.classList.toggle('on', i === k));
      setStack(k < STORY.length ? STORY[k] : buildList());
    },
  }),
);

// ---------- «Собери сам» ----------
const PRICE = { base: 1200, patty: 900, cheese: 250, bacon: 450, lettuce: 150, tomato: 150, onion: 100, pickles: 100, jalapeno: 200, sauce: 100 };
const DELIV = [0, 500, 700, 700, 900];
const cfg = { patty: 1, cheese: 1, bacon: 0, lettuce: 1, tomato: 1, onion: 1, pickles: 1, jalapeno: 0, sauce: 1 };
const MAX = { patty: 3, cheese: 3 };
function buildList() {
  const list = ['plate', 'bunBottom', 'sauce'].filter((id) => id !== 'sauce' || cfg.sauce);
  for (let i = 1; i <= cfg.patty; i++) {
    list.push(i === 1 ? 'patty' : `patty${i}`);
    if (i <= cfg.cheese) list.push(i === 1 ? 'cheese' : `cheese${i}`);
  }
  ['bacon', 'lettuce', 'tomato', 'onion', 'pickles', 'jalapeno'].forEach((id) => cfg[id] && list.push(id));
  list.push('bunTop');
  return list;
}
function sum() {
  let s = PRICE.base;
  Object.entries(cfg).forEach(([k, n]) => (s += k === 'patty' ? (n - 1) * PRICE.patty + PRICE.patty : n * PRICE[k]));
  return s + DELIV[$('#fDist').selectedIndex || 0];
}
const fmt = (n) => n.toLocaleString('ru-RU') + ' ₸';
function renderBuild(l) {
  const t = T[l];
  $('#opts').innerHTML = Object.keys(cfg)
    .map((k) => {
      const multi = MAX[k];
      return `<div class="opt ${cfg[k] ? 'on' : ''}" data-k="${k}"><span>${t.items[k]}</span><i>+${PRICE[k]} ₸</i>${multi ? `<span class="cnt"><button data-d="-1">−</button><b>${cfg[k]}</b><button data-d="1">+</button></span>` : `<button class="tg" data-t>${cfg[k] ? '✓' : '+'}</button>`}</div>`;
    })
    .join('');
  const ds = $('#fDist');
  const v = Math.max(0, ds.selectedIndex);
  ds.innerHTML = t.districts.map((d, i) => `<option>${d} — ${DELIV[i] ? fmt(DELIV[i]) : t.b.free}</option>`).join('');
  ds.selectedIndex = v;
  $('#total').textContent = fmt(sum());
}
$('#opts').addEventListener('click', (e) => {
  const o = e.target.closest('.opt');
  if (!o) return;
  const k = o.dataset.k;
  const d = e.target.closest('[data-d]');
  if (d) cfg[k] = Math.max(k === 'patty' ? 1 : 0, Math.min(MAX[k], cfg[k] + +d.dataset.d));
  else if (!MAX[k]) cfg[k] = cfg[k] ? 0 : 1;
  else return;
  if (k === 'cheese') cfg.cheese = Math.min(cfg.cheese, cfg.patty);
  renderBuild(i18n.lang);
  setStack(buildList());
});
$('#fDist').addEventListener('change', () => ($('#total').textContent = fmt(sum())));
$('#send').addEventListener('click', () => {
  const t = T[i18n.lang];
  const parts = Object.entries(cfg)
    .filter(([, n]) => n)
    .map(([k, n]) => (n > 1 ? `${t.items[k]} ×${n}` : t.items[k]));
  const msg = t.msg.replace('{list}', parts.join(', ')).replace('{dist}', t.districts[$('#fDist').selectedIndex]).replace('{sum}', fmt(sum())).replace('{name}', $('#fName').value.trim() || '—');
  window.open(wa(CONTACT.whatsapp, msg + ' (демо-сайт)'), '_blank', 'noopener');
});

// ---------- заголовки строками ----------
function splitHeads() {
  $$('.split').forEach((h) => {
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map((p) => `<span class="ln"><span>${p}</span></span>`).join('');
    gsap.fromTo(h.querySelectorAll('.ln > span'), { yPercent: 105 }, { yPercent: 0, duration: 0.7, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
}
i18n.on((l) => {
  renderBuild(l);
  drawNotes();
  requestAnimationFrame(() => {
    splitHeads();
    ScrollTrigger.refresh();
  });
});
i18n.apply();
setStack(STORY[0]);

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    e.preventDefault();
    lenis.scrollTo(id, { duration: 1.4 });
  }),
);

if (!mobile) {
  const c = $('.cursor');
  const cx = gsap.quickTo(c, 'x', { duration: 0.25, ease: 'power3' });
  const cy = gsap.quickTo(c, 'y', { duration: 0.25, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    cx(e.clientX);
    cy(e.clientY);
  });
  document.addEventListener('pointerover', (e) => c.classList.toggle('big', !!e.target.closest('a, button, select, input, canvas')));
} else $('.cursor').remove();
